import { useEffect, useState } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { SkillTreePanel } from "@/components/dashboard/SkillTreePanel";
import { AchievementsColumn } from "@/components/dashboard/AchievementsColumn";
import { HabitTracker } from "@/components/student/HabitTracker";
import { usePlayerStats } from "@/hooks/usePlayerStats";
import { useTasks } from "@/hooks/useTasks";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { ArrowLeft, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { StreakData } from "@/pages/Dashboard";

const Growth = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { currentLevel, currentExp } = usePlayerStats();
  const { completedTasks } = useTasks();
  const { toast } = useToast();

  const streak: StreakData = (() => {
    const saved = localStorage.getItem("soloLevelingData");
    return saved ? JSON.parse(saved).streak || { currentStreak: 0, longestStreak: 0, lastCompletionDate: null, todayCompleted: false } : { currentStreak: 0, longestStreak: 0, lastCompletionDate: null, todayCompleted: false };
  })();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  return (
    <PageTransition><div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
      <NatureAmbience showLeaves showFireflies showBreathing leavesCount={4} firefliesCount={6} breathingVariant="subtle" />
      
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-accent/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                <Target className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground">Growth Hub</h1>
                <p className="font-ui text-sm text-muted-foreground">Skill trees, achievements & personal development</p>
              </div>
            </div>
          </div>
          <DarkModeToggle />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkillTreePanel />
          <div className="space-y-6">
            <AchievementsColumn
              achievements={[]}
              level={currentLevel}
              exp={currentExp}
              tasksCompleted={completedTasks.length}
              streak={streak}
            />
            <HabitTracker onHabitComplete={() => toast({ title: "✓ Habit Done!", description: "Growing stronger!" })} />
          </div>
        </div>
      </div>
    </div></PageTransition>
  );
};

export default Growth;
