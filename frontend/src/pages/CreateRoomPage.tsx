import { useState, useMemo } from "react";
import { useCreatePeerRoomMutation } from "@/store/peerRoomsApi";
import { useGetProblemsQuery } from "@/store/problemsApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Video, 
  Plus, 
  Sparkles, 
  Languages, 
  Tags,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Search,
  Check
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/common/app-header";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";

export default function CreateRoomPage() {
  const navigate = useNavigate();
  const [createPeerRoom, { isLoading }] = useCreatePeerRoomMutation();
  const [activeTab, setActiveTab] = useState<"details" | "problems">("details");

  // Form Fields
  const [title, setTitle] = useState("");
  const [intensity, setIntensity] = useState<"Low" | "Medium" | "High">("Medium");
  const [language, setLanguage] = useState("JavaScript");
  const [maxParticipants, setMaxParticipants] = useState(2);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(["Interview Prep"]);
  const [questions, setQuestions] = useState(3); // Problems count limit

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

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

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
      toast.error("Please enter a room title.");
      return;
    }

    try {
      const room = await createPeerRoom({
        title: title.trim(),
        intensity,
        language: language.trim() || "English",
        maxParticipants,
        tags,
        status: "Live",
        problems: selectedProblemIds // include problem IDs
      }).unwrap();

      toast.success("Peer interview lobby launched successfully!");
      
      // Auto navigate to active WebRTC room page
      if (room?.data?.id) {
        navigate(`/room/${room.data.id}`);
      } else {
        navigate("/peer-meeting");
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to launch peer lobby. Please try again.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative min-h-screen"
    >
      <AppHeader title="Launch Peer Lobby" subtitle="Spawn a real-time collaborative sandbox with live audio/video" />

      <div className="p-6 md:p-10 max-w-2xl mx-auto space-y-6">
        {/* Back Button and Breadcrumb */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate("/peer-meeting")}
            className="group rounded-xl border border-border/20 bg-background/50 hover:bg-primary/5 transition-all text-xs font-bold uppercase tracking-widest cursor-pointer px-4 h-10 flex items-center gap-2"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Back to Peer Lobby
          </Button>

          <div className="flex items-center gap-1.5 text-muted-foreground/60 font-black text-[10px] uppercase tracking-widest">
            <span>Peer Lobby</span>
            <span>/</span>
            <span className="text-primary flex items-center gap-1">
              <Video size={12} className="text-primary animate-pulse" /> Launch Lobby
            </span>
          </div>
        </div>

        {/* Tab Selector */}
        <Card className="border-border/40 bg-background/40 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl">
          <CardContent className="p-6 space-y-6">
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
                1. Room Details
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

            <form onSubmit={handleSubmit} className="space-y-6">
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
                      <Label htmlFor="title" className="text-xs font-black uppercase tracking-wider text-muted-foreground">Lobby Title / Objective</Label>
                      <Input
                        id="title"
                        placeholder="e.g. System Design Prep: TinyURL"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                        required
                      />
                    </div>

                    {/* Language & Max Participants */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="language" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Languages className="size-4" /> Language / Core Tech
                        </Label>
                        <Input
                          id="language"
                          placeholder="e.g. JavaScript, Python, Go"
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="maxParticipants" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Users className="size-4" /> Max Peers
                        </Label>
                        <Input
                          id="maxParticipants"
                          type="number"
                          min="2"
                          max="10"
                          value={maxParticipants}
                          onChange={(e) => setMaxParticipants(parseInt(e.target.value) || 2)}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                          required
                        />
                      </div>
                    </div>

                    {/* Problems Count limit & Intensity */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="questions" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Sparkles className="size-4" /> Problems Count Limit
                        </Label>
                        <Input
                          id="questions"
                          type="number"
                          min="1"
                          max="20"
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

                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Sparkles className="size-4" /> ELO Target / Intensity
                        </Label>
                        <div className="grid grid-cols-3 gap-3 h-11">
                          {(["Low", "Medium", "High"] as const).map((level) => (
                            <button
                              key={level}
                              type="button"
                              onClick={() => setIntensity(level)}
                              className={cn(
                                "rounded-xl font-black text-xs uppercase tracking-wider border transition-all cursor-pointer text-center flex items-center justify-center",
                                intensity === level
                                  ? level === "Low" 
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
                    </div>

                    {/* Tag Input */}
                    <div className="space-y-2">
                      <Label htmlFor="tags" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Tags className="size-4" /> Lobby Tags
                      </Label>
                      <div className="flex gap-3">
                        <Input
                          id="tags"
                          placeholder="e.g. dynamic-programming"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddTag();
                            }
                          }}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium flex-1"
                        />
                        <Button
                          type="button"
                          onClick={handleAddTag}
                          variant="outline"
                          className="rounded-xl border-border/40 bg-background/50 hover:bg-primary/5 cursor-pointer size-11 flex items-center justify-center shrink-0"
                          size="icon"
                        >
                          <Plus className="size-5" />
                        </Button>
                      </div>
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              onClick={() => handleRemoveTag(tag)}
                              className="font-bold text-[9px] uppercase tracking-widest bg-muted/50 border border-border/40 cursor-pointer hover:bg-destructive hover:text-destructive-foreground hover:border-destructive/30 rounded-lg px-2.5 py-1"
                            >
                              {tag} &times;
                            </Badge>
                          ))}
                        </div>
                      )}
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
                        <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">Select challenges for this room</h4>
                        <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-wider mt-0.5">
                          Selected {selectedProblemIds.length} challenge{selectedProblemIds.length !== 1 ? 's' : ''} out of {questions} maximum allowed
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedProblemIds.length > 0 && (
                          <Button
                            type="button"
                            onClick={() => setSelectedProblemIds([])}
                            variant="ghost"
                            className="text-[10px] font-black uppercase tracking-widest text-destructive hover:bg-destructive/10 h-8 px-3 rounded-lg"
                          >
                            Clear Selection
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
                                  {isChecked && <Check className="size-3 stroke-[3]" />}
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
              <div className="flex flex-col-reverse md:flex-row justify-end gap-3 border-t border-border/10 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/peer-meeting")}
                  className="rounded-xl border-border/40 bg-background/50 hover:bg-primary/5 font-black text-xs uppercase tracking-widest cursor-pointer h-11 px-6"
                >
                  Cancel
                </Button>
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
                    type="submit"
                    disabled={isLoading}
                    className="rounded-xl bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all font-black text-xs uppercase tracking-widest cursor-pointer h-11 px-6 flex items-center gap-2 shadow-lg shadow-primary/20"
                  >
                    {isLoading ? "Launching..." : "Launch Room"}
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
