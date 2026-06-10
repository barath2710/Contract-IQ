import { FileText, Clock, AlertTriangle, CheckCircle, AlertCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { differenceInDays, parseISO } from "date-fns";

export interface Contract {
  id: string;
  name: string;
  client: string;
  type: string;
  uploadedAt: string;
  status: "processing" | "completed" | "failed";
  riskLevel?: "high" | "medium" | "low";
  clauses?: number;
  end_date?: string | null;
}

interface ContractCardProps {
  contract: Contract;
  onDelete?: () => void;
}

const ContractCard = ({ contract, onDelete }: ContractCardProps) => {
  const getRiskColor = (risk?: string) => {
    switch (risk) {
      case "high": return "text-risk-high bg-risk-high/10";
      case "medium": return "text-risk-medium bg-risk-medium/10";
      case "low": return "text-risk-low bg-risk-low/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing": return <Clock className="w-4 h-4 animate-spin" />;
      case "completed": return <CheckCircle className="w-4 h-4" />;
      case "failed": return <AlertCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processing": return "text-info bg-info/10";
      case "completed": return "text-success bg-success/10";
      case "failed": return "text-destructive bg-destructive/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border p-5 hover:border-primary/30 hover:shadow-lg transition-all duration-200 group">
      <Link to={`/dashboard/contracts/${contract.id}`} className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
          <FileText className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold truncate group-hover:text-primary transition-colors">{contract.name}</h3>
              <p className="text-sm text-muted-foreground">{contract.client}</p>
            </div>
            {contract.riskLevel && contract.status === "completed" && (
              <div className="flex flex-col items-end gap-1">
                <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1", getRiskColor(contract.riskLevel))}>
                  {contract.riskLevel === "high" && <AlertTriangle className="w-3 h-3" />}
                  {contract.riskLevel.charAt(0).toUpperCase() + contract.riskLevel.slice(1)} Risk
                </span>

                {contract.end_date && (() => {
                  const days = differenceInDays(parseISO(contract.end_date), new Date());
                  if (days < 0) return (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 uppercase tracking-wider">
                      Expired</span>
                  );
                  if (days <= 7) return (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 animate-pulse uppercase tracking-wider">
                      {days}d left</span>
                  );
                  if (days <= 30) return (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 uppercase tracking-wider">
                      {days}d left</span>
                  );
                  return null;
                })()}
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 mt-3 text-sm">
            <span className="text-muted-foreground">{contract.type}</span>
            <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1", getStatusColor(contract.status))}>
              {getStatusIcon(contract.status)}
              {contract.status.charAt(0).toUpperCase() + contract.status.slice(1)}
            </span>
            {contract.clauses && <span className="text-muted-foreground">{contract.clauses} clauses</span>}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Uploaded {contract.uploadedAt}</p>
        </div>
      </Link>
      {onDelete && (
        <div className="flex justify-end mt-2">
          <Button variant="outline" size="sm" onClick={(e) => { e.preventDefault(); onDelete(); }}>
            <Trash2 className="w-4 h-4 text-destructive" />
            Delete
          </Button>
        </div>
      )}
    </div>
  );
};

export default ContractCard;
