import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Monitor,
  PhoneOff,
  MessageSquare,
  Send,
  Play,
  Settings,
  Sparkles,
  X,
  Users,
  Code2,
  Terminal,
  Globe,
  Zap,
  Layers,
  Plus,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

// Monaco Editor and Resizable imports
import Editor from "@monaco-editor/react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from "@/components/ui/resizable";

// RTK Query import
import { useGetPeerRoomByIdQuery } from "@/store/peerRoomsApi";

// Pre-defined fallback in case database connection fails or seeder is clean
const FALLBACK_STARTER_CODES: Record<string, string> = {
  javascript: `function twoSum(nums, target) {\n    // Write your optimal O(N) solution here\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n}`,
  python: `class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        # Write your optimal O(N) solution here\n        num_map = {}\n        for i, num in enumerate(nums):\n            complement = target - num\n            if complement in num_map:\n                return [num_map[complement], i]\n            num_map[num] = i\n        return []`,
  cpp: `#include <vector>\n#include <unordered_map>\n\nclass Solution {\npublic:\n    std::vector<int> twoSum(std::vector<int>& nums, int target) {\n        std::unordered_map<int, int> num_map;\n        for (int i = 0; i < nums.size(); i++) {\n            int complement = target - nums[i];\n            if (num_map.find(complement) != num_map.end()) {\n                return {num_map[complement], i};\n            }\n            num_map[nums[i]] = i;\n        }\n        return {};\n    }\n};`
};

interface CanvasNode {
  id: string;
  type: string;
  label: string;
  icon: any;
  color: string;
  x: number;
  y: number;
}

