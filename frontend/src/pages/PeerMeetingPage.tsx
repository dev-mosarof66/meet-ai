import { useState } from "react";
import { useNavigate } from "react-router";
import { AppHeader } from "@/components/common/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Video, 
  Globe,
  Plus, 
  Search,
  ArrowRight,
  Mic,
  Monitor,
  Sparkles,
  Zap,
  Activity,
  ChevronDown,
  Layers,
  Filter
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu";

import { useGetPeerRoomsQuery, useJoinPeerRoomMutation } from "@/store/peerRoomsApi";
import { useGetUserStatsQuery } from "@/store/usersApi";
import { toast } from "sonner";

const CATEGORIES = ["All", "Interview Prep", "System Design", "Competitive Programming", "Career Advice", "Study Group"];

export default function PeerMeetingPage() {
  const navigate = useNavigate();
  const { data: statsResponse } = useGetUserStatsQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [intensityFilter, setIntensityFilter] = useState<string[]>([]);

  // Fetch Rooms from Backend with RTK Query
  const { data: apiResponse, isLoading } = useGetPeerRoomsQuery({
    search: searchQuery || undefined,
    intensity: intensityFilter.length > 0 ? intensityFilter[0] : undefined,
  });

  const [joinRoom, { isLoading: isJoining }] = useJoinPeerRoomMutation();

  const filteredRooms = apiResponse?.data || [];

  const handleJoinRoom = async (roomId: string) => {
    try {
      await joinRoom(roomId).unwrap();
      toast.success("Successfully joined the peer room!");
      navigate(`/room/${roomId}`);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to join the room. Please try again.");
    }
  };

  const toggleIntensity = (level: string) => {
    setIntensityFilter(prev => 
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative min-h-screen"
    >
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 -z-10 size-48 md:size-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 -z-10 size-48 md:size-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

        {/* Header */}
        <AppHeader title="Peer Lobby" subtitle="Collaborate in real-time" />

        <div className="p-6 md:p-10 space-y-10 max-w-7xl mx-auto">
          {/* Header Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: "Peers Online", value: statsResponse?.data?.peerMeeting?.peersOnline || "1,200", total: "Global", icon: Users, color: "primary", bg: "bg-primary/5" },
              { label: "Active Rooms", value: statsResponse?.data?.peerMeeting?.activeRooms?.toString() || "0", total: "Live Now", icon: Activity, color: "primary", bg: "bg-primary/5" },
              { label: "Community Rank", value: statsResponse?.data?.peerMeeting?.communityRank || "Top 5%", total: "This Month", icon: Zap, color: "orange-500", bg: "bg-orange-500/5" }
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

          {/* Quick Start Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <motion.div
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               transition={{ delay: 0.3 }}
             >
                <Card 
                  onClick={() => navigate("/peer-meeting/create")}
                  className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all duration-500 rounded-3xl shadow-2xl shadow-black/5 group cursor-pointer h-full"
                >
                   <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                   <CardContent className="p-6 md:p-8 relative z-10 flex flex-col h-full justify-between gap-6">
                      <div className="w-full flex flex-col gap-4">
                        <div className="w-full flex items-center gap-4">
                          <div className="size-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-500">
                             <Plus className="size-8 text-primary" />
                          </div>
                          <h2 className="text-xl md:text-2xl font-black tracking-tighter">Create Private Room</h2>
                        </div>
                        <p className="text-muted-foreground font-medium text-base leading-relaxed">
                           Start a personalized session and invite your peers to collaborate on code and architecture.
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-border/10">
                         <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest">Start Now</Badge>
                         <div className="flex items-center gap-2 font-black text-xs uppercase tracking-[0.2em] group-hover:text-primary transition-colors">
                            Launch Meeting <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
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
                <Card className="relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all duration-500 rounded-3xl shadow-2xl shadow-black/5 group cursor-pointer h-full">
                   <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                   <CardContent className="p-6 md:p-8 relative z-10 flex flex-col h-full justify-between gap-6">
                      <div className="w-full flex flex-col gap-4">
                        <div className="w-full flex items-center gap-4">
                          <div className="size-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-500">
                             <Zap className="size-8 text-primary" />
                          </div>
                          <h2 className="text-xl md:text-2xl font-black tracking-tighter">Quick Join Session</h2>
                        </div>
                        <p className="text-muted-foreground font-medium text-base leading-relaxed">
                           Instantly match with an active group that fits your level and interests for immediate practice.
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-border/10">
                         <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest">Match Available</Badge>
                         <div className="flex items-center gap-2 font-black text-xs uppercase tracking-[0.2em] group-hover:text-primary transition-colors">
                            Find Match <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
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
                  placeholder="Search by topic, host or tags..."
                  className="pl-9 md:pl-14 py-6 bg-background/50 backdrop-blur-sm border-border/40 rounded-xl focus-visible:ring-primary/20 focus-visible:border-primary/40 text-base font-medium"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={() => navigate("/peer-meeting/create")}
                  className="rounded-xl h-11 px-5 bg-primary font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Plus size={16} /> Create Room
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="bg-card hover:bg-muted/50 transition-colors border-border/40 rounded-full border-2 p-3 group cursor-pointer">
                      <Filter size={16} className="group-hover:text-primary transition-colors" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 rounded-2xl bg-background/80 backdrop-blur-xl border-border/40 p-2 shadow-2xl">
                    <DropdownMenuLabel className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                      Refine Search
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-border/40 my-1" />
                    
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors data-[state=open]:bg-primary/10">
                        <Layers className="size-4 text-orange-500" />
                        <span className="font-bold text-xs">Intensity</span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuSubContent className="w-40 rounded-2xl bg-background/90 backdrop-blur-xl border-border/40 p-2 shadow-2xl ml-2">
                          {["Low", "Medium", "High"].map((level) => (
                            <DropdownMenuItem
                              key={level}
                              onClick={() => toggleIntensity(level)}
                              className="rounded-xl gap-3 h-10 cursor-pointer focus:bg-primary/10 transition-colors"
                            >
                              <div className={cn(
                                "size-2 rounded-full",
                                level === "Low" ? "bg-green-500" : level === "Medium" ? "bg-orange-500" : "bg-red-500"
                              )} />
                              <span className="font-bold text-xs flex-1">{level}</span>
                              {intensityFilter.includes(level) && <Sparkles className="size-3 text-primary" />}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuSubContent>
                      </DropdownMenuPortal>
                    </DropdownMenuSub>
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
                <Globe className="size-4 text-primary" />
                Lobby Categories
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
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map(category => (
                        <motion.button
                          key={category}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setActiveTab(category)}
                          className={cn(
                            "px-4 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-[0.15em] transition-all border-2 cursor-pointer text-center whitespace-nowrap",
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

          {/* Active Rooms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {isLoading ? (
              // 4 beautiful pulsing skeletons matching room cards exactly
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse bg-background/25 border border-border/20 rounded-3xl p-4 h-[260px] flex flex-col justify-between relative overflow-hidden">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-muted/65" />
                      <div className="space-y-1.5">
                        <div className="h-3 w-16 bg-muted/65 rounded" />
                        <div className="h-2 w-10 bg-muted/40 rounded" />
                      </div>
                    </div>
                    <div className="h-5 w-12 bg-muted/40 rounded-lg" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3.5 w-14 bg-muted/40 rounded-lg" />
                    <div className="h-5 w-3/4 bg-muted/65 rounded-xl" />
                  </div>
                  <div className="flex gap-2">
                    <div className="h-4.5 w-14 bg-muted/40 rounded-lg" />
                    <div className="h-4.5 w-14 bg-muted/40 rounded-lg" />
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border/10">
                    <div className="flex gap-2">
                      <div className="size-4.5 rounded-full bg-muted/40" />
                      <div className="size-4.5 rounded-full bg-muted/40" />
                    </div>
                    <div className="h-8 w-16 bg-muted/65 rounded-lg" />
                  </div>
                </div>
              ))
            ) : (
              <AnimatePresence>
                {filteredRooms.map((room, i) => (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card className="group relative overflow-hidden bg-background/40 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all duration-500 rounded-3xl shadow-xl shadow-black/5 hover:-translate-y-1">
                      <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      
                      <CardContent className="p-4 relative z-10 flex flex-col h-full gap-5">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2.5">
                            <div className="size-10 rounded-xl bg-muted/50 border border-border/40 overflow-hidden shadow-inner group-hover:scale-110 transition-transform duration-500 p-0.5">
                              <img 
                                src={room.host?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${room.host?.username || room.host?.id || "host"}`} 
                                alt={room.host?.username || "Host"} 
                                className="w-full h-full rounded-[0.5rem] object-cover"
                              />
                            </div>
                            <div>
                              <p className="text-xs font-black tracking-tight">{room.host?.username || "Host"}</p>
                              <div className="flex items-center gap-1 mt-0.5">
                                 <div className="size-1 bg-green-500 rounded-full animate-pulse" />
                                 <span className="text-[7px] font-black uppercase text-muted-foreground/60 tracking-widest">Host</span>
                              </div>
                            </div>
                          </div>
                          <Badge variant="outline" className="rounded-lg border-border/40 px-1.5 py-0.5 font-black text-[8px] gap-1 uppercase tracking-widest">
                            <Users className="size-2.5 text-primary" /> {room.participants}/{room.maxParticipants}
                          </Badge>
                        </div>

                        <div className="space-y-2.5">
                           <div className="flex items-center gap-1.5">
                              <Badge className={cn(
                                "text-[7px] font-black uppercase tracking-widest px-1 py-0.5 border-none",
                                room.intensity === "High" ? "bg-red-500/10 text-red-500" : room.intensity === "Medium" ? "bg-orange-500/10 text-orange-500" : "bg-green-500/10 text-green-500"
                              )}>
                                 {room.intensity}
                              </Badge>
                              {room.status === "Starting" && <Badge className="bg-blue-500/10 text-blue-500 border-none text-[7px] uppercase font-black tracking-widest">Starting</Badge>}
                           </div>
                           <h3 className="text-base font-black tracking-tighter leading-tight group-hover:text-primary transition-colors duration-300">{room.title}</h3>
                        </div>
                        
                        <div className="flex flex-wrap gap-1">
                          <Badge className="bg-primary/5 text-primary border border-primary/10 text-[7px] font-black uppercase px-1.5 py-0.5 tracking-widest">{room.language}</Badge>
                          {room.tags?.map(tag => (
                            <Badge key={tag} variant="outline" className="border-border/40 text-muted-foreground text-[7px] font-black uppercase px-1.5 py-0.5 tracking-widest">{tag}</Badge>
                          ))}
                        </div>

                        <div className="flex items-center gap-3 pt-3 border-t border-border/10">
                          <div className="flex items-center gap-2 text-muted-foreground/30">
                            <Mic className="size-3 hover:text-primary transition-colors cursor-pointer" />
                            <Monitor className="size-3 hover:text-primary transition-colors cursor-pointer" />
                            <Video className="size-3 hover:text-primary transition-colors cursor-pointer" />
                          </div>
                          <div className="flex-1" />
                          <Button 
                            size="sm" 
                            className="rounded-lg h-8 px-3 font-black gap-1 transition-all duration-500 shadow-lg shadow-primary/10 bg-primary hover:scale-105 active:scale-95 text-[9px] uppercase tracking-widest"
                            onClick={() => handleJoinRoom(room.id)}
                            disabled={isJoining}
                          >
                            {isJoining ? "Joining..." : <>Join <ArrowRight className="size-2.5" /></>}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          {!isLoading && filteredRooms.length === 0 && (
            <div className="py-32 text-center space-y-6">
              <div className="size-16 bg-muted/20 flex items-center justify-center mx-auto ring-1 ring-border/50 shadow-inner rounded-full">
                <Search className="size-8 text-muted-foreground/30" />
              </div>
              <div className="space-y-3 px-6">
                <h3 className="text-2xl font-black tracking-tight">No rooms found</h3>
                <p className="text-muted-foreground max-w-sm mx-auto font-medium">Try adjusting your filters or search by topic.</p>
              </div>
            </div>
          )}
        </div>
    </motion.div>
  );
}
