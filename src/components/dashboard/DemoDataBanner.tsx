import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const DEMO_CONTRACTS = [
  {
    name: "IT Services Master Agreement — TechCorp",
    client: "TechCorp Solutions Pvt Ltd",
    type: "Master Service Agreement",
    status: "completed",
    risk_level: "high",
    total_clauses: 12,
    summary: "This IT services contract presents significant risk due to an uncapped indemnity clause and a 90-day termination notice period that strongly favors the vendor. Payment terms at NET 60 exceed standard NET 30, and the SLA guarantees only 95% uptime instead of the industry standard 99.9%. Immediate legal review recommended before signing.",
    progress: 100,
    stage: "Analysis complete!",
  },
  {
    name: "NDA Agreement — StartupXYZ",
    client: "StartupXYZ Technologies",
    type: "Non-Disclosure Agreement",
    status: "completed",
    risk_level: "low",
    total_clauses: 6,
    summary: "Standard mutual non-disclosure agreement with reasonable terms. The 2-year confidentiality period is industry standard, exclusions are properly defined, and remedies are proportional. This contract is safe to sign with minor negotiation on the governing law clause.",
    progress: 100,
    stage: "Analysis complete!",
  },
  {
    name: "Vendor SOW — CloudServices Inc",
    client: "CloudServices Inc",
    type: "Statement of Work",
    status: "completed",
    risk_level: "medium",
    total_clauses: 8,
    summary: "This statement of work has moderate risk. The acceptance criteria window of 5 business days is shorter than the standard 10 days, and the change management process lacks clear escalation paths. Payment milestone triggers are well-defined, but the warranty period of 60 days is below the standard 90 days.",
    progress: 100,
    stage: "Analysis complete!",
  },
];

const DEMO_CLAUSES: Record<number, Array<{ name: string; risk: string; summary: string }>> = {
  0: [
    { name: "Termination Clause", risk: "high", summary: "90-day written notice required. This significantly favors the vendor — standard is 30 days." },
    { name: "Indemnity Cap", risk: "high", summary: "No cap on indemnity liability mentioned. This is a critical risk — you could face unlimited financial exposure." },
    { name: "Payment Terms", risk: "medium", summary: "NET 60 days payment schedule. Industry standard is NET 30. This impacts your cash flow." },
    { name: "Service Level Agreement", risk: "medium", summary: "95% uptime guaranteed. Industry standard for IT services is 99.9%. Significant gap." },
    { name: "Intellectual Property", risk: "low", summary: "All IP created during engagement belongs to client. Standard and acceptable terms." },
    { name: "Confidentiality", risk: "low", summary: "Mutual NDA with standard exclusions. Properly protects both parties." },
    { name: "Governing Law", risk: "low", summary: "Indian Contract Act, 1872 applies. Jurisdiction is Mumbai courts — standard for IT contracts." },
    { name: "Force Majeure", risk: "low", summary: "Standard force majeure clause. COVID-19 and pandemics included as qualifying events." },
    { name: "Dispute Resolution", risk: "medium", summary: "Arbitration required before litigation. 60-day resolution timeline may be too short for complex disputes." },
    { name: "Assignment", risk: "low", summary: "Neither party may assign without written consent. Standard and balanced." },
    { name: "Limitation of Liability", risk: "high", summary: "Consequential damages excluded but no cap on direct damages. High risk for the client." },
    { name: "Warranty", risk: "low", summary: "90-day warranty on deliverables. Standard period for IT services." },
  ],
  1: [
    { name: "Definition of Confidential Information", risk: "low", summary: "Broad but standard definition. Covers all non-public information exchanged." },
    { name: "Obligations of Receiving Party", risk: "low", summary: "Standard duty of care with reasonable protection measures. Acceptable terms." },
    { name: "Exclusions", risk: "low", summary: "Properly excludes public domain, independently developed, and legally obtained information." },
    { name: "Term", risk: "low", summary: "2-year confidentiality period from execution date. Standard for NDAs in India." },
    { name: "Return of Materials", risk: "low", summary: "All materials returned or destroyed within 30 days of termination. Standard." },
    { name: "Remedies", risk: "low", summary: "Injunctive relief available. Monetary damages also recoverable. Well-balanced." },
  ],
  2: [
    { name: "Project Scope", risk: "low", summary: "Clearly defined deliverables with reference to Exhibit A. Minimal scope creep risk." },
    { name: "Acceptance Criteria", risk: "medium", summary: "Only 5 business days for client acceptance. Standard is 10 days — too short for thorough review." },
    { name: "Change Management", risk: "medium", summary: "Change orders require written approval but no escalation path defined. Could cause delays." },
    { name: "Payment Milestones", risk: "low", summary: "Clear milestone-based payment triggers tied to deliverable acceptance. Fair structure." },
    { name: "Warranty Period", risk: "medium", summary: "60-day warranty on deliverables. Standard is 90 days — below industry norm." },
    { name: "Intellectual Property", risk: "low", summary: "Client owns all work product upon full payment. Standard and favorable to client." },
    { name: "Timeline & Milestones", risk: "low", summary: "Detailed project schedule with buffer built in. Realistic deadlines." },
    { name: "Termination", risk: "low", summary: "Either party may terminate with 15 days notice. Reasonable for an SOW." },
  ],
};

