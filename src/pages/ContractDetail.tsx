import { useParams, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  ArrowLeft, Download, Share2, AlertTriangle, CheckCircle, FileText,
  Clock, Building, Calendar, Shield, AlertCircle, Loader2, Trash2,
  MessageSquare, Send, X, Copy, Link as LinkIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { useContractDetail, useContracts } from "@/hooks/useContracts";
import { useComments } from "@/hooks/useComments";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow, differenceInDays, parseISO, format } from "date-fns";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const CLAUSE_TYPES = [
  "Scope of Services", "Payment Terms", "Intellectual Property", "Confidentiality",
  "Limitation of Liability", "Termination", "Indemnification", "Data Protection",
  "Force Majeure", "Dispute Resolution", "Non-Compete", "Warranties",
  "Governing Law", "Assignment", "Amendments",
];

const ContractDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { contract, clauses, deviations, isLoading } = useContractDetail(id);
  const { deleteContract } = useContracts();
  const { comments, addComment, deleteComment } = useComments(id);
  const [commentText, setCommentText] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [clauseSearch, setClauseSearch] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [shareExpiry, setShareExpiry] = useState("7");
  const [shareUrl, setShareUrl] = useState("");
  const [isSharing, setIsSharing] = useState(false);

  const getRiskBadge = (risk: string) => {
    const colors: Record<string, string> = {
      high: "bg-risk-high/10 text-risk-high",
      medium: "bg-risk-medium/10 text-risk-medium",
      low: "bg-risk-low/10 text-risk-low",
    };
    return colors[risk] || colors.low;
  };

  const handleExportCSV = () => {
    if (!contract) return;
    const rows = [["Clause", "Risk", "Summary"]];
    clauses.forEach(c => rows.push([c.name, c.risk, c.summary || ""]));
    const csv = rows.map(r => r.map(v => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${contract.name}_clauses.csv`; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "CSV exported" });
  };

  const handleExportPDF = () => {
    if (!contract) return;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = 210;
    const margin = 15;

    // Cover header bar
    doc.setFillColor(29, 78, 216);
    doc.rect(0, 0, pageW, 55, "F");
    doc.setFillColor(16, 185, 129);
    doc.triangle(pageW - 60, 0, pageW, 0, pageW, 55, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("CONTRACT ANALYSIS REPORT", margin, 24);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("ContractIQ — AI-Powered Legal Analysis", margin, 34);
    doc.text(`Generated: ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`, margin, 42);

    // Contract info card
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, 65, pageW - margin * 2, 50, 4, 4, "F");
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, 65, pageW - margin * 2, 50, 4, 4, "S");

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(contract.name, margin + 6, 80);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(`Client: ${contract.client || "N/A"}`, margin + 6, 90);
    doc.text(`Type: ${contract.type || "General"}`, margin + 6, 98);
    doc.text(`Status: ${contract.status?.toUpperCase()}`, margin + 6, 106);

    // Risk badge
    const riskColors: Record<string, [number, number, number]> = { high: [239, 68, 68], medium: [245, 158, 11], low: [16, 185, 129] };
    const riskBgColors: Record<string, [number, number, number]> = { high: [254, 242, 242], medium: [255, 251, 235], low: [240, 253, 244] };
    const riskRgb = riskColors[contract.risk_level || "low"] || [148, 163, 184];
    const riskBgRgb = riskBgColors[contract.risk_level || "low"] || [248, 250, 252];
    doc.setFillColor(...riskBgRgb);
    doc.roundedRect(pageW - 65, 70, 50, 18, 3, 3, "F");
    doc.setTextColor(...riskRgb);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`${(contract.risk_level || "N/A").toUpperCase()} RISK`, pageW - 40, 81, { align: "center" });

    // Stats row
    const statsY = 125;
    const stats = [
      { label: "Clauses Found", value: String(clauses.length), color: [29, 78, 216] as [number, number, number] },
      { label: "High Risk", value: String(clauses.filter(c => c.risk === "high").length), color: [239, 68, 68] as [number, number, number] },
      { label: "Medium Risk", value: String(clauses.filter(c => c.risk === "medium").length), color: [245, 158, 11] as [number, number, number] },
      { label: "Deviations", value: String(deviations.length), color: [139, 92, 246] as [number, number, number] },
    ];
    const boxW = (pageW - margin * 2 - 12) / 4;
    stats.forEach((stat, i) => {
      const x = margin + i * (boxW + 4);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x, statsY, boxW, 26, 3, 3, "F");
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x, statsY, boxW, 26, 3, 3, "S");
      doc.setTextColor(...stat.color);
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text(stat.value, x + boxW / 2, statsY + 12, { align: "center" });
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.text(stat.label, x + boxW / 2, statsY + 20, { align: "center" });
    });

    // Summary section
    const summaryY = 163;
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Executive Summary", margin, summaryY);
    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(0.8);
    doc.line(margin, summaryY + 3, 80, summaryY + 3);
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(191, 219, 254);
    const summaryText = doc.splitTextToSize(contract.summary || "No summary available.", pageW - margin * 2 - 10);
    const summaryH = summaryText.length * 5.5 + 12;
    doc.roundedRect(margin, summaryY + 7, pageW - margin * 2, summaryH, 3, 3, "FD");
    doc.setTextColor(30, 64, 175);
    doc.setFontSize(9.5);
    doc.setFont("helvetica", "normal");
    doc.text(summaryText, margin + 5, summaryY + 17);

    // Clauses table
    doc.addPage();
    doc.setFillColor(29, 78, 216);
    doc.rect(0, 0, pageW, 20, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(`Clause Analysis (${clauses.length} clauses found)`, margin, 13);

    autoTable(doc, {
      startY: 26,
      head: [["#", "Clause Name", "Risk Level", "Plain-English Summary"]],
      body: clauses.map((c, i) => [String(i + 1), c.name, (c.risk || "").toUpperCase(), c.summary || "—"]),
      headStyles: { fillColor: [29, 78, 216], textColor: 255, fontStyle: "bold", fontSize: 9 },
      bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
      columnStyles: { 0: { cellWidth: 8, halign: "center" }, 1: { cellWidth: 48, fontStyle: "bold" }, 2: { cellWidth: 22, halign: "center" }, 3: { cellWidth: 97 } },
      didParseCell: (data: any) => {
        if (data.column.index === 2 && data.section === "body") {
          const risk = clauses[data.row.index]?.risk;
          if (risk === "high") { data.cell.styles.textColor = [239, 68, 68]; data.cell.styles.fontStyle = "bold"; }
          else if (risk === "medium") { data.cell.styles.textColor = [180, 100, 0]; data.cell.styles.fontStyle = "bold"; }
          else { data.cell.styles.textColor = [5, 120, 70]; data.cell.styles.fontStyle = "bold"; }
        }
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: margin, right: margin },
    });

    // Deviations table
    if (deviations.length > 0) {
      doc.addPage();
      doc.setFillColor(127, 29, 29);
      doc.rect(0, 0, pageW, 20, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text(`Deviations Detected (${deviations.length} issues found)`, margin, 13);

      autoTable(doc, {
        startY: 26,
        head: [["Clause", "Deviation Found", "Severity", "Action Required"]],
        body: deviations.map(d => [
          d.clause, d.deviation, (d.severity || "").toUpperCase(),
          d.severity === "high" ? "Immediate review" : d.severity === "medium" ? "Review before signing" : "Note & proceed",
        ]),
        headStyles: { fillColor: [127, 29, 29], textColor: 255, fontStyle: "bold", fontSize: 9 },
        bodyStyles: { fontSize: 8.5 },
        columnStyles: { 0: { cellWidth: 38, fontStyle: "bold" }, 1: { cellWidth: 85 }, 2: { cellWidth: 20, halign: "center" }, 3: { cellWidth: 32 } },
        didParseCell: (data: any) => {
          if (data.column.index === 2 && data.section === "body") {
            const sev = deviations[data.row.index]?.severity;
            if (sev === "high") data.cell.styles.textColor = [239, 68, 68];
            else if (sev === "medium") data.cell.styles.textColor = [180, 100, 0];
            else data.cell.styles.textColor = [5, 120, 70];
            data.cell.styles.fontStyle = "bold";
          }
        },
        alternateRowStyles: { fillColor: [255, 250, 250] },
        margin: { left: margin, right: margin },
      });
    }

    // Footer on all pages
    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(margin, 285, pageW - margin, 285);
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.setFont("helvetica", "normal");
      doc.text("ContractIQ — AI Contract Analysis | AI-generated report — final review by a qualified lawyer recommended", margin, 290);
      doc.text(`Page ${p} of ${totalPages}`, pageW - margin, 290, { align: "right" });
    }

    doc.save(`${contract.name.replace(/[^a-zA-Z0-9]/g, "_")}_ContractIQ_Report.pdf`);
    toast({ title: "✅ PDF exported successfully!", description: "Professional report downloaded." });
  };

  const handleShare = async () => {
    if (!id || !user) return;
    setIsSharing(true);
    try {
      const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "").slice(0, 32);
      const expiresAt = shareExpiry === "never" ? null : new Date(Date.now() + parseInt(shareExpiry) * 86400000).toISOString();
      const { error } = await supabase.from("contract_shares").insert({
        contract_id: id, share_token: token.slice(0, 64), expires_at: expiresAt, created_by: user.id,
      });
      if (error) throw error;
      const url = `${window.location.origin}/shared/${token.slice(0, 64)}`;
      setShareUrl(url);
      await navigator.clipboard.writeText(url);
      toast({ title: "Share link copied!" });
    } catch (err: any) {
      toast({ title: "Share failed", description: err.message, variant: "destructive" });
    }
    setIsSharing(false);
  };

  const handleDelete = async () => {
    if (!id) return;
    deleteContract.mutate(id, { onSuccess: () => navigate("/dashboard/contracts") });
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment.mutate(commentText.trim());
    setCommentText("");
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  if (!contract) {
    return <div className="p-6 text-center"><h2 className="text-xl font-semibold mb-2">Contract not found</h2><Link to="/dashboard/contracts" className="text-primary hover:underline">Back to contracts</Link></div>;
  }

  const lowCount = clauses.filter(c => c.risk === "low").length;
  const medCount = clauses.filter(c => c.risk === "medium").length;
  const highCount = clauses.filter(c => c.risk === "high").length;

  const filteredClauses = clauses.filter(c => {
    const matchesRisk = riskFilter === "all" || c.risk === riskFilter;
    const matchesSearch = !clauseSearch || c.name.toLowerCase().includes(clauseSearch.toLowerCase()) || (c.summary || "").toLowerCase().includes(clauseSearch.toLowerCase());
    return matchesRisk && matchesSearch;
  });

  const clausesByName = new Map(clauses.map(c => [c.name, c.risk]));

  return (
    <div className="animate-fade-in">
      <DashboardHeader title="" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <Link to="/dashboard/contracts" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" /> Back to Contracts
          </Link>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={() => setShareOpen(true)}><Share2 className="w-4 h-4" /> Share</Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF}><Download className="w-4 h-4" /> Download PDF</Button>
            <Button variant="outline" size="sm" onClick={handleExportCSV}><Download className="w-4 h-4" /> CSV</Button>
            <Button variant="outline" size="sm" onClick={handleDelete}><Trash2 className="w-4 h-4 text-destructive" /></Button>
          </div>
        </div>

        {/* Contract Header Card */}
        <div className="bg-card rounded-2xl border border-border p-6 mb-6">
          <div className="flex items-start gap-6 flex-wrap">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold mb-1">{contract.name}</h1>
                  <p className="text-muted-foreground">{contract.client || "Unknown client"}</p>
                </div>
                {contract.risk_level && (
                  <span className={cn("px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2", getRiskBadge(contract.risk_level))}>
                    {contract.risk_level === "low" && <CheckCircle className="w-4 h-4" />}
                    {contract.risk_level === "medium" && <AlertCircle className="w-4 h-4" />}
                    {contract.risk_level === "high" && <AlertTriangle className="w-4 h-4" />}
                    {contract.risk_level.charAt(0).toUpperCase() + contract.risk_level.slice(1)} Risk
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="flex items-center gap-2"><Building className="w-5 h-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">Type</p><p className="text-sm font-medium">{contract.type || "General"}</p></div></div>
                <div className="flex items-center gap-2"><Calendar className="w-5 h-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">Uploaded</p><p className="text-sm font-medium">{new Date(contract.created_at).toLocaleDateString()}</p></div></div>
                <div className="flex items-center gap-2"><Clock className="w-5 h-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">Status</p><p className="text-sm font-medium capitalize">{contract.status}</p></div></div>
                <div className="flex items-center gap-2"><Shield className="w-5 h-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">Clauses Found</p><p className="text-sm font-medium">{clauses.length} clauses</p></div></div>
              </div>

              {/* Expiry Banner */}
              {contract.end_date && (() => {
                const days = differenceInDays(parseISO(contract.end_date), new Date());
                const colorClass = days < 0 ? "bg-red-50 border-red-200 text-red-700"
                  : days <= 7 ? "bg-red-50 border-red-200 text-red-700 animate-pulse"
                    : days <= 14 ? "bg-amber-50 border-amber-200 text-amber-700"
                      : "bg-blue-50 border-blue-200 text-blue-700";

                return (
                  <div className={cn("flex items-center gap-3 px-4 py-3 rounded-xl border text-sm mt-6 font-medium animate-in fade-in slide-in-from-top-2", colorClass)}>
                    <Calendar className="h-5 w-5 shrink-0" />
                    <div className="flex-1">
                      {days < 0 && `EXPIRED ${Math.abs(days)} day(s) ago. Renew immediately.`}
                      {days === 0 && "Expires TODAY! Renew now."}
                      {days > 0 && days <= 7 && `Expires in ${days} day(s). Urgent!`}
                      {days > 7 && days <= 14 && `Expires in ${days} days. Consider renewing.`}
                      {days > 14 && `Contract ends ${format(parseISO(contract.end_date), "dd MMM yyyy")} (${days} days left)`}
                      {contract.auto_renew && <span className="ml-2 px-2 py-0.5 bg-current/10 rounded-full text-[10px] uppercase">Auto-renew ON</span>}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {contract.status === "processing" ? (
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            {/* Animated header bar */}
            <div className="relative h-2 bg-muted overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%] animate-pulse" />
              <div className="absolute inset-0 w-1/4 bg-white/30" style={{ animation: "shimmer 2s infinite" }} />
            </div>

            <div className="p-8 md:p-12 text-center">
              {/* Circular progress ring */}
              <div className="relative w-40 h-40 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full bg-primary/5 animate-pulse" />
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                  <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--primary))" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - ((contract as any).progress || 0) / 100)}`}
                    className="transition-all duration-1000 ease-out" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-3xl font-bold text-primary">{(contract as any).progress || 0}</span>
                  <span className="text-xs text-muted-foreground">%</span>
                </div>
              </div>

              <p className="font-display text-lg font-semibold mb-1">
                {(contract as any).stage || "Initializing AI analysis..."}
              </p>
              <p className="text-sm text-muted-foreground mb-8">
                Our AI model is reading every clause
              </p>

              {/* Stage steps */}
              {(() => {
                const progress = (contract as any).progress || 0;
                const stages = [
                  { label: "Reading document", icon: "📄", threshold: 20 },
                  { label: "Extracting text", icon: "🔍", threshold: 40 },
                  { label: "AI clause analysis", icon: "🧠", threshold: 65 },
                  { label: "Detecting risks", icon: "⚠️", threshold: 80 },
                  { label: "Generating summary", icon: "📝", threshold: 95 },
                  { label: "Complete!", icon: "✅", threshold: 100 },
                ];
                return (
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                    {stages.map((stage, i) => {
                      const done = progress >= stage.threshold;
                      const active = !done && (i === 0 ? true : progress >= stages[i - 1].threshold);
                      return (
                        <div key={i} className="flex items-center gap-1">
                          <div className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                            done ? "bg-primary/10 text-primary" : active ? "bg-accent/10 text-accent animate-pulse" : "bg-muted text-muted-foreground"
                          )}>
                            <span>{stage.icon}</span>
                            <span className="hidden sm:inline">{stage.label}</span>
                          </div>
                          {i < stages.length - 1 && (
                            <div className={cn("w-4 h-0.5 rounded", done ? "bg-primary" : "bg-muted")} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              <p className="text-xs text-muted-foreground">
                ⏱ Estimated time: 2–3 minutes • This page updates automatically
              </p>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="summary" className="space-y-6">
            <TabsList className="bg-muted/50 p-1 flex-wrap">
              <TabsTrigger value="summary">AI Summary</TabsTrigger>
              <TabsTrigger value="clauses">Clauses ({clauses.length})</TabsTrigger>
              <TabsTrigger value="riskmap">Risk Map</TabsTrigger>
              <TabsTrigger value="deviations">Deviations ({deviations.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="summary">
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center"><FileText className="w-4 h-4 text-accent" /></div>
                  Plain-English Summary
                </h2>
                <p className="text-muted-foreground leading-relaxed text-lg">{contract.summary || "No summary available."}</p>
                <div className="mt-6 p-4 rounded-xl bg-muted/50">
                  <h3 className="font-medium mb-3">Risk Overview</h3>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-risk-low" /><span className="text-sm">{lowCount} Low</span></div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-risk-medium" /><span className="text-sm">{medCount} Medium</span></div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-risk-high" /><span className="text-sm">{highCount} High</span></div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="clauses">
              <div className="space-y-4">
                <div className="flex gap-3 flex-wrap">
                  <Input placeholder="Search clauses..." value={clauseSearch} onChange={(e) => setClauseSearch(e.target.value)} className="max-w-xs" />
                  <Select value={riskFilter} onValueChange={setRiskFilter}>
                    <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Risks</SelectItem>
                      <SelectItem value="low">Low Risk</SelectItem>
                      <SelectItem value="medium">Medium Risk</SelectItem>
                      <SelectItem value="high">High Risk</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {filteredClauses.map((clause) => (
                  <div key={clause.id} className="bg-card rounded-xl border border-border p-5 hover:border-primary/30 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold">{clause.name}</h3>
                      <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", getRiskBadge(clause.risk))}>
                        {clause.risk.charAt(0).toUpperCase() + clause.risk.slice(1)} Risk
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">{clause.summary}</p>
                  </div>
                ))}
                {filteredClauses.length === 0 && <p className="text-muted-foreground text-center py-8">No clauses match your filter.</p>}
              </div>
            </TabsContent>

            <TabsContent value="riskmap">
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="font-display text-lg font-semibold mb-4">Clause Risk Map</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {CLAUSE_TYPES.map((type) => {
                    const risk = clausesByName.get(type);
                    const found = !!risk;
                    return (
                      <div key={type} className={cn(
                        "p-3 rounded-lg text-center text-xs font-medium border",
                        !found && "bg-muted/50 text-muted-foreground border-dashed border-muted-foreground/30",
                        found && risk === "low" && "bg-risk-low/10 text-risk-low border-risk-low/30",
                        found && risk === "medium" && "bg-risk-medium/10 text-risk-medium border-risk-medium/30",
                        found && risk === "high" && "bg-risk-high/10 text-risk-high border-risk-high/30",
                      )}>
                        {type}
                        {!found && <p className="text-[10px] mt-1 opacity-60">Not Found</p>}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-risk-low/30" /> Low</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-risk-medium/30" /> Medium</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-risk-high/30" /> High</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-muted border border-dashed" /> Missing</span>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="deviations">
              <div className="space-y-4">
                {deviations.map((deviation) => (
                  <div key={deviation.id} className={cn(
                    "bg-card rounded-xl border p-5",
                    deviation.severity === "high" ? "border-risk-high/30 bg-risk-high/5" : deviation.severity === "medium" ? "border-risk-medium/30 bg-risk-medium/5" : "border-border"
                  )}>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className={cn("w-5 h-5 flex-shrink-0 mt-0.5", deviation.severity === "high" ? "text-risk-high" : deviation.severity === "medium" ? "text-risk-medium" : "text-risk-low")} />
                      <div>
                        <h3 className="font-semibold mb-1">{deviation.clause}</h3>
                        <p className="text-muted-foreground text-sm">{deviation.deviation}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {deviations.length === 0 && <p className="text-muted-foreground text-center py-8">No deviations detected.</p>}
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Comments Section */}
        <div className="mt-8 bg-card rounded-2xl border border-border p-6">
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" /> Comments ({comments.length})
          </h2>
          <div className="space-y-4 mb-4">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3 p-3 bg-muted/30 rounded-lg group">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium flex-shrink-0">
                  {user?.email?.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm">{comment.comment_text}</p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</p>
                </div>
                {comment.user_id === user?.id && (
                  <button onClick={() => deleteComment.mutate(comment.id)} className="opacity-0 group-hover:opacity-100 p-1 hover:bg-muted rounded">
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input placeholder="Add a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleAddComment(); }} />
            <Button size="sm" onClick={handleAddComment} disabled={addComment.isPending || !commentText.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Share Dialog */}
        <Dialog open={shareOpen} onOpenChange={setShareOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share Contract Analysis</DialogTitle>
              <DialogDescription>Generate a shareable link to this report.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Link Expiry</label>
                <Select value={shareExpiry} onValueChange={setShareExpiry}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">24 hours</SelectItem>
                    <SelectItem value="7">7 days</SelectItem>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {shareUrl && (
                <div className="flex gap-2">
                  <Input value={shareUrl} readOnly className="text-xs" />
                  <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(shareUrl); toast({ title: "Copied!" }); }}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <Button onClick={handleShare} disabled={isSharing} className="w-full">
                {isSharing ? <Loader2 className="w-4 h-4 animate-spin" /> : <><LinkIcon className="w-4 h-4" /> Generate Share Link</>}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ContractDetail;
