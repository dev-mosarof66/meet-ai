import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useGetMockTestByIdQuery, useStartMockTestSessionMutation } from "@/store/mockTestsApi";
import { useGetProblemsQuery } from "@/store/problemsApi";
import { AppHeader } from "@/components/common/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Clock,
  Trophy,
  Layers,
  AlertCircle,
  HelpCircle,
  Play,
  Monitor,
  ShieldAlert,
  ClipboardList
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function MockTestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [simulationStarted, setSimulationStarted] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isFullscreenEnabled, setIsFullscreenEnabled] = useState(false);

  // Fetch mock test from backend
  const { data: testResponse, isLoading: isLoadingTest, error: testError } = useGetMockTestByIdQuery(id || "");
  const test = testResponse?.data;

  const [startMockTestSession] = useStartMockTestSessionMutation();
  const [isStrikesExhausted, setIsStrikesExhausted] = useState(false);

  useEffect(() => {
    if (id) {
      startMockTestSession(id)
        .unwrap()
        .then((res: any) => {
          if (res.success && res.data) {
            if (res.data.strikes <= 0) {
              setIsStrikesExhausted(true);
              toast.error("You have exhausted all your strikes. You cannot start this mock test.");
            }
          }
        })
        .catch(err => {
          console.error("Error loading session validation status:", err);
          if (err?.status === 403) {
            setIsStrikesExhausted(true);
            toast.error("You have exhausted all your strikes. You cannot start this mock test.");
          }
        });
    }
  }, [id, startMockTestSession]);

  // Fetch problems list to resolve and display included questions
  const { data: problemsResponse, isLoading: isLoadingProblems } = useGetProblemsQuery({ limit: 100 });
  const problemsList = problemsResponse?.data || [];

  // Match test problems
  const matchedProblems = test ? problemsList.filter(p => {
    // If the test has custom problems list saved, match by id
    if (test.problems && test.problems.length > 0) {
      return (test.problems as any).includes(p.id);
    }
    // Fallback: Dynamically filter problems matching category & difficulty for premium preview
    return p.category === test.category && p.difficulty === test.difficulty;
  }).slice(0, test.questions) : [];

  const handleStartSimulation = () => {
    if (!isFullscreenEnabled) {
      toast.error("Strict Mode (Fullscreen) is required to start this assessment!.");
      return;
    }

    const element = document.documentElement;
    if (element.requestFullscreen) {
      element.requestFullscreen()
        .then(() => {
          setSimulationStarted(true);
          let count = 3;
          const interval = setInterval(() => {
            count -= 1;
            setCountdown(count);
            if (count === 0) {
              clearInterval(interval);
              // Start simulation: navigate to secure arena
              if (matchedProblems.length > 0 && test) {
                toast.success("Assessment Started! Good luck!");
                navigate(`/mock-tests/arena/${test.id}`);
              } else {
                toast.error("No problems found in this test layout.");
                setSimulationStarted(false);
                setCountdown(3);
              }
            }
          }, 1000);
        })
        .catch((err) => {
          console.error("Fullscreen request failed:", err);
          toast.error("Fullscreen authorization is mandatory to enter the secure proctor arena.");
        });
    } else {
      toast.error("Your browser does not support fullscreen proctoring.");
    }
  };

  if (isLoadingTest || isLoadingProblems) {
    return (
      <div className="relative min-h-screen flex items-center justify-center">
        <div className="absolute inset-0 bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
        <div className="space-y-4 text-center">
          <div className="size-12 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Loading assessment matrix...</p>
        </div>
      </div>
    );
  }

  if (testError || !test) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-6 max-w-sm">
          <div className="size-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto border border-destructive/20 shadow-xl">
            <AlertCircle className="size-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black tracking-tight">Assessment not found</h3>
            <p className="text-muted-foreground text-xs font-medium">The mock test you requested does not exist or may have been removed.</p>
          </div>
          <Button
            onClick={() => navigate("/mock-tests")}
            className="rounded-xl px-5 bg-muted text-foreground hover:bg-muted/80 font-black text-xs uppercase tracking-widest cursor-pointer"
          >
            Back to Assessment Bank
          </Button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative min-h-screen"
    >
      {/* Decorative Blur Blobs */}
      <div className="absolute top-0 right-0 -z-10 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 -z-10 w-[400px] h-[400px] bg-brand-blue/5 rounded-full blur-[120px] pointer-events-none" />

      {/* App Header (Shows Title & Host/Company) */}
      <AppHeader
        title={test.title}
        subtitle={`${test.company} • Timed Assessment Matrix`}
      />

      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
        {/* CARD 1: Key Metadata Metrics (No Title / Host because they are on Header) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="border-border/40 bg-background/40 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="absolute inset-0 bg-linear-to-r from-primary/5 to-transparent pointer-events-none" />
            <CardContent className="p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-border/20">

                {/* 1. Duration Column */}
                <div className="flex items-center gap-4 py-2 md:py-0 md:px-4">
                  <div className="size-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <Clock className="size-6 text-primary" />
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground block">Session Duration</span>
                    <p className="text-lg font-black tracking-tight mt-0.5">{test.duration}</p>
                  </div>
                </div>

                {/* 2. Problems Count Column */}
                <div className="flex items-center gap-4 pt-4 md:pt-0 md:px-6">
                  <div className="size-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
                    <Layers className="size-6 text-orange-500" />
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground block">Total Challenges</span>
                    <p className="text-lg font-black tracking-tight mt-0.5">{test.questions} Problems</p>
                  </div>
                </div>

                {/* 3. Difficulty Level Column */}
                <div className="flex items-center gap-4 pt-4 md:pt-0 md:px-6">
                  <div className="size-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0">
                    <Trophy className="size-6 text-green-500" />
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground block">Difficulty Target</span>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-black text-[9px] px-2.5 py-0.5 rounded-lg uppercase tracking-widest border shrink-0 mt-1",
                        test.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
                        test.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
                        test.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
                      )}
                    >
                      {test.difficulty}
                    </Badge>
                  </div>
                </div>

              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* CARD 2: Instructions, Rules & Full Screen Protocol Switch */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-border/40 bg-background/40 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl relative">
            <CardContent className="p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                  <ShieldAlert className="size-5 text-orange-500" />
                </div>
                <h4 className="font-black text-sm uppercase tracking-wider">Assessment Rules & Protocols</h4>
              </div>

              {/* Bulleted protocols list */}
              <ul className="text-xs text-muted-foreground/80 space-y-3 font-medium pl-4 list-disc leading-relaxed">
                <li><strong>Sandbox Compiler Constraints</strong>: Your solutions are executed inside a secure sandboxed environment. Javascript, Python, and C++ are fully supported.</li>
                <li><strong>Time Window Integrity</strong>: The timer starts immediately upon clicking launch. Exiting or reloading the browser does not pause the ticking timeline.</li>
                <li><strong>Plagiarism & Navigation Lock</strong>: If Fullscreen mode is bypassed or minimized, the system triggers absolute event logs to secure simulation index benchmarks.</li>
                <li><strong>Fullscreen Mode Mandatory</strong>: Entering and maintaining HTML5 Fullscreen mode is strictly required to begin and sustain the secure simulation workspace.</li>
              </ul>

              <hr className="border-border/40" />

              {/* Fullscreen permission switch row */}
              <div className="flex items-start md:items-center justify-between gap-4 p-4 rounded-xl border border-border/20 bg-muted/10">
                <div className="flex gap-3 min-w-0">
                  <Monitor className="size-5 text-primary shrink-0 mt-0.5 md:mt-0" />
                  <div className="space-y-0.5">
                    <Label htmlFor="fullscreen-switch" className="text-xs font-black uppercase tracking-wider cursor-pointer">
                      Enable Strict Mode (Fullscreen)
                    </Label>
                    <p className="text-[10px] text-muted-foreground/80 font-bold uppercase tracking-tight leading-normal">
                      Locks window focus to prevent opening other tabs. Standard HTML5 Fullscreen validation protocol.
                    </p>
                  </div>
                </div>
                <Switch
                  id="fullscreen-switch"
                  checked={isFullscreenEnabled}
                  onCheckedChange={setIsFullscreenEnabled}
                  className="cursor-pointer"
                />
              </div>

            </CardContent>
          </Card>
        </motion.div>

        {/* CARD 3: Included Challenges Syllabus & Start Trigger Button */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="border-border/40 bg-background/40 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl relative">
            <CardContent className="p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                  <ClipboardList className="size-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-black text-sm uppercase tracking-wider">Assessment Syllabus</h4>
                  <p className="text-[10px] text-muted-foreground/80 font-bold uppercase tracking-tight mt-0.5">
                    Challenges included in this simulation outline
                  </p>
                </div>
              </div>

              {/* Mapped Challenges Syllabus */}
              <div className="space-y-3">
                {matchedProblems.length === 0 ? (
                  <div className="text-center py-8 space-y-3">
                    <HelpCircle className="size-8 text-muted-foreground/30 mx-auto" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">No problems linked to layout</span>
                  </div>
                ) : (
                  matchedProblems.map((prob, idx) => (
                    <div
                      key={prob.id}
                      className="group cursor-pointer p-4 rounded-xl border border-border/20 bg-background/30 hover:border-primary/45 hover:bg-primary/5 hover:scale-[1.005] transition-all duration-300 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Index Label */}
                        <div className="size-8 rounded-lg bg-muted/40 border border-border/40 flex items-center justify-center font-black text-xs text-muted-foreground group-hover:border-primary/20 group-hover:text-primary transition-all duration-300">
                          {idx + 1}
                        </div>
                        {/* Title Info */}
                        <div className="min-w-0">
                          <h5 className="text-xs font-black group-hover:text-primary transition-colors truncate">
                            {prob.title}
                          </h5>
                          <span className="text-[9px] text-muted-foreground/60 font-black uppercase tracking-widest block mt-0.5">
                            {prob.category} • Success: {prob.acceptance}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <Badge
                          variant="outline"
                          className={cn(
                            "font-black text-[9px] px-2 py-0.5 rounded-lg uppercase tracking-widest border",
                            prob.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
                            prob.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
                            prob.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
                          )}
                        >
                          {prob.difficulty}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Start Test Button (positioned directly below the syllabus inside card 3) */}
              <div className="pt-4 w-full flex items-center justify-center">
                <Button
                  onClick={handleStartSimulation}
                  disabled={!isFullscreenEnabled || isStrikesExhausted}
                  className={cn(
                    "w-96 rounded-xl font-black text-xs uppercase tracking-widest cursor-pointer h-12 flex items-center justify-center gap-2 shadow-lg transition-all",
                    (isFullscreenEnabled && !isStrikesExhausted)
                      ? "bg-primary hover:scale-[1.01] active:scale-[0.99] shadow-primary/20 text-white"
                      : "bg-muted text-muted-foreground cursor-not-allowed opacity-50 shadow-none"
                  )}
                >
                  <Play size={13} className="fill-current" /> Start Assessment
                </Button>
              </div>

            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Premium Start Countdown Screen Animation Overlay */}
      <AnimatePresence>
        {simulationStarted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-2xl flex flex-col items-center justify-center text-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="space-y-6"
            >
              <div className="text-sm font-black uppercase tracking-widest text-primary">Entering Arena...</div>
              <h2 className="text-8xl md:text-9xl font-black text-foreground tracking-tighter">
                {countdown}
              </h2>
              <div className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                Prepare your workspace. Do not refresh or exit.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
