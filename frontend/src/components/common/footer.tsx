import { Link } from "react-router";
import { Bot, Mail, MapPin, Phone } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { FaTwitter, FaGithub, FaDiscord, FaLinkedin } from "react-icons/fa";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t bg-background pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand Column */}
          <div className="flex flex-col gap-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-sm text-primary-foreground">
                <Bot className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                MeetAI
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              The ultimate peer-to-peer interview platform. Practice with peers, 
              get AI-driven feedback, and land your dream technical role.
            </p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-primary transition-colors">
                <FaGithub className="h-4 w-4" />
                <span className="sr-only">GitHub</span>
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-primary transition-colors">
                <FaTwitter className="h-4 w-4" />
                <span className="sr-only">Twitter</span>
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-primary transition-colors">
                <FaDiscord className="h-4 w-4" />
                <span className="sr-only">Discord</span>
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-primary transition-colors">
                <FaLinkedin className="h-4 w-4" />
                <span className="sr-only">LinkedIn</span>
              </Button>
            </div>
          </div>

          {/* Platform Column */}
          <div className="flex flex-col gap-6">
            <h4 className="text-sm font-semibold text-foreground">Platform</h4>
            <nav className="flex flex-col gap-3">
              <Link to="/features/ai-interviewer" className="text-sm text-muted-foreground hover:text-primary transition-colors">AI Interviewer</Link>
              <Link to="/features/peer-matching" className="text-sm text-muted-foreground hover:text-primary transition-colors">Peer Matching</Link>
              <Link to="/features/code-editor" className="text-sm text-muted-foreground hover:text-primary transition-colors">Collaborative IDE</Link>
              <Link to="/problems" className="text-sm text-muted-foreground hover:text-primary transition-colors">Problem Bank</Link>
            </nav>
          </div>

          {/* Company Column */}
          <div className="flex flex-col gap-6">
            <h4 className="text-sm font-semibold text-foreground">Company</h4>
            <nav className="flex flex-col gap-3">
              <Link to="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About Us</Link>
              <Link to="/pricing" className="text-sm text-muted-foreground hover:text-primary transition-colors">Pricing</Link>
              <Link to="/careers" className="text-sm text-muted-foreground hover:text-primary transition-colors">Careers</Link>
              <Link to="/blog" className="text-sm text-muted-foreground hover:text-primary transition-colors">Blog</Link>
            </nav>
          </div>

          {/* Support Column */}
          <div className="flex flex-col gap-6">
            <h4 className="text-sm font-semibold text-foreground">Support</h4>
            <nav className="flex flex-col gap-3">
              <Link to="/faq" className="text-sm text-muted-foreground hover:text-primary transition-colors">FAQ</Link>
              <Link to="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact Us</Link>
              <Link to="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link>
            </nav>
          </div>

          {/* Contact Column */}
          <div className="flex flex-col gap-6">
            <h4 className="text-sm font-semibold text-foreground">Get in touch</h4>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Mail className="h-4 w-4 text-primary" />
                <span>hello@meetai.io</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span>San Francisco, CA 94103</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone className="h-4 w-4 text-primary" />
                <span>+1 (555) 000-0000</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8">
          <div className="text-sm text-muted-foreground">
            © {currentYear} MeetAI. All rights reserved.
          </div>
          <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link to="/terms" className="hover:text-primary transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;