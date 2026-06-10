import { useState } from "react";
import { Search, Filter, SlidersHorizontal, Trash2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ContractCard from "@/components/dashboard/ContractCard";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { useContracts } from "@/hooks/useContracts";

const ContractsList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRisk, setFilterRisk] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const { contracts, isLoading, deleteContract } = useContracts();

  const filteredContracts = contracts.filter((contract) => {
    const matchesSearch = contract.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (contract.client || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRisk = filterRisk === "all" || contract.risk_level === filterRisk;
    const matchesStatus = filterStatus === "all" || contract.status === filterStatus;
    return matchesSearch && matchesRisk && matchesStatus;
  });

  return (
    <div className="animate-fade-in">
      <DashboardHeader title="My Contracts" subtitle={`${contracts.length} contracts total`} />
      <div className="p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input type="text" placeholder="Search contracts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-11" />
          </div>
          <div className="flex gap-3">
            <Select value={filterRisk} onValueChange={setFilterRisk}>
              <SelectTrigger className="w-40 h-11"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="Risk Level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risks</SelectItem>
                <SelectItem value="low">Low Risk</SelectItem>
                <SelectItem value="medium">Medium Risk</SelectItem>
                <SelectItem value="high">High Risk</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40 h-11"><SlidersHorizontal className="w-4 h-4 mr-2" /><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-card rounded-xl border border-border p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-muted" />
                  <div className="flex-1"><div className="h-4 bg-muted rounded w-3/4 mb-2" /><div className="h-3 bg-muted rounded w-1/2" /></div>
                </div>
                <div className="h-3 bg-muted rounded w-full mb-2" />
                <div className="h-3 bg-muted rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : filteredContracts.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredContracts.map((contract) => (
              <ContractCard
                key={contract.id}
                contract={{
                  id: contract.id,
                  name: contract.name,
                  client: contract.client || "Unknown",
                  type: contract.type || "General",
                  uploadedAt: new Date(contract.created_at).toLocaleDateString(),
                  status: contract.status as "processing" | "completed" | "failed",
                  riskLevel: contract.risk_level as "high" | "medium" | "low" | undefined,
                  clauses: contract.total_clauses || undefined,
                  end_date: contract.end_date,
                }}
                onDelete={() => deleteContract.mutate(contract.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-card rounded-2xl border border-border">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold mb-2">No contracts found</h3>
            <p className="text-muted-foreground">Upload a contract to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractsList;
