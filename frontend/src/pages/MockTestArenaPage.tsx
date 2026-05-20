import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import {
  useGetMockTestByIdQuery,
  useStartMockTestSessionMutation,
  useSyncMockTestSessionMutation,
  useSubmitMockTestSessionMutation
} from "@/store/mockTestsApi";
import { useGetProblemsQuery } from "@/store/problemsApi";
import { useTheme } from "@/components/theme-provider";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Editor from "@monaco-editor/react";
import {
  Play,
  Code2,
  Terminal,
  Trophy,
  Timer,
  AlertTriangle,
  ChevronRight,
  Maximize2,
  FileText,
  RotateCw,
  LogOut,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function MockTestArenaPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [resolvedTheme, setResolvedTheme] = useState<"vs-dark" | "light">("vs-dark");

  useEffect(() => {
    const isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setResolvedTheme(isDark ? "vs-dark" : "light");

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => {
        setResolvedTheme(mediaQuery.matches ? "vs-dark" : "light");
      };
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [theme]);

  // Core States
  const [activeProblemIndex, setActiveProblemIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [editorCode, setEditorCode] = useState("");
  const [terminalOutput, setTerminalOutput] = useState<string[]>(["Terminal initialized. Write code and click 'Run Test Cases'."]);
  const [isRunning, setIsRunning] = useState(false);
  const [testResultPassed, setTestResultPassed] = useState<boolean | null>(null);

  // Security/Proctoring States
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [strikes, setStrikes] = useState(0);
  const [fullscreenCounter, setFullscreenCounter] = useState(5);

  // Timer States
  const [timeRemaining, setTimeRemaining] = useState(5400); // 90 mins in seconds (default fallback)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // RTK Session Mutation Handles
  const [startSession, { isLoading: isLoadingSession }] = useStartMockTestSessionMutation();
  const [syncSession, { isLoading: isLoadingSync }] = useSyncMockTestSessionMutation();
  const [submitSession, { isLoading: isLoadingSubmit }] = useSubmitMockTestSessionMutation();

  const [session, setSession] = useState<any>(null);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showStrikesExhaustedModal, setShowStrikesExhaustedModal] = useState(false);

  // Fetch Mock Test Layout
  const { data: testResponse, isLoading: isLoadingTest, error: testError } = useGetMockTestByIdQuery(id || "");
  const test = testResponse?.data;

  // Fetch Problems
  const { data: problemsResponse, isLoading: isLoadingProblems } = useGetProblemsQuery({ limit: 100 });
  const problemsList = problemsResponse?.data || [];

  // Match test problems
  const matchedProblems = test ? problemsList.filter(p => {
    if (test.problems && test.problems.length > 0) {
      return (test.problems as any).includes(p.id);
    }
    return p.category === test.category && p.difficulty === test.difficulty;
  }).slice(0, test.questions) : [];

  const activeProblem = matchedProblems[activeProblemIndex];

  // Initialize or Recover Database Session
  useEffect(() => {
    if (id) {
      startSession(id)
        .unwrap()
        .then((res: any) => {
          if (res.success && res.data) {
            setSession(res.data);
            setTimeRemaining(res.data.timeRemaining);
            setStrikes(res.data.strikes);
            if (res.data.strikes <= 0) {
              setShowStrikesExhaustedModal(true);
            }
          }
        })
        .catch((err: any) => {
          if (err?.status === 403) {
            setShowStrikesExhaustedModal(true);
            setStrikes(0);
          } else {
            toast.error("Failed to start or recover secure proctoring session.");
          }
          console.error(err);
        });
    }
  }, [id, startSession]);



  // Secure Proctoring Loop: Block keypresses and right-clicks
  useEffect(() => {
    const blockShortcuts = (e: KeyboardEvent) => {
      if (e.key === "F12") {
        e.preventDefault();
        toast.error("Developer Tools are restricted during assessment.");
      }
      if (e.ctrlKey && e.shiftKey && e.key === "I") {
        e.preventDefault();
      }
      if (e.ctrlKey && (e.key === "c" || e.key === "v" || e.key === "u")) {
        e.preventDefault();
        toast.error("Copy-paste and viewing source code are disabled.");
      }
    };

    const blockContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      toast.error("Context inspect menu is restricted.");
    };

    window.addEventListener("keydown", blockShortcuts);
    window.addEventListener("contextmenu", blockContextMenu);
    return () => {
      window.removeEventListener("keydown", blockShortcuts);
      window.removeEventListener("contextmenu", blockContextMenu);
    };
  }, []);

  // Secure Proctoring: Visibility/Focus Switch strikes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && session) {
        syncSession({
          sessionId: session.id,
          body: {
            timeRemaining
          }
        })
          .unwrap()
          .then((res: any) => {
            if (res.success && res.data) {
              const remaining = res.data.strikes;
              setStrikes(remaining);
              if (remaining <= 0) {
                setShowStrikesExhaustedModal(true);
                triggerAutoSubmit("Proctor Violation: Excessive tab switching.");
              } else {
                toast.error(`Security Warning! Tab switch detected. Remaining Strikes: ${remaining}`);
              }
            }
          })
          .catch((err) => {
            console.error("Failed to sync strikes on visibility change:", err);
          });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [session, timeRemaining, syncSession]);

  // Secure Proctoring: Fullscreen Checker
  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);

      if (!active) {
        setFullscreenCounter(5);
        toast.error("Proctoring Protocol Broken: Fullscreen exited!", { duration: 5000 });
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);



  // Main countdown test timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          triggerAutoSubmit("Time Expired");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [session]);

  // Load and recover draft solutions from Database/LocalStorage
  useEffect(() => {
    if (activeProblem && session) {
      // 1. Attempt to restore from DB session
      const dbSaved = session.savedCode?.[activeProblem.id];
      if (dbSaved && dbSaved.language === selectedLanguage) {
        setEditorCode(dbSaved.code);
      } else {
        // 2. Try localStorage draft cache
        const savedCode = localStorage.getItem(`arena_${id}_${activeProblem.id}_${selectedLanguage}`);
        if (savedCode) {
          setEditorCode(savedCode);
        } else {
          // 3. Fallback to default starter templates
          const defaultTemplate = activeProblem.starterCode?.find(
            (s: any) => s.language === selectedLanguage
          )?.code || `// Write your ${selectedLanguage} solution here\n`;
          setEditorCode(defaultTemplate);
        }
      }
      // Reset terminal outputs
      setTerminalOutput([`Loaded workspace for task: ${activeProblem.title}`]);
      setTestResultPassed(null);
    }
  }, [activeProblem, selectedLanguage, session]);

  // Autosave current progress
  const handleEditorChange = (value: string | undefined) => {
    const code = value || "";
    setEditorCode(code);
    if (activeProblem) {
      localStorage.setItem(`arena_${id}_${activeProblem.id}_${selectedLanguage}`, code);
    }
  };

  const reEnterFullscreen = () => {
    const element = document.documentElement;
    element.requestFullscreen()
      .then(() => setIsFullscreen(true))
      .catch(() => toast.error("Could not activate fullscreen. Allow permissions in address bar."));
  };

  const handleSaveAndProceed = async () => {
    if (!activeProblem || !session) return;

    // 1. Write progress locally
    localStorage.setItem(`arena_${id}_${activeProblem.id}_${selectedLanguage}`, editorCode);

    // 2. Sync to secure database
    try {
      const syncBody = {
        savedCode: {
          [activeProblem.id]: {
            language: selectedLanguage,
            code: editorCode
          }
        },
        timeRemaining,
      };

      const res = await syncSession({
        sessionId: session.id,
        body: syncBody
      }).unwrap();

      if (res.success && res.data) {
        setSession(res.data);
      }
      toast.success("Progress successfully saved & synced to secure database!");
    } catch (err) {
      console.error(err);
      toast.error("Database sync failed. Solution saved to local cache.");
    }

    // 3. Switch to next problem
    if (activeProblemIndex < matchedProblems.length - 1) {
      setActiveProblemIndex(prev => prev + 1);
      toast.info(`Moved to Task ${activeProblemIndex + 2}`);
    } else {
      toast.success("You have reached the final task! Click 'Submit' in the secure top header to complete your exam.");
    }
  };

  const triggerAutoSubmit = async (reason = "Assessment Closed") => {
    if (!session) return;

    try {
      // 1. Submit final solutions to database
      await submitSession({
        sessionId: session.id,
        body: {
          savedCode: {
            [activeProblem.id]: {
              language: selectedLanguage,
              code: editorCode
            }
          },
          timeRemaining,
          status: "submitted"
        }
      }).unwrap();

      toast.success(`Assessment Submitted: ${reason}`);
      setShowSubmitModal(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit final solutions to database.");
    }

    // 2. Clear all listeners and local storage drafts
    matchedProblems.forEach(p => {
      localStorage.removeItem(`arena_${id}_${p.id}_javascript`);
      localStorage.removeItem(`arena_${id}_${p.id}_python`);
      localStorage.removeItem(`arena_${id}_${p.id}_cpp`);
    });
    localStorage.removeItem(`arena_${id}_active`);

    // 3. Exit fullscreen
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => { });
    }

  };

  const handleQuitAssessment = async () => {
    if (!session) return;

    try {
      await syncSession({
        sessionId: session.id,
        body: {
          savedCode: {
            [activeProblem.id]: {
              language: selectedLanguage,
              code: editorCode
            }
          },
          timeRemaining,
          status: "ongoing"
        }
      }).unwrap();

      toast.success("Progress saved. Assessment paused.");
      setShowQuitModal(false);

      // Clear local storage drafts
      matchedProblems.forEach(p => {
        localStorage.removeItem(`arena_${id}_${p.id}_javascript`);
        localStorage.removeItem(`arena_${id}_${p.id}_python`);
        localStorage.removeItem(`arena_${id}_${p.id}_cpp`);
      });
      localStorage.removeItem(`arena_${id}_active`);

      // Exit fullscreen
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => { });
      }

      navigate("/mock-tests", { replace: true });
    } catch (err) {
      console.error(err);
      toast.error("Failed to sync secure state on exit.");
    }
  };

  // Countdown timer for fullscreen warning escape (Esc key)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (!isFullscreen && session) {
      interval = setInterval(() => {
        setFullscreenCounter(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            handleQuitAssessment();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isFullscreen, session, activeProblem, selectedLanguage, editorCode, timeRemaining]);

  const handleSubmitAssessment = () => {
    setShowSubmitModal(true);
  };

  const handleRunCode = () => {
    setIsRunning(true);
    setTerminalOutput(prev => [...prev, "Running compilation...", "Injecting sandboxed test cases..."]);

    setTimeout(() => {
      setIsRunning(false);
      const isCorrect = Math.random() > 0.35; // Mock evaluation
      setTestResultPassed(isCorrect);

      if (isCorrect) {
        setTerminalOutput(prev => [
          ...prev,
          "✔ Compilation Successful.",
          "✔ Test Case 1 Passed. [Input: Sample]",
          "✔ Test Case 2 Passed. [Input: Boundary Limit]",
          "🎉 All Sample Cases Passed!",
        ]);
        toast.success("Success! All sample test cases passed.");
      } else {
        setTerminalOutput(prev => [
          ...prev,
          "✔ Compilation Successful.",
          "❌ Test Case 1 Failed. [Input: Boundary Check]",
          "Expected: Output matches requirements.",
          "Actual: Null or incorrect recurrence result.",
        ]);
        toast.error("Compilation failed: Some test cases failed.");
      }
    }, 1500);
  };

  // Helper to format remaining seconds into hh:mm:ss
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (isLoadingTest || isLoadingProblems || isLoadingSession || !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-foreground">
        <div className="space-y-4 text-center">
          <div className="size-10 border-2 border-primary border-t-transparent animate-spin rounded-full mx-auto" />
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse">Initializing Editor & Environment...</p>
        </div>
      </div>
    );
  }

  if (testError || !test || matchedProblems.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-foreground p-6">
        <div className="text-center space-y-4 max-w-sm">
          <AlertTriangle className="size-12 text-destructive mx-auto" />
          <h4 className="font-black text-lg uppercase tracking-wider">Initialization Error</h4>
          <p className="text-muted-foreground text-xs font-medium">Failed to construct assessment matrix rules. No problems mapped.</p>
          <Button onClick={() => navigate("/mock-tests")} className="rounded-xl px-5 bg-primary">Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-background text-foreground flex flex-col overflow-hidden select-none">

      {/* 1. SECURE HEADER */}
      <header className="h-14 border-b border-border/40 bg-background/80 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-30">

        {/* Title & Task Progress Indicator */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Badge className="bg-red-500/10 border-red-500/30 text-red-500 font-black text-[9px] uppercase tracking-wider py-0.5 rounded-lg flex items-center gap-1 shrink-0">
              <Trophy size={10} /> Secure Arena
            </Badge>
            <h1 className="text-xs font-black uppercase tracking-widest truncate max-w-xs text-muted-foreground">
              {test.title}
            </h1>
          </div>

        </div>

        {/* Pulsating secure time countdown clock */}
        <div className="flex items-center gap-4">
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono text-sm font-black tracking-wider transition-all",
            timeRemaining < 300
              ? "bg-red-500/10 border-red-500/30 text-red-500 animate-pulse"
              : "bg-muted border-border/40 text-primary"
          )}>
            <Timer size={14} />
            <span>{formatTime(timeRemaining)}</span>
          </div>

          {/* Submit Actions */}
          <Button
            onClick={handleSubmitAssessment}
            disabled={isLoadingSubmit}
            className="rounded-xl h-9 px-4 bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all font-black text-[10px] uppercase tracking-widest cursor-pointer shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            Submit
          </Button>

          <Button
            onClick={() => setShowQuitModal(true)}
            variant="ghost"
            className="rounded-xl size-9 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
          >
            <LogOut size={16} />
          </Button>
        </div>

      </header>

      {/* 2. MAIN CODESPLIT WORKSPACE */}
      <main className="flex-1 min-h-0 relative">
        <ResizablePanelGroup orientation="horizontal" className="h-full w-full">

          {/* LEFT PANEL: Problem Details Syllabus */}
          <ResizablePanel defaultSize={'40%'} minSize={'30%'} maxSize={'60%'} className="h-full flex flex-col p-3 pr-1.5">
            <div className="flex-1 h-full rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 flex flex-col min-h-0 overflow-hidden relative shadow-2xl">

              {/* Left Column Tabs Header */}
              <Tabs defaultValue="description" className="w-full flex-1 flex flex-col min-h-0">
                <div className="px-4 border-b border-border/40 bg-muted/30 h-12 flex items-center justify-between shrink-0">
                  <TabsList className="bg-transparent gap-1 p-0 h-auto">
                    <TabsTrigger
                      value="description"
                      className="data-[state=active]:bg-transparent data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none shadow-none font-black text-[10px] uppercase tracking-widest px-3 py-3 h-12 shrink-0 cursor-pointer"
                    >
                      <FileText size={12} className="mr-1.5" /> Tasks
                    </TabsTrigger>
                    <TabsTrigger
                      value="outline"
                      className="data-[state=active]:bg-transparent data-[state=active]:text-primary border-b-2 border-transparent data-[state=active]:border-primary rounded-none shadow-none font-black text-[10px] uppercase tracking-widest px-3 py-3 h-12 shrink-0 cursor-pointer"
                    >
                      <ChevronRight size={12} className="mr-1.5" /> Full Syllabus ({matchedProblems.length})
                    </TabsTrigger>
                  </TabsList>

                  <Badge variant="outline" className="font-black text-[8px] tracking-wider uppercase border-2 py-0.5">
                    Remaining Strike : {strikes}
                  </Badge>
                </div>

                <div className="flex-1 min-h-0">
                  {/* TAB 1: Selected Problem Statement */}
                  <TabsContent value="description" className="h-full m-0 p-0 overflow-hidden">
                    <ScrollArea className="h-full">
                      <div className="p-6 space-y-6">

                        {/* Title Header */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-black text-[9px] px-2.5 py-0.5 rounded-lg uppercase tracking-widest border",
                                activeProblem.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
                                activeProblem.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
                                activeProblem.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
                              )}
                            >
                              {activeProblem.difficulty}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                              Category: {activeProblem.category}
                            </span>
                          </div>
                          <h2 className="text-xl md:text-2xl font-black tracking-tight">
                            {activeProblemIndex + 1}. {activeProblem.title}
                          </h2>
                        </div>

                        <hr className="border-border/40" />

                        {/* Heading Parser Description */}
                        <div className="prose prose-invert max-w-none text-muted-foreground text-xs font-semibold leading-relaxed space-y-4">
                          {activeProblem.description ? (
                            activeProblem.description.split("\n\n").map((para, i) => {
                              // Check if heading
                              if (para.startsWith("###")) {
                                return (
                                  <h4 key={i} className="text-[10px] font-black uppercase tracking-wider text-primary pt-2 flex items-center gap-1.5">
                                    <Sparkles size={11} /> {para.replace(/###/g, "").trim()}
                                  </h4>
                                );
                              }
                              // Check lists
                              if (para.startsWith("- ") || para.startsWith("1. ")) {
                                return (
                                  <ul key={i} className="list-disc pl-5 space-y-1.5 py-1 text-muted-foreground">
                                    {para.split("\n").map((li, j) => (
                                      <li key={j}>{li.replace(/^[-\d.\s]+/, "")}</li>
                                    ))}
                                  </ul>
                                );
                              }
                              return (
                                <p
                                  key={i}
                                  dangerouslySetInnerHTML={{
                                    __html: para.replace(/`([^`]+)`/g, '<code class="bg-muted border border-border/40 text-primary px-1.5 py-0.5 rounded text-[11px] font-mono">$1</code>')
                                  }}
                                />
                              );
                            })
                          ) : (
                            <p>No problem outline found.</p>
                          )}
                        </div>

                        {/* Constraints Block */}
                        {activeProblem.constraints && activeProblem.constraints.length > 0 && (
                          <div className="p-4 rounded-xl border border-border/10 bg-muted/30 space-y-2">
                            <h5 className="text-[9px] font-black uppercase tracking-wider text-orange-500"> Constraints</h5>
                            <ul className="list-disc pl-4 space-y-1 text-[11px] text-muted-foreground font-semibold">
                              {activeProblem.constraints.map((c: string, idx: number) => (
                                <li key={idx} className="font-mono">{c}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Test Cases Samples */}
                        {activeProblem.testCases && activeProblem.testCases.length > 0 && (
                          <div className="space-y-4">
                            <h4 className="text-[9px] font-black uppercase tracking-wider text-primary">Sample Execution Outputs</h4>
                            {activeProblem.testCases.filter((tc: any) => tc.isSample).map((tc: any, index: number) => (
                              <div key={index} className="space-y-2 p-4 rounded-xl border border-border/10 bg-muted/20 font-mono text-[11px]">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1">
                                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Input Parameters</span>
                                    <pre className="bg-muted/50 border border-border/10 p-2 rounded-lg text-muted-foreground overflow-x-auto truncate">{tc.input}</pre>
                                  </div>
                                  <div className="space-y-1">
                                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest block">Expected Yield</span>
                                    <pre className="bg-muted/50 border border-border/10 p-2 rounded-lg text-primary overflow-x-auto truncate">{tc.output}</pre>
                                  </div>
                                </div>
                                {tc.explanation && (
                                  <div className="pt-2 border-t border-border/10 text-[10px] text-muted-foreground font-sans">
                                    <strong>Explanation</strong>: {tc.explanation}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                      </div>
                    </ScrollArea>
                  </TabsContent>

                  {/* TAB 2: Task list Outline */}
                  <TabsContent value="outline" className="h-full m-0 p-0 overflow-hidden">
                    <ScrollArea className="h-full">
                      <div className="p-6 space-y-3">
                        {matchedProblems.map((prob, idx) => (
                          <div
                            key={prob.id}
                            onClick={() => {
                              setActiveProblemIndex(idx);
                              toast.info(`Switched to task ${idx + 1}`);
                            }}
                            className={cn(
                              "cursor-pointer p-4 rounded-xl border transition-all duration-300 flex items-center justify-between gap-4",
                              activeProblemIndex === idx
                                ? "bg-primary/10 border-primary text-primary"
                                : "border-border/40 bg-muted/30 hover:border-primary/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={cn(
                                "size-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0",
                                activeProblemIndex === idx ? "bg-primary text-white" : "bg-[#27272a]"
                              )}>
                                {idx + 1}
                              </div>
                              <span className="text-xs font-black truncate">{prob.title}</span>
                            </div>
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-black text-[8px] px-2 py-0.5 rounded-lg uppercase border shrink-0",
                                prob.difficulty === "Easy" && "text-green-500 border-green-500/10",
                                prob.difficulty === "Medium" && "text-orange-500 border-orange-500/10",
                                prob.difficulty === "Hard" && "text-red-500 border-red-500/10",
                              )}
                            >
                              {prob.difficulty}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                </div>
              </Tabs>

            </div>
          </ResizablePanel>

          {/* Resizable Divider Handle between Left Syllabus & Right Workspace */}
          <ResizableHandle withHandle className="bg-border/40 hover:bg-primary/40 transition-colors" />

          {/* RIGHT PANEL: Monaco Code Editor + Output terminal console */}
          <ResizablePanel defaultSize={'60%'} minSize={'40%'} maxSize={'70%'} className="h-full flex flex-col p-3 pl-1.5">
            <div className="flex-1 h-full flex flex-col min-h-0 relative">
              <ResizablePanelGroup orientation="vertical" className="h-full w-full">

                {/* 1. MONACO EDITOR */}
                <ResizablePanel defaultSize={'65%'} minSize={'40%'} className="w-full flex flex-col pb-1.5">
                  <div className="flex-1 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 flex flex-col min-h-0 overflow-hidden relative shadow-2xl">

                    {/* Language dropdown and Monaco Options Header */}
                    <div className="h-12 border-b border-border/40 bg-muted/30 px-4 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-2">
                        <Code2 size={14} className="text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Code Editor</span>
                      </div>

                      {/* Language Select */}
                      <div className="flex items-center gap-2">
                        <select
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className="bg-muted border border-border/40 text-muted-foreground hover:text-foreground text-[10px] font-black uppercase tracking-wider rounded-lg h-7 px-2.5 cursor-pointer outline-none transition-colors"
                        >
                          <option value="javascript">Javascript</option>
                          <option value="python">Python 3</option>
                          <option value="cpp">C++</option>
                        </select>

                        <Button
                          onClick={() => {
                            if (window.confirm("Reset the workspace to defaults? Current local edits will be cleared.")) {
                              localStorage.removeItem(`arena_${id}_${activeProblem.id}_${selectedLanguage}`);
                              const defaultTemplate = activeProblem.starterCode?.find(
                                (s: any) => s.language === selectedLanguage
                              )?.code || `// Write your ${selectedLanguage} solution here\n`;
                              setEditorCode(defaultTemplate);
                              toast.success("Workspace reset to template.");
                            }
                          }}
                          variant="ghost"
                          className="rounded-lg size-7 p-0 text-muted-foreground hover:bg-[#27272a] hover:text-white cursor-pointer"
                        >
                          <RotateCw size={12} />
                        </Button>
                      </div>
                    </div>

                    {/* Monaco Editor viewport */}
                    <div className="flex-1 min-h-0 relative">
                      <Editor
                        height="100%"
                        language={selectedLanguage}
                        theme={resolvedTheme}
                        value={editorCode}
                        onChange={handleEditorChange}
                        options={{
                          fontSize: 13,
                          fontWeight: "500",
                          minimap: { enabled: false },
                          automaticLayout: true,
                          scrollbar: { vertical: "visible", horizontal: "visible" },
                          lineNumbers: "on",
                          tabSize: 4,
                          padding: { top: 12 },
                          cursorBlinking: "smooth",
                          fontFamily: "'Fira Code', 'Courier New', monospace"
                        }}
                      />
                    </div>

                  </div>
                </ResizablePanel>

                {/* Resizable Divider Handle between Editor & Console */}
                <ResizableHandle withHandle className="bg-border/40 hover:bg-primary/40 transition-colors" />

                {/* 2. TERMINAL OUTPUT CONSOLE PANEL */}
                <ResizablePanel defaultSize={'35%'} minSize={'10%'} className="w-full pt-1.5 flex flex-col">
                  <div className="flex-1 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 flex flex-col min-h-0 overflow-hidden relative shadow-inner">
                    {/* Console Header */}
                    <div className="h-10 border-b border-border/40 bg-muted/30 px-4 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-2">
                        <Terminal size={12} className={cn("text-primary", isRunning && "animate-spin")} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Terminal</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          onClick={handleRunCode}
                          disabled={isRunning}
                          className="h-7 rounded-lg bg-muted border border-border/40 text-foreground hover:bg-muted/80 font-black text-[9px] uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
                        >
                          <Play size={10} className="fill-current" /> Run
                        </Button>
                        <Button
                          onClick={handleSaveAndProceed}
                          disabled={isLoadingSync}
                          className="h-7 rounded-lg bg-primary text-primary-foreground hover:bg-primary/95 font-black text-[9px] uppercase tracking-wider cursor-pointer flex items-center gap-1.5 shadow-md shadow-primary/10 disabled:opacity-50"
                        >
                          {isLoadingSync ? (
                            <>
                              <RotateCw className="size-3 animate-spin" /> Saving...
                            </>
                          ) : (
                            "Save & Proceed"
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Console Log Display */}
                    <ScrollArea className="flex-1 bg-muted/10 font-mono text-[11px] p-4 text-muted-foreground select-text">
                      <div className="space-y-1.5 leading-relaxed">
                        {terminalOutput.map((log, i) => (
                          <p
                            key={i}
                            className={cn(
                              log.startsWith("✔") && "text-green-500 font-bold",
                              log.startsWith("❌") && "text-red-500 font-bold",
                              log.startsWith("🎉") && "text-primary font-black text-xs pt-1.5",
                              log.startsWith("Loaded") && "text-primary/70"
                            )}
                          >
                            {log}
                          </p>
                        ))}
                        {isRunning && (
                          <div className="flex items-center gap-2 text-primary font-bold animate-pulse pt-1">
                            <div className="size-2 bg-primary rounded-full animate-ping" />
                            <span>Running execution compiler...</span>
                          </div>
                        )}
                      </div>
                    </ScrollArea>

                  </div>
                </ResizablePanel>

              </ResizablePanelGroup>
            </div>
          </ResizablePanel>

        </ResizablePanelGroup>
      </main>

      {/* 3. PROCTORING FULLSCREEN VIOLATION DETECTED OVERLAY */}
      <AnimatePresence>
        {!isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/98 backdrop-blur-2xl flex flex-col items-center justify-center text-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="space-y-6 max-w-md p-8 rounded-2xl border border-red-500/20 bg-red-500/5 shadow-2xl relative"
            >
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-red-500 size-16 bg-red-500/10 border border-red-500/20 flex items-center justify-center rounded-full shadow-lg">
                <AlertTriangle size={32} className="animate-bounce" />
              </div>

              <div className="pt-14 space-y-3">
                <h2 className="text-2xl font-black text-red-500 uppercase tracking-widest">
                  Secure Mode Escaped!
                </h2>
                <p className="text-muted-foreground text-xs font-semibold leading-relaxed">
                  Proctoring system detected window focus change. Return to fullscreen immediately to avoid automated submission of the assessment.
                </p>
              </div>

              {/* Countdown Tracker */}
              <div className="text-5xl font-mono font-black text-white py-2">
                {fullscreenCounter}s
              </div>

              <div>
                <Button
                  onClick={reEnterFullscreen}
                  className="rounded-xl h-12 w-full bg-red-500 hover:bg-red-600 font-black text-xs uppercase tracking-widest shadow-lg shadow-red-500/20 cursor-pointer"
                >
                  <Maximize2 size={14} className="mr-2" /> Re-enter
                </Button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QUIT ASSESSMENT CONFIRMATION MODAL */}
      <AnimatePresence>
        {showQuitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="w-full max-w-sm bg-card border border-border/40 rounded-2xl p-6 shadow-2xl relative space-y-4"
            >
              <div className="size-12 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-red-500/5">
                <LogOut size={20} />
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-sm font-black uppercase tracking-widest text-foreground">
                  Abandon Assessment?
                </h3>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  Quitting will terminate the proctoring lock and automatically submit all currently saved progress to the secure database. This action is irreversible.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  onClick={() => setShowQuitModal(false)}
                  variant="ghost"
                  className="rounded-xl h-10 border border-border/40 font-black text-[10px] uppercase tracking-widest cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleQuitAssessment}
                  disabled={isLoadingSync}
                  className="rounded-xl h-10 bg-red-500 hover:bg-red-600 font-black text-[10px] uppercase tracking-widest cursor-pointer shadow-lg shadow-red-500/20 disabled:opacity-50"
                >
                  {isLoadingSync ? (
                    <>
                      <RotateCw className="size-3 animate-spin mr-1" /> Quitting...
                    </>
                  ) : (
                    "Confirm Abandon"
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SUBMIT ASSESSMENT CONFIRMATION MODAL */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="w-full max-w-sm bg-card border border-border/40 rounded-2xl p-6 shadow-2xl relative space-y-4"
            >
              <div className="size-12 bg-primary/10 border border-primary/20 text-primary rounded-full flex items-center justify-center mx-auto shadow-lg shadow-primary/5">
                <Trophy size={20} />
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-sm font-black uppercase tracking-widest text-foreground">
                  Finish Assessment?
                </h3>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  Are you absolutely ready to finalize your solutions and submit your code to the compiler for grading?
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  onClick={() => setShowSubmitModal(false)}
                  variant="ghost"
                  className="rounded-xl h-10 border border-border/40 font-black text-[10px] uppercase tracking-widest cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    await triggerAutoSubmit("Completed successfully");
                  }}
                  disabled={isLoadingSubmit}
                  className="rounded-xl h-10 bg-primary font-black text-[10px] uppercase tracking-widest cursor-pointer shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                  {isLoadingSubmit ? (
                    <>
                      <RotateCw className="size-3.5 animate-spin mr-1.5" /> Submitting...
                    </>
                  ) : (
                    "Submit"
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. STRIKES EXHAUSTED / FINISHED OVERLAY */}
      <AnimatePresence>
        {showStrikesExhaustedModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/98 backdrop-blur-2xl flex flex-col items-center justify-center text-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="space-y-6 max-w-md p-8 rounded-2xl border border-red-500/20 bg-red-500/5 shadow-2xl relative"
            >
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-red-500 size-16 bg-red-500/10 border border-red-500/20 flex items-center justify-center rounded-full shadow-lg">
                <AlertTriangle size={32} className="animate-pulse" />
              </div>

              <div className="pt-14 space-y-3">
                <h2 className="text-2xl font-black text-red-500 uppercase tracking-widest">
                  Strikes Finished!
                </h2>
                <p className="text-muted-foreground text-xs font-semibold leading-relaxed">
                  Your security proctoring strikes have been fully exhausted. You are not allowed to enter or continue in this secure assessment arena.
                </p>
              </div>

              <div>
                <Button
                  onClick={() => {
                    navigate("/mock-tests", { replace: true });
                  }}
                  className="rounded-xl h-12 w-full bg-red-500 hover:bg-red-600 font-black text-xs uppercase tracking-widest shadow-lg shadow-red-500/20 cursor-pointer"
                >
                  Go to Mock-Test Page
                </Button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
