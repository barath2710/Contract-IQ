import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const {
      to,
      subject,
      contractName,
      riskLevel,
      clauseCount,
      deviationCount,
      contractId,
      type = "analysis", // "analysis" or "reminder"
      daysUntil,
      isAutoRenew
    } = await req.json();

    const sendgridKey = Deno.env.get("SENDGRID_API_KEY");
    const emailFrom = Deno.env.get("EMAIL_FROM") || "contractiqproject@gmail.com";
    const frontendUrl = Deno.env.get("FRONTEND_URL") || "http://localhost:5173";

    let html = "";

    if (type === "reminder") {
      const urgencyColor = daysUntil <= 7 ? "#ef4444" : "#f59e0b";
      html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f1f5f9;font-family:system-ui,sans-serif">
<div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08)">
<div style="background:linear-gradient(135deg,#2563eb,#6366f1);padding:32px;text-align:center">
<h1 style="color:#fff;margin:0;font-size:24px">⏰ Contract Reminder</h1>
<p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px">Contract Management Alert</p>
</div>
<div style="padding:32px">
<h2 style="margin:0 0 8px;font-size:20px;color:#1e293b">Action Required: Contract Expiration</h2>
<p style="color:#64748b;margin:0 0 24px;font-size:14px">Your contract <strong>${contractName}</strong> is set to ${isAutoRenew ? "renew" : "terminate"} soon.</p>
<div style="text-align:center;margin:24px 0">
<span style="display:inline-block;padding:12px 32px;border-radius:12px;font-weight:700;font-size:18px;color:${urgencyColor};background:${urgencyColor}10;border:2px solid ${urgencyColor}20">${daysUntil} DAYS REMAINING</span>
</div>
<div style="background:#f8fafc;padding:20px;border-radius:12px;margin:24px 0">
<div style="margin-bottom:12px;font-size:14px;color:#475569"><strong>Contract:</strong> ${contractName}</div>
<div style="margin-bottom:12px;font-size:14px;color:#475569"><strong>Type:</strong> ${isAutoRenew ? "Auto-Renewal" : "Fixed Term"}</div>
<div style="font-size:14px;color:#475569"><strong>Action:</strong> Review termination or renewal options.</div>
</div>
<div style="text-align:center;margin:32px 0">
<a href="${frontendUrl}/dashboard/contracts/${contractId}" style="display:inline-block;padding:14px 32px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px">View Contract Details</a>
</div>
</div>
<div style="padding:16px 32px;background:#f8fafc;text-align:center;font-size:12px;color:#94a3b8">ContractIQ • AI-Powered Legal Tech</div>
</div></body></html>`;
    } else {
      const riskEmoji = riskLevel === "high" ? "🔴" : riskLevel === "medium" ? "🟡" : "🟢";
      const riskColor = riskLevel === "high" ? "#ef4444" : riskLevel === "medium" ? "#f59e0b" : "#10b981";
      html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f1f5f9;font-family:system-ui,sans-serif">
<div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08)">
<div style="background:linear-gradient(135deg,#2563eb,#0d9488);padding:32px;text-align:center">
<h1 style="color:#fff;margin:0;font-size:24px">⚡ ContractIQ</h1>
<p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px">AI-Powered Legal Analysis</p>
</div>
<div style="padding:32px">
<h2 style="margin:0 0 8px;font-size:20px;color:#1e293b">Your Contract Analysis is Ready! ${riskEmoji}</h2>
<p style="color:#64748b;margin:0 0 24px;font-size:14px"><strong>${contractName}</strong> has been fully analyzed by our AI.</p>
<div style="text-align:center;margin:24px 0"><span style="display:inline-block;padding:8px 24px;border-radius:99px;font-weight:700;font-size:14px;color:${riskColor};background:${riskColor}15">${riskEmoji} ${(riskLevel || "").toUpperCase()} RISK</span></div>
<div style="display:flex;gap:12px;margin:24px 0">
<div style="flex:1;text-align:center;padding:16px;background:#f8fafc;border-radius:12px"><div style="font-size:24px;font-weight:700;color:#1e293b">${clauseCount}</div><div style="font-size:12px;color:#64748b">Clauses</div></div>
<div style="flex:1;text-align:center;padding:16px;background:#f8fafc;border-radius:12px"><div style="font-size:24px;font-weight:700;color:#1e293b">${deviationCount}</div><div style="font-size:12px;color:#64748b">Deviations</div></div>
<div style="flex:1;text-align:center;padding:16px;background:#f8fafc;border-radius:12px"><div style="font-size:24px;font-weight:700;color:#1e293b">3 min</div><div style="font-size:12px;color:#64748b">Analysis</div></div>
</div>
<div style="text-align:center;margin:32px 0">
<a href="${frontendUrl}/dashboard" style="display:inline-block;padding:14px 32px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px">View Full Report</a>
</div>
<p style="text-align:center;font-size:12px;color:#94a3b8;margin:24px 0 0">⚠️ AI analysis — final review by a qualified lawyer is recommended</p>
</div>
<div style="padding:16px 32px;background:#f8fafc;text-align:center;font-size:12px;color:#94a3b8">ContractIQ • AI-Powered Legal Tech</div>
</div></body></html>`;
    }

    if (!sendgridKey) {
      console.log("No SENDGRID_API_KEY — email logged only:", { to, subject });
      return new Response(JSON.stringify({ success: true, method: "console" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${sendgridKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: emailFrom, name: "ContractIQ" },
        subject: subject,
        content: [{ type: "text/html", value: html }]
      }),
    });

    if (!res.ok) {
      const errorData = await res.text();
      console.error("SendGrid Error:", errorData);
      throw new Error(`SendGrid failed: ${res.status} ${errorData}`);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
