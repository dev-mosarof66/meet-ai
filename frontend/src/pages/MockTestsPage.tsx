import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Clock,
  Trophy,
  BarChart3,
  Search,
  Lock,
  SlidersHorizontal,
  Calendar,
  Layers,
  CheckCircle,
  ChevronDown,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Plus
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

import { useGetMockTestsQuery } from "@/store/mockTestsApi";
import { useGetUserStatsQuery } from "@/store/usersApi";
import { AppHeader } from "@/components/common/app-header";

const CATEGORIES = ["All", "Full Stack", "Frontend", "Backend", "DS & Algo", "System Design"];

export default function MockTestsPage() {
  const navigate = useNavigate();
  const { data: statsResponse } = useGetUserStatsQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter States
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [difficultyFilter, setDifficultyFilter] = useState<string[]>([]);

  // Fetch from Backend using RTK Query
  const { data: apiResponse, isLoading } = useGetMockTestsQuery({
    page: currentPage,
    limit: itemsPerPage,
    search: searchQuery || undefined,
    category: selectedCategory === "All" ? undefined : selectedCategory,
    difficulty: difficultyFilter.length > 0 ? difficultyFilter[0] : undefined,
  });

  const currentItems = apiResponse?.data || [];
  const totalPages = apiResponse?.meta?.totalPages || 0;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFilter = (list: string[], setList: (val: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
    setCurrentPage(1);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative min-h-screen"
    >
      {/* Background Decorative Blobs */}
      <div className="absolute top-0 right-0 -z-10 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 -z-10 w-[400px] h-[400px] bg-brand-blue/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <AppHeader title="Mock Tests" subtitle="Real-world interview simulations" />

      <div className="p-6 md:p-10 space-y-10 max-w-7xl mx-auto">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "Tests Taken", value: statsResponse?.data?.mockTests?.testsTaken?.toString() || "0", total: statsResponse?.data?.mockTests?.totalTests ? `/ ${statsResponse.data.mockTests.totalTests}` : "/ 45", icon: Trophy, color: "primary", bg: "bg-primary/5" },
            { label: "Avg. Percentile", value: statsResponse?.data?.mockTests?.avgPercentile || "50th", total: "Global", icon: BarChart3, color: "brand-blue", bg: "bg-brand-blue/5" },
            { label: "Practice Hours", value: statsResponse?.data?.mockTests?.practiceHours || "0h", total: "This Month", icon: Clock, color: "orange-500", bg: "bg-orange-500/5" }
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
                    </div>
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
          <div className="w-full flex flex-col items-start md:flex-row md:items-center justify-between gap-3">
            <div className="relative lg:max-w-xl group flex-1 w-full">
              <Search className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 size-4 md:size-5 text-foreground group-focus-within:text-primary transition-colors z-10" />
              <Input
                placeholder="Search tests by title or company..."
                className="pl-9 md:pl-14 py-6 bg-background/50 backdrop-blur-sm border-border/40 rounded-xl focus-visible:ring-primary/20 focus-visible:border-primary/40 text-base font-medium"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Actions: Create Mock & Filters */}
            <div className="flex items-end justify-end gap-3 shrink-0 w-full md:w-auto">
              <Button
                onClick={() => navigate("/mock-tests/create")}
                className="rounded-xl h-11 px-5 bg-primary font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <Plus size={16} /> <span>Create Test</span>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="bg-card hover:bg-muted/50 transition-colors border-border/40 rounded-full border-2 p-3 group cursor-pointer">
                    <SlidersHorizontal size={16} className="group-hover:text-primary transition-colors" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-2xl bg-background/80 backdrop-blur-xl border-border/40 p-2 shadow-2xl">
                  <DropdownMenuLabel className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                    Refine Tests
                  </DropdownMenuLabel>

                  <DropdownMenuItem
                    onClick={() => setSortBy(sortBy === "newest" ? "oldest" : "newest")}
                    className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors"
                  >
                    <Calendar className="size-4 text-primary" />
                    <span className="font-bold text-xs flex-1">Sort by {sortBy === "newest" ? "Oldest" : "Newest"}</span>
                    <ArrowUpDown className="size-3 text-muted-foreground" />
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-border/40 my-1" />

                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors data-[state=open]:bg-primary/10">
                      <Layers className="size-4 text-orange-500" />
                      <span className="font-bold text-xs">Difficulty</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className="w-40 rounded-2xl bg-background/90 backdrop-blur-xl border-border/40 p-2 shadow-2xl ml-2">
                        {["Easy", "Medium", "Hard"].map((level) => (
                          <DropdownMenuItem
                            key={level}
                            onClick={() => toggleFilter(difficultyFilter, setDifficultyFilter, level)}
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

                  {difficultyFilter.length > 0 && (
                    <>
                      <DropdownMenuSeparator className="bg-border/40 my-1" />
                      <DropdownMenuItem
                        onClick={() => {
                          setDifficultyFilter([]);
                          setCurrentPage(1);
                        }}
                        className="rounded-xl h-10 cursor-pointer text-destructive focus:bg-destructive/10 transition-colors justify-center"
                      >
                        <span className="font-black text-[10px] uppercase tracking-widest">Clear Filters</span>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="flex items-center gap-2 md:hidden w-full px-4 py-3 rounded-xl bg-muted/20 border border-border/40 font-black text-[10px] uppercase tracking-widest text-muted-foreground"
            >
              <Layers className="size-4 text-primary" />
              Test Categories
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
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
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

        {/* Tests List (Cards Style) */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage + selectedCategory + searchQuery + isLoading}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="w-full grid grid-cols-1 xl:grid-cols-2 gap-6"
            >
              {isLoading ? (
                // Sleek loading skeleton grid matching card layout
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="relative overflow-hidden bg-background/25 border border-border/20 rounded-xl p-6 h-[240px] flex flex-col justify-between animate-pulse">
                    <div className="flex items-center gap-4">
                      <div className="size-14 rounded-full bg-muted/20" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 bg-muted/20 rounded-md w-1/4" />
                        <div className="h-6 bg-muted/20 rounded-md w-3/4" />
                      </div>
                    </div>
                    <div className="flex gap-6 mt-4">
                      <div className="h-4 bg-muted/20 rounded-md w-16" />
                      <div className="h-4 bg-muted/20 rounded-md w-16" />
                      <div className="h-4 bg-muted/20 rounded-md w-24" />
                    </div>
                    <div className="flex justify-between items-center mt-6">
                      <div className="space-y-2">
                        <div className="h-6 bg-muted/20 rounded-md w-12" />
                        <div className="h-3 bg-muted/20 rounded-md w-16" />
                      </div>
                      <div className="h-6 bg-muted/20 rounded-md w-24" />
                    </div>
                  </div>
                ))
              ) : (
                currentItems.map((test) => (
                  <Card 
                    key={test.id} 
                    onClick={() => {
                      if (!test.isLocked) {
                        navigate(`/mock-tests/${test.id}`);
                      }
                    }}
                    className={cn("group relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all duration-500 rounded-xl shadow-xl shadow-black/5 hover:-translate-y-1", test.isLocked ? "cursor-not-allowed" : "cursor-pointer")}
                  >
                    {test.isLocked && (
                      <div className="absolute inset-0 z-20 bg-background/60 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center">
                        <motion.div
                          initial={{ scale: 0.8 }}
                          animate={{ scale: 1 }}
                          className="size-10 rounded-full bg-primary/10 flex items-center justify-center mb-4 border border-primary/20 shadow-xl"
                        >
                          <Lock className="size-6 text-primary" />
                        </motion.div>
                        <h4 className="font-black text-xl tracking-tight">Pro Assessment</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 max-w-[200px] font-bold uppercase tracking-tight">Unlock with MeetAI Pro</p>
                        <Button className="mt-6 rounded-xl h-10 px-6 bg-primary font-black shadow-lg shadow-primary/20 text-xs">Upgrade Now</Button>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-linear-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    <CardContent className="flex flex-col  gap-8 relative z-10">
                      {/* Test Icon */}
                      <div className="w-full flex items-center gap-4">
                        <div className="size-14 rounded-full bg-muted/40 border border-border/40 flex items-center justify-center group-hover:border-primary/20 group-hover:bg-primary/5 transition-all duration-500">
                          <FileText className="size-7 text-primary group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-black text-[9px] px-3 py-1 rounded-lg uppercase tracking-widest border-2",
                                test.difficulty === "Easy" && "text-green-500 border-green-500/10 bg-green-500/5",
                                test.difficulty === "Medium" && "text-orange-500 border-orange-500/10 bg-orange-500/5",
                                test.difficulty === "Hard" && "text-red-500 border-red-500/10 bg-red-500/5",
                              )}
                            >
                              {test.difficulty}
                            </Badge>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">{test.company}</span>
                          </div>
                          <h3 className="text-xl md:text-2xl font-black tracking-tight group-hover:text-primary transition-colors duration-300 truncate">
                            {test.title}
                          </h3>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-6">
                        <div className="flex items-center gap-2">
                          <Clock className="size-4 text-muted-foreground/40" />
                          <span className="text-xs font-bold text-muted-foreground">{test.duration}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BarChart3 className="size-4 text-muted-foreground/40" />
                          <span className="text-xs font-bold text-muted-foreground">{test.questions} Qs</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Trophy className="size-4 text-muted-foreground/40" />
                          <span className="text-xs font-bold text-muted-foreground">{test.stats || "Unlocked"}</span>
                        </div>
                      </div>

                      <div className="flex flex-row items-center justify-between gap-6">
                        <div className="flex flex-col text-left ">
                          <span className="text-lg font-black tracking-tight">{test.acceptance}</span>
                          <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">Success Rate</span>
                        </div>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!test.isLocked) {
                              navigate(`/mock-tests/${test.id}`);
                            }
                          }}
                          className="flex items-center gap-2 text-foreground group-hover:underline group-hover:underline-offset-4 group-hover:text-primary transition-colors duration-300 cursor-pointer"
                        >
                          <span className="text-xs font-bold uppercase tracking-widest">Start Test</span> <ChevronRight className="size-5" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </motion.div>
          </AnimatePresence>

          {currentItems.length === 0 && !isLoading && (
            <div className="py-32 text-center space-y-6">
              <div className="size-16 bg-muted/20 flex items-center justify-center mx-auto ring-1 ring-border/50 shadow-inner rounded-full">
                <Search className="size-8 text-muted-foreground/30" />
              </div>
              <div className="space-y-3 px-6">
                <h3 className="text-2xl font-black tracking-tight">No tests found</h3>
                <p className="text-muted-foreground max-w-sm mx-auto font-medium">Try adjusting your filters or search query.</p>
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