const DEMO_DEVIATIONS: Record<number, Array<{ clause: string; deviation: string; severity: string }>> = {
  0: [
    { clause: "Termination Clause", deviation: "90-day notice vs standard 30 days. This is 3x the standard period, heavily favoring the vendor.", severity: "high" },
    { clause: "Indemnity Cap", deviation: "No financial cap on indemnity. Standard MSAs cap liability at 12 months of fees paid.", severity: "high" },
    { clause: "Service Level Agreement", deviation: "95% uptime vs industry standard 99.9%. The 4.9% gap equals ~430 hours of potential downtime per year.", severity: "medium" },
    { clause: "Payment Terms", deviation: "NET 60 vs standard NET 30. You are effectively providing 30 days of free credit to the vendor.", severity: "medium" },
  ],
  1: [],
  2: [
    { clause: "Acceptance Criteria", deviation: "5-day acceptance window vs standard 10 business days. Risk of rushing approvals.", severity: "medium" },
    { clause: "Warranty Period", deviation: "60-day warranty vs standard 90 days. Shorter protection window for defects.", severity: "medium" },
  ],
};

export default function DemoDataBanner({ onDemoLoaded }: { onDemoLoaded: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const loadDemoData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast({ title: "Please sign in first", variant: "destructive" }); return; }

      for (let i = 0; i < DEMO_CONTRACTS.length; i++) {
        const { data: contract } = await supabase
          .from("contracts")
          .insert({ ...DEMO_CONTRACTS[i], user_id: user.id })
          .select().single();

        if (contract) {
          const clauses = DEMO_CLAUSES[i] || [];
          if (clauses.length > 0) {
            await supabase.from("clauses").insert(
              clauses.map((c) => ({ ...c, contract_id: contract.id }))
            );
          }
          const devs = DEMO_DEVIATIONS[i] || [];
          if (devs.length > 0) {
            await supabase.from("deviations").insert(
              devs.map((d) => ({ ...d, contract_id: contract.id }))
            );
          }
          await supabase.from("notifications").insert({
            user_id: user.id,
            contract_id: contract.id,
            message: `✅ ${DEMO_CONTRACTS[i].name} analysis complete. ${clauses.length} clauses found, risk: ${DEMO_CONTRACTS[i].risk_level}.`,
            type: DEMO_CONTRACTS[i].risk_level === "high" ? "warning" : "success",
          });
        }
      }

      queryClient.invalidateQueries();
      toast({ title: "🎉 Demo data loaded!", description: "3 sample contracts with full AI analysis added." });
      setDismissed(true);
      onDemoLoaded();
    } catch (err: any) {
      toast({ title: "Failed to load demo", description: err.message, variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border border-primary/20 rounded-xl p-4 mb-6 flex items-center justify-between flex-wrap gap-3">
      <div className="flex items-center gap-3">
        <Sparkles className="w-5 h-5 text-primary" />
        <div>
          <p className="font-semibold text-sm">Load Demo Contracts</p>
          <p className="text-xs text-muted-foreground">See ContractIQ in action with 3 pre-analyzed sample contracts</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={loadDemoData} disabled={loading}>
          {loading ? "Loading..." : "✨ Load Demo Data"}
        </Button>
        <button onClick={() => setDismissed(true)} className="p-1 hover:bg-muted rounded">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
