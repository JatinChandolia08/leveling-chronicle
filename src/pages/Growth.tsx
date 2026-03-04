import { useEffect, useState } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { SkillTreePanel } from "@/components/dashboard/SkillTreePanel";
import { AchievementsColumn } from "@/components/dashboard/AchievementsColumn";
import { GoalsColumn } from "@/components/dashboard/GoalsColumn";
import { usePlayerStats } from "@/hooks/usePlayerStats";
import { useTasks } from "@/hooks/useTasks";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { ArrowLeft, Target, Sparkles, TrendingUp, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Goal, StreakData } from "@/pages/Dashboard";

const Growth = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { currentLevel, currentExp } = usePlayerStats();
  const { completedTasks } = useTasks();
  const { toast } = useToast();

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem("soloLevelingData");
    return saved ? JSON.parse(saved).goals || [] : [];
  });

  const streak: StreakData = (() => {
    const saved = localStorage.getItem("soloLevelingData");
    return saved ? JSON.parse(saved).streak || { currentStreak: 0, longestStreak: 0, lastCompletionDate: null, todayCompleted: false } : { currentStreak: 0, longestStreak: 0, lastCompletionDate: null, todayCompleted: false };
  })();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  useEffect(() => {
    const saved = localStorage.getItem("soloLevelingData");
    const data = saved ? JSON.parse(saved) : {};
    data.goals = goals;
    localStorage.setItem("soloLevelingData", JSON.stringify(data));
  }, [goals]);

  if (loading || !user) return null;

  const masteredGoals = goals.filter(g => g.progress >= 100).length;

  return (
    <PageTransition>
      <div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
        <NatureAmbience showLeaves showFireflies showBreathing leavesCount={4} firefliesCount={6} breathingVariant="subtle" />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-accent/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 border-2 border-accent/30 flex items-center justify-center shadow-lg shadow-accent/20">
                  <Target className="w-7 h-7 text-accent" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-accent-foreground" />
                  </div>
                </div>
                <div>
                  <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground tracking-wide">
                    Growth Hub
                  </h1>
                  <p className="font-ui text-sm text-muted-foreground">
                    Skills, goals, achievements & personal mastery
                  </p>
                </div>
              </div>
            </div>
            <DarkModeToggle />
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 text-center backdrop-blur-sm">
              <TrendingUp className="w-5 h-5 text-accent mx-auto mb-1" />
              <span className="font-game text-2xl text-accent">{goals.length}</span>
              <p className="text-xs text-muted-foreground font-ui">Active Goals</p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-gold/10 to-gold/5 border border-gold/20 text-center backdrop-blur-sm">
              <Trophy className="w-5 h-5 text-gold mx-auto mb-1" />
              <span className="font-game text-2xl text-gold">{masteredGoals}</span>
              <p className="text-xs text-muted-foreground font-ui">Mastered</p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 text-center backdrop-blur-sm">
              <Target className="w-5 h-5 text-primary mx-auto mb-1" />
              <span className="font-game text-2xl text-primary">Lv.{currentLevel}</span>
              <p className="text-xs text-muted-foreground font-ui">Level</p>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkillTreePanel />
            <GoalsColumn goals={goals} setGoals={setGoals} />
          </div>

          <div className="mt-6">
            <AchievementsColumn
              achievements={[]}
              level={currentLevel}
              exp={currentExp}
              tasksCompleted={completedTasks.length}
              streak={streak}
            />
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Growth;
