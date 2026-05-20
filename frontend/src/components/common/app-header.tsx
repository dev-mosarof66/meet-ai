import { useState } from "react";
import { Bell, Sun, Moon, Sparkles, Check, Trash2, Calendar, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/components/theme-provider";
import { ThemeSetter } from "../theme-setter";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: "interview" | "test" | "rank";
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    title: "Senior React Developer Practice",
    description: "Your AI mock interview simulation is ready to join.",
    time: "5m ago",
    read: false,
    type: "interview"
  },
  {
    id: "2",
    title: "System Design Assessment",
    description: "New Netflix-style test is now unlocked.",
    time: "2h ago",
    read: false,
    type: "test"
  },
  {
    id: "3",
    title: "Rating Promoted",
    description: "Great job! Your profile ELO increased to 1450.",
    time: "1d ago",
    read: true,
    type: "rank"
  }
];

export function AppHeader({ title, subtitle, className }: AppHeaderProps) {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <header className={cn(
      "sticky top-0 z-40 flex h-20 items-center gap-4 border-b border-border/40 bg-background/60 backdrop-blur-xl px-6 md:px-10 justify-between w-full select-none",
      className
    )}>
      {/* Title block */}
      <div className="flex-1 min-w-0">
        <h1 className="text-lg md:text-xl font-black tracking-tight truncate">{title}</h1>
        {subtitle && (
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-0.5 truncate">
            {subtitle}
          </p>
        )}
      </div>

      {/* Action triggers */}
      <div className="flex items-center gap-3 shrink-0 relative">
        <ThemeSetter />
        {/* Notification Bell */}
        <div className="relative">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "rounded-2xl border-border/40 bg-background/50 hover:bg-primary/5 hover:border-primary/20 transition-all size-8 cursor-pointer relative",
              isOpen && "border-primary/30 bg-primary/5"
            )}
          >
            <Bell className="size-4" />
            <AnimatePresence>
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 size-4.5 bg-primary text-[10px] font-black text-primary-foreground flex items-center justify-center rounded-full border-2 border-background shadow-lg shadow-primary/20"
                >
                  {unreadCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Button>

          {/* Premium Notification Modal/Dropdown */}
          <AnimatePresence>
            {isOpen && (
              <>
                {/* Click outside backdrop overlay */}
                <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsOpen(false)} />

                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-3 w-80 md:w-96 rounded-3xl bg-background/95 backdrop-blur-2xl border border-border/40 p-4 shadow-2xl z-50 shadow-black/10 flex flex-col gap-4"
                >
                  {/* Dropdown Header */}
                  <div className="flex items-center justify-between pb-2 border-b border-border/40">
                    <div className="flex items-center gap-2">
                      <Sparkles className="size-4 text-primary animate-pulse" />
                      <h4 className="font-black text-sm uppercase tracking-wider">Inbox Notifications</h4>
                    </div>
                    {notifications.length > 0 && (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={markAllAsRead}
                          className="text-[10px] font-black uppercase text-primary tracking-widest hover:underline cursor-pointer"
                        >
                          Mark read
                        </button>
                        <button
                          onClick={clearAllNotifications}
                          className="text-[10px] font-black uppercase text-destructive tracking-widest hover:underline cursor-pointer"
                        >
                          Clear all
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Dropdown List */}
                  <div className="max-h-[300px] overflow-y-auto space-y-2.5 pr-1">
                    {notifications.length === 0 ? (
                      <div className="py-10 text-center space-y-2">
                        <div className="size-12 bg-muted/20 flex items-center justify-center mx-auto rounded-2xl border border-border/40">
                          <Check className="size-6 text-muted-foreground/30" />
                        </div>
                        <p className="text-xs font-bold text-muted-foreground">All caught up!</p>
                      </div>
                    ) : (
                      notifications.map(item => (
                        <div
                          key={item.id}
                          onClick={() => markAsRead(item.id)}
                          className={cn(
                            "relative overflow-hidden p-3 rounded-2xl border transition-all duration-300 flex gap-3 cursor-pointer group",
                            item.read
                              ? "bg-background/20 border-border/30 hover:border-primary/10"
                              : "bg-primary/5 border-primary/10 hover:border-primary/20"
                          )}
                        >
                          {/* Left Icon depending on notification type */}
                          <div className={cn(
                            "size-10 rounded-full flex items-center justify-center border shrink-0",
                            item.type === "interview" && "bg-primary/10 border-primary/20 text-primary",
                            item.type === "test" && "bg-orange-500/10 border-orange-500/20 text-orange-500",
                            item.type === "rank" && "bg-highlight/10 border-highlight/20 text-highlight"
                          )}>
                            {item.type === "interview" && <Sparkles className="size-4" />}
                            {item.type === "test" && <Calendar className="size-4" />}
                            {item.type === "rank" && <Award className="size-4" />}
                          </div>

                          {/* Message Body */}
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <h5 className={cn("text-xs font-black truncate", !item.read && "text-primary")}>
                                {item.title}
                              </h5>
                              <span className="text-[9px] font-bold text-muted-foreground/60 whitespace-nowrap">
                                {item.time}
                              </span>
                            </div>
                            <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          {/* Read indicator / clear one indicator */}
                          {!item.read && (
                            <div className="absolute top-3 right-3 size-1.5 bg-primary rounded-full animate-ping" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
