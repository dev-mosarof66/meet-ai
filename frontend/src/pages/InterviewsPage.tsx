import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Video,
  Calendar,
  Clock,
  Plus,
  Bell,
  Play,
  User,
  History,
  Sparkles,
  Activity,
  Mic2,
  TrendingUp,
  Search,
  ChevronDown,
  ArrowRight,
  Zap,
  ArrowUpRight,
  Target,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";

import { useGetInterviewSessionsQuery } from "@/store/interviewSessionsApi";
import { useGetUserStatsQuery } from "@/store/usersApi";
import { AppHeader } from "@/components/common/app-header";

const CATEGORIES = ["All", "AI Interviews", "Peer Practice", "Mock Sessions", "History"];

export default function InterviewsPage() {
  const navigate = useNavigate();
  const { data: statsResponse } = useGetUserStatsQuery();
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  // Fetch from Backend using RTK Query
  const { data: apiResponse, isLoading } = useGetInterviewSessionsQuery({
    search: searchQuery || undefined,
    category: activeTab === "All"
      ? undefined
      : activeTab === "AI Interviews"
        ? "AI"
        : activeTab === "Peer Practice"
          ? "Peer"
          : undefined,
  });

  const filteredInterviews = apiResponse?.data || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative min-h-screen"
    >
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 -z-10 size-48 md:size-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 -z-10 size-48 md:size-96 bg-highlight/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <AppHeader title="Interviews" subtitle="Master your interview skills" />

      <div className="p-6 md:p-10 space-y-10 max-w-7xl mx-auto">
        {/* Header Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "Total Sessions", value: statsResponse?.data?.interviews?.totalSessions?.toString() || "0", total: "Lifetime", icon: History, color: "primary", bg: "bg-primary/5" },
            { label: "Avg. Performance", value: statsResponse?.data?.interviews?.avgPerformance || "4.0", total: "/ 5.0", icon: Activity, color: "highlight", bg: "bg-highlight/5" },
            { label: "Active Streak", value: statsResponse?.data?.interviews?.activeStreak !== undefined ? `${statsResponse.data.interviews.activeStreak}` : "0", total: "Days", icon: Zap, color: "orange-500", bg: "bg-orange-500/5" }
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={cn("border-border/40 shadow-xl shadow-black/5 rounded-xl overflow-hidden relative group hover:border-primary/20 transition-all duration-500", stat.bg)}>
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

        {/* Quick Actions / New Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card 
              className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all duration-500 rounded-[2rem] shadow-2xl shadow-black/5 group cursor-pointer h-full"
              onClick={() => {
                toast.success("Initializing AI Interview Simulation...");
                navigate("/room/ai-simulation-session");
              }}
            >
              <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="px-6 relative z-10 flex flex-col h-full justify-between gap-6">
                <div className="w-full flex flex-col gap-4 ">
                  <div className="w-full flex flex-col md:flex-row items-center gap-4">
                    <div className="size-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-500">
                      <Sparkles className="size-6 text-primary" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-black">AI Interview Simulation</h2>
                  </div>
                  <p className="text-muted-foreground font-medium text-sm md:text-base leading-relaxed">
                    Practice with our advanced AI that mimics technical interviewers from top tech firms.
                  </p>
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Clock className="size-3 md:size-4 text-primary" />
                      <span className="text-xs md:text-sm font-bold">45 mins</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="size-3 md:size-4 text-primary" />
                      <span className="text-xs md:text-sm font-bold">Available 24/7</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge className="bg-primary/10 text-primary border-primary/20 px-4  rounded-xl font-black text-[10px] uppercase tracking-widest hidden md:block">Available Now</Badge>
                  <div className="flex items-center gap-2 font-black text-xs uppercase tracking-[0.2em] group-hover:text-primary transition-colors">
                    Start Session <ArrowUpRight className="size-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card 
              className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-highlight/30 transition-all duration-500 rounded-[2rem] shadow-2xl shadow-black/5 group cursor-pointer h-full"
              onClick={() => {
                toast.success("Connecting to Peer Practice Lobby...");
                navigate("/room/peer-practice-session");
              }}
            >
              <div className="absolute inset-0 bg-linear-to-br from-highlight/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="px-6 relative z-10 flex flex-col h-full justify-between gap-6">
                <div className="w-full flex flex-col gap-4 md:gap-6">
                  <div className="w-full flex flex-col md:flex-row items-center gap-4">
                    <div className="size-12 rounded-full bg-highlight/10 border border-highlight/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-highlight/20 transition-all duration-500">
                      <Users className="size-6 text-highlight" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-black">Peer Practice Session</h2>
                  </div>
                  <p className="text-muted-foreground font-medium text-sm md:text-base leading-relaxed">
                    Connect with fellow engineers to practice system design or algorithmic problems live.
                  </p>
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Clock className="size-3 md:size-4 text-highlight" />
                      <span className="text-xs md:text-sm font-bold">60 mins</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="size-3 md:size-4 text-highlight" />
                      <span className="text-xs md:text-sm font-bold">Today, 8:00 PM</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge className="bg-highlight/10 text-highlight border-highlight/20 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest hidden md:block">24 Active Users</Badge>
                  <div className="flex items-center gap-2 font-black text-xs uppercase tracking-[0.2em] group-hover:text-highlight transition-colors">
                    Schedule Now <ArrowUpRight className="size-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="space-y-8">
          <div className="w-full flex gap-6 items-center justify-between">
            <div className="relative lg:max-w-xl group flex-1">
              <Search className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 size-4 md:size-5 text-foreground group-focus-within:text-primary transition-colors z-10" />
              <Input
                placeholder="Search by title or topic..."
                className="pl-9 md:pl-14 py-6 bg-background/50 backdrop-blur-sm border-border/40 rounded-xl focus-visible:ring-primary/20 focus-visible:border-primary/40 text-base font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="flex items-center gap-2 md:hidden w-full px-4 py-3 rounded-xl bg-muted/20 border border-border/40 font-black text-[10px] uppercase tracking-widest text-muted-foreground"
            >
              <Target className="size-4 text-primary" />
              Filter Sessions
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
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {CATEGORIES.map(category => (
                      <motion.button
                        key={category}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveTab(category)}
                        className={cn(
                          "px-4 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-[0.15em] transition-all border-2 cursor-pointer text-center truncate",
                          activeTab === category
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

        {/* Interview List */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + searchQuery + isLoading}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {isLoading ? (
                // Pulse loading skeleton matching the premium layout
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="relative overflow-hidden bg-background/25 border border-border/20 rounded-xl p-6 flex flex-col md:flex-row md:items-center gap-6 animate-pulse">
                    <div className="size-12 md:size-14 rounded-full bg-muted/20 shrink-0" />
                    <div className="flex-1 space-y-3 min-w-0">
                      <div className="flex items-center gap-3">
                        <div className="h-4 bg-muted/20 rounded-md w-16" />
                        <div className="h-3 bg-muted/20 rounded-md w-24" />
                      </div>
                      <div className="h-6 bg-muted/20 rounded-md w-3/4" />
                    </div>
                    <div className="flex flex-col items-center md:items-end gap-4 md:border-l md:border-primary/10 md:pl-10 shrink-0">
                      <div className="flex gap-4">
                        <div className="space-y-2">
                          <div className="h-4 bg-muted/20 rounded-md w-16" />
                          <div className="h-2 bg-muted/20 rounded-md w-10" />
                        </div>
                        <div className="space-y-2">
                          <div className="h-4 bg-muted/20 rounded-md w-16" />
                          <div className="h-2 bg-muted/20 rounded-md w-10" />
                        </div>
                      </div>
                      <div className="h-10 bg-muted/20 rounded-md w-28" />
                    </div>
                  </div>
                ))
              ) : (
                filteredInterviews.map((interview) => (
                  <Card key={interview.id} className="group relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all duration-500 rounded-xl shadow-xl shadow-black/5">
                    <div className="absolute inset-0 bg-linear-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    <CardContent className="flex flex-col md:flex-row md:items-center gap-6 relative z-10 px-4">
                      {/* Icon */}
                      <div className="shrink-0">
                        <div className={cn(
                          "size-12 md:size-14 rounded-full flex items-center justify-center border shadow-inner transition-all duration-500 group-hover:scale-110",
                          interview.type === "AI Interview"
                            ? "bg-primary/10 text-primary border-primary/20"
                            : "bg-highlight/10 text-highlight border-highlight/20"
                        )}>
                          {interview.type === "AI Interview" ? <Sparkles className="size-5 md:size-7" /> : <User className="size-5 md:size-7" />}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-black text-[9px] px-3 py-1 rounded-lg uppercase tracking-widest border-2",
                              interview.type === "AI Interview" ? "text-primary border-primary/10 bg-primary/5" : "text-highlight border-highlight/10 bg-highlight/5"
                            )}
                          >
                            {interview.type}
                          </Badge>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">{interview.company}</span>
                          {interview.status === "ready" && (
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                              <div className="size-1.5 bg-green-500 rounded-full animate-pulse" />
                              <span className="text-[8px] font-black uppercase text-green-500 tracking-widest">Live Now</span>
                            </div>
                          )}
                        </div>
                        <h3 className="text-xl md:text-2xl font-black tracking-tight group-hover:text-primary transition-colors duration-300 truncate">
                          {interview.title}
                        </h3>
                        {interview.partnerName && (
                          <p className="text-sm font-bold text-muted-foreground mt-1">Practice session with <span className="text-foreground border-b border-primary/20">{interview.partnerName}</span></p>
                        )}
                      </div>

                      <div className="flex flex-col items-center md:items-end gap-6 md:gap-3 md:border-l md:border-primary/20 md:pl-10 pr-4">
                        <div className="flex flex-wrap items-start md:items-center gap-6">
                          <div className="flex flex-col text-left md:text-right">
                            <span className="text-sm font-black flex items-center gap-2 tracking-tight">
                              <Calendar className="size-3.5 text-muted-foreground/40" />
                              {interview.time}
                            </span>
                            <span className="text-[9px] uppercase font-bold text-muted-foreground/40 tracking-widest mt-0.5">Scheduled</span>
                          </div>
                          <div className="flex flex-col text-left md:text-right">
                            <span className="text-sm font-black flex items-center gap-2 tracking-tight">
                              <Clock className="size-3.5 text-muted-foreground/40" />
                              {interview.duration}
                            </span>
                            <span className="text-[9px] uppercase font-bold text-muted-foreground/40 tracking-widest mt-0.5">Duration</span>
                          </div>
                        </div>

                        <Button 
                          className={cn(
                            "h-10 px-6 rounded-xl font-black gap-2 transition-all duration-500 hover:scale-105 active:scale-95 text-sm md:text-base",
                            interview.status === "ready"
                              ? "bg-primary text-primary-foreground shadow-xl shadow-primary/20"
                              : "bg-muted/50 text-muted-foreground border border-border/40"
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (interview.status === "ready") {
                              navigate(`/room/${interview.id}`);
                            } else {
                              toast.info(`Session is scheduled for ${interview.time}. Check details later.`);
                            }
                          }}
                        >
                          {interview.status === "ready" ? <><Play className="size-3 md:size-4 fill-current" /> Join Now</> : "Details"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </motion.div>
          </AnimatePresence>

          {filteredInterviews.length === 0 && !isLoading && (
            <div className="py-32 text-center space-y-6">
              <div className="size-16 bg-muted/20 flex items-center justify-center mx-auto ring-1 ring-border/50 shadow-inner rounded-full">
                <Activity className="size-8 text-muted-foreground/30" />
              </div>
              <div className="space-y-3 px-6">
                <h3 className="text-2xl font-black tracking-tight">No sessions found</h3>
                <p className="text-muted-foreground max-w-sm mx-auto font-medium">Try adjusting your filters or search query.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
