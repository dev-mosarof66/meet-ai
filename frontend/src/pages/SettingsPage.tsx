import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bell, User, Lock, Globe, Shield, Palette, Smartphone, Camera } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import { AppHeader } from "@/components/common/app-header";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  useUpdateProfileMutation,
  useDeleteAccountMutation
} from "@/store/usersApi";

export default function SettingsPage() {
  const { theme: currentTheme, setTheme } = useTheme();
  const { data: session } = authClient.useSession();

  // Local state for editable name and bio
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");

  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const [deleteAccount, { isLoading: isDeletingAccount }] = useDeleteAccountMutation();

  // Sync state with active session user
  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
    }
  }, [session]);

  // Custom states for notifications
  const [notificationPrefs, setNotificationPrefs] = useState({
    invite: true,
    completed: true,
    news: false,
    sound: true,
    desktop: false,
  });

  const togglePref = (key: keyof typeof notificationPrefs) => {
    setNotificationPrefs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSaveChanges = async () => {
    if (!session?.user) return;
    try {
      await updateProfile({
        name,
        username: session.user.email.split("@")[0],
      }).unwrap();

      // 2. Re-trigger session sync to refresh global UI components (Navbar, Sidebar, etc.)
      await authClient.getSession();
      toast.success("Profile changes saved successfully!");
    } catch (err: any) {
      console.error("Error saving profile:", err);
      toast.error(err?.data?.message || "Failed to save profile changes. Please try again.");
    }
  };

  const handleDeleteAccount = async () => {
    if (!session?.user) return;
    if (!window.confirm("Are you absolutely sure you want to deactivate and permanently delete your account? This action cannot be undone.")) {
      return;
    }
    try {
      await deleteAccount().unwrap();
      await authClient.signOut();
      toast.success("Account deactivated successfully.");
      window.location.href = "/";
    } catch (err: any) {
      console.error("Error deleting account:", err);
      toast.error(err?.data?.message || "Failed to delete account. Please try again.");
    }
  };

  // Get first letter for fallback
  const getFallbackLetter = () => {
    if (name) return name.trim().charAt(0).toUpperCase();
    if (session?.user?.name) return session.user.name.trim().charAt(0).toUpperCase();
    if (session?.user?.email) return session.user.email.trim().charAt(0).toUpperCase();
    return "?";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative min-h-screen pb-12"
    >
      {/* Background Decorative Blobs */}
      <div className="absolute top-0 right-0 -z-10 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 -z-10 w-[400px] h-[400px] bg-brand-blue/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <AppHeader title="Settings" subtitle="Manage your account preferences" />

      <div className="w-full p-4 space-y-10">
        <Tabs defaultValue="profile" className="w-full space-y-8">
          
          {/* Top Section Tabs List */}
          <TabsList className="flex flex-row flex-wrap items-center justify-start gap-2 bg-transparent p-2 rounded-[2rem] w-full max-w-3xl h-auto">
            {[
              { val: "profile", label: "Profile", icon: User },
              { val: "account", label: "Security", icon: Shield },
              { val: "appearance", label: "Appearance", icon: Palette },
              { val: "notifications", label: "Notifications", icon: Bell },
            ].map((tab) => (
              <TabsTrigger
                key={tab.val}
                value={tab.val}
                className="flex items-center gap-3 px-6 py-5 rounded-[1.5rem] font-black text-sm transition-all data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/10 hover:bg-muted/50 cursor-pointer"
              >
                <tab.icon className="size-4" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Below that: Content of each Tab */}
          <div className="w-full">
            <TabsContent value="profile" className="m-0 focus-visible:outline-none">
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
                <Card className="xl:col-span-2 bg-background/40 backdrop-blur-xl border-border/40 rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5 p-4">
                  <CardHeader>
                    <CardTitle className="text-lg md:text-xl font-black">Public Profile</CardTitle>
                    <CardDescription className="text-xs md:text-sm font-medium">Update your identity and how peers see you on the platform.</CardDescription>
                  </CardHeader>
                  <CardContent className="w-full flex flex-col gap-8">
                    <div className="flex flex-col sm:flex-row gap-10 items-center sm:items-start">
                      
                      {/* Avatar with fallback */}
                      <div className="relative group shrink-0">
                        <div className="size-40 rounded-[3rem] bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center border-2 border-dashed border-primary/30 group-hover:border-primary/50 transition-all duration-500 shadow-inner overflow-hidden">
                          {session?.user?.image ? (
                            <img src={session.user.image} alt={name} className="size-full object-cover" />
                          ) : (
                            <span className="text-5xl font-black text-primary select-none animate-pulse">
                              {getFallbackLetter()}
                            </span>
                          )}
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="absolute -bottom-4 -right-4 size-14 rounded-[1.25rem] bg-primary text-primary-foreground flex items-center justify-center shadow-2xl shadow-primary/40 border-4 border-background cursor-pointer"
                        >
                          <Camera className="size-6" />
                        </motion.button>
                      </div>

                      {/* Profile Inputs */}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-8 w-full">
                        
                        {/* Name (Editable) */}
                        <div className="space-y-3">
                          <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                          <Input 
                            id="name" 
                            placeholder="Your name" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="h-14 rounded-2xl bg-muted/20 border-border/40 focus:ring-primary/20 px-6 font-bold" 
                          />
                        </div>

                        {/* Email (Not Editable) */}
                        <div className="space-y-3">
                          <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address (Read-only)</Label>
                          <Input 
                            id="email" 
                            type="email" 
                            disabled 
                            value={session?.user?.email || ""}
                            className="h-14 rounded-2xl bg-muted/50 border-border/20 px-6 font-bold cursor-not-allowed opacity-80 text-muted-foreground" 
                          />
                        </div>

                        {/* Bio (Editable) */}
                        <div className="space-y-3 sm:col-span-2">
                          <Label htmlFor="bio" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Profile Bio</Label>
                          <textarea
                            id="bio"
                            placeholder="Describe your journey, interests and goals..."
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full min-h-[140px] p-4 rounded-[2rem] bg-muted/20 border border-border/40 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm font-medium leading-relaxed resize-none"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button 
                        disabled={isSaving}
                        onClick={handleSaveChanges}
                        className="px-6 py-6 rounded-[1.25rem] font-black shadow-2xl shadow-primary/20 bg-linear-to-br from-primary to-primary/80 transition-all hover:scale-105 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSaving ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="xl:col-span-1 bg-background/40 backdrop-blur-xl border-border/40 rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5 p-4 h-full">
                  <CardHeader className="px-4 pt-4 pb-0">
                    <CardTitle className="text-lg md:text-xl font-black tracking-tight">Social Connections</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pt-4 space-y-4 h-full">
                    <div className="grid grid-cols-1 gap-6">
                      {[
                        { label: "GitHub", connected: true, username: "@johndoe" },
                        { label: "LinkedIn", connected: false },
                        { label: "X (Twitter)", connected: false }
                      ].map((social) => (
                        <div key={social.label} className="p-6 rounded-[1.5rem] bg-muted/10 border border-border/40 flex items-center justify-between group hover:bg-primary/5 hover:border-primary/20 transition-all">
                          <div className="flex items-center gap-4">
                            <div className="size-10 rounded-xl bg-background border border-border/40 flex items-center justify-center text-muted-foreground">
                              <Globe className="size-5" />
                            </div>
                            <div>
                              <span className="text-sm font-black tracking-tight block">{social.label}</span>
                              {social.connected && <span className="text-[10px] font-bold text-primary">{social.username}</span>}
                            </div>
                          </div>
                          <Button variant={social.connected ? "outline" : "default"} size="sm" className="rounded-xl font-black text-[10px] px-6 h-10 shadow-lg cursor-pointer">
                            {social.connected ? "Edit" : "Connect"}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="account" className="space-y-8 m-0 focus-visible:outline-none">
              <Card className="bg-background/40 backdrop-blur-xl border-border/40 rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5">
                <CardHeader className="p-10 pb-0">
                  <CardTitle className="text-3xl font-black tracking-tighter">Security & Access</CardTitle>
                  <CardDescription className="text-sm font-medium">Manage your credentials and account protection.</CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-6">
                  <div className="space-y-4">
                    {[
                      { title: "Password", sub: "Last updated 3 months ago", icon: Lock, colorClass: "bg-primary/10 border-primary/20 text-primary", action: "Update" },
                      { title: "2FA Authentication", sub: "Currently disabled", icon: Shield, colorClass: "bg-orange-500/10 border-orange-500/20 text-orange-500", action: "Enable" },
                      { title: "Sessions", sub: "3 active devices", icon: Smartphone, colorClass: "bg-purple-500/10 border-purple-500/20 text-purple-500", action: "Manage" }
                    ].map((item) => (
                      <div key={item.title} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 rounded-[2rem] bg-muted/10 border border-border/40 hover:bg-muted/20 transition-all gap-4">
                        <div className="flex items-center gap-6">
                          <div className={cn("size-14 rounded-[1.25rem] flex items-center justify-center border shadow-inner transition-all", item.colorClass)}>
                            <item.icon className="size-7" />
                          </div>
                          <div>
                            <p className="text-lg font-black tracking-tight leading-none">{item.title}</p>
                            <p className="text-xs text-muted-foreground font-bold mt-1.5">{item.sub}</p>
                          </div>
                        </div>
                        <Button variant="outline" className="rounded-xl font-black text-xs h-11 px-8 border-border/40 shadow-sm cursor-pointer">
                          {item.action}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-destructive/5 border-destructive/10 rounded-[3rem] overflow-hidden">
                <CardContent className="p-10 flex flex-col sm:flex-row items-center justify-between gap-8">
                  <div className="text-center sm:text-left">
                    <h4 className="text-2xl font-black text-destructive tracking-tight">Deactivate Account</h4>
                    <p className="text-sm font-medium text-destructive/60 mt-2">All your data will be permanently removed. This action is irreversible.</p>
                  </div>
                  <Button
                    variant="destructive"
                    disabled={isDeletingAccount}
                    onClick={handleDeleteAccount}
                    className="h-14 px-10 rounded-[1.25rem] font-black shadow-2xl shadow-destructive/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDeletingAccount ? "Deleting..." : "Delete Account"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="appearance" className="space-y-8 m-0 focus-visible:outline-none">
              <Card className="bg-background/40 backdrop-blur-xl border-border/40 rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5">
                <CardHeader className="p-10 pb-0">
                  <CardTitle className="text-3xl font-black tracking-tighter">Interface Theme</CardTitle>
                  <CardDescription className="text-sm font-medium">Customize the visual language of your dashboard.</CardDescription>
                </CardHeader>
                <CardContent className="p-10">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                    {[
                      { label: "Light", value: "light" as const, bg: "bg-white border-slate-200" },
                      { label: "Dark", value: "dark" as const, bg: "bg-slate-950 border-slate-900" },
                      { label: "System", value: "system" as const, bg: "bg-linear-to-br from-white to-slate-950 border-slate-300" }
                    ].map((item) => {
                      const isActive = currentTheme === item.value;
                      return (
                        <div 
                          key={item.label} 
                          onClick={() => setTheme(item.value)}
                          className="space-y-4 cursor-pointer group"
                        >
                          <div className={cn(
                            "aspect-video rounded-[1.5rem] border-4 transition-all duration-500 shadow-2xl",
                            isActive ? "border-primary ring-4 ring-primary/10" : "border-border/40 hover:border-primary/20",
                            item.bg
                          )} />
                          <div className="flex items-center justify-between px-2">
                            <p className={cn("text-xs font-black uppercase tracking-widest", isActive ? "text-primary" : "text-muted-foreground")}>{item.label}</p>
                            {isActive && <div className="size-2 bg-primary rounded-full animate-pulse" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-8 m-0 focus-visible:outline-none">
              <Card className="bg-background/40 backdrop-blur-xl border-border/40 rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5">
                <CardHeader className="p-10 pb-0">
                  <CardTitle className="text-3xl font-black tracking-tighter">Notification Preferences</CardTitle>
                  <CardDescription className="text-sm font-medium">Control how and when you receive updates from MeetAI.</CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-8">
                  {/* Email Prefs */}
                  <div className="space-y-6">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-primary">Email Notifications</h4>
                    <div className="space-y-4">
                      {[
                        { id: "invite" as const, title: "Practice Invitations", desc: "Receive email notifications when peers invite you to joint practice sessions." },
                        { id: "completed" as const, title: "Interview Feedback", desc: "Get full AI performance analysis and summaries sent to your inbox." },
                        { id: "news" as const, title: "Product News & Tips", desc: "Stay up to date with new features, mock tests, and weekly coding guides." }
                      ].map((pref) => (
                        <div key={pref.id} className="flex items-center justify-between p-6 rounded-[2rem] bg-muted/10 border border-border/40 hover:bg-muted/20 transition-all gap-6">
                          <div>
                            <p className="text-lg font-black tracking-tight leading-none">{pref.title}</p>
                            <p className="text-xs text-muted-foreground font-bold mt-1.5 leading-relaxed">{pref.desc}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePref(pref.id)}
                            className={cn(
                              "w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none relative shrink-0 cursor-pointer",
                              notificationPrefs[pref.id] ? "bg-primary" : "bg-muted-foreground/30"
                            )}
                          >
                            <div 
                              className={cn(
                                "size-4 bg-background rounded-full shadow-md transition-transform duration-300",
                                notificationPrefs[pref.id] ? "translate-x-6" : "translate-x-0"
                              )}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* App Prefs */}
                  <div className="space-y-6 pt-8 border-t border-border/10">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-highlight">In-App Notifications</h4>
                    <div className="space-y-4">
                      {[
                        { id: "sound" as const, title: "Sound Alerts", desc: "Play chime sound alerts when new messages or alerts come in." },
                        { id: "desktop" as const, title: "Desktop Push Notifications", desc: "Show desktop banner alerts when you receive invitations in the background." }
                      ].map((pref) => (
                        <div key={pref.id} className="flex items-center justify-between p-6 rounded-[2rem] bg-muted/10 border border-border/40 hover:bg-muted/20 transition-all gap-6">
                          <div>
                            <p className="text-lg font-black tracking-tight leading-none">{pref.title}</p>
                            <p className="text-xs text-muted-foreground font-bold mt-1.5 leading-relaxed">{pref.desc}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => togglePref(pref.id)}
                            className={cn(
                              "w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none relative shrink-0 cursor-pointer",
                              notificationPrefs[pref.id] ? "bg-primary" : "bg-muted-foreground/30"
                            )}
                          >
                            <div 
                              className={cn(
                                "size-4 bg-background rounded-full shadow-md transition-transform duration-300",
                                notificationPrefs[pref.id] ? "translate-x-6" : "translate-x-0"
                              )}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>

        </Tabs>
      </div>
    </motion.div>
  );
}
