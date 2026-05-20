import { 
  Code2, 
  FileText, 
  Video, 
  Users, 
  LogOut, 
  ChevronUp,
  User as UserIcon,
  Sparkles
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Link, useLocation, useNavigate } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import { GiThunderball } from "react-icons/gi";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    title: "Problem List",
    url: "/problems",
    icon: Code2,
    color: "text-blue-500",
  },
  {
    title: "Mock Tests",
    url: "/mock-tests",
    icon: FileText,
    color: "text-orange-500",
  },
  {
    title: "Interviews",
    url: "/interviews",
    icon: Video,
    color: "text-purple-500",
  },
  {
    title: "Peer Meeting",
    url: "/peer-meeting",
    icon: Users,
    color: "text-emerald-500",
  },
];

export function AppSidebar() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const location = useLocation();

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.href = "/";
  };

  const getAvatarColor = (id?: string) => {
    if (!id) return 'hsl(0, 0%, 45%)';
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 70%, 45%)`;
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border/40 bg-background/50 backdrop-blur-xl h-screen sticky top-0">
        <div className="h-20 flex items-center px-6 border-b border-border/40">
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="size-8 rounded-full bg-linear-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 shrink-0"
            >
              <GiThunderball className="size-5 text-primary-foreground" />
            </motion.div>
            <div className="flex flex-col overflow-hidden whitespace-nowrap">
              <span className="font-black text-base tracking-tighter leading-none">
                Meet AI
              </span>
            </div>
          </Link>
        </div>

        <div className="flex-1 px-3 py-6 space-y-8 overflow-y-auto">
          <div className="space-y-2">
            <p className="px-3 text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground/40 mb-4">
              Main Menu
            </p>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.url || location.pathname.startsWith(item.url + "/");
                return (
                  <Link 
                    key={item.title} 
                    to={item.url}
                    className={cn(
                      "flex items-center gap-4 h-11 px-3 rounded-sm relative group/item transition-all duration-300",
                      isActive ? "bg-primary/10 text-primary" : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <div className="shrink-0">
                      <item.icon className="size-5" />
                    </div>
                    <span className="font-bold tracking-tight text-sm">
                      {item.title}
                    </span>
                    
                    {isActive && (
                      <motion.div 
                        layoutId="active-pill-desktop"
                        className="absolute right-0 w-1 h-8 bg-primary rounded-full"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="p-4 rounded-xl bg-linear-to-br from-primary/10 to-transparent border border-primary/10 relative overflow-hidden group/upgrade">
              <Sparkles className="absolute -right-2 -top-2 size-12 text-primary/10 group-hover/upgrade:scale-150 group-hover/upgrade:rotate-12 transition-transform duration-700" />
              <p className="text-xs font-black text-primary uppercase tracking-widest mb-1 text-[10px]">Pro Access</p>
              <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">Unlock unlimited AI interviews and advanced stats.</p>
              <button onClick={() => navigate("/pricing")} className="mt-3 text-[10px] font-black text-primary underline underline-offset-4 decoration-primary/30 cursor-pointer hover:decoration-primary transition-all text-left">Upgrade Now</button>
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-border/40">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 w-full p-2 rounded-2xl bg-muted/30 border border-border/40 hover:bg-muted/50 transition-all duration-300 group/profile">
                <div className="relative shrink-0">
                  <Avatar className="size-9 rounded-xl shadow-lg border border-white/10">
                    <AvatarImage src={session?.user?.image || ""} />
                    <AvatarFallback 
                        className="rounded-xl text-white font-black text-xs"
                        style={{ backgroundColor: getAvatarColor(session?.user?.id) }}
                    >
                      {session?.user?.name?.charAt(0).toUpperCase() || session?.user?.email?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 size-3 rounded-full bg-green-500 border-2 border-background shadow-sm" />
                </div>
                <div className="flex flex-col items-start gap-0 flex-1 overflow-hidden">
                  <span className="text-xs font-black tracking-tight truncate w-full group-hover/profile:text-primary transition-colors text-left">
                      {session?.user?.name || session?.user?.email?.split('@')[0]}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-bold tracking-tight truncate w-full opacity-60 text-left">
                      {session?.user?.email}
                  </span>
                </div>
                <ChevronUp className="size-4 text-muted-foreground/50 group-hover/profile:text-primary transition-colors shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56 rounded-[24px] p-2 bg-background/80 backdrop-blur-xl border-border/40 shadow-2xl mb-2">
              <Link to="/settings">
                <DropdownMenuItem className="rounded-xl gap-3 h-11 cursor-pointer focus:bg-primary/10 transition-colors">
                  <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <UserIcon className="size-4 text-primary" />
                  </div>
                  <span className="font-bold text-sm">Settings</span>
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem 
                  onClick={handleSignOut}
                  className="rounded-xl gap-3 h-11 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 transition-colors"
              >
                <div className="size-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <LogOut className="size-4 text-destructive" />
                </div>
                <span className="font-bold text-sm">Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-t border-border/40 px-4 flex items-center justify-around z-50">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.url || location.pathname.startsWith(item.url + "/");
          return (
            <Link 
              key={item.title} 
              to={item.url}
              className={cn(
                "flex flex-col items-center justify-center gap-1 min-w-[64px] transition-colors relative",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="size-5" />
              <span className="text-[10px] font-bold uppercase tracking-tighter">
                {item.title.split(' ')[0]}
              </span>
              {isActive && (
                <motion.div 
                  layoutId="active-pill-mobile"
                  className="absolute -top-1 w-8 h-1 bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
        
        {/* Profile Dropdown for Mobile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex flex-col items-center justify-center gap-1 min-w-[64px] text-muted-foreground">
              <Avatar className="size-5 rounded-md border border-white/10">
                <AvatarImage src={session?.user?.image || ""} />
                <AvatarFallback 
                    className="rounded-md text-[8px] text-white font-black"
                    style={{ backgroundColor: getAvatarColor(session?.user?.id) }}
                >
                  {session?.user?.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="text-[10px] font-bold uppercase tracking-tighter">Me</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end" className="w-48 rounded-[20px] p-1.5 bg-background/80 backdrop-blur-xl border-border/40 shadow-2xl mb-2">
            <Link to="/settings">
              <DropdownMenuItem className="rounded-lg gap-3 h-10 cursor-pointer">
                <UserIcon className="size-4" />
                <span className="font-bold text-xs">Settings</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem onClick={handleSignOut} className="rounded-lg gap-3 h-10 cursor-pointer text-destructive">
              <LogOut className="size-4" />
              <span className="font-bold text-xs">Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>
    </>
  );
}