export default function RoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Responsive / Mobile States
  const [isMobile, setIsMobile] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<"code" | "video">("code");

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch Peer Room details dynamically from database
  const { data: apiResponse, isLoading: isLoadingRoom } = useGetPeerRoomByIdQuery(id || "", {
    skip: !id
  });

  const activeRoom = apiResponse?.data;
  const problemsList = activeRoom?.problems || [];

  // Active workspace states
  const [activeProblemIndex, setActiveProblemIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<"code" | "design">("code");

  const activeProblem = problemsList[activeProblemIndex];

  // Code state
  const [editorCode, setEditorCode] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
  const [testCasesPassed, setTestCasesPassed] = useState<boolean | null>(null);

  // Sync starter code whenever active problem or language shifts
  useEffect(() => {
    if (activeProblem) {
      const template = activeProblem.starterCode?.find(
        (sc: any) => sc.language === selectedLanguage
      );
      if (template) {
        setEditorCode(template.code);
      } else {
        // Fallback for custom languages
        setEditorCode(`// Implement ${activeProblem.title} here\nfunction ${activeProblem.title.toLowerCase().replace(/\s+/g, "")}() {\n\n};`);
      }
    } else {
      setEditorCode(FALLBACK_STARTER_CODES[selectedLanguage] || "");
    }
  }, [activeProblem, selectedLanguage]);

  // Call Control States
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);

  // System Design Canvas Node State
  const [canvasNodes, setCanvasNodes] = useState<CanvasNode[]>([
    { id: "node-1", type: "Client", label: "User Clients (Browser/Mobile)", icon: Users, color: "text-blue-400 border-blue-500/20 bg-blue-500/5", x: 40, y: 150 },
    { id: "node-2", type: "Load Balancer", label: "Nginx Load Balancer", icon: Sparkles, color: "text-purple-400 border-purple-500/20 bg-purple-500/5", x: 220, y: 150 },
    { id: "node-3", type: "App Server", label: "MeetAI Express Server", icon: Code2, color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5", x: 400, y: 80 },
    { id: "node-4", type: "Database", label: "Neon Postgres DB", icon: Terminal, color: "text-amber-400 border-amber-500/20 bg-amber-500/5", x: 580, y: 150 }
  ]);

  const handleAddCanvasNode = (type: string) => {
    const id = `node-${Date.now()}`;
    let label = `${type} Node`;
    let icon = Code2;
    let color = "text-primary border-primary/20 bg-primary/5";
    if (type === "Redis Cache") {
      label = "Redis Cluster Cache";
      icon = Zap;
      color = "text-rose-400 border-rose-500/20 bg-rose-500/5";
    } else if (type === "CDN") {
      label = "Cloudflare Edge CDN";
      icon = Globe;
      color = "text-cyan-400 border-cyan-500/20 bg-cyan-500/5";
    } else if (type === "API Gateway") {
      label = "Kong API Gateway";
      icon = Layers;
      color = "text-orange-400 border-orange-500/20 bg-orange-500/5";
    }
    // Spawn offsetted to center
    setCanvasNodes(prev => [
      ...prev,
      { id, type, label, icon, color, x: 400, y: 220 }
    ]);
    toast.success(`Spawned a new ${type} node! Drag it on the canvas grid to architect.`);
  };

  const handleClearCanvas = () => {
    setCanvasNodes([]);
    toast.info("System design canvas cleared.");
  };

  // Chat States
  const [messageText, setMessageText] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { sender: "System", text: "Welcome to the collaborative lobby workspace. Voice/Video feeds connected.", time: "Ready" }
  ]);

  // Sync default chat on room load
  useEffect(() => {
    if (activeRoom) {
      setChatMessages([
        { sender: "System", text: `Collaboration room "${activeRoom.title}" loaded successfully.`, time: "Live" },
        { sender: "Dave (Peer)", text: `Hey! Thanks for creating this room. Let's work in ${activeRoom.language || "JavaScript"}!`, time: "Now" }
      ]);
    }
  }, [activeRoom]);

  // Run Code Simulation
  const handleRunCode = () => {
    if (!activeProblem) {
      toast.error("No active problem details selected.");
      return;
    }
    setIsRunning(true);
    setTerminalOutput(["[System] Syncing collaborative workspace components...", "[System] Compiling source code...", `[System] Executing tests for ${activeProblem.title}...`]);

    setTimeout(() => {
      setTerminalOutput(prev => [...prev, "[System] Loading parsed unit test values..."]);
      setTimeout(() => {
        // Fetch test case from problem database
        const sampleCase = activeProblem.testCases?.[0];
        const inputString = sampleCase?.input || "nums = [1,3,5], target = 3";
        const expectedOutput = sampleCase?.output || "[1]";
        const explanation = sampleCase?.explanation || "Matching index found.";

        setTerminalOutput(prev => [
          ...prev,
          `✓ Test Case 1 Passed (Input: ${inputString}) -> Output: ${expectedOutput}`,
          `  Explanation: ${explanation}`,
          "\n[Success] All sample test cases passed successfully! Code execution completed cleanly."
        ]);
        setIsRunning(false);
        setTestCasesPassed(true);
        toast.success("All test cases passed!");
      }, 1200);
    }, 1000);
  };

  // Send Message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    const newMsg = {
      sender: "You",
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newMsg]);
    setMessageText("");

    // Simulate Peer Response
    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        sender: "Dave (Peer)",
        text: "The Monaco code looks very neat. Let's dry-run the compiler outputs or check the architecture layout!",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 2000);
  };

  if (isLoadingRoom) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-background text-foreground gap-6">
        <div className="size-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <div className="space-y-2 text-center animate-pulse">
          <h2 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
            <Sparkles className="size-5 text-primary animate-pulse" /> Connecting Workspace
          </h2>
          <p className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Syncing WebRTC signal nodes and loading assets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground font-sans">
      {/* Top Header Row */}
      <div className="flex h-14 w-full items-center justify-between border-b border-border bg-card/85 px-6 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Activity className="size-4 text-primary animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight flex items-center gap-3">
              <span className="uppercase text-primary">{activeRoom?.title || "COLLABORATIVE MEETING"}</span>
              <span className="text-xs font-bold text-muted-foreground/60 border-l border-border pl-3 uppercase tracking-wider">Room ID: {id?.substring(0, 8)}</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 flex items-center gap-1.5 rounded-full font-black text-[10px] uppercase tracking-wider">
            <div className="size-1.5 rounded-full bg-emerald-500 animate-ping" />
            Live Connected
          </Badge>
          <div className="h-6 w-px bg-border" />
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground rounded-full cursor-pointer">
            <Settings className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 w-full overflow-hidden bg-background flex-col">
        {/* Mobile Tab Switcher */}
        {isMobile && (
          <div className="flex border-b border-border bg-muted/10 shrink-0">
            <button
              onClick={() => setActiveMobileTab("code")}
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-wider transition-all border-b-2",
                activeMobileTab === "code" ? "text-primary border-primary bg-primary/5" : "text-muted-foreground border-transparent"
              )}
            >
              Code & Problems
            </button>
            <button
              onClick={() => setActiveMobileTab("video")}
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-2",
                activeMobileTab === "video" ? "text-primary border-primary bg-primary/5" : "text-muted-foreground border-transparent"
              )}
            >
              Video Call Feed
              {!isMicOn && <MicOff className="size-3 text-red-400" />}
            </button>
          </div>
        )}

        {isMobile ? (
          /* Mobile Viewport Layout */
          <div className="flex-1 w-full relative overflow-hidden flex flex-col">
            {activeMobileTab === "code" ? (
              /* Stacked Problem description on top (40%), Monaco down (60%) */
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Mobile Problem Description (40% height) */}
                <div className="h-[40%] flex flex-col bg-background border-b border-border/60 overflow-hidden shrink-0">
                  <div className="flex h-12 shrink-0 w-full items-center justify-between border-b border-border bg-muted/30 px-4 overflow-x-auto gap-2">
                    <div className="flex items-center gap-1.5 py-1">
                      {problemsList.map((prob: any, index: number) => (
                        <button
                          key={prob.id}
                          onClick={() => {
                            setActiveProblemIndex(index);
                            toast.info(`Active challenge: ${prob.title}`);
                          }}
                          className={cn(
                            "px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border shrink-0",
                            activeProblemIndex === index
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background/40 border-border/60 text-muted-foreground"
                          )}
                        >
                          {index + 1}. {prob.title}
                        </button>
                      ))}
                      {problemsList.length === 0 && (
                        <span className="text-[9px] font-black text-muted-foreground">Standard Problems Lobby</span>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 text-foreground/80">
                    {activeProblem ? (
                      <>
                        <h2 className="text-base font-black tracking-tight text-foreground mb-1">{activeProblem.title}</h2>
                        <div className="flex gap-1.5 mb-2">
                          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[8px] font-black uppercase rounded-lg">{activeProblem.difficulty}</Badge>
                          <Badge variant="outline" className="border-border text-muted-foreground text-[8px] font-black uppercase rounded-lg">{activeProblem.category}</Badge>
                        </div>
                        <p className="text-xs font-semibold leading-relaxed text-muted-foreground mb-3 whitespace-pre-line">
                          {activeProblem.description && activeProblem.description.replace(/### Description\n\n/, "")}
                        </p>

                        <div className="text-[9px] font-black uppercase text-muted-foreground tracking-wider mb-1">Constraints:</div>
                        <ul className="list-disc list-inside text-[9px] font-semibold text-muted-foreground space-y-0.5">
                          {activeProblem.constraints?.map((c: string, idx: number) => (
                            <li key={idx}>{c}</li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <div className="text-center py-6 text-muted-foreground font-black text-xs">No active problem details loaded.</div>
                    )}
                  </div>
                </div>

                {/* Mobile Editor + Terminal (60% height) */}
                <div className="flex-1 h-[60%] flex flex-col bg-background overflow-hidden relative">
                  {/* Monaco Controls Header */}
                  <div className="flex h-10 shrink-0 w-full items-center justify-between border-b border-border bg-muted/30 px-3 z-10">
                    <div className="flex items-center gap-1.5 p-0.5 bg-muted/40 border border-border/40 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setActiveWorkspaceTab("code")}
                        className={cn(
                          "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider transition-all cursor-pointer",
                          activeWorkspaceTab === "code" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                        )}
                      >
                        Code
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveWorkspaceTab("design")}
                        className={cn(
                          "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider transition-all cursor-pointer",
                          activeWorkspaceTab === "design" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                        )}
                      >
                        Canvas
                      </button>
                    </div>
                    {/* Language Selector */}
                    {activeWorkspaceTab === "code" && (
                      <select
                        value={selectedLanguage}
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                        className="bg-muted/80 border border-border rounded-md text-[10px] font-bold px-2 py-0.5 outline-none focus:border-primary text-foreground"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="cpp">C++</option>
                      </select>
                    )}
                  </div>

                  {/* Dynamic Workspace Container */}
                  <div className="flex-1 w-full min-h-0 bg-[#121212] relative">
                    {activeWorkspaceTab === "code" ? (
                      <Editor
                        height="100%"
                        language={selectedLanguage}
                        theme="vs-dark"
                        value={editorCode}
                        onChange={(value) => setEditorCode(value || "")}
                        options={{
                          fontSize: 11,
                          minimap: { enabled: false },
                          lineNumbers: "on",
                          scrollbar: { verticalScrollbarSize: 4, horizontalScrollbarSize: 4 },
                          automaticLayout: true,
                          wordWrap: "on"
                        }}
                      />
                    ) : (
                      /* Mobile System Design canvas - static preview with buttons to add */
                      <div className="size-full overflow-hidden bg-[radial-gradient(#2d2d2d_1px,transparent_1px)] bg-size-[12px_12px] p-3 flex flex-col justify-between">
                        <div className="flex flex-wrap gap-1.5 shrink-0">
                          {["API Gateway", "Redis Cache", "CDN"].map((item) => (
                            <button
                              key={item}
                              onClick={() => handleAddCanvasNode(item)}
                              className="px-2 py-1 rounded bg-muted/60 border border-border/40 text-[8px] font-black uppercase tracking-wider cursor-pointer"
                            >
                              + {item}
                            </button>
                          ))}
                        </div>
                        <div className="flex-1 relative flex items-center justify-center">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/30 text-center leading-relaxed">
                            System Canvas Grid<br />{canvasNodes.length} Nodes loaded
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Mobile Tiny Console Panel */}
                  <div className="h-[120px] shrink-0 border-t border-border bg-card/40 p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between border-b border-border/80 pb-1 mb-1 shrink-0">
                      <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-black uppercase tracking-wider">
                        <Terminal className="size-3" /> Terminal
                      </div>
                      {testCasesPassed !== null && (
                        <div className={cn(
                          "text-[9px] font-black uppercase px-1.5 py-0.5 rounded",
                          testCasesPassed ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                        )}>
                          {testCasesPassed ? "PASS" : "FAIL"}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 overflow-y-auto font-mono text-[9px] text-muted-foreground/80 space-y-0.5 select-text mb-1 pr-1">
                      {terminalOutput.length === 0 ? (
                        <span className="text-muted-foreground/30 font-bold italic">// Click "Run" to execute...</span>
                      ) : (
                        terminalOutput.map((line, i) => (
                          <div key={i} className={cn(
                            "py-0.5 px-1 rounded-sm leading-normal",
                            line.startsWith("✓") ? "bg-emerald-500/5 text-emerald-400 font-bold" : line.startsWith("✗") ? "bg-red-500/5 text-red-400 font-bold" : "text-muted-foreground/80"
                          )}>
                            {line}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex justify-end gap-2 shrink-0">
                      <Button
                        size="xs"
                        variant="outline"
                        className="rounded-lg border-border bg-muted hover:bg-muted/80 font-black text-[10px] h-7 px-2"
                        onClick={() => {
                          setTerminalOutput([]);
                          setTestCasesPassed(null);
                        }}
                      >
                        Clear
                      </Button>
                      <Button
                        size="xs"
                        className="rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground font-black text-[10px] h-7 px-3 gap-1 shadow-lg shadow-primary/20"
                        onClick={handleRunCode}
                        disabled={isRunning}
                      >
                        {isRunning ? (
                          <div className="size-3 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        ) : (
                          <Play className="size-3 fill-current" />
                        )}
                        Run
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Mobile Google Meet Layout */
              <div className="flex-1 flex flex-col justify-between p-3 relative overflow-hidden bg-background">
                {/* Floating Meet grid - stacks vertically on mobile */}
                <div className="grid gap-3 flex-1 items-center justify-center w-full h-full max-h-[85%] grid-cols-1">
                  {/* Host Feed */}
                  <Card className="bg-card border-border rounded-xl h-full flex flex-col justify-between overflow-hidden relative group">
                    <AnimatePresence>
                      {isCamOn ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 z-0 bg-background"
                        >
                          <img
                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400"
                            alt="Your Camera Feed"
                            className="w-full h-full object-cover rounded-xl"
                          />
                        </motion.div>
                      ) : (
                        <div className="absolute inset-0 bg-card z-0 flex items-center justify-center">
                          <div className="size-16 rounded-full bg-muted border border-border flex items-center justify-center shadow-inner animate-pulse">
                            <Users className="size-6 text-muted-foreground/80" />
                          </div>
                        </div>
                      )}
                    </AnimatePresence>

                    {/* Microphone feedback */}
                    {isMicOn && (
                      <div className="absolute top-3 left-3 z-20 flex gap-0.5 items-end h-2.5 bg-card/60 rounded-full px-1.5 py-0.5 backdrop-blur-md">
                        <div className="w-[1.5px] h-1 bg-emerald-400 rounded-full animate-[pulse_0.8s_infinite]" />
                        <div className="w-[1.5px] h-2 bg-emerald-400 rounded-full animate-[pulse_0.5s_infinite_0.2s]" />
                        <div className="w-[1.5px] h-1.5 bg-emerald-400 rounded-full animate-[pulse_0.7s_infinite_0.4s]" />
                      </div>
                    )}

                    <div className="w-full flex items-center justify-between absolute inset-x-0 bottom-0 z-20 p-2 bg-linear-to-t from-background/90 to-transparent">
                      <span className="text-[10px] font-black text-foreground bg-card/85 px-2 py-0.5 rounded border border-border backdrop-blur-md">You</span>
                      <div className="flex gap-1">
                        {!isMicOn && (
                          <div className="size-5 rounded-md bg-red-500/90 flex items-center justify-center border border-red-400/30">
                            <MicOff className="size-2.5 text-white" />
                          </div>
                        )}
                        {!isCamOn && (
                          <div className="size-5 rounded-md bg-red-500/90 flex items-center justify-center border border-red-400/30">
                            <VideoOff className="size-2.5 text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>

                  {/* Peer Feed */}
                  <Card className="bg-card border-border rounded-xl h-full flex flex-col justify-between overflow-hidden relative group">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 z-0 bg-background"
                    >
                      <img
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400"
                        alt="Peer Feed"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    </motion.div>

                    <div className="absolute top-3 left-3 z-20 flex gap-0.5 items-end h-2.5 bg-card/60 rounded-full px-1.5 py-0.5 backdrop-blur-md">
                      <div className="w-[1.5px] h-2 bg-primary rounded-full animate-[pulse_0.6s_infinite]" />
                      <div className="w-[1.5px] h-1 bg-primary rounded-full animate-[pulse_0.4s_infinite_0.15s]" />
                      <div className="w-[1.5px] h-1.5 bg-primary rounded-full animate-[pulse_0.7s_infinite_0.3s]" />
                    </div>

                    <div className="w-full flex items-center justify-between p-3 relative z-20 mt-auto">
                      <span className="text-[10px] font-black text-foreground bg-card/85 px-2 py-0.5 rounded border border-border backdrop-blur-md">Dave (Peer)</span>
                    </div>
                  </Card>
                </div>

                {/* Mobile call controller controls bar */}
                <div className="flex w-full items-center justify-center gap-3 py-2 border-t border-border/40 shrink-0">
                  <button
                    onClick={() => setIsMicOn(!isMicOn)}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full border transition-all cursor-pointer",
                      isMicOn ? "bg-muted hover:bg-muted/80 text-foreground border-border" : "bg-red-500 text-white border-red-400"
                    )}
                  >
                    {isMicOn ? <Mic className="size-4" /> : <MicOff className="size-4" />}
                  </button>

                  <button
                    onClick={() => setIsCamOn(!isCamOn)}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full border transition-all cursor-pointer",
                      isCamOn ? "bg-muted hover:bg-muted/80 text-foreground border-border" : "bg-red-500 text-white border-red-400"
                    )}
                  >
                    {isCamOn ? <VideoIcon className="size-4" /> : <VideoOff className="size-4" />}
                  </button>

                  <button
                    onClick={() => setIsChatOpen(!isChatOpen)}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full border transition-all cursor-pointer relative",
                      isChatOpen ? "bg-primary text-primary-foreground border-primary" : "bg-muted hover:bg-muted/80 text-foreground border-border"
                    )}
                  >
                    <MessageSquare className="size-4" />
                    {!isChatOpen && (
                      <span className="absolute top-0 right-0 size-1.5 bg-primary rounded-full ring-1 ring-background" />
                    )}
                  </button>

                  <div className="w-px h-5 bg-border" />

                  <button
                    onClick={() => {
                      toast.success("Left the lobby session.");
                      navigate("/peer-meeting");
                    }}
                    className="flex size-9 items-center justify-center rounded-full bg-red-500 hover:bg-red-600 border border-red-400 text-white transition-all cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <PhoneOff className="size-4 fill-current" />
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Right Drawer Chat Panel (Absolute Overlay) */}
            <AnimatePresence>
              {isChatOpen && (
                <motion.div
                  initial={{ x: "100%", opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: "100%", opacity: 0 }}
                  transition={{ type: "spring", damping: 28, stiffness: 260 }}
                  className="absolute top-0 right-0 h-full w-full border-l border-border bg-card flex flex-col justify-between z-40 shadow-2xl overflow-hidden"
                >
                  <div className="flex h-12 w-full items-center justify-between border-b border-border px-4 bg-muted/30 shrink-0">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="size-4 text-primary" />
                      <span className="text-xs font-black uppercase tracking-wider text-foreground">Live Chat</span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-muted-foreground hover:text-foreground rounded-full size-7"
                      onClick={() => setIsChatOpen(false)}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4 pr-2 select-text">
                    {chatMessages.map((msg, i) => (
                      <div key={i} className="flex flex-col gap-1">
                        <div className="flex items-baseline justify-between">
                          <span className={cn(
                            "text-[9px] font-black uppercase tracking-wider",
                            msg.sender === "You" ? "text-primary" : msg.sender === "System" ? "text-amber-500" : "text-emerald-500"
                          )}>
                            {msg.sender}
                          </span>
                          <span className="text-[8px] text-muted-foreground font-bold">{msg.time}</span>
                        </div>
                        <p className={cn(
                          "text-xs p-2.5 rounded-xl border leading-relaxed font-semibold",
                          msg.sender === "You"
                            ? "bg-primary/10 border-primary/20 text-foreground"
                            : msg.sender === "System"
                              ? "bg-amber-500/5 border-amber-500/10 text-amber-200/80 italic font-mono text-[10px]"
                              : "bg-muted border-border text-foreground"
                        )}>
                          {msg.text}
                        </p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-muted/10 flex gap-2 shrink-0">
                    <Input
                      placeholder="Type message..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      className="bg-muted border-border text-xs font-semibold focus-visible:ring-primary/20 h-9 flex-1"
                    />
                    <Button type="submit" size="icon" className="size-9 bg-primary text-primary-foreground rounded-lg shadow-md shadow-primary/10">
                      <Send className="size-3.5 fill-current" />
                    </Button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          /* Desktop Resizable Viewport Layout */
          <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
            <ResizablePanel defaultSize={'50%'} minSize={'35%'} className="h-full flex flex-col">
              <ResizablePanelGroup orientation="vertical" className="h-full w-full flex-col">
                <ResizablePanel defaultSize={'40%'} minSize={'35%'} className="flex flex-col bg-background border-b border-border/60">
                  {/* Dynamic Problem selection tab bar */}
                  <div className="flex h-12 shrink-0 w-full items-center justify-between border-b border-border bg-muted/30 px-4 overflow-x-auto gap-2 select-none">
                    <div className="flex items-center gap-1.5 py-1">
                      {problemsList.map((prob: any, index: number) => (
                        <button
                          key={prob.id}
                          onClick={() => {
                            setActiveProblemIndex(index);
                            toast.info(`Switched active problem: ${prob.title}`);
                          }}
                          className={cn(
                            "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border shrink-0 cursor-pointer",
                            activeProblemIndex === index
                              ? "bg-primary text-primary-foreground border-primary shadow-sm"
                              : "bg-background/40 border-border/60 text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {index + 1}. {prob.title}
                        </button>
                      ))}
                      {problemsList.length === 0 && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                          Collaboration Problems Bank
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Problem details (Scrollable) */}
                  {activeProblem ? (
                    <div className="flex-1 overflow-y-auto p-5 text-foreground/80 select-text">
                      <h2 className="text-lg font-black tracking-tight text-foreground mb-2">
                        {activeProblemIndex + 1}. {activeProblem.title}
                      </h2>
                      <div className="flex gap-2 mb-4">
                        <Badge
                          variant="outline"
                          className={cn(
                            "font-black text-[9px] px-2 py-0.5 rounded-lg uppercase tracking-widest border shrink-0",
                            activeProblem.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
                            activeProblem.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
                            activeProblem.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
                          )}
                        >
                          {activeProblem.difficulty}
                        </Badge>
                        <Badge variant="outline" className="border-border text-muted-foreground text-[9px] font-black uppercase rounded-lg">{activeProblem.category}</Badge>
                        {activeProblem.tags?.map((tag: string) => (
                          <Badge key={tag} variant="outline" className="border-border text-muted-foreground text-[9px] font-black uppercase rounded-lg">{tag}</Badge>
                        ))}
                      </div>
                      <p className="text-sm font-semibold text-muted-foreground mb-4 whitespace-pre-line leading-relaxed">
                        {activeProblem.description && activeProblem.description.replace(/### Description\n\n/, "")}
                      </p>

                      <div className="text-xs font-black uppercase text-muted-foreground mb-2">Constraints:</div>
                      <ul className="list-disc list-inside text-xs font-semibold text-muted-foreground space-y-1.5">
                        {activeProblem.constraints?.map((c: string, idx: number) => (
                          <li key={idx}>{c}</li>
                        ))}
                        {(!activeProblem.constraints || activeProblem.constraints.length === 0) && (
                          <li>Standard system runtime constraints apply.</li>
                        )}
                      </ul>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center p-6 text-center text-muted-foreground font-black text-xs uppercase tracking-wider">
                      No problems assigned to this room lobby.
                    </div>
                  )}
                </ResizablePanel>

                <ResizableHandle withHandle className="bg-border hover:bg-primary/50 transition-colors" />

                {/* Code Editor / Canvas Panel (Down) */}
                <ResizablePanel defaultSize={'50%'} minSize={'35%'} className="flex flex-col bg-background">
                  <ResizablePanelGroup orientation="vertical" className="h-full w-full flex-col">

                    {/* Interactive Workspace Panel (Top) */}
                    <ResizablePanel defaultSize={'65%'} minSize={'35%'} className="flex flex-col bg-background relative overflow-hidden">
                      {/* Workspace Controls Header */}
                      <div className="flex h-10 shrink-0 w-full items-center justify-between border-b border-border bg-muted/30 px-4 z-10 select-none">
                        <div className="flex items-center gap-1.5 p-0.5 bg-muted/40 border border-border/40 rounded-lg">
                          <button
                            type="button"
                            onClick={() => setActiveWorkspaceTab("code")}
                            className={cn(
                              "px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer",
                              activeWorkspaceTab === "code"
                                ? "bg-primary text-primary-foreground shadow-sm font-black"
                                : "text-muted-foreground hover:text-foreground font-bold"
                            )}
                          >
                            <Code2 className="size-3" /> Code Editor
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveWorkspaceTab("design")}
                            className={cn(
                              "px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer",
                              activeWorkspaceTab === "design"
                                ? "bg-primary text-primary-foreground shadow-sm font-black"
                                : "text-muted-foreground hover:text-foreground font-bold"
                            )}
                          >
                            <Monitor className="size-3" /> Design Canvas
                          </button>
                        </div>

                        {/* Monaco Language Selector */}
                        {activeWorkspaceTab === "code" && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Language:</span>
                            <select
                              value={selectedLanguage}
                              onChange={(e) => setSelectedLanguage(e.target.value)}
                              className="bg-muted border border-border rounded-lg text-xs font-black uppercase tracking-wider text-foreground px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary/40 cursor-pointer"
                            >
                              <option value="javascript">JavaScript</option>
                              <option value="python">Python</option>
                              <option value="cpp">C++</option>
                            </select>
                          </div>
                        )}

                        {/* Canvas utility controls */}
                        {activeWorkspaceTab === "design" && (
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={handleClearCanvas}
                              variant="ghost"
                              className="text-[9px] font-black uppercase tracking-widest text-destructive hover:bg-destructive/10 h-7 rounded-md px-2"
                            >
                              Clear Canvas
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Main Dynamic Sandbox View */}
                      <div className="flex-1 w-full bg-[#1e1e1e] relative min-h-0">
                        {activeWorkspaceTab === "code" ? (
                          <Editor
                            height="100%"
                            language={selectedLanguage === "cpp" ? "cpp" : selectedLanguage === "python" ? "python" : "javascript"}
                            theme="vs-dark"
                            value={editorCode}
                            onChange={(val) => setEditorCode(val || "")}
                            options={{
                              fontSize: 13,
                              fontFamily: "Geist Mono, JetBrains Mono, monospace",
                              minimap: { enabled: false },
                              lineNumbers: "on",
                              roundedSelection: true,
                              scrollBeyondLastLine: false,
                              readOnly: false,
                              automaticLayout: true,
                              padding: { top: 12, bottom: 12 },
                            }}
                          />
                        ) : (
                          /* Premium Interactive System Design Sketchpad */
                          <div className="size-full overflow-hidden bg-[radial-gradient(#2d2d2d_1.2px,transparent_1.2px)] [background-size:18px_18px] bg-[#0c0c0c] flex flex-col justify-between relative select-none">
                            {/* Entity Spawn Toolbar */}
                            <div className="w-full flex items-center justify-between px-4 py-2 border-b border-border bg-card/45 backdrop-blur-sm z-20">
                              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Spawn Architectural Infrastructure:</span>
                              <div className="flex gap-2">
                                {["API Gateway", "Redis Cache", "CDN"].map((item) => (
                                  <button
                                    key={item}
                                    onClick={() => handleAddCanvasNode(item)}
                                    className="px-2.5 py-1 rounded-lg bg-muted border border-border text-[9px] font-black uppercase tracking-wider hover:border-primary/40 hover:text-primary active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <Plus className="size-3" /> {item}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Node Sandbox Grid container */}
                            <div className="flex-1 w-full relative overflow-hidden">
                              {/* Glowing vector path mesh background */}
                              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                                <defs>
                                  <linearGradient id="glow" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.3" />
                                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.3" />
                                  </linearGradient>
                                </defs>
                                {/* Glowing linking paths */}
                                <path d="M 150 185 L 230 185" stroke="url(#glow)" strokeWidth="2.5" strokeDasharray="5,5" className="animate-[dash_10s_linear_infinite]" />
                                <path d="M 330 185 L 410 120" stroke="url(#glow)" strokeWidth="2.5" />
                                <path d="M 510 120 L 590 185" stroke="url(#glow)" strokeWidth="2.5" />
                              </svg>

                              {canvasNodes.map((node) => {
                                const NodeIcon = node.icon;
                                return (
                                  <motion.div
                                    key={node.id}
                                    drag
                                    dragMomentum={false}
                                    dragElastic={0}
                                    style={{ left: node.x, top: node.y }}
                                    className={cn(
                                      "absolute size-36 border rounded-2xl flex flex-col justify-between p-3.5 z-10 cursor-grab active:cursor-grabbing shadow-2xl backdrop-blur-md transition-all duration-300 hover:border-primary/40",
                                      node.color
                                    )}
                                  >
                                    <div className="w-full flex items-center justify-between border-b border-border/10 pb-1.5">
                                      <span className="text-[9px] font-black uppercase tracking-widest opacity-60">{node.type}</span>
                                      <NodeIcon className="size-4 opacity-80" />
                                    </div>
                                    <p className="text-xs font-black text-foreground tracking-tight leading-snug">{node.label}</p>
                                    <div className="w-full flex items-center justify-between pt-1">
                                      <div className="size-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)] animate-pulse" />
                                      <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">Node Active</span>
                                    </div>
                                  </motion.div>
                                );
                              })}

                              {canvasNodes.length === 0 && (
                                <div className="absolute inset-0 flex flex-col gap-2 items-center justify-center pointer-events-none">
                                  <Monitor className="size-10 text-muted-foreground/20 animate-pulse" />
                                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/30 text-center leading-relaxed">
                                    Empty Architecture Board<br />Use toolbar to spawn components
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </ResizablePanel>

                    <ResizableHandle withHandle className="bg-border hover:bg-primary/50 transition-colors" />

                    {/* Terminal Console Panel (Bottom) */}
                    <ResizablePanel defaultSize={'35%'} minSize={'15%'} className="flex flex-col bg-card/45 p-4 justify-between border-t border-border shrink-0">
                      <div className="flex items-center justify-between border-b border-border/80 pb-2 mb-2 shrink-0 select-none">
                        <div className="flex items-center gap-2 text-muted-foreground text-xs font-black uppercase tracking-wider">
                          <Terminal className="size-3.5 text-muted-foreground" />Terminal Logs
                        </div>
                        {testCasesPassed !== null && (
                          <div className={cn(
                            "text-[10px] font-black uppercase tracking-widest",
                            testCasesPassed ? "text-emerald-400" : "text-red-400"
                          )}>
                            {testCasesPassed ? "✓ Sandbox Pass" : "✗ Sandbox Fail"}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 overflow-y-auto font-mono text-[10px] text-muted-foreground/80 space-y-1.5 pr-2 select-text mb-2">
                        {terminalOutput.length === 0 ? (
                          <span className="text-muted-foreground/30 font-bold italic">// Click "Run" to execute compiled code templates...</span>
                        ) : (
                          terminalOutput.map((line, i) => (
                            <div key={i} className={cn(
                              line.startsWith("✓") && "text-emerald-400 font-bold",
                              line.startsWith("✗") && "text-red-400 font-bold",
                              line.startsWith("[Success]") && "text-emerald-400 font-black",
                              line.startsWith("[System]") && "text-zinc-400 font-bold"
                            )}>
                              {line}
                            </div>
                          ))
                        )}
                      </div>

                      <div className="flex justify-end gap-3 shrink-0 pt-2 border-t border-border/40">
                        <Button
                          size="xs"
                          variant="outline"
                          className="rounded-lg border-border bg-muted hover:bg-muted/80 font-black text-xs h-8 cursor-pointer"
                          onClick={() => {
                            setTerminalOutput([]);
                            setTestCasesPassed(null);
                          }}
                        >
                          Clear Logs
                        </Button>
                        <Button
                          size="xs"
                          className="rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground font-black text-xs h-8 gap-1.5 shadow-lg shadow-primary/20 cursor-pointer"
                          onClick={handleRunCode}
                          disabled={isRunning}
                        >
                          {isRunning ? (
                            <div className="size-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                          ) : (
                            <Play className="size-3.5 fill-current" />
                          )}
                          Run Code
                        </Button>
                      </div>
                    </ResizablePanel>

                  </ResizablePanelGroup>
                </ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>

            <ResizableHandle withHandle className="bg-border hover:bg-primary/60 transition-colors w-1.5" />

            {/* Right Side: Google Meet Grid & Chat panels */}
            <ResizablePanel defaultSize={'55%'} minSize={'40%'} maxSize={'60%'} className="h-full flex bg-background">
              <div className="relative flex-1 h-full w-full overflow-hidden">
                
                {/* 1. Google Meet Grid & Controls (Underneath Layer - taking 100% space) */}
                <div className="flex flex-col h-full w-full p-4 justify-between relative overflow-hidden z-0">
                  {/* Google Meet Grid layout */}
                  <div className="grid gap-4 flex-1 items-center justify-center max-h-[85%] grid-cols-2 select-none">
                    {/* Box 1: Host Feed (You) */}
                    <Card className="bg-card border-border rounded-2xl h-full flex flex-col justify-between overflow-hidden relative group">
                      <AnimatePresence mode="wait">
                        {isCamOn ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-0 bg-background"
                          >
                            <img
                              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400"
                              alt="Your Camera Feed"
                              className="w-full h-full object-cover"
                            />
                          </motion.div>
                        ) : (
                          <div className="absolute inset-0 bg-card z-0 flex items-center justify-center">
                            <div className="size-20 rounded-full bg-muted border border-border flex items-center justify-center shadow-inner">
                              <Users className="size-8 text-muted-foreground" />
                            </div>
                          </div>
                        )}
                      </AnimatePresence>

                      {/* Speaker indicator waves */}
                      {isMicOn && (
                        <div className="absolute top-4 left-4 z-20 flex gap-0.5 items-end h-3 bg-card/60 rounded-full px-2 py-1 backdrop-blur-md">
                          <div className="w-[2px] h-1.5 bg-emerald-400 rounded-full animate-[pulse_0.8s_infinite]" />
                          <div className="w-[2px] h-3 bg-emerald-400 rounded-full animate-[pulse_0.5s_infinite_0.2s]" />
                          <div className="w-[2px] h-2 bg-emerald-400 rounded-full animate-[pulse_0.7s_infinite_0.4s]" />
                        </div>
                      )}

                      <div className="w-full flex items-center justify-between absolute inset-0 z-20 mt-auto">
                        <span className="text-xs font-black text-foreground bg-card/85 px-2.5 py-1 rounded-lg backdrop-blur-md border border-border m-2">You (Candidate)</span>
                        <div className="flex gap-1.5 m-2">
                          {!isMicOn && (
                            <Badge className="bg-red-500/20 text-red-500 border border-red-500/30 p-1.5 rounded-full">
                              <MicOff className="size-3" />
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Card>

                    {/* Box 2: Peer Feed */}
                    <Card className="bg-card border-border rounded-2xl h-full flex flex-col justify-between overflow-hidden relative group">
                      <div className="absolute inset-0 z-0 bg-background">
                        <div className="absolute inset-0 bg-radial-to-t from-primary/10 via-transparent to-transparent z-10 pointer-events-none" />
                        <img
                          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400"
                          alt="Peer Feed"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Active speaker wave indicator */}
                      <div className="absolute top-4 left-4 z-20 flex gap-0.5 items-end h-3 bg-card/60 rounded-full px-2 py-1 backdrop-blur-md">
                        <div className="w-[2px] h-2 bg-primary rounded-full animate-[pulse_0.6s_infinite]" />
                        <div className="w-[2px] h-3.5 bg-primary rounded-full animate-[pulse_0.4s_infinite_0.1s]" />
                        <div className="w-[2px] h-1.5 bg-primary rounded-full animate-[pulse_0.7s_infinite_0.3s]" />
                      </div>

                      <div className="w-full flex items-center justify-between p-3 relative z-20 mt-auto">
                        <span className="text-xs font-black text-foreground bg-card/85 px-2.5 py-1 rounded-lg backdrop-blur-md border border-border m-2">Dave (Peer)</span>
                      </div>
                    </Card>
                  </div>

                  {/* Meet Navigation Control Floating Bar */}
                  <div className="w-full flex justify-center py-4 relative z-30 select-none">
                    <div className="flex items-center gap-3 bg-muted/85 border border-border px-6 py-3 rounded-full backdrop-blur-xl shadow-2xl shadow-black/60">
                      {/* Audio mic toggle */}
                      <button
                        onClick={() => setIsMicOn(!isMicOn)}
                        className={cn(
                          "flex size-11 items-center justify-center rounded-full border-2 transition-all cursor-pointer",
                          isMicOn
                            ? "bg-card/60 border-border text-foreground hover:bg-muted"
                            : "bg-red-500/20 border-red-500/40 text-red-500 hover:bg-red-500/30"
                        )}
                      >
                        {isMicOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
                      </button>

                      {/* Camera feed toggle */}
                      <button
                        onClick={() => setIsCamOn(!isCamOn)}
                        className={cn(
                          "flex size-11 items-center justify-center rounded-full border-2 transition-all cursor-pointer",
                          isCamOn
                            ? "bg-card/60 border-border text-foreground hover:bg-muted"
                            : "bg-red-500/20 border-red-500/40 text-red-500 hover:bg-red-500/30"
                      )}
                      >
                        {isCamOn ? <VideoIcon className="size-5" /> : <VideoOff className="size-5" />}
                      </button>

                      {/* Present Screen Toggle */}
                      <button
                        onClick={() => {
                          setIsScreenSharing(!isScreenSharing);
                          if (!isScreenSharing) {
                            toast.info("Collaborative IDE sharing mock initialized.");
                          }
                        }}
                        className={cn(
                          "flex size-11 items-center justify-center rounded-full border-2 transition-all cursor-pointer",
                          isScreenSharing
                            ? "bg-primary/20 border-primary/40 text-primary hover:bg-primary/30"
                            : "bg-card/60 border-border text-foreground hover:bg-muted"
                        )}
                      >
                        <Monitor className="size-5" />
                      </button>

                      {/* Toggle Chat Panel */}
                      <button
                        onClick={() => setIsChatOpen(!isChatOpen)}
                        className={cn(
                          "flex size-11 items-center justify-center rounded-full border-2 transition-all cursor-pointer relative",
                          isChatOpen
                            ? "bg-primary/20 border-primary/40 text-primary hover:bg-primary/30"
                            : "bg-card/60 border-border text-foreground hover:bg-muted"
                        )}
                      >
                        <MessageSquare className="size-5" />
                        {!isChatOpen && (
                          <span className="absolute top-0 right-0 size-2 bg-primary rounded-full ring-2 ring-background" />
                        )}
                      </button>

                      <div className="w-px h-6 bg-border" />

                      {/* Hang up call button */}
                      <button
                        onClick={() => {
                          toast.success("Disconnected from lobby.");
                          navigate("/peer-meeting");
                        }}
                        className="flex size-11 items-center justify-center rounded-full bg-red-500 hover:bg-red-600 border border-red-400 text-white shadow-lg shadow-red-500/20 transition-all cursor-pointer hover:scale-105 active:scale-95"
                      >
                        <PhoneOff className="size-5 fill-current" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Floating Resizable Chat Panel (Overlaid Layer) */}
                <AnimatePresence>
                  {isChatOpen && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="absolute inset-0 z-40 pointer-events-none flex"
                    >
                      <ResizablePanelGroup orientation="horizontal" className="h-full w-full pointer-events-none">
                        {/* Transparent Left Side (Empty) to click through to Video Feed */}
                        <ResizablePanel defaultSize={'70%'} className="pointer-events-none" />

                        {/* Interactive Handle */}
                        <ResizableHandle withHandle className="bg-border/60 hover:bg-primary/60 transition-colors w-1.5 pointer-events-auto" />

                        {/* Floating Resizable Chat Panel */}
                        <ResizablePanel defaultSize={'30%'} minSize={'20%'} maxSize={'50%'} className="h-full flex flex-col bg-card/95 backdrop-blur-xl border-l border-border shadow-2xl shadow-black/40 overflow-hidden pointer-events-auto">
                          <div className="flex h-14 w-full items-center justify-between border-b border-border px-4 bg-muted/30 select-none shrink-0">
                            <div className="flex items-center gap-2">
                              <MessageSquare className="size-4 text-primary" />
                              <span className="text-xs font-black uppercase tracking-wider text-foreground">Live Lobby Chat</span>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-muted-foreground hover:text-foreground rounded-full size-7 cursor-pointer"
                              onClick={() => setIsChatOpen(false)}
                            >
                              <X className="size-4" />
                            </Button>
                          </div>

                          <div className="flex-1 overflow-y-auto p-4 space-y-4 pr-2 select-text">
                            {chatMessages.map((msg, i) => (
                              <div key={i} className="flex flex-col gap-1">
                                <div className="flex items-baseline justify-between select-none">
                                  <span className={cn(
                                    "text-[9px] font-black uppercase tracking-wider",
                                    msg.sender === "You" ? "text-primary" : msg.sender === "System" ? "text-amber-500" : "text-emerald-500"
                                  )}>
                                    {msg.sender}
                                  </span>
                                  <span className="text-[8px] text-muted-foreground font-bold">{msg.time}</span>
                                </div>
                                <p className={cn(
                                  "text-xs p-2.5 rounded-xl border leading-relaxed font-semibold",
                                  msg.sender === "You"
                                    ? "bg-primary/10 border-primary/20 text-foreground"
                                    : msg.sender === "System"
                                      ? "bg-amber-500/5 border-amber-500/10 text-amber-200/80 italic font-mono text-[10px]"
                                      : "bg-muted border-border text-foreground"
                                )}>
                                  {msg.text}
                                </p>
                              </div>
                            ))}
                          </div>

                          <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-muted/10 flex gap-2 shrink-0">
                            <Input
                              placeholder="Type message to lobby..."
                              value={messageText}
                              onChange={(e) => setMessageText(e.target.value)}
                              className="bg-muted border-border text-xs font-semibold focus-visible:ring-primary/20 h-9 flex-1"
                            />
                            <Button type="submit" size="icon" className="size-9 bg-primary text-primary-foreground rounded-lg shadow-md shadow-primary/10 cursor-pointer">
                              <Send className="size-3.5 fill-current" />
                            </Button>
                          </form>
                        </ResizablePanel>
                      </ResizablePanelGroup>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </div>
  );
}
