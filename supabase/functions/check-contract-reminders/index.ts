import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
    const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    // Get all contracts with expiry dates that are completed
    // We join with profiles to get the user's email
    const { data: contracts, error } = await supabase
        .from("contracts")
        .select("id, name, user_id, expiry_date, reminder_days, auto_renew, reminder_sent_30, reminder_sent_7, reminder_sent_1")
        .not("expiry_date", "is", null)
        .eq("status", "completed")
        .gte("expiry_date", todayStr);

    if (error) {
        console.error("Fetch contracts error:", error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    const results = [];

    for (const contract of contracts || []) {
        // Fetch user email for each contract (inefficient but safe for small counts)
        const { data: profile } = await supabase
            .from("profiles")
            .select("email")
            .eq("user_id", contract.user_id)
            .single();

        const userEmail = profile?.email;

        const expiryDate = new Date(contract.expiry_date);
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysUntil = Math.ceil(timeDiff / (1000 * 3600 * 24));
        const remindAt = contract.reminder_days || 30;

        let triggeredType = null;

        // 30-day reminder (or custom threshold)
        if (daysUntil <= remindAt && daysUntil > 7 && !contract.reminder_sent_30) {
            triggeredType = "30-day";
            await supabase.from("contracts").update({ reminder_sent_30: true }).eq("id", contract.id);
        }
        // 7-day reminder
        else if (daysUntil <= 7 && daysUntil > 1 && !contract.reminder_sent_7) {
            triggeredType = "7-day";
            await supabase.from("contracts").update({ reminder_sent_7: true }).eq("id", contract.id);
        }
        // 1-day/Today reminder
        else if (daysUntil <= 1 && !contract.reminder_sent_1) {
            triggeredType = "1-day";
            await supabase.from("contracts").update({ reminder_sent_1: true }).eq("id", contract.id);
        }

        if (triggeredType) {
            const message = daysUntil === 0
                ? `Contract "${contract.name}" expires TODAY!`
                : `Reminder: "${contract.name}" expires in ${daysUntil} days.`;

            // 1. Insert in-app notification
            await supabase.from("notifications").insert({
                user_id: contract.user_id,
                contract_id: contract.id,
                type: "warning",
                message: message
            });

            // 2. Send email notification
            if (userEmail) {
                try {
                    const supabaseUrl = Deno.env.get("SUPABASE_URL");
                    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

                    await fetch(`${supabaseUrl}/functions/v1/send-email`, {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${supabaseServiceKey}`,
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            to: userEmail,
                            subject: `⏰ Contract Reminder: ${contract.name}`,
                            contractName: contract.name,
                            contractId: contract.id,
                            type: "reminder",
                            daysUntil: daysUntil,
                            isAutoRenew: contract.auto_renew
                        }),
                    });
                } catch (emailErr) {
                    console.error("Failed to send reminder email:", emailErr);
                }
            }

            results.push({ id: contract.id, type: triggeredType, emailSent: !!userEmail });
        }
    }

    return new Response(JSON.stringify({ success: true, processed: results.length, details: results }),
        { headers: { "Content-Type": "application/json" } });

});
