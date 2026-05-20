import { useState } from "react";
import { useCreatePeerRoomMutation } from "@/store/peerRoomsApi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Video, 
  Plus, 
  Sparkles, 
  Layers, 
  Languages, 
  Tags 
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router";

interface CreatePeerRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreatePeerRoomModal({ isOpen, onClose }: CreatePeerRoomModalProps) {
  const navigate = useNavigate();
  const [createPeerRoom, { isLoading }] = useCreatePeerRoomMutation();

  // Form Fields
  const [title, setTitle] = useState("");
  const [intensity, setIntensity] = useState<"Low" | "Medium" | "High">("Medium");
  const [language, setLanguage] = useState("JavaScript");
  const [maxParticipants, setMaxParticipants] = useState(2);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(["Interview Prep"]);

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
        status: "Live"
      }).unwrap();

      toast.success("Peer interview lobby launched successfully!");
      
      // Reset Form State
      setTitle("");
      setIntensity("Medium");
      setLanguage("JavaScript");
      setMaxParticipants(2);
      setTags(["Interview Prep"]);
      
      onClose();
      
      // Auto navigate to active WebRTC room page
      if (room?.data?.id) {
        navigate(`/room/${room.data.id}`);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to launch peer lobby. Please try again.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md bg-background/85 backdrop-blur-2xl border-border/40 shadow-2xl rounded-2xl p-6 focus:outline-none">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
            <Video className="size-6 text-primary animate-pulse" />
            Launch Peer Lobby
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-xs font-bold uppercase tracking-wider">
            Spawn a real-time collaborative sandbox with live audio/video
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 my-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-xs font-black uppercase tracking-wider text-muted-foreground">Lobby Title / Objective</Label>
            <Input
              id="title"
              placeholder="e.g. System Design Prep: TinyURL"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl font-medium"
              required
            />
          </div>

          {/* Language & Max Participants */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="language" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Languages className="size-3.5" /> Language / Core Tech
              </Label>
              <Input
                id="language"
                placeholder="e.g. JavaScript, Python, Go"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl font-medium"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxParticipants" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Users className="size-3.5" /> Max Peers
              </Label>
              <Input
                id="maxParticipants"
                type="number"
                min="2"
                max="10"
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(parseInt(e.target.value) || 2)}
                className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl font-medium"
                required
              />
            </div>
          </div>

          {/* Intensity segmented control */}
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Sparkles className="size-3.5" /> Peer ELO Target / Intensity
            </Label>
            <div className="flex gap-2">
              {(["Low", "Medium", "High"] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setIntensity(level)}
                  className={cn(
                    "flex-1 py-2 rounded-xl font-black text-[10px] uppercase tracking-wider border transition-all cursor-pointer text-center",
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

          {/* Tag Input */}
          <div className="space-y-2">
            <Label htmlFor="tags" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Tags className="size-3.5" /> Lobby Tags
            </Label>
            <div className="flex gap-2">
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
                className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl font-medium"
              />
              <Button
                type="button"
                onClick={handleAddTag}
                variant="outline"
                className="rounded-xl border-border/40 bg-background/50 hover:bg-primary/5 cursor-pointer size-10"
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
                    className="font-bold text-[9px] uppercase tracking-widest bg-muted/50 border border-border/40 cursor-pointer hover:bg-destructive hover:text-destructive-foreground hover:border-destructive/30 rounded-lg px-2 py-0.5"
                  >
                    {tag} &times;
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <DialogFooter className="mt-6 flex flex-row gap-2 border-t border-border/10 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-xl border-border/40 bg-background/50 hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest cursor-pointer h-11"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 rounded-xl bg-primary hover:scale-[1.02] transition-transform font-black text-[10px] uppercase tracking-widest cursor-pointer h-11"
            >
              {isLoading ? "Launching..." : "Launch Room"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
