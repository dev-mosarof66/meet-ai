import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Choose your format",
    description: "Select between an AI-driven session or a peer-to-peer match based on your target role and experience level.",
  },
  {
    number: "02",
    title: "Solve & communicate",
    description: "Jump into our collaborative IDE. Write code, explain your thought process, and tackle follow-up questions.",
  },
  {
    number: "03",
    title: "Review & improve",
    description: "Get a detailed breakdown of your performance, including time complexity analysis and behavioral feedback.",
  },
];

export const HowItWorksSection = () => {
  return (
    <section className="relative py-24 bg-muted/10 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Side - Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-6"
          >
            <h2 className="text-3xl md:text-5xl font-black tracking-tight">
              From practice to offer in <span className="text-primary">three steps.</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl">
              Stop grinding LeetCode in isolation. Simulate the real interview environment and build the confidence you need to pass.
            </p>

            <div className="flex flex-col gap-8 mt-8">
              {steps.map((step, index) => (
                <div key={index} className="flex gap-6 relative">
                  {/* Connector Line */}
                  {index !== steps.length - 1 && (
                    <div className="absolute left-6 top-14 -bottom-8 w-px bg-border/50" />
                  )}
                  
                  <div className="relative z-10 shrink-0 w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-sm backdrop-blur-sm">
                    {step.number}
                  </div>
                  
                  <div className="flex flex-col gap-2 pt-2">
                    <h3 className="text-xl font-bold">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Side - Visual */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative aspect-square rounded-full border border-border/40 bg-background/50 flex items-center justify-center p-8 backdrop-blur-sm">
              {/* Inner Circle */}
              <div className="absolute inset-8 rounded-full border border-primary/20 bg-primary/5 animate-[spin_60s_linear_infinite]" />
              
              <div className="relative z-10 flex flex-col gap-4 w-full max-w-sm mx-auto bg-background border border-border/50 p-6 rounded-2xl shadow-xl">
                <div className="flex items-center gap-3 border-b border-border/50 pb-4">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Session Complete</p>
                    <p className="text-xs text-muted-foreground">System Design & Algo</p>
                  </div>
                </div>
                
                <div className="flex flex-col gap-3 py-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Code Quality</span>
                    <span className="font-bold text-green-500">Strong Hire</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div className="w-[90%] h-full bg-green-500 rounded-full" />
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Communication</span>
                    <span className="font-bold text-primary">Hire</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div className="w-[75%] h-full bg-primary rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
