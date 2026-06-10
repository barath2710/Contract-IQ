import { useState } from "react";
import { GitCompare, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { useContracts, useContractDetail } from "@/hooks/useContracts";

const Compare = () => {
  const [contractA, setContractA] = useState("");
  const [contractB, setContractB] = useState("");
  const { contracts } = useContracts();
  const detailA = useContractDetail(contractA || undefined);
  const detailB = useContractDetail(contractB || undefined);

  const completedContracts = contracts.filter((c) => c.status === "completed");

  const getRiskBadge = (risk: string) => {
    const colors: Record<string, string> = {
      high: "bg-destructive/10 text-destructive",
      medium: "bg-warning/10 text-warning",
      low: "bg-success/10 text-success",
    };
    return colors[risk] || colors.low;
  };

  const allClauseNames = Array.from(
    new Set([
      ...detailA.clauses.map((c) => c.name),
      ...detailB.clauses.map((c) => c.name),
    ])
  );

  return (
    <div className="animate-fade-in">
      <DashboardHeader title="Compare Contracts" subtitle="Side-by-side clause comparison" />
      <div className="p-6 space-y-6">
        {/* Selectors */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Contract A</label>
            <Select value={contractA} onValueChange={setContractA}>
              <SelectTrigger><SelectValue placeholder="Select contract..." /></SelectTrigger>
              <SelectContent>
                {completedContracts.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Contract B</label>
            <Select value={contractB} onValueChange={setContractB}>
              <SelectTrigger><SelectValue placeholder="Select contract..." /></SelectTrigger>
              <SelectContent>
                {completedContracts.filter((c) => c.id !== contractA).map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {contractA && contractB && detailA.contract && detailB.contract ? (
          <>
            {/* Risk Score Comparison */}
            <div className="grid md:grid-cols-2 gap-4">
              {[detailA.contract, detailB.contract].map((contract, idx) => (
                <div key={idx} className="bg-card rounded-xl border border-border p-5">
                  <h3 className="font-semibold mb-2 truncate">{contract.name}</h3>
                  <div className="flex items-center gap-3">
                    <span className={cn("px-3 py-1 rounded-full text-xs font-medium capitalize", getRiskBadge(contract.risk_level || "low"))}>
                      {contract.risk_level || "N/A"} Risk
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {idx === 0 ? detailA.clauses.length : detailB.clauses.length} clauses
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Side-by-side clauses */}
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="grid grid-cols-3 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
                <span>Clause</span>
                <span>Contract A</span>
                <span>Contract B</span>
              </div>
              {allClauseNames.map((name) => {
                const clauseA = detailA.clauses.find((c) => c.name === name);
                const clauseB = detailB.clauses.find((c) => c.name === name);
                return (
                  <div key={name} className="grid grid-cols-3 border-b last:border-0 px-4 py-3 text-sm">
                    <span className="font-medium">{name}</span>
                    <div>
                      {clauseA ? (
                        <span className={cn("px-2 py-0.5 rounded text-xs font-medium capitalize", getRiskBadge(clauseA.risk))}>
                          {clauseA.risk}
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs">Missing</span>
                      )}
                    </div>
                    <div>
                      {clauseB ? (
                        <span className={cn("px-2 py-0.5 rounded text-xs font-medium capitalize", getRiskBadge(clauseB.risk))}>
                          {clauseB.risk}
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs">Missing</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {allClauseNames.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">No clauses to compare</div>
              )}
            </div>

            {/* AI Recommendation */}
            {detailA.contract.risk_level && detailB.contract.risk_level && (
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <GitCompare className="w-5 h-5 text-primary" />
                  AI Recommendation
                </h3>
                <p className="text-muted-foreground">
                  {detailA.contract.risk_level === detailB.contract.risk_level
                    ? "Both contracts have similar risk profiles. Review individual clause differences above for specific concerns."
                    : `Contract ${
                        (detailA.contract.risk_level === "low" || (detailA.contract.risk_level === "medium" && detailB.contract.risk_level === "high"))
                          ? "A"
                          : "B"
                      } appears safer overall with a ${
                        (detailA.contract.risk_level === "low" || (detailA.contract.risk_level === "medium" && detailB.contract.risk_level === "high"))
                          ? detailA.contract.risk_level
                          : detailB.contract.risk_level
                      } risk level. Review the comparison above for detailed differences.`}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-card rounded-2xl border border-border">
            <GitCompare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-lg font-semibold mb-2">Select two contracts to compare</h3>
            <p className="text-muted-foreground">Choose completed contracts from the dropdowns above.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Compare;
