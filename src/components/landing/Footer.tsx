import { Link } from "react-router-dom";
import { FileText, Twitter, Linkedin, Github, Mail } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display text-xl font-bold text-secondary-foreground">
                ContractIQ
              </span>
            </Link>
            <p className="text-secondary-foreground/70 text-sm mb-4">
              AI-powered contract analysis for modern legal teams. Built for Smart India Hackathon 2025.
            </p>
            <div className="flex gap-3">
              {[Twitter, Linkedin, Github].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-secondary-foreground/10 flex items-center justify-center hover:bg-secondary-foreground/20 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <li><a href="#features" className="hover:text-secondary-foreground transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-secondary-foreground transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">API Docs</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Changelog</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Security</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">GDPR</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-secondary-foreground/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-secondary-foreground/50">
            © 2025 ContractIQ. All rights reserved. Made in India 🇮🇳
          </p>
          <div className="flex items-center gap-2 text-sm text-secondary-foreground/50">
            <Mail className="w-4 h-4" />
            support@contractiq.ai
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
