import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Plus, Sprout, Target } from "lucide-react";
import { Goal } from "@/pages/Dashboard";
import { soundManager } from "@/lib/sounds";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GoalsColumnProps {
  goals: Goal[];
  setGoals: (goals: Goal[]) => void;
}

export const GoalsColumn = ({ goals, setGoals }: GoalsColumnProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    category: "short" as "short" | "long",
  });

  const addGoal = () => {
    if (newGoal.title.trim()) {
      const goal: Goal = {
        id: Date.now().toString(),
        title: newGoal.title,
        description: newGoal.description,
        progress: 0,
        category: newGoal.category,
        color: newGoal.category === "short" ? "accent" : "accent",
      };
      setGoals([...goals, goal]);
      setNewGoal({ title: "", description: "", category: "short" });
      setIsDialogOpen(false);
      soundManager.playClick();
    }
  };

  const updateProgress = (goalId: string, progress: number) => {
    const oldGoal = goals.find((g) => g.id === goalId);
    const newProgress = progress;
    
    // Play sound if progress increased
    if (oldGoal && newProgress > oldGoal.progress) {
      soundManager.playGoalProgress();
    }
    
    setGoals(
      goals.map((goal) => (goal.id === goalId ? { ...goal, progress } : goal))
    );
  };

  const quotes = [
    "The only way to do great work is to love what you do.",
    "Growth is never by mere chance; it is the result of forces working together.",
    "Don't watch the clock; do what it does. Keep going.",
  ];

  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

  return (
    <Card className="p-6 bg-card border-glow-accent animate-slide-up [animation-delay:100ms]">
      <div className="flex items-center gap-2 mb-4">
        <Sprout className="w-5 h-5 text-accent" />
        <h2 className="text-xl font-bold text-accent text-glow-accent">
          Growth Garden
        </h2>
      </div>

      {/* Quote */}
      <div className="mb-4 p-3 rounded-lg bg-gradient-accent border border-accent/30">
        <p className="text-sm text-accent-foreground italic">"{randomQuote}"</p>
      </div>

      {/* Add Goal Button */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button className="w-full mb-4 bg-accent hover:bg-accent/80 glow-accent">
            <Plus className="w-4 h-4 mr-2" />
            Plant New Goal
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card border-accent/30">
          <DialogHeader>
            <DialogTitle className="text-accent">Plant a New Goal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={newGoal.title}
                onChange={(e) =>
                  setNewGoal({ ...newGoal, title: e.target.value })
                }
                placeholder="Goal title..."
                className="bg-muted border-accent/30"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newGoal.description}
                onChange={(e) =>
                  setNewGoal({ ...newGoal, description: e.target.value })
                }
                placeholder="Describe your goal..."
                className="bg-muted border-accent/30"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                value={newGoal.category}
                onValueChange={(value: "short" | "long") =>
                  setNewGoal({ ...newGoal, category: value })
                }
              >
                <SelectTrigger className="bg-muted border-accent/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short-term</SelectItem>
                  <SelectItem value="long">Long-term</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={addGoal}
              className="w-full bg-accent hover:bg-accent/80"
            >
              Add Goal
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Goals List */}
      <div className="space-y-4 max-h-[500px] overflow-y-auto">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className="p-4 rounded-lg bg-gradient-accent border border-accent/30 space-y-2"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-accent-foreground flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  {goal.title}
                </h3>
                {goal.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {goal.description}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">
                  {goal.category === "short" ? "Short-term" : "Long-term"}
                </span>
                <span className="text-accent-foreground font-semibold">
                  {goal.progress}%
                </span>
              </div>
              <Progress value={goal.progress} className="h-2" />
              <Input
                type="range"
                min="0"
                max="100"
                value={goal.progress}
                onChange={(e) =>
                  updateProgress(goal.id, parseInt(e.target.value))
                }
                className="w-full h-2 cursor-pointer"
              />
            </div>
          </div>
        ))}
        {goals.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            No goals yet. Plant your first one!
          </p>
        )}
      </div>
    </Card>
  );
};
