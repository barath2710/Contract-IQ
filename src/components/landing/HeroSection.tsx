import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Shield, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";

const STATS = [
  { value: "92%", label: "AI Accuracy", sub: "vs 85% human" },
  { value: "3 min", label: "Per Contract", sub: "vs 4 hours" },
  { value: "₹500", label: "Per Analysis", sub: "vs ₹50,000" },
  { value: "15+", label: "Clause Types", sub: "detected" },
];

const TYPING_WORDS = [
  "Termination Clauses",
  "Indemnity Caps",
  "Liability Limits",
  "Payment Terms",
  "SLA Violations",
  "Force Majeure",
];

export default function HeroSection() {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const word = TYPING_WORDS[wordIndex];
    const speed = isDeleting ? 40 : 80;
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayed(word.slice(0, displayed.length + 1));
        if (displayed.length + 1 === word.length) {
          setTimeout(() => setIsDeleting(true), 1400);
        }
      } else {
        setDisplayed(word.slice(0, displayed.length - 1));
        if (displayed.length - 1 === 0) {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % TYPING_WORDS.length);
        }
      }
    }, speed);
    return () => clearTimeout(timeout);
  }, [displayed, isDeleting, wordIndex]);

  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Animated mesh background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-1/4 -right-32 w-[400px] h-[400px] bg-accent/15 rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(128,128,128,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(128,128,128,0.08)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
          <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
          AI-Powered Legal Tech • Trained on Indian Contract Act, 1872
        </motion.div>

        {/* Main headline */}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-4 max-w-4xl">
          Turn 4-Hour Legal{" "}
          <span className="relative inline-block">
            <span className="text-gradient">Reviews Into</span>
          </span>{" "}
          <span className="text-gradient">3-Minute AI Scans</span>
        </motion.h1>

        {/* Typing effect */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="text-lg md:text-xl text-muted-foreground mb-4 flex items-center gap-2 flex-wrap">
          Automatically detects{" "}
          <span className="inline-flex items-center font-semibold text-primary">
            {displayed}<span className="animate-pulse ml-0.5">|</span>
          </span>
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="text-muted-foreground max-w-2xl mb-8 text-base md:text-lg">
          Upload any contract PDF or DOCX. Our Legal-BERT AI extracts every clause,
          detects deviations from standard templates, and explains legal obligations
          in plain English — in under 3 minutes.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="flex flex-wrap gap-4 mb-12">
          <Link to="/signup">
            <Button variant="hero" size="xl">
              Start Free Analysis <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" size="xl">Sign In to Dashboard</Button>
          </Link>
        </motion.div>

        {/* Stats row */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16 max-w-3xl">
          {STATS.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className="bg-card/80 backdrop-blur border border-border rounded-xl p-4 text-center hover:border-primary/30 transition-all">
              <div className="font-display text-2xl md:text-3xl font-bold text-gradient">{stat.value}</div>
              <p className="text-sm font-medium mt-1">{stat.label}</p>
              <p className="text-xs text-muted-foreground">{stat.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Animated contract preview card */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8 }}
          className="max-w-2xl mx-auto relative">
          <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden animate-float">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">IT_Services_MSA_2024.pdf</p>
                  <p className="text-xs text-muted-foreground">Analysis complete • 2 min 47 sec</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-risk-high/10 text-risk-high">HIGH RISK</span>
            </div>
            <div className="p-4 space-y-2">
              {[
                { clause: "Termination Clause", risk: "high", summary: "90-day notice required — favors vendor" },
                { clause: "Indemnity Cap", risk: "high", summary: "Uncapped liability — critical risk" },
                { clause: "Payment Terms", risk: "medium", summary: "NET 60 days — above standard NET 30" },
                { clause: "Confidentiality", risk: "low", summary: "Standard mutual NDA terms" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.risk === "high" ? "bg-risk-high" : item.risk === "medium" ? "bg-risk-medium" : "bg-risk-low"}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.clause}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.summary}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
              <span>⏱ Saved 3h 47min</span>
              <span>Powered by Legal-BERT AI</span>
            </div>
          </div>

          {/* Floating badge */}
          <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 }}
            className="absolute -top-3 -right-3 bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
            <Shield className="w-3 h-3 inline mr-1" /> 92% Accuracy
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
          className="flex flex-col items-center mt-12 text-muted-foreground">
          <span className="text-xs mb-2">Scroll to explore</span>
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </motion.div>
      </div>
    </section>
  );
}
