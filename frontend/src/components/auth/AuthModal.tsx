import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Loader2 } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { GiThunderball } from "react-icons/gi";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface AuthModalProps {
  children: React.ReactNode;
}

export function AuthModal({ children }: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const { error } = await authClient.signIn.magicLink({
      email,
      callbackURL: window.location.origin + '/problems',
    });

    setIsLoading(false);

    console.log(error)

    if (error) {
      toast.error(error.message || "Something went wrong. Please try again.");
    } else {
      toast.success("Magic link sent! Check your inbox.");
    }
  };

  const handleGoogleLogin = async () => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: window.location.origin + '/problems',
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] overflow-hidden bg-background/90 backdrop-blur-2xl border-border/50 p-8 shadow-2xl">
        {/* Aesthetic Background Orbs */}
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[80px] mix-blend-screen pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-highlight/10 rounded-full blur-[80px] mix-blend-screen pointer-events-none translate-y-1/2 -translate-x-1/3" />
        
        <DialogHeader className="flex flex-col items-center justify-center text-center pb-4 space-y-4">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
            <GiThunderball className="h-8 w-8 text-primary" />
          </div>
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black tracking-tight">Join MeetAI</DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">
              Sign in or create an account to start practicing.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 relative z-10 mt-2">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="sr-only">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@example.com" 
                  className="pl-10 h-12 bg-muted/30 border-border/50 focus-visible:ring-primary/50 text-base"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button type="submit" className="h-12 font-bold w-full text-base" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Sending Magic Link" : "Continue with Email"}
            </Button>
          </form>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50" />
            </div>
            <div className="relative flex justify-center text-xs uppercase font-semibold">
              <span className="bg-background px-3 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="h-12 w-full bg-background border-border/50 hover:bg-muted/30 font-bold text-base transition-colors"
            onClick={handleGoogleLogin}
          >
            <FcGoogle className="mr-2 h-5 w-5" />
            Google
          </Button>
        </div>
        
        <p className="text-center text-xs text-muted-foreground mt-6 relative z-10">
          By clicking continue, you agree to our <br/>
          <a href="#" className="underline underline-offset-2 hover:text-primary transition-colors">Terms of Service</a> and <a href="#" className="underline underline-offset-2 hover:text-primary transition-colors">Privacy Policy</a>.
        </p>
      </DialogContent>
    </Dialog>
  );
}
