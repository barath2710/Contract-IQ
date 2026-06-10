import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FileText, ArrowRight, Rocket, Building, CheckCircle } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CLAUSE_TYPES = [
  "Scope of Services", "Payment Terms", "Intellectual Property", "Confidentiality",
  "Limitation of Liability", "Termination", "Indemnification", "Data Protection",
  "Force Majeure", "Dispute Resolution", "Non-Compete", "Warranties",
  "Governing Law", "Assignment", "Amendments",
];

const OnboardingFlow = () => {
  const { profile, updateProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [role, setRole] = useState("");
  const [selectedClauses, setSelectedClauses] = useState<string[]>(CLAUSE_TYPES.slice(0, 5));

  const isOpen = profile !== null && profile !== undefined && profile.onboarding_complete === false;

  const handleFinish = () => {
    updateProfile.mutate({
      company,
      job_title: role,
      onboarding_complete: true,
      risk_preferences: Object.fromEntries(CLAUSE_TYPES.map((c) => [c, selectedClauses.includes(c)])),
    } as any);
  };

  const handleSkip = () => {
    updateProfile.mutate({ onboarding_complete: true } as any);
  };

  const toggleClause = (clause: string) => {
    setSelectedClauses((prev) =>
      prev.includes(clause) ? prev.filter((c) => c !== clause) : [...prev, clause]
    );
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-lg" onPointerDownOutside={(e) => e.preventDefault()}>
        {/* Progress */}
        <div className="flex gap-1 mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-colors ${s <= step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-hero mx-auto mb-4 flex items-center justify-center">
                <Rocket className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold">Welcome to ContractIQ!</h2>
              <p className="text-muted-foreground mt-2">Let's set up your workspace in 30 seconds.</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Company Name</Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Acme Corp" value={company} onChange={(e) => setCompany(e.target.value)} className="pl-9" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Industry</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                  <SelectContent>
                    {["Technology", "Finance", "Healthcare", "Legal", "Manufacturing", "Other"].map((i) => (
                      <SelectItem key={i} value={i}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Your Role</Label>
                <Input placeholder="e.g., Legal Counsel" value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="font-display text-2xl font-bold">Set your risk preferences</h2>
              <p className="text-muted-foreground mt-2">Which clause types matter most to your company?</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CLAUSE_TYPES.map((clause) => (
                <button
                  key={clause}
                  onClick={() => toggleClause(clause)}
                  className={`flex items-center gap-2 p-2.5 rounded-lg border text-sm text-left transition-colors ${
                    selectedClauses.includes(clause)
                      ? "bg-primary/10 border-primary/30 text-primary"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <Checkbox checked={selectedClauses.includes(clause)} className="pointer-events-none" />
                  <span className="truncate">{clause}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-success/10 mx-auto flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
            <h2 className="font-display text-2xl font-bold">You're all set!</h2>
            <p className="text-muted-foreground">
              Watching <span className="font-semibold text-foreground">{selectedClauses.length} clause types</span>
              {company && <> for <span className="font-semibold text-foreground">{company}</span></>}.
              Upload your first contract to see AI analysis in action.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-4">
          <Button variant="ghost" size="sm" onClick={handleSkip}>Skip</Button>
          {step < 3 ? (
            <Button onClick={() => setStep(step + 1)}>
              Continue <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleFinish}>
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingFlow;
