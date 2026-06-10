import { 
  FileText, Brain, AlertTriangle, FileCheck, Users, Lock, Zap
} from "lucide-react";

const features = [
  { icon: FileText, title: "Smart Document Processing", description: "Upload PDF, DOCX, or images. Our AI extracts text with 99% accuracy using advanced OCR and parsing.", color: "primary" },
  { icon: Brain, title: "Legal-BERT AI Analysis", description: "Fine-tuned BERT models trained on 100,000+ Indian legal contracts for precise clause identification.", color: "accent" },
  { icon: AlertTriangle, title: "Risk Detection Engine", description: "Automatically flags high-risk clauses, unusual terms, and deviations from standard templates.", color: "warning" },
  { icon: FileCheck, title: "Plain-English Summaries", description: "Get jargon-free explanations of complex legal terms. Perfect for business stakeholders.", color: "success" },
  { icon: Users, title: "Team Collaboration", description: "Share contracts, add comments, and track changes. Role-based access for legal teams.", color: "info" },
  { icon: Lock, title: "Enterprise Security", description: "End-to-end encryption, SOC 2 compliant, and data residency in India. Your contracts are safe.", color: "secondary" },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 bg-muted/30 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Zap className="w-4 h-4" /> Powerful Features
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Everything you need for <span className="text-gradient">contract intelligence</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            From document upload to risk assessment, ContractIQ handles the entire contract analysis workflow.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div key={feature.title}
              className="group bg-card rounded-2xl p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}>
              <div className={`w-12 h-12 rounded-xl bg-${feature.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className={`w-6 h-6 text-${feature.color}`} />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Bottom Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: "10K+", label: "Contracts Analyzed" },
            { value: "92%", label: "F1 Accuracy Score" },
            { value: "3 min", label: "Avg. Processing Time" },
            { value: "500+", label: "Legal Teams" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-3xl md:text-4xl font-bold text-gradient">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="mt-24 max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold tracking-widest text-primary uppercase mb-3 block">Why ContractIQ</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">We Outperform Every Alternative</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Benchmarked against manual review and leading contract tools</p>
          </div>
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xl">
            <div className="grid grid-cols-4 bg-muted/50 border-b border-border">
              <div className="p-4 font-semibold text-sm">Feature</div>
              <div className="p-4 text-center font-semibold text-sm text-muted-foreground">Manual Review</div>
              <div className="p-4 text-center font-semibold text-sm text-muted-foreground">Other AI Tools</div>
              <div className="p-4 text-center font-semibold text-sm text-primary bg-primary/5 border-l border-primary/20">ContractIQ ✨</div>
            </div>
            {[
              { feature: "Analysis Speed", manual: "3–8 hours", others: "30–90 min", ours: "3 minutes", oursBest: true },
              { feature: "Cost Per Contract", manual: "₹50,000", others: "₹15,000", ours: "₹500", oursBest: true },
              { feature: "Accuracy", manual: "65–70%", others: "72–75%", ours: "92%", oursBest: true },
              { feature: "Clause Types Detected", manual: "Manual", others: "8–10 types", ours: "15+ types", oursBest: true },
              { feature: "Plain-English Summary", manual: "❌", others: "❌", ours: "✅", oursBest: true },
              { feature: "India-Specific Law", manual: "✅", others: "❌", ours: "✅", oursBest: true },
              { feature: "Deviation Detection", manual: "Manual", others: "Basic", ours: "AI-Powered", oursBest: true },
              { feature: "Available 24/7", manual: "❌", others: "✅", ours: "✅", oursBest: false },
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-4 border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <div className="p-4 text-sm font-medium">{row.feature}</div>
                <div className="p-4 text-center text-sm text-muted-foreground">{row.manual}</div>
                <div className="p-4 text-center text-sm text-muted-foreground">{row.others}</div>
                <div className={`p-4 text-center text-sm font-semibold bg-primary/5 border-l border-primary/20 ${row.oursBest ? "text-primary" : "text-foreground"}`}>{row.ours}</div>
              </div>
            ))}
          </div>

          {/* ROI Calculator */}
          <div className="mt-8 grid md:grid-cols-3 gap-4">
            {[
              { label: "Annual Savings", value: "₹24.75 Lakhs", sub: "For 50 contracts/year", icon: "💰" },
              { label: "Time Recovered", value: "175+ Hours", sub: "Your team gets back", icon: "⏰" },
              { label: "Risk Prevented", value: "₹1–5 Cr", sub: "Potential loss avoided", icon: "🛡️" },
            ].map((item, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-5 text-center hover:border-primary/30 transition-all">
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="font-display text-2xl font-bold text-primary">{item.value}</div>
                <div className="font-semibold text-sm mt-1">{item.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
