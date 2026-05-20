import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Code2,
  Users,
  Sparkles,
  Terminal,
} from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";

export const HeroSection = () => {
  return (
    <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background py-10">

      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">

        {/* Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] bg-primary/20 rounded-full blur-[90px] mix-blend-screen opacity-30 animate-pulse" />

        <div
          className="absolute bottom-1/4 right-1/4 w-[520px] h-[520px] bg-highlight/20 rounded-full blur-[100px] mix-blend-screen opacity-30"
          style={{ animation: "pulse 8s infinite alternate" }}
        />

        <div className="absolute top-20 right-20 w-40 h-40 bg-primary/30 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="w-full max-w-7xl mx-auto relative z-10 px-4 md:px-6 flex flex-col items-center justify-center gap-16 text-center">

        {/* Copy Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center gap-4 max-w-3xl"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary w-fit text-sm font-semibold tracking-wide backdrop-blur-md">
            <Sparkles className="h-4 w-4" />
            <span>AI powered technical interview platform</span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-6xl xl:text-7xl font-black leading-tight tracking-tight">
            Prepare for <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-highlight">
              Your Next Interview
            </span>
          </h1>

          {/* Description */}
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-3xl">
            Practice real technical interviews with elite peers or adaptive AI.
            Solve coding challenges collaboratively, get instant feedback,
            and sharpen the skills top companies actually test.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4 w-full">
            <AuthModal>
              <Button
                size="lg"
                className="w-full sm:w-auto px-8 h-14 rounded-xl text-base font-bold shadow-lg shadow-primary/25 group transition-all hover:scale-[1.02]"
              >
                Start Practicing Free
                <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </AuthModal>

            <Button
              size="lg"
              variant="secondary"
              className="w-full sm:w-auto px-8 h-14 rounded-xl text-base font-bold backdrop-blur-sm"
            >
              Explore Platform
            </Button>
          </div>

          {/* Trust Signals */}
          <div className="flex flex-wrap justify-center gap-6 pt-6 text-sm text-muted-foreground">
            <span>FAANG-style interviews</span>
            <span>Real-time collaboration</span>
            <span>AI evaluation</span>
            <span>System design practice</span>
          </div>
        </motion.div>

        {/* IDE Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          className="relative hidden md:block w-full max-w-4xl"
        >
          {/* Main Window */}
          <div className="relative rounded-2xl border border-border/50 bg-background/70 backdrop-blur-2xl shadow-2xl overflow-hidden flex flex-col">

            {/* Header */}
            <div className="h-12 border-b border-border/50 bg-muted/20 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>

              <div className="mx-auto flex items-center gap-2 px-3 py-1 rounded-md bg-background/50 text-xs font-mono text-muted-foreground">
                <Terminal className="h-3 w-3" />
                main.ts
              </div>
            </div>

            {/* IDE Content */}
            <div className="p-6 font-mono text-sm overflow-hidden min-h-[320px]">
              <div className="flex items-start">

                {/* Line Numbers */}
                <div className="flex flex-col pr-6 text-muted-foreground/30 select-none leading-7 text-right">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span key={i}>{i + 1}</span>
                  ))}
                </div>

                {/* Code Area */}
                <div className="flex-1 leading-7 text-left">

                  {/* Line 1 */}
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "fit-content" }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{
                      duration: 2,
                      ease: "easeInOut",
                    }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    <span className="text-blue-400">function</span>{" "}
                    <span className="text-yellow-200">twoSum</span>
                    (nums:{" "}
                    <span className="text-green-400">number</span>[], target:{" "}
                    <span className="text-green-400">number</span>) {"{"}
                  </motion.div>

                  <div className="pl-8">

                    {/* Line 2 */}
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "fit-content" }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: 1.5,
                        delay: 2,
                        ease: "easeInOut",
                      }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      <span className="text-blue-400">const</span> map ={" "}
                      <span className="text-blue-400">new</span>{" "}
                      <span className="text-yellow-700 dark:text-yellow-50">
                        Map
                      </span>();
                    </motion.div>

                    {/* Line 3 */}
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "fit-content" }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: 1.5,
                        delay: 3.5,
                        ease: "easeInOut",
                      }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      <span className="text-blue-400">for</span> (
                      <span className="text-blue-400">let</span> i = 0; i &lt;
                      nums.length; i++) {"{"}
                    </motion.div>

                    <div className="pl-8">

                      {/* Line 4 */}
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "fit-content" }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{
                          duration: 1.2,
                          delay: 5,
                          ease: "easeInOut",
                        }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        <span className="text-blue-400">const</span> diff =
                        target - nums[i];
                      </motion.div>

                      {/* Line 5 */}
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "fit-content" }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{
                          duration: 1.2,
                          delay: 6,
                          ease: "easeInOut",
                        }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        <span className="text-blue-400">if</span> (map.has(diff)) {"{"}
                      </motion.div>

                      {/* Line 6 */}
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "fit-content" }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{
                          duration: 1,
                          delay: 7,
                          ease: "easeInOut",
                        }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        <span className="text-blue-400">return</span>{" "}
                        [map.get(diff), i];
                      </motion.div>
                    </div>

                    {/* Line 7 */}
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "fit-content" }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: 0.8,
                        delay: 8,
                        ease: "easeInOut",
                      }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {"}"}
                    </motion.div>

                    {/* Line 8 */}
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "fit-content" }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: 0.8,
                        delay: 8.5,
                        ease: "easeInOut",
                      }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      map.set(nums[i], i);
                    </motion.div>
                  </div>

                  {/* Line 9 */}
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "fit-content" }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{
                      duration: 0.8,
                      delay: 9,
                      ease: "easeInOut",
                    }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {"}"}
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Card 1 */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-8 -top-8 bg-background/70 backdrop-blur-2xl border border-border/50 p-3 rounded-xl shadow-xl flex items-center gap-3"
          >
            <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center">
              <Users className="size-4 text-primary" />
            </div>

            <div className="justify-center">
              <p className="text-xs font-bold">Peer Found</p>
              <p className="text-xs text-muted-foreground">Google SWE</p>
            </div>
          </motion.div>

          {/* Floating Card 2 */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
            className="absolute -left-12 bottom-12 bg-background/70 backdrop-blur-2xl border border-border/50 p-3 rounded-xl shadow-xl flex items-center gap-3"
          >
            <div className="size-8 rounded-full bg-highlight/20 flex items-center justify-center">
              <Code2 className="size-4 text-highlight" />
            </div>

            <div className="justify-center">
              <p className="text-xs font-bold">AI Feedback</p>
              <p className="text-xs text-muted-foreground">
                Optimized O(N) Time
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};