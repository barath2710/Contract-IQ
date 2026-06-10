import { Upload, Cpu, FileSearch, Download } from "lucide-react";

const steps = [
  {
    step: 1,
    icon: Upload,
    title: "Upload Contract",
    description: "Drag and drop your PDF or DOCX file. We support contracts up to 80 pages with images and scanned documents.",
  },
  {
    step: 2,
    icon: Cpu,
    title: "AI Processing",
    description: "Our Legal-BERT model extracts text, identifies clauses, and analyzes each section for risks and deviations.",
  },
  {
    step: 3,
    icon: FileSearch,
    title: "Review Results",
    description: "Explore extracted clauses, view risk scores, and read plain-English summaries on an interactive dashboard.",
  },
  {
    step: 4,
    icon: Download,
    title: "Export Report",
    description: "Download a comprehensive PDF or Excel report. Share with stakeholders or archive for compliance.",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Cpu className="w-4 h-4" />
            Simple Process
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            How ContractIQ{" "}
            <span className="text-gradient">works</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Four simple steps from contract upload to actionable insights. No legal expertise required.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div
              key={step.step}
              className="relative animate-slide-up"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-px bg-gradient-to-r from-border to-transparent z-0" />
              )}

              <div className="relative bg-card rounded-2xl p-6 border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
                {/* Step Number */}
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-gradient-hero flex items-center justify-center text-primary-foreground font-bold text-sm shadow-lg">
                  {step.step}
                </div>

                {/* Icon */}
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                  <step.icon className="w-7 h-7 text-primary" />
                </div>

                {/* Content */}
                <h3 className="font-display text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <p className="text-muted-foreground mb-4">
            Ready to revolutionize your contract review process?
          </p>
          <a href="/signup" className="inline-flex items-center gap-2 bg-gradient-hero text-primary-foreground px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-glow hover:scale-[1.02] transition-all">
            Start Your Free Trial
          </a>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
