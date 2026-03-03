import { useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { QuestPanel } from "@/components/dashboard/QuestPanel";
import { GoalsColumn } from "@/components/dashboard/GoalsColumn";
import { AchievementsColumn } from "@/components/dashboard/AchievementsColumn";
import { TreasuryPanel } from "@/components/dashboard/TreasuryPanel";
import { useAchievements } from "@/hooks/useAchievements";
import { usePlayerStats } from "@/hooks/usePlayerStats";
import { useTasks } from "@/hooks/useTasks";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { ArrowLeft, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { Goal, StreakData } from "@/pages/Dashboard";

const Quests = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { currentLevel, currentExp } = usePlayerStats();
  const { completedTasks } = useTasks();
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

  return (
    <PageTransition><div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
      <NatureAmbience showLeaves showFireflies showBreathing leavesCount={4} firefliesCount={6} breathingVariant="subtle" />
      
      {/* Header */}
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-primary/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Swords className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground">Quests & Goals</h1>
                <p className="font-ui text-sm text-muted-foreground">Manage your daily missions and long-term objectives</p>
              </div>
            </div>
          </div>
          <DarkModeToggle />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <QuestPanel />
          <GoalsColumn goals={goals} setGoals={setGoals} />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <AchievementsColumn
            achievements={[]}
            level={currentLevel}
            exp={currentExp}
            tasksCompleted={completedTasks.length}
            streak={streak}
          />
          <TreasuryPanel />
        </div>
      </div>
    </div></PageTransition>
  );
};

export default Quests;
