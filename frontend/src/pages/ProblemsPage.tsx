import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { useGetProblemsQuery } from "@/store/problemsApi";
import { useGetUserStatsQuery } from "@/store/usersApi";
import { AppHeader } from "@/components/common/app-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search,
  Brain,
  Zap,
  CheckCircle2,
  Circle,
  SlidersHorizontal,
  Calendar,
  Layers,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";

const CATEGORIES = ["All", "Arrays", "Strings", "Trees", "DP", "Graphs", "System Design"];

export default function ProblemsPage() {
  const navigate = useNavigate();
  const { data: statsResponse } = useGetUserStatsQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter States
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [difficultyFilter, setDifficultyFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);


  const { data: apiResponse, isLoading } = useGetProblemsQuery({
    page: currentPage,
    limit: itemsPerPage,
    search: searchQuery || undefined,
    category: selectedCategory === "All" ? undefined : selectedCategory,
    difficulty: difficultyFilter.length > 0 ? difficultyFilter[0] : undefined,
  });

  const filteredProblems = useMemo(() => {
    let list = apiResponse?.data || [];
    if (statusFilter.length > 0) {
      list = list.filter(problem => {
        const isSolved = problem.status === "solved";
        if (statusFilter.includes("Solved") && statusFilter.includes("Unsolved")) {
          return true;
        }
        if (statusFilter.includes("Solved")) {
          return isSolved;
        }
        if (statusFilter.includes("Unsolved")) {
          return !isSolved;
        }
        return true;
      });
    }
    return list;
  }, [apiResponse, statusFilter]);

  // Pagination Logic from backend metadata
  const totalPages = apiResponse?.meta?.totalPages || 1;
  const currentItems = filteredProblems;

  const toggleFilter = (list: string[], setList: (val: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative min-h-screen"
    >
      {/* Header */}
      <AppHeader title="Problems" subtitle="Explore and master algorithms" />

      <div className="p-6 md:p-10 space-y-10 max-w-7xl mx-auto">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "Solved", value: statsResponse?.data?.problems?.solved?.toString() || "0", total: statsResponse?.data?.problems?.totalProblems ? `/ ${statsResponse.data.problems.totalProblems}` : "/ 150", icon: CheckCircle2, color: "primary", bg: "bg-primary/5" },
            { label: "Streak", value: statsResponse?.data?.problems?.streak !== undefined ? `${statsResponse.data.problems.streak} Days` : "0 Days", total: "Record", icon: Zap, color: "orange-500", bg: "bg-orange-500/5" },
            { label: "ELO Rating", value: statsResponse?.data?.problems?.eloRating?.toString() || "1200", total: "Global", icon: Brain, color: "purple-500", bg: "bg-purple-500/5" }
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={cn("border-border/40 shadow-2xl shadow-black/5 rounded-xl overflow-hidden relative group hover:border-primary/20 transition-all duration-500", stat.bg)}>
                <CardContent className="p-5 flex flex-col gap-1">
                  <div className="w-full flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <p className={cn("text-sm font-black uppercase tracking-[0.2em]", `text-${stat.color}`)}>{stat.label}</p>
                      <div className="flex items-baseline gap-2">
                        <h3 className="text-4xl font-black tracking-tighter">{stat.value}</h3>
                        <span className="text-muted-foreground font-bold text-sm">{stat.total}</span>
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        <div className={cn("size-1.5 rounded-full animate-pulse", `bg-${stat.color}`)} />
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tight">Active Performance</p>
                      </div>
                    </div>
                    {/* icon */}
                    <div className={cn("p-2 rounded-full", stat.bg)}>
                      <stat.icon className={`size-8 text-${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="space-y-8">
          <div className="w-full flex flex-col items-start md:flex-row gap-6 md:items-center justify-between">
            <div className="relative lg:max-w-xl group flex-1 w-full">
              <Search className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 size-4 md:size-5 text-foreground group-focus-within:text-primary transition-colors z-10" />
              <Input
                placeholder="Search problems by title, tag or category..."
                className="pl-9 md:pl-14 py-6 bg-background/50 backdrop-blur-sm border-border/40 rounded-xl focus-visible:ring-primary/20 focus-visible:border-primary/40 text-base font-medium"
                value={searchQuery}
                onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                }}
              />
            </div>

            {/* Actions Row */}
            <div className="flex items-end justify-end gap-3 shrink-0 w-full md:w-auto">
              <Button
                onClick={() => navigate("/problems/create")}
                size={'xs'}
                className="rounded-xl h-10 px-5 bg-primary font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <Plus size={16} /> Create Challenge
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="bg-card hover:bg-muted/50 transition-colors border-border/40 rounded-full border-2 p-3 group cursor-pointer">
                    <SlidersHorizontal size={16} className="group-hover:text-primary transition-colors" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-2xl bg-background/80 backdrop-blur-xl border-border/40 p-2 shadow-2xl">
                  <DropdownMenuLabel className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Refine Search</DropdownMenuLabel>

                  {/* Sort By Date */}
                  <DropdownMenuItem
                    onClick={() => setSortBy(sortBy === "newest" ? "oldest" : "newest")}
                    className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors"
                  >
                    <Calendar className="size-4 text-primary" />
                    <span className="font-bold text-xs flex-1">Sort by {sortBy === "newest" ? "Oldest" : "Newest"}</span>
                    <ArrowUpDown className="size-3 text-muted-foreground" />
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-border/40 my-1" />

                  {/* Hardness Submenu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors data-[state=open]:bg-primary/10">
                      <Layers className="size-4 text-orange-500" />
                      <span className="font-bold text-xs">Hardness</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className="w-40 rounded-2xl bg-background/90 backdrop-blur-xl border-border/40 p-2 shadow-2xl ml-2">
                        {["Easy", "Medium", "Hard"].map((level) => (
                          <DropdownMenuItem
                            key={level}
                            onClick={() => {
                                toggleFilter(difficultyFilter, setDifficultyFilter, level);
                                setCurrentPage(1);
                            }}
                            className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors"
                          >
                            <div className={cn(
                              "size-2 rounded-full",
                              level === "Easy" ? "bg-green-500" : level === "Medium" ? "bg-orange-500" : "bg-red-500"
                            )} />
                            <span className="font-bold text-xs flex-1">{level}</span>
                            {difficultyFilter.includes(level) && <CheckCircle className="size-3 text-primary" />}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>

                  {/* Status Submenu */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors data-[state=open]:bg-primary/10">
                      <CheckCircle2 className="size-4 text-emerald-500" />
                      <span className="font-bold text-xs">Status</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className="w-40 rounded-2xl bg-background/90 backdrop-blur-xl border-border/40 p-2 shadow-2xl ml-2">
                        {["Solved", "Unsolved"].map((status) => (
                          <DropdownMenuItem
                            key={status}
                            onClick={() => {
                                toggleFilter(statusFilter, setStatusFilter, status);
                                setCurrentPage(1);
                            }}
                            className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors"
                          >
                            {status === "Solved" ? <CheckCircle className="size-4 text-emerald-500" /> : <HelpCircle className="size-4 text-muted-foreground" />}
                            <span className="font-bold text-xs flex-1">{status}</span>
                            {statusFilter.includes(status) && <div className="size-1.5 bg-primary rounded-full" />}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>

                  {(difficultyFilter.length > 0 || statusFilter.length > 0) && (
                    <>
                      <DropdownMenuSeparator className="bg-border/40 my-1" />
                      <DropdownMenuItem
                        onClick={() => {
                          setDifficultyFilter([]);
                          setStatusFilter([]);
                          setCurrentPage(1);
                        }}
                        className="rounded-xl h-10 cursor-pointer text-destructive focus:bg-destructive/10 transition-colors justify-center"
                      >
                        <span className="font-black text-[10px] uppercase tracking-widest">Clear</span>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Collapsible Categories */}
          <div className="space-y-4">
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="flex items-center gap-2 md:hidden w-full px-4 py-3 rounded-xl bg-muted/20 border border-border/40 font-black text-[10px] uppercase tracking-widest text-muted-foreground"
            >
              <Layers className="size-4 text-primary" />
              Categories
              <motion.div
                animate={{ rotate: isCategoriesOpen ? 180 : 0 }}
                className="ml-auto"
              >
                <ChevronDown className="size-4" />
              </motion.div>
            </button>

            <AnimatePresence>
              {(isCategoriesOpen || (typeof window !== 'undefined' && window.innerWidth >= 768)) && (
                <motion.div
                  initial={typeof window !== 'undefined' && window.innerWidth < 768 ? { height: 0, opacity: 0 } : false}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
                    {CATEGORIES.map(category => (
                      <motion.button
                        key={category}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                            setSelectedCategory(category);
                            setCurrentPage(1);
                        }}
                        className={cn(
                          "px-4 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-[0.15em] transition-all border-2 cursor-pointer text-center truncate",
                          selectedCategory === category
                            ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                            : "bg-background/50 border-border/40 text-muted-foreground hover:border-primary/20 hover:text-foreground"
                        )}
                      >
                        {category}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Problems List */}
        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse bg-background/20 backdrop-blur-xl border border-border/20 p-5 rounded-xl flex items-center gap-4">
                <div className="size-10 rounded-full bg-muted/40 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-muted/40 w-24 rounded-lg" />
                  <div className="h-5 bg-muted/40 w-1/3 rounded-lg" />
                  <div className="flex gap-2">
                    <div className="h-4 bg-muted/40 w-16 rounded-lg" />
                    <div className="h-4 bg-muted/40 w-12 rounded-lg" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage + selectedCategory + searchQuery}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {currentItems.map((problem) => {
                  const status = problem.status || "todo";
                  return (
                    <Card key={problem.id} onClick={() => navigate(`/problems/${problem.id}`)} className="group relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all duration-500 rounded-xl shadow-xl shadow-black/5 cursor-pointer">
                      <div className="absolute inset-0 bg-linear-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                      <CardContent className="flex flex-col md:flex-row md:items-center gap-4 relative z-10">
                        {/* Status Icon */}
                        <div className="shrink-0">
                          {status === "solved" ? (
                            <div className="size-10 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20 shadow-inner shadow-green-500/10">
                              <CheckCircle2 className="size-5 text-green-500" />
                            </div>
                          ) : status === "attempted" ? (
                            <div className="size-10 rounded-full bg-orange-500/10 flex items-center justify-center border border-orange-500/20 shadow-inner shadow-orange-500/10">
                              <Circle className="size-5 text-orange-500 fill-orange-500/20" />
                            </div>
                          ) : (
                            <div className="size-10 rounded-full bg-muted/40 flex items-center justify-center border border-border/40">
                              <Circle className="size-5 text-muted-foreground/30" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-black text-[9px] px-3 py-1 rounded-lg uppercase tracking-widest border-2",
                                problem.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
                                problem.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
                                problem.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
                              )}
                            >
                              {problem.difficulty}
                            </Badge>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">{problem.category}</span>
                          </div>
                          <h3 className="text-lg font-black tracking-tight group-hover:text-primary transition-colors duration-300 truncate">
                            {problem.title}
                          </h3>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {(problem.tags || []).map(tag => (
                              <span key={tag} className="text-[10px] font-bold text-muted-foreground/50 border border-border/20 px-2.5 py-1 rounded-lg bg-muted/5 group-hover:border-primary/20 transition-colors">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-row md:flex-col items-center md:items-end gap-6 md:gap-2 md:border-l md:border-primary/20 md:pl-10 pr-4">
                          <div className="flex flex-col text-left md:text-right">
                            <span className="text-base font-black tracking-tight">{problem.acceptance}</span>
                            <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Acceptance</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}

          {!isLoading && filteredProblems.length === 0 && (
            <div className="py-32 text-center space-y-6">
              <div className="size-16 bg-muted/20 flex items-center justify-center mx-auto ring-1 ring-border/50 shadow-inner rounded-full">
                <Search className="size-8 text-muted-foreground/30" />
              </div>
              <div className="space-y-3 px-6">
                <h3 className="text-2xl font-black tracking-tight">No results found</h3>
                <p className="text-muted-foreground max-w-sm mx-auto font-medium">We couldn't find any problems matching your current search or filters.</p>
              </div>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-10">
              <Button
                variant="outline"
                size="icon"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="rounded-xl border-border/40 bg-background/50 hover:bg-primary/5 transition-all"
              >
                <ChevronLeft className="size-4" />
              </Button>

              <div className="flex items-center gap-1.5 px-4">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    onClick={() => handlePageChange(page)}
                    className={cn(
                      "size-10 rounded-xl font-black transition-all",
                      currentPage === page 
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-110" 
                        : "border-border/40 bg-background/50 hover:bg-primary/5"
                    )}
                  >
                    {page}
                  </Button>
                ))}
              </div>

              <Button
                variant="outline"
                size="icon"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="rounded-xl border-border/40 bg-background/50 hover:bg-primary/5 transition-all"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
      
    </motion.div>
  );
}
