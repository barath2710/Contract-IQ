import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { useContracts } from "@/hooks/useContracts";

const contractTypes = [
  "Employment Agreement", "Software License", "NDA", "Vendor Agreement",
  "Service Agreement", "Partnership Agreement", "Lease Agreement", "Other",
];

const UploadContract = () => {
  const [file, setFile] = useState<File | null>(null);
  const [contractType, setContractType] = useState("");
  const [clientName, setClientName] = useState("");
  const [endDate, setEndDate] = useState<string>("");
  const [autoRenew, setAutoRenew] = useState<boolean>(false);
  const [reminderDays, setReminderDays] = useState<string>("30");
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { uploadAndAnalyze } = useContracts();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIsDragging(true);
    else if (e.type === "dragleave") setIsDragging(false);
  }, []);

  const validateFile = useCallback((f: File): boolean => {
    const validTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/png", "image/jpeg"];
    if (!validTypes.includes(f.type)) {
      toast({ title: "Invalid file type", description: "Please upload PDF, DOCX, PNG, or JPG files only.", variant: "destructive" });
      return false;
    }
    if (f.size > 20 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 20MB.", variant: "destructive" });
      return false;
    }
    return true;
  }, [toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && validateFile(dropped)) setFile(dropped);
  }, [validateFile]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected && validateFile(selected)) setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({ title: "No file selected", description: "Please upload a contract file.", variant: "destructive" });
      return;
    }

    toast({ title: "Uploading & analyzing...", description: "Your contract is being processed by AI." });

    try {
      await uploadAndAnalyze.mutateAsync({
        file,
        name: file.name.replace(/\.[^/.]+$/, "") || "Untitled Contract",
        client: clientName,
        type: contractType,
        endDate: endDate || null,
        reminderDays: parseInt(reminderDays),
        autoRenew,
      });
      toast({ title: "Analysis complete!", description: "Your contract has been analyzed." });
      navigate("/dashboard/contracts");
    } catch {
      // Error handled by mutation
    }
  };

  return (
    <div className="animate-fade-in">
      <DashboardHeader title="Upload Contract" subtitle="Upload and analyze your contracts with AI" />
      <div className="p-6 max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            className={cn(
              "relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200",
              isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
            )}
          >
            <input type="file" accept=".pdf,.docx,.png,.jpg,.jpeg" onChange={handleFileSelect} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-display text-xl font-semibold mb-2">Drop your contract here</h3>
            <p className="text-muted-foreground mb-4">or click to browse from your computer</p>
            <p className="text-sm text-muted-foreground">Supports PDF, DOCX, PNG, JPG • Max 20MB per file</p>
          </div>

          {file && (
            <div className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border">
              <FileText className="w-5 h-5 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{file.name}</p>
                <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <button type="button" onClick={() => setFile(null)} className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Contract Type</Label>
              <Select value={contractType} onValueChange={setContractType}>
                <SelectTrigger className="h-12"><SelectValue placeholder="Select contract type" /></SelectTrigger>
                <SelectContent>
                  {contractTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientName">Client / Party Name</Label>
              <Input id="clientName" placeholder="e.g., TechCorp Solutions" value={clientName} onChange={(e) => setClientName(e.target.value)} className="h-12" />
            </div>
          </div>

          <div className="space-y-6">
            {/* Contract End Date */}
            <div className="space-y-2">
              <Label htmlFor="endDate">Contract End Date (optional)</Label>
              <Input id="endDate" type="date" value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]} className="w-full h-12" />
              <p className="text-xs text-muted-foreground">
                Set this to receive renewal reminders before the contract expires</p>
            </div>

            {endDate && (
              <div className="space-y-2">
                <Label>Remind me before expiry</Label>
                <Select value={reminderDays} onValueChange={setReminderDays}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 days before</SelectItem>
                    <SelectItem value="14">14 days before</SelectItem>
                    <SelectItem value="30">30 days before</SelectItem>
                    <SelectItem value="60">60 days before</SelectItem>
                    <SelectItem value="90">90 days before</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {endDate && (
              <div className="flex items-center justify-between p-4 border rounded-xl bg-muted/30 transition-all hover:bg-muted/50">
                <div>
                  <p className="text-sm font-medium">Auto-renew contract</p>
                  <p className="text-xs text-muted-foreground">Mark as auto-renewing</p>
                </div>
                <Switch checked={autoRenew} onCheckedChange={setAutoRenew} />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => navigate("/dashboard")}>Cancel</Button>
            <Button type="submit" variant="hero" size="lg" disabled={uploadAndAnalyze.isPending || !file}>
              {uploadAndAnalyze.isPending ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Analyzing...</>
              ) : (
                <>Analyze Contract <Upload className="w-5 h-5" /></>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadContract;
