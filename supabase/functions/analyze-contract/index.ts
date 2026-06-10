import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
    if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader) throw new Error("No authorization header");

        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
        if (!lovableApiKey) throw new Error("LOVABLE_API_KEY not configured");

        const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!, {
            global: { headers: { Authorization: authHeader } },
        });
        const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
        if (userError || !user) throw new Error("Unauthorized");

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { contractId } = await req.json();
        if (!contractId) throw new Error("contractId required");

        const { data: contract, error: contractError } = await supabase
            .from("contracts")
            .select("*")
            .eq("id", contractId)
            .eq("user_id", user.id)
            .maybeSingle();

        if (contractError || !contract) throw new Error("Contract not found");

        // Helper to update progress
        const updateProgress = async (progress: number, stage: string) => {
            await supabase.from("contracts").update({ progress, stage }).eq("id", contractId);
        };

        // Stage 1: Reading document
        await updateProgress(10, "Reading document...");

        let fileContext = `Contract: "${contract.name}"\nClient: ${contract.client || "Unknown"}\nType: ${contract.type || "General"}`;

        if (contract.file_path) {
            await updateProgress(20, "Extracting text...");
            const { data: fileData } = await supabase.storage
                .from("contracts")
                .download(contract.file_path);
            if (fileData) {
                const text = await fileData.text();
                fileContext += `\n\nContract Text Content:\n${text.substring(0, 15000)}`;
            }
        }

        // Stage 3: Call Python NLP pipeline
        await updateProgress(30, "Running NLP pipeline...");

        const { data: fileBlob } = await supabase.storage
            .from("contracts")
            .download(contract.file_path);

        if (!fileBlob) throw new Error("Could not download file for analysis");

        const formData = new FormData();
        formData.append("file", fileBlob, contract.file_name || "contract.pdf");

        // Using localhost:10000 for local testing, or environment variable if set
        const nlpPipelineUrl = Deno.env.get("NLP_PIPELINE_URL") || "http://localhost:10000";
        
        let nlpResult;
        try {
            const nlpResponse = await fetch(`${nlpPipelineUrl}/analyze`, {
                method: "POST",
                body: formData,
            });

            if (!nlpResponse.ok) {
                const errorText = await nlpResponse.text();
                throw new Error(`NLP pipeline failed: ${nlpResponse.status} ${errorText}`);
            }

            nlpResult = await nlpResponse.json();
        } catch (nlpErr) {
            console.error("NLP Pipeline Error:", nlpErr);
            throw new Error(`Failed to connect to NLP pipeline at ${nlpPipelineUrl}. Ensure the service is running.`);
        }

        // Stage 4: AI generating summaries (Gemini)
        await updateProgress(60, "AI generating summaries...");

        const geminiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${lovableApiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "google/gemini-2.0-flash-001",
                messages: [
                    {
                        role: "system",
                        content: "You are a legal summarizer. Given extracted contract clauses, write plain-English summaries for each clause suitable for non-legal staff. Be specific about what obligations each party has. Also provide a 2-3 sentence executive summary of the entire contract."
                    },
                    {
                        role: "user",
                        content: `Contract text snippet: ${nlpResult.raw_text_for_gemini || fileContext.substring(0, 5000)}\n\nClauses detected by NLP: ${JSON.stringify(nlpResult.clauses)}\n\nFor each clause, write a 1-2 sentence plain-English summary. Return a JSON object with two fields: 'summary' (the executive summary) and 'clauses' (an array of objects with 'name' and 'summary').`
                    }
                ],
                response_format: { type: "json_object" }
            })
        });

        if (!geminiResponse.ok) {
            throw new Error(`Gemini summary generation failed with status ${geminiResponse.status}`);
        }

        const geminiData = await geminiResponse.json();
        const geminiContent = JSON.parse(geminiData.choices[0].message.content);

        // Merge NLP results with Gemini summaries
        const analysis = {
            summary: geminiContent.summary || "No summary available.",
            overall_risk: nlpResult.overall_risk,
            clauses: nlpResult.clauses.map((clause: any) => {
                const summaryObj = geminiContent.clauses?.find((c: any) => c.name === clause.name);
                return {
                    ...clause,
                    summary: summaryObj?.summary || clause.risk_reason
                };
            }),
            deviations: nlpResult.deviations
        };


        // Stage 5: Generating summary
        await updateProgress(85, "Generating summary...");

        // Update contract with results
        await supabase.from("contracts").update({
            status: "completed",
            risk_level: analysis.overall_risk,
            summary: analysis.summary,
            total_clauses: analysis.clauses.length,
            progress: 100,
            stage: "Analysis complete!",
        }).eq("id", contractId);

        // Insert clauses
        if (analysis.clauses.length > 0) {
            await supabase.from("clauses").insert(
                analysis.clauses.map((c: any) => ({
                    contract_id: contractId,
                    name: c.name,
                    risk: c.risk,
                    summary: c.summary,
                }))
            );
        }

        // Insert deviations
        if (analysis.deviations.length > 0) {
            await supabase.from("deviations").insert(
                analysis.deviations.map((d: any) => ({
                    contract_id: contractId,
                    clause: d.clause,
                    deviation: d.deviation,
                    severity: d.severity,
                }))
            );
        }

        // Create in-app notification
        const highRiskCount = analysis.clauses.filter((c: any) => c.risk === "high").length;
        const notifType = analysis.overall_risk === "high" ? "warning" : "success";
        const notifMessage = analysis.overall_risk === "high"
            ? `⚠️ ${contract.name} has ${highRiskCount} high-risk clauses detected.`
            : `✅ ${contract.name} analysis complete. ${analysis.clauses.length} clauses found, risk: ${analysis.overall_risk}.`;

        await supabase.from("notifications").insert({
            user_id: user.id,
            contract_id: contractId,
            message: notifMessage,
            type: notifType,
        });

        // Send completion email (non-critical)
        try {
            if (user.email) {
                await fetch(`${supabaseUrl}/functions/v1/send-email`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${supabaseServiceKey}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        to: user.email,
                        subject: `✅ Contract Analysis Ready: ${contract.name}`,
                        contractName: contract.name,
                        riskLevel: analysis.overall_risk,
                        clauseCount: analysis.clauses.length,
                        deviationCount: analysis.deviations.length,
                        contractId: contractId,
                    }),
                });
            }
        } catch (emailErr) {
            console.warn("Email notification failed (non-critical):", emailErr);
        }

        return new Response(JSON.stringify({ success: true, analysis }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (e) {
        console.error("analyze-contract error:", e);
        return new Response(
            JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
