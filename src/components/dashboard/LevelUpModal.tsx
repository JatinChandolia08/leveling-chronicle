import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Sparkles } from "lucide-react";

interface LevelUpModalProps {
  open: boolean;
  onClose: () => void;
  level: number;
}

export const LevelUpModal = ({ open, onClose, level }: LevelUpModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-glow-primary max-w-md">
        <div className="text-center py-8 animate-level-up">
          <div className="mb-4 relative">
            <Sparkles className="w-20 h-20 text-primary mx-auto glow-primary animate-glow" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 bg-primary/20 rounded-full blur-2xl animate-glow-pulse" />
            </div>
          </div>
          <h2 className="text-4xl font-bold text-primary text-glow-primary mb-2">
            LEVEL UP!
          </h2>
          <p className="text-6xl font-bold text-foreground mb-4">{level}</p>
          <p className="text-lg text-muted-foreground">
            You're getting stronger, Hunter!
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Keep pushing forward to unlock your true potential.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
