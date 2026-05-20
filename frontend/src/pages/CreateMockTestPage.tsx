import { useState, useMemo } from "react";
import { useCreateMockTestMutation } from "@/store/mockTestsApi";
import { useGetProblemsQuery } from "@/store/problemsApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  Building2,
  Sparkles,
  Layers,
  Check,
  FileSpreadsheet,
  ArrowRight,
  ChevronDown,
  BookOpen,
  Search
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/common/app-header";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";

const MOCK_CATEGORIES = ["Full Stack", "Frontend", "Backend", "DS & Algo", "System Design"];

export default function CreateMockTestPage() {
  const navigate = useNavigate();
  const [createMockTest, { isLoading }] = useCreateMockTestMutation();
  const [activeTab, setActiveTab] = useState<"details" | "problems">("details");

  // Form Fields
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [durationVal, setDurationVal] = useState("60");
  const [questions, setQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [category, setCategory] = useState("DS & Algo");
  const [isLocked, setIsLocked] = useState(false);
  const [acceptance, setAcceptance] = useState("60%");

  // Problems Selection State
  const [selectedProblemIds, setSelectedProblemIds] = useState<string[]>([]);
  const [problemSearch, setProblemSearch] = useState("");
  const [problemDiffFilter, setProblemDiffFilter] = useState<string>("All");

  // Fetch all problems from database using RTK query
  const { data: problemsData, isLoading: isLoadingProblems } = useGetProblemsQuery({
    limit: 100
  });

  const problemsList = problemsData?.data || [];

  // Filter problems based on user search and difficulty filters
  const filteredProblems = useMemo(() => {
    return problemsList.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(problemSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(problemSearch.toLowerCase());
      const matchesDifficulty = problemDiffFilter === "All" || p.difficulty === problemDiffFilter;
      return matchesSearch && matchesDifficulty;
    });
  }, [problemsList, problemSearch, problemDiffFilter]);

  const handleToggleProblem = (id: string) => {
    const isSelected = selectedProblemIds.includes(id);
    if (!isSelected && selectedProblemIds.length >= questions) {
      toast.error(`You have already selected ${questions} problem${questions === 1 ? '' : 's'}.`);
      return;
    }

    setSelectedProblemIds(prev => {
      if (isSelected) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a mock test title.");
      return;
    }

    if (!category.trim()) {
      toast.error("Please select a category.");
      return;
    }

    try {
      await createMockTest({
        title: title.trim(),
        company: company.trim() || "General",
        duration: `${durationVal}`,
        questions,
        difficulty,
        category,
        isLocked,
        stats: isLocked ? "Pro Test" : "Unlocked",
        acceptance: acceptance.trim() || "50%",
        problems: selectedProblemIds as any // save problem ids list
      }).unwrap();

      toast.success("Mock assessment created successfully!");

      // Navigate back to mock-tests list
      navigate("/mock-tests");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create mock test. Please try again.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative min-h-screen"
    >
      <AppHeader title="Create Mock Test" subtitle="Assemble a timed technical assessment for users or peer groups" />

      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
        {/* Tab Selector */}
        <Card className="border-border/40 bg-background/40 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl">
          <CardContent className="p-4 space-y-6">
            <div className="flex gap-2 p-1 bg-muted/20 border border-border/20 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={cn(
                  "flex-1 py-3 rounded-lg font-black text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2",
                  activeTab === "details"
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sparkles size={14} />
                1. Core Details
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("problems")}
                className={cn(
                  "flex-1 py-3 rounded-lg font-black text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2",
                  activeTab === "problems"
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <BookOpen size={14} />
                2. Select Problems ({selectedProblemIds.length})
              </button>
            </div>

            <form className="space-y-6">
              <AnimatePresence mode="wait">
                {activeTab === "details" ? (
                  <motion.div
                    key="details-tab"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Title */}
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <FileSpreadsheet className="size-4" /> Test Title
                      </Label>
                      <Input
                        id="title"
                        placeholder="e.g. Google Front-End Simulation"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                        required
                      />
                    </div>

                    {/* Company & Category */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="company" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Building2 className="size-4" /> Company / Host
                        </Label>
                        <Input
                          id="company"
                          placeholder="e.g. Google, Meta, General"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Layers className="size-4" /> Category
                        </Label>
                        <div className="relative w-full">
                          <select
                            id="category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-background/40 border border-border/40 focus:border-primary/40 focus:ring-2 focus:ring-primary/20 rounded-xl h-11 font-medium pl-4 pr-10 text-sm cursor-pointer outline-none transition-all appearance-none text-foreground dark:bg-card/50"
                            required
                          >
                            <option value="" disabled className="bg-background text-foreground">Select a category</option>
                            {MOCK_CATEGORIES.map((c) => (
                              <option key={c} value={c} className="bg-background text-foreground py-2">
                                {c}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground transition-transform" />
                        </div>
                      </div>
                    </div>

                    {/* Duration & Questions count */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="duration" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Clock className="size-4" /> Duration (Mins)
                        </Label>
                        <Input
                          id="duration"
                          type="number"
                          min="10"
                          max="300"
                          value={durationVal}
                          onChange={(e) => setDurationVal(e.target.value)}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="questions" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Sparkles className="size-4" /> Problems Count
                        </Label>
                        <Input
                          id="questions"
                          type="number"
                          min="1"
                          max="50"
                          value={questions}
                          onChange={(e) => {
                            const newLimit = parseInt(e.target.value) || 0;
                            if (newLimit < selectedProblemIds.length) {
                              toast.warning(`Note: You currently have ${selectedProblemIds.length} problems selected. Changing the limit to ${newLimit} will keep your current selections but prevent adding more.`);
                            }
                            setQuestions(newLimit);
                          }}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                          required
                        />
                        {selectedProblemIds.length > 0 && (
                          <span className="text-[10px] text-primary/80 font-bold uppercase tracking-wider">
                            Currently selected: {selectedProblemIds.length} / {questions} problems.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Difficulty segmented control */}
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Difficulty Target</Label>
                      <div className="grid grid-cols-3 gap-3">
                        {(["Easy", "Medium", "Hard"] as const).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setDifficulty(level)}
                            className={cn(
                              "py-3 rounded-xl font-black text-xs uppercase tracking-wider border transition-all cursor-pointer text-center",
                              difficulty === level
                                ? level === "Easy"
                                  ? "bg-green-500/10 text-green-500 border-green-500/30"
                                  : level === "Medium"
                                    ? "bg-orange-500/10 text-orange-500 border-orange-500/30"
                                    : "bg-red-500/10 text-red-500 border-red-500/30"
                                : "bg-background/30 border-border/40 text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Success Rate & Locked toggle */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="acceptance" className="text-xs font-black uppercase tracking-wider text-muted-foreground">Target Success Rate</Label>
                        <Input
                          id="acceptance"
                          placeholder="e.g. 60%"
                          value={acceptance}
                          onChange={(e) => setAcceptance(e.target.value)}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                        />
                      </div>

                      <div className="flex flex-col gap-2 pl-2 mt-4">
                        <div className="flex items-center justify-between border border-border/20 rounded-xl p-3 bg-muted/10">
                          <Label htmlFor="isLocked" className="text-xs font-black uppercase tracking-wider text-muted-foreground cursor-pointer select-none">
                            Require Pro VIP
                          </Label>
                          <Switch
                            id="isLocked"
                            checked={isLocked}
                            onCheckedChange={setIsLocked}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="problems-tab"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-2 border-b border-border/10">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">Select existing challenges</h4>
                        <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-wider mt-0.5">
                          Selected {selectedProblemIds.length} challenge{selectedProblemIds.length !== 1 ? 's' : ''} to include in this test
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedProblemIds.length > 0 && (
                          <Button
                            type="button"
                            onClick={() => {
                              setSelectedProblemIds([]);
                              setQuestions(5);
                            }}
                            variant="ghost"
                            className="text-[10px] font-black uppercase tracking-widest text-destructive hover:bg-destructive/10 h-8 px-3 rounded-lg"
                          >
                            Clear
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Filter controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-foreground group-focus-within:text-primary transition-colors z-10" />
                        <Input
                          placeholder="Search problems by name or category..."
                          className="pl-9 bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-10 text-xs font-medium"
                          value={problemSearch}
                          onChange={(e) => setProblemSearch(e.target.value)}
                        />
                      </div>
                      <div className="flex gap-2">
                        {(["All", "Easy", "Medium", "Hard"] as const).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setProblemDiffFilter(level)}
                            className={cn(
                              "flex-1 rounded-xl font-bold text-[10px] uppercase tracking-wider border transition-all cursor-pointer text-center h-10",
                              problemDiffFilter === level
                                ? level === "Easy"
                                  ? "bg-green-500/10 text-green-500 border-green-500/30"
                                  : level === "Medium"
                                    ? "bg-orange-500/10 text-orange-500 border-orange-500/30"
                                    : level === "Hard"
                                      ? "bg-red-500/10 text-red-500 border-red-500/30"
                                      : "bg-primary/10 text-primary border-primary/30"
                                : "bg-background/30 border-border/40 text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Problems List */}
                    <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-1">
                      {isLoadingProblems ? (
                        Array.from({ length: 4 }).map((_, i) => (
                          <div key={i} className="animate-pulse bg-background/20 border border-border/20 p-4 rounded-xl flex items-center justify-between h-14">
                            <div className="flex items-center gap-3">
                              <div className="size-4 bg-muted/40 rounded animate-pulse" />
                              <div className="space-y-2">
                                <div className="h-3 bg-muted/40 w-32 rounded animate-pulse" />
                                <div className="h-2 bg-muted/40 w-20 rounded animate-pulse" />
                              </div>
                            </div>
                            <div className="h-4 bg-muted/40 w-12 rounded animate-pulse" />
                          </div>
                        ))
                      ) : filteredProblems.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground font-bold text-xs uppercase tracking-wider">
                          No problems found matching filters
                        </div>
                      ) : (
                        filteredProblems.map((prob) => {
                          const isChecked = selectedProblemIds.includes(prob.id);
                          return (
                            <div
                              key={prob.id}
                              onClick={() => handleToggleProblem(prob.id)}
                              className={cn(
                                "flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer select-none",
                                isChecked
                                  ? "bg-primary/5 border-primary/30 hover:border-primary/45 shadow-sm"
                                  : "bg-background/30 border-border/20 hover:border-primary/20"
                              )}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={cn(
                                  "size-4 rounded border flex items-center justify-center transition-all",
                                  isChecked ? "bg-primary border-primary text-primary-foreground" : "border-border/60 bg-background/40"
                                )}>
                                  {isChecked && <Check className="size-3 stroke-3" />}
                                </div>
                                <div className="min-w-0">
                                  <h5 className="text-xs font-black truncate">{prob.title}</h5>
                                  <span className="text-[9px] text-muted-foreground/60 font-bold uppercase tracking-widest">{prob.category}</span>
                                </div>
                              </div>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "font-black text-[9px] px-2 py-0.5 rounded-lg uppercase tracking-widest border shrink-0",
                                  prob.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
                                  prob.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
                                  prob.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
                                )}
                              >
                                {prob.difficulty}
                              </Badge>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form Actions Footer */}
              <div className="flex items-center justify-center">
                {activeTab === "details" ? (
                  <Button
                    type="button"
                    onClick={() => setActiveTab("problems")}
                    className="rounded-xl bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all font-black text-xs uppercase tracking-widest cursor-pointer h-11 px-6 flex items-center gap-2"
                  >
                    Proceed to Problems <ArrowRight size={14} />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="rounded-xl bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all font-black text-xs uppercase tracking-widest cursor-pointer h-11 px-6 flex items-center gap-2 shadow-lg shadow-primary/20"
                  >
                    {isLoading ? "Generating..." : "Create Test"}
                    <ArrowRight size={14} />
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
