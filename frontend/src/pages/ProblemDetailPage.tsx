import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useGetProblemByIdQuery, useRunCodeMutation, useSubmitCodeMutation } from "@/store/problemsApi";
import { useSubmissionStream } from "@/hooks/useSubmissionStream";
import { useTheme } from "@/components/theme-provider";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import Editor from "@monaco-editor/react";
import {
  ArrowLeft,
  Play,
  CheckCircle2,
  Code2,
  RefreshCw,
  Sliders,
  Terminal,
  Trophy,
  Flame,
  Zap,
  Timer,
  FileCode,
  CheckCircle,
  XCircle,
  Copy,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";

const renderMarkdown = (text: string) => {
  if (!text) return null;

  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  
  let inCodeBlock = false;
  let codeContent: string[] = [];
  
  let currentList: React.ReactNode[] = [];
  let currentListType: "ul" | "ol" | null = null;

  const flushList = (key: string) => {
    if (currentList.length > 0) {
      if (currentListType === "ol") {
        elements.push(
          <ol key={key} className="list-decimal pl-6 space-y-2 py-1 text-muted-foreground text-sm font-medium leading-relaxed">
            {...currentList}
          </ol>
        );
      } else {
        elements.push(
          <ul key={key} className="list-disc pl-6 space-y-2 py-1 text-muted-foreground text-sm font-medium leading-relaxed">
            {...currentList}
          </ul>
        );
      }
      currentList = [];
      currentListType = null;
    }
  };

  const parseInlineMarkdown = (lineText: string) => {
    let html = lineText
      .replace(/`([^`]+)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-primary font-mono text-xs font-bold">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-black text-foreground">$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em class="italic text-foreground/90">$1</em>');
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Handle Code Blocks
    if (trimmed.startsWith("```")) {
      if (inCodeBlock) {
        const finalCode = codeContent.join("\n");
        const key = `code-${i}`;
        elements.push(
          <pre key={key} className="bg-muted/50 border border-border/10 p-4 rounded-xl font-mono text-xs text-primary leading-relaxed overflow-x-auto my-3 block whitespace-pre">
            <code>{finalCode}</code>
          </pre>
        );
        codeContent = [];
        inCodeBlock = false;
      } else {
        flushList(`list-before-code-${i}`);
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent.push(line);
      continue;
    }

    // 2. Handle Headers
    if (trimmed.startsWith("# ")) {
      flushList(`list-before-h1-${i}`);
      elements.push(
        <h1 key={`h1-${i}`} className="text-xl font-black uppercase tracking-wider text-foreground pt-5 pb-1 first:pt-0">
          {parseInlineMarkdown(trimmed.slice(2))}
        </h1>
      );
      continue;
    }
    if (trimmed.startsWith("## ")) {
      flushList(`list-before-h2-${i}`);
      elements.push(
        <h2 key={`h2-${i}`} className="text-base font-black uppercase tracking-wider text-foreground pt-4 pb-1 first:pt-0">
          {parseInlineMarkdown(trimmed.slice(3))}
        </h2>
      );
      continue;
    }
    if (trimmed.startsWith("### ")) {
      flushList(`list-before-h3-${i}`);
      elements.push(
        <h3 key={`h3-${i}`} className="text-sm font-black uppercase tracking-wider text-primary pt-3 pb-1 first:pt-0">
          {parseInlineMarkdown(trimmed.slice(4))}
        </h3>
      );
      continue;
    }

    // 3. Handle Lists
    const isUl = trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("+ ");
    const isOl = /^\d+\.\s+/.test(trimmed);

    if (isUl || isOl) {
      const listType = isUl ? "ul" : "ol";
      if (currentListType && currentListType !== listType) {
        flushList(`list-type-change-${i}`);
      }
      currentListType = listType;
      
      const content = isUl 
        ? trimmed.replace(/^[-*+]\s+/, "") 
        : trimmed.replace(/^\d+\.\s+/, "");

      currentList.push(
        <li key={`li-${i}-${currentList.length}`} className="leading-relaxed">
          {parseInlineMarkdown(content)}
        </li>
      );
      continue;
    }

    // 4. Handle Empty lines
    if (trimmed === "") {
      flushList(`list-before-empty-${i}`);
      continue;
    }

    // 5. Normal text / Paragraph lines
    flushList(`list-before-para-${i}`);
    elements.push(
      <p key={`p-${i}`} className="text-foreground/80 font-medium text-sm leading-relaxed mb-3">
        {parseInlineMarkdown(line)}
      </p>
    );
  }

  flushList("list-final");

  return <div className="space-y-2">{elements}</div>;
};

export default function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Theme support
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

  // Query Hook
  const { data: apiResponse, isLoading, error } = useGetProblemByIdQuery(id || "");
  const problem = apiResponse?.data;

  // Code Editor State
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [editorCode, setEditorCode] = useState("");
  const [activeTab, setActiveTab] = useState("description");

  // Terminal Console State
  const [isConsoleOpen, setIsConsoleOpen] = useState(true);
  const [consoleTab, setConsoleTab] = useState("testcases");
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submitResult, setSubmitResult] = useState<any>(null);

  // Async judging: when /submit returns a submissionId, we stream verdicts via SSE.
  // The stream hook is a no-op while submissionId is null.
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const stream = useSubmissionStream(submissionId);

  // Clipboard feedback state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Starter templates mapping
  const templates = problem?.starterCode || [];

  // Update editor code when problem or language changes
  useEffect(() => {
    if (problem) {
      const activeTemplate = templates.find((t) => t.language === selectedLanguage);
      if (activeTemplate) {
        setEditorCode(activeTemplate.code);
      } else if (templates.length > 0) {
        setSelectedLanguage(templates[0].language);
        setEditorCode(templates[0].code);
      } else {
        setEditorCode(`// Implement your solution for "${problem.title}" here\n\nfunction solve() {\n  \n}`);
      }
    }
  }, [problem, selectedLanguage]);

  // Copy helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Code Mutators
  const [runCode] = useRunCodeMutation();
  const [submitCode] = useSubmitCodeMutation();

  // Run Code sandbox execution
  const handleRunCode = async () => {
    if (!id) return;
    setIsRunning(true);
    setIsConsoleOpen(true);
    setConsoleTab("results");
    setRunResult(null);

    try {
      const response = await runCode({
        id,
        code: editorCode,
        language: selectedLanguage
      }).unwrap();

      const runDetails = response.data;
      const firstResult = runDetails.results[0] || {};
      
      setRunResult({
        status: runDetails.passed ? "Accepted" : (runDetails.firstFailed?.status || "Wrong Answer"),
        runtime: runDetails.firstFailed?.runtime || firstResult.runtime || "N/A",
        memory: runDetails.firstFailed?.memory || firstResult.memory || "N/A",
        stdout: runDetails.results.map((r: any, idx: number) => {
          return `[Case ${idx + 1}] ${r.passed ? "✓ PASSED" : "✗ FAILED (" + r.status + ")"}\n` +
                 (r.stdout ? `Logs: ${r.stdout}\n` : "") +
                 (r.actualOutput ? `Output: ${r.actualOutput} | Expected: ${r.expectedOutput}\n` : "") +
                 (r.errorDetails ? `Error: ${r.errorDetails}\n` : "");
        }).join("\n"),
        passed: runDetails.passed
      });
    } catch (err: any) {
      console.error("Run Code exception:", err);
      setRunResult({
        status: "Runtime Error",
        runtime: "N/A",
        memory: "N/A",
        stdout: err?.data?.message || err?.message || "An execution error occurred in the sandbox runtime.",
        passed: false
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Code Sandbox & Grade execution.
  // Two response shapes from backend (controlled by USE_QUEUE on the server):
  //   - async  (default):  202 { data: { submissionId, streamUrl } }   → subscribe via SSE
  //   - legacy (USE_QUEUE=false): 200 { data: { passed, results, ... } } → use directly
  const handleSubmitCode = async () => {
    if (!id) return;
    setIsSubmitting(true);
    setSubmitResult(null);
    setSubmissionId(null);

    try {
      const response = await submitCode({
        id,
        code: editorCode,
        language: selectedLanguage
      }).unwrap();

      const submitDetails = response.data;

      // ----- Async path: stream live verdicts via useSubmissionStream -----
      if (submitDetails.submissionId) {
        setIsConsoleOpen(true);
        setConsoleTab("results");
        setRunResult({
          status: "Running",
          runtime: "—",
          memory: "—",
          stdout: "Queued for judging…",
          passed: false,
        });
        setSubmissionId(submitDetails.submissionId);
        // `useEffect` watching `stream.done` populates submitResult / runResult.
        return;
      }

      // ----- Legacy synchronous path -----
      const results = submitDetails.results || [];
      const firstResult = results[0] || {};

      if (submitDetails.passed) {
        setSubmitResult({
          status: "Success",
          runtime: submitDetails.firstFailed?.runtime || firstResult.runtime || "N/A",
          beatsRuntime: "95.4%",
          memory: submitDetails.firstFailed?.memory || firstResult.memory || "N/A",
          beatsMemory: "91.2%",
          xpEarned: submitDetails.xpGained || 100,
          eloAdjustment: `+${submitDetails.eloGained || 15} Rating`
        });
      } else {
        setIsConsoleOpen(true);
        setConsoleTab("results");
        setRunResult({
          status: submitDetails.firstFailed?.status || "Wrong Answer",
          runtime: submitDetails.firstFailed?.runtime || "N/A",
          memory: submitDetails.firstFailed?.memory || "N/A",
          stdout: `Hidden validation test case failed!\n\n` +
                 `Input:\n${submitDetails.firstFailed?.input || "N/A"}\n\n` +
                 `Expected Output:\n${submitDetails.firstFailed?.expectedOutput || "N/A"}\n\n` +
                 `Actual Output:\n${submitDetails.firstFailed?.actualOutput || "N/A"}\n` +
                 (submitDetails.firstFailed?.errorDetails ? `\nError details:\n${submitDetails.firstFailed.errorDetails}\n` : ""),
          passed: false
        });
      }
      setIsSubmitting(false);
    } catch (err: any) {
      console.error("Submit Code exception:", err);
      setIsConsoleOpen(true);
      setConsoleTab("results");
      setRunResult({
        status: "Compile Error",
        runtime: "N/A",
        memory: "N/A",
        stdout: err?.data?.message || err?.message || "Please log in to submit coding challenges.",
        passed: false
      });
      setIsSubmitting(false);
    }
  };

  // Translate live SSE stream state into existing submitResult / runResult UI.
  // Also keeps a running progress message in the console while the stream is open.
  useEffect(() => {
    if (!submissionId) return;

    const totalTests = Object.keys(stream.tests).length;
    const settledTests = Object.values(stream.tests).filter(t => t.verdict).length;
    const passedTests = Object.values(stream.tests).filter(t => t.verdict === "AC").length;

    // While running, keep the console fresh with per-test progress.
    if (!stream.done) {
      const lines: string[] = [];
      lines.push(`Status: ${stream.runStatus}`);
      if (totalTests > 0) lines.push(`Tests: ${settledTests}/${totalTests} settled · ${passedTests} AC`);
      Object.values(stream.tests)
        .sort((a, b) => a.testIdx - b.testIdx)
        .forEach(t => {
          const v = t.verdict ?? "…";
          const time = t.timeMs != null ? `${t.timeMs}ms` : "—";
          const mem = t.memoryKb != null ? `${(t.memoryKb / 1024).toFixed(1)}MB` : "—";
          lines.push(`  [${t.testIdx + 1}] ${v.padEnd(4)} ${time} ${mem}`);
        });
      setRunResult({
        status: stream.runStatus === "DONE" ? "Running" : stream.runStatus,
        runtime: "—",
        memory: "—",
        stdout: lines.join("\n"),
        passed: false,
      });
      return;
    }

    // Terminal — translate final verdict into the existing card / failure detail.
    if (stream.error) {
      setRunResult({
        status: "Internal Error",
        runtime: "N/A",
        memory: "N/A",
        stdout: stream.error,
        passed: false,
      });
      setIsSubmitting(false);
      setSubmissionId(null);
      return;
    }

    const ms = stream.maxTimeMs ?? 0;
    const mb = stream.maxMemoryKb ? (stream.maxMemoryKb / 1024).toFixed(1) : "0";

    if (stream.verdict === "AC") {
      setSubmitResult({
        status: "Success",
        runtime: `${ms} ms`,
        beatsRuntime: "—",
        memory: `${mb} MB`,
        beatsMemory: "—",
        xpEarned: undefined,
        eloAdjustment: undefined,
      });
    } else {
      const failing = Object.values(stream.tests)
        .filter(t => t.verdict && t.verdict !== "AC")
        .sort((a, b) => a.testIdx - b.testIdx)[0];
      setIsConsoleOpen(true);
      setConsoleTab("results");
      setRunResult({
        status: stream.verdict || "Wrong Answer",
        runtime: failing?.timeMs != null ? `${failing.timeMs} ms` : "N/A",
        memory: failing?.memoryKb != null ? `${(failing.memoryKb / 1024).toFixed(1)} MB` : "N/A",
        stdout:
          `Verdict: ${stream.verdict}\n` +
          `Score: ${(stream.finalScore ?? 0) * 100}%\n\n` +
          (failing
            ? `First failing test: #${failing.testIdx + 1}\nVerdict: ${failing.verdict}\n`
            : `All tests reported.`),
        passed: false,
      });
    }

    setIsSubmitting(false);
    setSubmissionId(null);
  }, [submissionId, stream.done, stream.runStatus, stream.tests, stream.verdict, stream.error, stream.finalScore, stream.maxTimeMs, stream.maxMemoryKb]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground gap-6">
        <div className="relative">
          <div className="size-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <div className="absolute inset-0 size-16 rounded-full border-4 border-primary/5 animate-pulse" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-xl font-black tracking-tight uppercase">Booting Workspace</h3>
          <p className="text-muted-foreground text-xs font-bold tracking-widest uppercase animate-pulse">Initializing Editor & Environment</p>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-6 text-center space-y-6">
        <div className="size-16 rounded-full bg-red-500/10 border-2 border-red-500/20 flex items-center justify-center text-red-500">
          <HelpCircle size={32} />
        </div>
        <div className="space-y-2 max-w-sm">
          <h3 className="text-2xl font-black tracking-tight uppercase">Challenge Not Found</h3>
          <p className="text-muted-foreground text-sm font-medium">The coding challenge was not found or is currently unavailable. Please verify the URL or return to the problems directory.</p>
        </div>
        <Button variant="outline" onClick={() => navigate("/problems")} className="rounded-xl border-border/40 font-bold px-6">
          Back to Problems
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-background text-foreground overflow-hidden font-sans antialiased select-none">

      {/* Immersive Top Workspace Navbar */}
      <header className="h-14 border-b border-border/40 bg-background/80 backdrop-blur-md flex items-center justify-between px-6 z-20 shrink-0">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate("/problems")}
            className="flex items-center gap-2 hover:text-primary font-bold text-xs uppercase tracking-wider transition-colors group cursor-pointer"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Problems
          </button>

          <div className="h-4 w-px bg-border/40" />

          <div className="flex items-center gap-3">
            <Badge className={cn(
              "font-black text-[9px] px-2.5 py-0.5 rounded-lg uppercase tracking-widest border-2",
              problem.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
              problem.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
              problem.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
            )}>
              {problem.difficulty}
            </Badge>
            <h1 className="text-sm font-black tracking-tight truncate max-w-[150px] md:max-w-[300px]">
              {problem.title}
            </h1>
            {problem.status === "solved" && (
              <Badge className="bg-green-500/10 text-green-500 border border-green-500/20 font-black text-[8px] uppercase tracking-widest px-1.5 py-0 rounded-md shrink-0">
                Solved
              </Badge>
            )}
            {problem.status === "attempted" && (
              <Badge className="bg-orange-500/10 text-orange-500 border border-orange-500/20 font-black text-[8px] uppercase tracking-widest px-1.5 py-0 rounded-md shrink-0">
                Attempted
              </Badge>
            )}
          </div>
        </div>

        {/* IDE Action controls */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handleRunCode}
            disabled={isRunning || isSubmitting}
            size="xs"
            variant="outline"
            className="rounded-xl border-border/40 hover:bg-muted font-black text-[10px] uppercase tracking-widest h-9 px-4 cursor-pointer flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            <Play size={12} className={cn("text-green-500", isRunning && "animate-ping")} />
            {isRunning ? "Running" : "Run"}
          </Button>

          <Button
            onClick={handleSubmitCode}
            disabled={isRunning || isSubmitting}
            size="xs"
            className="rounded-xl bg-primary text-primary-foreground hover:scale-105 font-black text-[10px] uppercase tracking-widest h-9 px-5 shadow-lg shadow-primary/20 cursor-pointer flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            <CheckCircle2 size={12} className={cn(isSubmitting && "animate-spin")} />
            {isSubmitting ? "Submitting" : "Submit"}
          </Button>
        </div>
      </header>

      {/* Main Resizable Workspace Area */}
      <main className="flex-1 w-full min-h-0 bg-background relative">
        <ResizablePanelGroup orientation="horizontal" className="h-full w-full">

          {/* Left Panel: Problem Specs Sheet */}
          <ResizablePanel defaultSize={'50%'} minSize={'30%'} className="h-full flex flex-col p-3 pr-1.5">
            <div className="flex-1 h-full rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 flex flex-col min-h-0 overflow-hidden relative shadow-2xl">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">

                {/* Specs Tabs Header */}
                <div className="h-12 border-b border-border/40 bg-muted/30 flex items-center justify-between px-4 shrink-0">
                  <TabsList className="bg-transparent border-0 gap-1.5 p-0 h-auto">
                    {[
                      { value: "description", label: "Description", icon: Code2 },
                      { value: "testcases", label: "Test Cases", icon: Terminal },
                      { value: "submissions", label: "Submissions", icon: Trophy }
                    ].map((tab) => (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className={cn(
                          "relative rounded-lg px-4 py-1.5 font-black text-[10px] uppercase tracking-widest cursor-pointer border border-transparent transition-all",
                          "data-[state=active]:bg-muted data-[state=active]:border-border/40 data-[state=active]:text-primary"
                        )}
                      >
                        <span className="flex items-center gap-1.5 relative z-10">
                          <tab.icon size={11} />
                          {tab.label}
                        </span>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                {/* Specs Tabs Content Body */}
                <ScrollArea className="flex-1 min-h-0 p-4">

                  {/* TAB: Description */}
                  <TabsContent value="description" className="m-0 space-y-8 select-text">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs font-bold text-muted-foreground">Acceptance Rate:</span>
                        <span className="text-xs font-black text-foreground">{problem.acceptance}</span>
                        <div className="size-1 bg-border/40 rounded-full" />
                        <span className="text-xs font-bold text-muted-foreground">Category:</span>
                        <span className="text-xs font-black text-foreground">{problem.category}</span>
                      </div>

                      {/* Display Tags */}
                      {problem.tags && problem.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {problem.tags.map((tag) => (
                            <span key={tag} className="text-[10px] font-bold text-muted-foreground/60 border border-border/20 px-2 py-0.5 rounded bg-muted">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="h-px bg-border/40 w-full" />

                    {/* Problem Description Body */}
                    <div className="prose dark:prose-invert max-w-none text-foreground/80 font-medium text-sm leading-relaxed space-y-4">
                      {renderMarkdown(problem.description || "No specifications provided for this problem.")}
                    </div>

                    {/* Constraints Block */}
                    {problem.constraints && problem.constraints.length > 0 && (
                      <div className="space-y-4 pt-6 border-t border-border/40">
                        <div className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-widest">
                          <Sliders size={13} />
                          Constraints
                        </div>
                        <ul className="grid grid-cols-1 gap-2">
                          {problem.constraints.map((constraint, i) => (
                            <li key={i} className="flex items-start gap-3 p-3 rounded-xl border border-border/10 bg-muted/30 text-xs text-muted-foreground font-mono">
                              <span className="text-primary font-black">0{i + 1}.</span>
                              <span dangerouslySetInnerHTML={{
                                __html: constraint
                                  .replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-foreground font-mono text-xs">$1</code>')
                              }} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </TabsContent>

                  {/* TAB: Sample Test Cases */}
                  <TabsContent value="testcases" className="m-0 space-y-6 select-text">
                    <div className="space-y-1">
                      <h4 className="text-sm font-black uppercase tracking-wider">Verification Samples</h4>
                      <p className="text-xs text-muted-foreground font-medium">Review compiler input/output specs to validate correctness.</p>
                    </div>

                    <div className="space-y-6">
                      {problem.testCases && problem.testCases.filter(tc => tc.isSample).map((tc, i) => (
                        <div key={i} className="rounded-2xl border border-border/40 bg-card overflow-hidden relative shadow-lg">

                          <div className="h-10 bg-muted/50 border-b border-border/40 flex items-center justify-between px-4">
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Sample Case #{i + 1}</span>
                            <Badge className="font-black text-[9px] bg-muted text-muted-foreground rounded-lg py-0 border-border/20 uppercase tracking-widest">Sample</Badge>
                          </div>

                          <div className="p-4 space-y-4 font-mono text-xs">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">Input Arguments</span>
                                <button
                                  onClick={() => handleCopy(tc.input, `input-${i}`)}
                                  className="text-muted-foreground/60 hover:text-primary transition-colors cursor-pointer"
                                >
                                  {copiedId === `input-${i}` ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                                </button>
                              </div>
                              <pre className="bg-muted/50 border border-border/10 p-3 rounded-xl overflow-x-auto text-foreground/90 whitespace-pre-wrap">{tc.input}</pre>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">Expected Return</span>
                                <button
                                  onClick={() => handleCopy(tc.output, `output-${i}`)}
                                  className="text-muted-foreground/60 hover:text-primary transition-colors cursor-pointer"
                                >
                                  {copiedId === `output-${i}` ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                                </button>
                              </div>
                              <pre className="bg-muted/50 border border-border/10 p-3 rounded-xl overflow-x-auto text-green-500 font-bold whitespace-pre-wrap">{tc.output}</pre>
                            </div>

                            {tc.explanation && (
                              <div className="space-y-1.5 font-sans">
                                <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">Explanation</span>
                                <p className="text-xs text-muted-foreground font-medium leading-relaxed bg-muted/20 border-l-2 border-primary/40 pl-3 py-1">{tc.explanation}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  {/* TAB: Mock Submissions */}
                  <TabsContent value="submissions" className="m-0 space-y-6">
                    <div className="space-y-1">
                      <h4 className="text-sm font-black uppercase tracking-wider">Attempt History</h4>
                      <p className="text-xs text-muted-foreground font-medium">Verify historical runs and optimization timelines.</p>
                    </div>

                    <div className="space-y-3">
                      {[
                        { date: "2 hours ago", status: "Accepted", runtime: "12 ms", memory: "42.1 MB", lang: "JavaScript" },
                        { date: "1 day ago", status: "Wrong Answer", runtime: "N/A", memory: "N/A", lang: "JavaScript" },
                        { date: "3 days ago", status: "Runtime Error", runtime: "N/A", memory: "N/A", lang: "Python" }
                      ].map((item, i) => (
                        <div key={i} className="p-4 rounded-xl border border-border/40 bg-muted/20 hover:bg-muted/30 transition-colors flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {item.status === "Accepted" ? (
                              <div className="size-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 shadow-inner">
                                <CheckCircle size={14} />
                              </div>
                            ) : (
                              <div className="size-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20 shadow-inner">
                                <XCircle size={14} />
                              </div>
                            )}
                            <div>
                              <span className={cn(
                                "text-xs font-black uppercase tracking-wide",
                                item.status === "Accepted" ? "text-green-500" : "text-red-500"
                              )}>
                                {item.status}
                              </span>
                              <p className="text-[10px] text-muted-foreground font-bold">{item.date} • {item.lang}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 text-right">
                            {item.status === "Accepted" && (
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-foreground font-mono">{item.runtime}</span>
                                <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">Speed</span>
                              </div>
                            )}
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-foreground font-mono">{item.memory}</span>
                              <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">Memory</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                </ScrollArea>
              </Tabs>
            </div>
          </ResizablePanel>

          {/* Resizable Divider Handle */}
          <ResizableHandle withHandle className="bg-border/40 hover:bg-primary/40 transition-colors" />

          {/* Right Panel: Interactive Monaco IDE & Collapsible bottom console */}
          <ResizablePanel defaultSize={'50%'} minSize={'40%'} className="h-full flex flex-col p-3 pl-1.5">
            <div className="flex-1 h-full flex flex-col min-h-0 relative">
              <ResizablePanelGroup orientation="vertical" className="h-full w-full">

                {/* Top IDE Panel: Monaco Editor */}
                <ResizablePanel defaultSize={70} minSize={40} className="w-full flex flex-col pb-1.5">
                  <div className="flex-1 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 flex flex-col min-h-0 overflow-hidden relative shadow-2xl">

                    {/* IDE Header Menu */}
                    <div className="h-12 border-b border-border/40 bg-muted/30 flex items-center justify-between px-4 shrink-0">
                      <div className="flex items-center gap-2">
                        <FileCode size={14} className="text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Code Editor</span>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Dynamic Language Selection Selector */}
                        <div className="flex items-center gap-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Lang:</label>
                          <select
                            value={selectedLanguage}
                            onChange={(e) => setSelectedLanguage(e.target.value)}
                            className="bg-muted border border-border/40 hover:border-primary/40 text-xs font-bold px-3 py-1 rounded-xl focus:outline-hidden transition-colors cursor-pointer text-foreground"
                          >
                            {templates.length > 0 ? (
                              templates.map((t) => (
                                <option key={t.language} value={t.language}>
                                  {t.language === "javascript" && "JavaScript"}
                                  {t.language === "python" && "Python 3"}
                                  {t.language === "cpp" && "C++"}
                                </option>
                              ))
                            ) : (
                              <option value="javascript">JavaScript</option>
                            )}
                          </select>
                        </div>

                        <div className="h-3 w-px bg-border/40" />

                        {/* Reset Code button */}
                        <button
                          onClick={() => {
                            const activeTemplate = templates.find((t) => t.language === selectedLanguage);
                            if (activeTemplate) setEditorCode(activeTemplate.code);
                          }}
                          className="text-muted-foreground/60 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-muted cursor-pointer"
                          title="Reset starter template"
                        >
                          <RefreshCw size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Monaco Editor Wrapper */}
                    <div className="flex-1 w-full relative min-h-0">
                      <Editor
                        height="100%"
                        theme={resolvedTheme}
                        language={selectedLanguage === "javascript" ? "javascript" : selectedLanguage === "python" ? "python" : "cpp"}
                        value={editorCode}
                        onChange={(value) => setEditorCode(value || "")}
                        options={{
                          automaticLayout: true,
                          minimap: { enabled: false },
                          fontSize: 14,
                          lineHeight: 22,
                          fontFamily: "Geist Mono, JetBrains Mono, Fira Code, monospace",
                          fontLigatures: true,
                          scrollBeyondLastLine: false,
                          roundedSelection: true,
                          padding: { top: 12, bottom: 12 },
                          lineNumbers: "on",
                          renderLineHighlight: "all",
                          scrollbar: {
                            vertical: "visible",
                            horizontal: "visible",
                            useShadows: false,
                            verticalScrollbarSize: 10,
                            horizontalScrollbarSize: 10
                          },
                          overviewRulerBorder: false,
                          overviewRulerLanes: 0,
                          hideCursorInOverviewRuler: true
                        }}
                      />
                    </div>
                  </div>
                </ResizablePanel>

                {/* Vertical Split Resizable handle */}
                {isConsoleOpen && (
                  <ResizableHandle withHandle className="bg-border/40 hover:bg-primary/40 transition-colors" />
                )}

                {/* Bottom IDE Panel: Console Terminal */}
                <ResizablePanel
                  defaultSize={'30%'}
                  minSize={'10%'}
                  maxSize={'60%'}
                  className={cn("w-full pt-1.5 flex flex-col", !isConsoleOpen && "hidden")}
                >
                  <div className="flex-1 rounded-2xl bg-card/40 backdrop-blur-xl border border-border/40 flex flex-col min-h-0 overflow-hidden relative shadow-inner">

                    {/* Console Tab Header */}
                    <div className="h-10 border-b border-border/40 bg-muted/30 flex items-center justify-between px-4 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setConsoleTab("testcases")}
                          className={cn(
                            "rounded-lg px-3 py-1 font-black text-[9px] uppercase tracking-widest cursor-pointer border border-transparent transition-colors",
                            consoleTab === "testcases" ? "bg-muted text-foreground border-border/40" : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          Test Cases
                        </button>
                        <button
                          onClick={() => setConsoleTab("results")}
                          className={cn(
                            "rounded-lg px-3 py-1 font-black text-[9px] uppercase tracking-widest cursor-pointer border border-transparent transition-colors",
                            consoleTab === "results" ? "bg-muted text-foreground border-border/40" : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          Test Results
                        </button>
                      </div>

                      <button
                        onClick={() => setIsConsoleOpen(false)}
                        className="text-foreground hover:text-foreground transition-colors text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded hover:bg-muted cursor-pointer"
                      >
                        Hide
                      </button>
                    </div>

                    {/* Console Tab Body Content */}
                    <div className="flex-1 p-4 overflow-y-auto select-text">
                      {consoleTab === "testcases" ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-2.5">
                            {problem.testCases && problem.testCases.slice(0, 3).map((tc, idx) => (
                              <div key={idx} className="p-3.5 rounded-xl border border-border/10 bg-card font-mono text-xs space-y-2">
                                <span className="text-xs font-black text-primary uppercase tracking-widest">Case {idx + 1}</span>
                                <pre className="text-muted-foreground font-bold whitespace-pre-wrap text-sm">{tc.input}</pre>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="h-full flex flex-col justify-center min-h-0 font-mono text-xs">
                          {isRunning ? (
                            <div className="flex flex-col items-center justify-center py-6 gap-3">
                              <RefreshCw size={24} className="text-primary animate-spin" />
                              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 animate-pulse">Running compilation checks...</span>
                            </div>
                          ) : runResult ? (
                            <div className="space-y-4 py-2">
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Status:</span>
                                <Badge className={cn(
                                  "font-black border py-0 text-[10px] uppercase tracking-widest rounded-lg",
                                  runResult.status === "Accepted"
                                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                                    : "bg-red-500/10 text-red-500 border-red-500/20"
                                )}>
                                  {runResult.status}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 border border-border/10 bg-card rounded-xl">
                                  <p className="text-sm font-bold text-foreground flex items-center gap-1.5 mt-1">
                                    <Timer size={14} className="text-primary" />
                                    {runResult.runtime}
                                  </p>
                                </div>
                                <div className="p-3 border border-border/10 bg-card rounded-xl">
                                  <p className="text-sm font-bold text-foreground flex items-center gap-1.5 mt-1">
                                    <FileCode size={14} className="text-purple-500" />
                                    {runResult.memory}
                                  </p>
                                </div>
                              </div>

                              <div className="p-4 border border-border/10 bg-card rounded-xl">
                                <span className="text-[9px] font-black text-muted-foreground/50 uppercase tracking-widest block mb-2">Terminal Output</span>
                                <pre className="text-muted-foreground leading-relaxed font-bold whitespace-pre-wrap">{runResult.stdout}</pre>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center text-center py-10 gap-3">
                              <div className="p-2.5 rounded-full bg-muted border border-border/40 text-muted-foreground/40">
                                <Terminal size={20} />
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground font-black uppercase tracking-wider">No Execution Data</p>
                                <p className="text-[10px] text-muted-foreground font-medium max-w-[240px]">Click "Run Code" above to check compiler outputs on sample cases.</p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </ResizablePanel>

              </ResizablePanelGroup>
            </div>

            {/* Tiny tab at bottom to toggle console panel */}
            {!isConsoleOpen && (
              <div className="absolute bottom-4 right-4 z-10 shrink-0">
                <Button
                  onClick={() => {
                    setIsConsoleOpen(true);
                    setConsoleTab("testcases");
                  }}
                  size="xs"
                  className="rounded-xl border border-border/40 text-foreground hover:bg-muted bg-card/90 font-black text-[9px] uppercase tracking-widest h-9 px-4 cursor-pointer flex items-center gap-2 shadow-xl"
                >
                  <Terminal size={12} className="text-primary" />
                  Terminal
                </Button>
              </div>
            )}
          </ResizablePanel>

        </ResizablePanelGroup>
      </main>

      {/* SUBMIT CODE MOCK OVERLAY (Success screen with Confetti / badge award stats) */}
      <AnimatePresence>
        {submitResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-6 z-50 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="w-full max-w-lg bg-card border-2 border-primary/20 rounded-3xl p-8 relative overflow-hidden shadow-2xl shadow-primary/10 text-center space-y-8"
            >
              {/* background glows */}
              <div className="absolute -top-32 -left-32 size-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-32 -right-32 size-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative space-y-4">
                <div className="inline-flex size-20 bg-green-500/10 border-2 border-green-500/20 rounded-full items-center justify-center text-green-500 shadow-xl shadow-green-500/5 relative">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <Trophy size={40} />
                  </motion.div>
                  {/* particles sparkles */}
                  <div className="absolute -top-1 -right-1 size-3 rounded-full bg-yellow-500 animate-ping" />
                </div>

                <div className="space-y-2">
                  <Badge className="bg-green-500 text-green-foreground font-black text-[9px] rounded-lg border-0 py-0.5 uppercase tracking-widest px-3">
                    Success
                  </Badge>
                  <h3 className="text-3xl font-black tracking-tight uppercase">Challenge Complete!</h3>
                  <p className="text-muted-foreground text-xs font-bold tracking-widest uppercase">You successfully solved "{problem.title}"</p>
                </div>
              </div>

              {/* Submission stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-border/40 bg-background flex flex-col gap-1 items-center">
                  <span className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest">Speed Benchmark</span>
                  <p className="text-lg font-black text-green-500 font-mono mt-1">{submitResult.runtime}</p>
                  <span className="text-[10px] font-bold text-muted-foreground/40 mt-1">Beats {submitResult.beatsRuntime} JS</span>
                </div>
                <div className="p-4 rounded-2xl border border-border/40 bg-background flex flex-col gap-1 items-center">
                  <span className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest">Memory Benchmark</span>
                  <p className="text-lg font-black text-primary font-mono mt-1">{submitResult.memory}</p>
                  <span className="text-[10px] font-bold text-muted-foreground/40 mt-1">Beats {submitResult.beatsMemory} JS</span>
                </div>
              </div>

              {/* Rewards */}
              <div className="p-4 rounded-2xl border border-primary/10 bg-primary/5 flex items-center justify-around gap-4">
                <div className="flex items-center gap-2">
                  <Flame size={16} className="text-orange-500" />
                  <div className="text-left">
                    <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest block">Rewards</span>
                    <span className="text-xs font-black text-foreground">+{submitResult.xpEarned} Experience</span>
                  </div>
                </div>
                <div className="h-6 w-px bg-border/40" />
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-yellow-500 animate-pulse" />
                  <div className="text-left">
                    <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest block">Global Rank</span>
                    <span className="text-xs font-black text-foreground">{submitResult.eloAdjustment}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 relative z-10">
                <Button
                  onClick={() => setSubmitResult(null)}
                  variant="outline"
                  className="rounded-xl border-border/40 font-bold flex-1 h-11 uppercase text-xs tracking-widest cursor-pointer hover:bg-muted transition-colors"
                >
                  Stay in Sandbox
                </Button>
                <Button
                  onClick={() => navigate("/problems")}
                  className="rounded-xl bg-primary text-primary-foreground font-bold flex-1 h-11 uppercase text-xs tracking-widest cursor-pointer shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
                >
                  Done & Continue
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
