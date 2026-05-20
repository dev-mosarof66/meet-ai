import { useState } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeSetter } from "@/components/theme-setter";
import { ChevronRight, Menu, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { motion, AnimatePresence } from "framer-motion";
import { GiThunderball } from "react-icons/gi";
import { AuthModal } from "@/components/auth/AuthModal";
import { authClient } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, User, Settings } from "lucide-react";

const components: { title: string; href: string; description: string }[] = [
    {
        title: "Problems",
        href: "/problems",
        description: "Browse our curated list of DSA and system design challenges.",
    },
    {
        title: "AI Interviewer",
        href: "/features/ai-interviewer",
        description: "Practice with our advanced AI that adapts to your skill level.",
    },
    {
        title: "Peer Matching",
        href: "/features/peer-matching",
        description: "Connect with developers from top tech companies for mock interviews.",
    },
    {
        title: "Code Editor",
        href: "/features/code-editor",
        description: "A collaborative, multi-language IDE with real-time sync.",
    },
    {
        title: "Performance Analytics",
        href: "/features/analytics",
        description: "Detailed insights into your technical and behavioral performance.",
    },
];

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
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

const Navbar = () => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [isMobilePopoverOpen, setIsMobilePopoverOpen] = useState(false);
    const [isPlatformExpanded, setIsPlatformExpanded] = useState(false);
    const { data: session, isPending } = authClient.useSession();

    const handleSignOut = async () => {
        await authClient.signOut();
    };

    return (
        <header className="sticky top-0 z-50 w-full backdrop-blur-md">
            <div className="w-full max-w-7xl mx-auto flex py-4 items-center justify-between px-4">
                <div className="flex items-center gap-6 md:gap-8">
                    <Link to="/" className="flex items-center gap-2">
                        <GiThunderball className="h-8 w-8 text-primary" />
                        <span className="text-base md:text-lg font-bold tracking-tight">
                            MeetAI
                        </span>
                    </Link>
                </div>

                <div className="hidden md:flex flex-1 justify-center">
                    <nav className="flex items-center gap-6">
                        <div
                            onMouseEnter={() => setIsPopoverOpen(true)}
                            onMouseLeave={() => setIsPopoverOpen(false)}
                        >
                            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        className={cn(
                                            "flex items-center gap-1 bg-transparent text-base font-medium transition-colors hover:text-primary outline-none cursor-pointer",
                                            isPopoverOpen && "text-primary"
                                        )}
                                    >
                                        Platform
                                        <ChevronDown className={cn("h-3 w-3 transition-transform duration-200", isPopoverOpen && "rotate-180")} />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent
                                    className="w-[400px] md:w-[500px] lg:w-[600px] p-4"
                                    align="center"
                                    onMouseEnter={() => setIsPopoverOpen(true)}
                                    onMouseLeave={() => setIsPopoverOpen(false)}
                                >
                                    <AnimatePresence>
                                        {isPopoverOpen && (
                                            <motion.ul
                                                variants={containerVariants}
                                                initial="hidden"
                                                animate="show"
                                                exit="hidden"
                                                className="grid grid-cols-2 gap-3"
                                            >
                                                {components.map((component) => (
                                                    <motion.li key={component.title} variants={itemVariants}>
                                                        <Link
                                                            to={component.href}
                                                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground h-full"
                                                        >
                                                            <div className="text-sm font-medium leading-none">{component.title}</div>
                                                            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground mt-2">
                                                                {component.description}
                                                            </p>
                                                        </Link>
                                                    </motion.li>
                                                ))}
                                            </motion.ul>
                                        )}
                                    </AnimatePresence>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <Link to="/pricing" className="text-base font-medium transition-colors hover:text-primary">
                            Pricing
                        </Link>
                        <Link to="/about" className="text-base font-medium transition-colors hover:text-primary">
                            About
                        </Link>
                    </nav>
                </div>

                <div className="flex items-center gap-2 md:gap-4">
                    <div className="hidden md:flex items-center gap-2 md:gap-4">
                        <ThemeSetter />
                        
                        {isPending ? (
                            <div className="size-8 rounded-full bg-muted animate-pulse" />
                        ) : session ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="relative size-8 rounded-full p-0 overflow-hidden border border-border/50 hover:border-primary/50 transition-colors">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={session.user.image || ""} alt={session.user.name} />
                                            <AvatarFallback 
                                                className="text-white font-black text-sm"
                                                style={{ backgroundColor: getAvatarColor(session?.user?.id) }}
                                            >
                                                {session?.user?.name?.charAt(0).toUpperCase() || session?.user?.email?.charAt(0).toUpperCase() || "U"}
                                            </AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56 mt-2 bg-background/95 backdrop-blur-xl border-border/50 shadow-2xl" align="end" forceMount>
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-bold leading-none">{session.user.name}</p>
                                            <p className="text-xs leading-none text-muted-foreground">{session.user.email}</p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator className="bg-border/50" />
                                    <DropdownMenuItem className="focus:bg-primary/10 focus:text-primary cursor-pointer transition-colors py-2.5" asChild>
                                        <Link to="/settings" className="flex items-center w-full">
                                            <User className="mr-2 h-4 w-4" />
                                            <span>Profile</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="focus:bg-primary/10 focus:text-primary cursor-pointer transition-colors py-2.5" asChild>
                                        <Link to="/settings" className="flex items-center w-full">
                                            <Settings className="mr-2 h-4 w-4" />
                                            <span>Settings</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator className="bg-border/50" />
                                    <DropdownMenuItem 
                                        onClick={handleSignOut}
                                        className="focus:bg-destructive/10 focus:text-destructive cursor-pointer transition-colors py-2.5 text-destructive"
                                    >
                                        <LogOut className="mr-2 h-4 w-4" />
                                        <span>Log out</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <AuthModal>
                                <Button
                                    size="sm"
                                    className="px-4 group py-5 rounded-xl"
                                >
                                    Get Started
                                    <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </AuthModal>
                        )}
                    </div>

                    {/* Mobile Menu */}
                    <div className="flex md:hidden items-center gap-2">
                        <ThemeSetter />
                        <Button
                            variant="outline"
                            size="icon"
                            className="md:hidden relative z-50 bg-background cursor-pointer"
                            onClick={() => setIsMobilePopoverOpen(!isMobilePopoverOpen)}
                        >
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">Toggle Menu</span>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Manual Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobilePopoverOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-full left-0 w-full bg-background border-b border-border/40 p-6 shadow-lg md:hidden z-40 overflow-hidden"
                    >
                        <motion.nav
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            exit="hidden"
                            className="flex flex-col gap-6"
                        >
                            <motion.div variants={itemVariants}>
                                <Link to="/" className="text-base font-bold block" onClick={() => setIsMobilePopoverOpen(false)}>
                                    Home
                                </Link>
                            </motion.div>
                            <motion.div variants={itemVariants} className="flex flex-col gap-3">
                                <button
                                    onClick={() => setIsPlatformExpanded(!isPlatformExpanded)}
                                    className="flex items-center justify-between text-base font-bold w-full text-left cursor-pointer"
                                >
                                    Platform
                                    <ChevronDown className={cn("h-5 w-5 transition-transform duration-300", isPlatformExpanded && "rotate-180")} />
                                </button>
                                <AnimatePresence>
                                    {isPlatformExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden flex flex-col gap-2 pl-3 border-l-2 border-primary/20 ml-2"
                                        >
                                            <div className="py-2 flex flex-col gap-4">
                                                {components.map((item) => (
                                                    <Link key={item.title} to={item.href} className="text-base font-medium hover:text-primary transition-colors" onClick={() => setIsMobilePopoverOpen(false)}>
                                                        {item.title}
                                                    </Link>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                            <motion.div variants={itemVariants}>
                                <Link to="/pricing" className="text-base font-bold block" onClick={() => setIsMobilePopoverOpen(false)}>
                                    Pricing
                                </Link>
                            </motion.div>
                            <motion.div variants={itemVariants}>
                                <Link to="/about" className="text-base font-bold block" onClick={() => setIsMobilePopoverOpen(false)}>
                                    About
                                </Link>
                            </motion.div>
                            <motion.div variants={itemVariants}>
                                <hr className="mb-6 border-border/50" />
                                {session ? (
                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                                            <Avatar className="size-8">
                                                <AvatarImage src={session.user.image || ""} alt={session.user.name} />
                                                <AvatarFallback 
                                                    className="text-white font-black text-sm"
                                                    style={{ backgroundColor: getAvatarColor(session?.user?.id) }}
                                                >
                                                    {session?.user?.name?.charAt(0).toUpperCase() || session?.user?.email?.charAt(0).toUpperCase() || "U"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col">
                                                <p className="text-sm font-bold leading-none">{session.user.name}</p>
                                                <p className="text-xs leading-none text-muted-foreground">{session.user.email}</p>
                                            </div>
                                        </div>
                                        <Button 
                                            variant="outline" 
                                            className="w-full text-base py-6 rounded-xl text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                                            onClick={handleSignOut}
                                        >
                                            <LogOut className="mr-2 h-4 w-4" />
                                            Log out
                                        </Button>
                                    </div>
                                ) : (
                                    <AuthModal>
                                        <Button className="w-full text-base py-6 rounded-xl" onClick={() => setIsMobilePopoverOpen(false)}>
                                            Get Started
                                        </Button>
                                    </AuthModal>
                                )}
                            </motion.div>
                        </motion.nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;