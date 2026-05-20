import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";

export const CtaSection = () => {
  return (
    <section className="relative py-32 bg-background overflow-hidden border-t border-border/40">
      {/* Background Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/20 rounded-full blur-[120px] mix-blend-screen opacity-50 pointer-events-none" />

      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center"
        >
          <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-tight">
            Ready to ace your <br /> next interview?
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Join thousands of developers who are practicing, improving, and landing offers at top tech companies.
          </p>
          <AuthModal>
            <Button size="lg" className="px-10 h-14 rounded-xl text-lg font-bold shadow-xl shadow-primary/25 group transition-all hover:scale-105">
              Start Practicing Free
              <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </AuthModal>
          <p className="text-sm text-muted-foreground mt-6">
            No credit card required. Free tier available forever.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
