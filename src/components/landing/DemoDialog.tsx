import { Play, X, FileSearch, Shield, Zap, CheckCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DemoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DemoDialog = ({ open, onOpenChange }: DemoDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Play className="w-6 h-6 text-primary" />
            ContractIQ Demo
          </DialogTitle>
          <DialogDescription>
            See how ContractIQ analyzes contracts in under 3 minutes
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Video Placeholder */}
          <div className="aspect-video bg-gradient-dark rounded-xl flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 hover:bg-primary/30 transition-colors cursor-pointer">
                <Play className="w-8 h-8 text-primary ml-1" />
              </div>
              <p className="text-primary-foreground font-medium">
                Demo video coming soon
              </p>
              <p className="text-primary-foreground/60 text-sm mt-1">
                Check back for a full walkthrough
              </p>
            </div>
          </div>

          {/* Demo Steps */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <FileSearch className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">1. Upload Contract</h3>
              <p className="text-sm text-muted-foreground">
                Drag & drop your PDF or DOCX file
              </p>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                <Zap className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-semibold mb-1">2. AI Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Legal-BERT extracts and analyzes clauses
              </p>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center mb-3">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <h3 className="font-semibold mb-1">3. Get Results</h3>
              <p className="text-sm text-muted-foreground">
                Review risks and plain-English summary
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex justify-center gap-8 py-4 border-t">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">3 min</p>
              <p className="text-sm text-muted-foreground">Average analysis time</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-success">92%</p>
              <p className="text-sm text-muted-foreground">Accuracy rate</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">500+</p>
              <p className="text-sm text-muted-foreground">Teams using ContractIQ</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DemoDialog;
