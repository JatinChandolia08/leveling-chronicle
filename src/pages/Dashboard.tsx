import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TasksColumn } from "@/components/dashboard/TasksColumn";
import { GoalsColumn } from "@/components/dashboard/GoalsColumn";
import { AchievementsColumn } from "@/components/dashboard/AchievementsColumn";
import { FinanceColumn } from "@/components/dashboard/FinanceColumn";
import { LevelUpModal } from "@/components/dashboard/LevelUpModal";
import { useToast } from "@/hooks/use-toast";
import { soundManager } from "@/lib/sounds";
import { Button } from "@/components/ui/button";
import { BarChart3, BookOpen, Quote, Flame } from "lucide-react";
import { getDailyQuote } from "@/lib/quotes";
import { startOfDay, differenceInDays } from "date-fns";

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  date: Date;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  progress: number;
  category: "short" | "long";
  color: string;
}

export interface Achievement {
  id: string;
  title: string;
  completedAt: Date;
  exp: number;
}

export interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: Date;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastCompletionDate: string | null;
  todayCompleted: boolean;
}

const STREAK_MILESTONES = [
  { days: 3, bonus: 5, title: "3-Day Streak!" },
  { days: 7, bonus: 10, title: "Week Warrior!" },
  { days: 14, bonus: 20, title: "Two Week Champion!" },
  { days: 30, bonus: 50, title: "Monthly Master!" },
  { days: 60, bonus: 100, title: "Legendary Hunter!" },
  { days: 100, bonus: 200, title: "Mythic Status!" },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [level, setLevel] = useState(1);
  const [exp, setExp] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [tasksCompleted, setTasksCompleted] = useState(0);
  const [quote] = useState(getDailyQuote());
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastCompletionDate: null,
    todayCompleted: false,
  });

  const expToNextLevel = 20;
  const maxLevel = 100;

  useEffect(() => {
    const savedData = localStorage.getItem("soloLevelingData");
    if (savedData) {
      const data = JSON.parse(savedData);
      setTasks(data.tasks || []);
      setGoals(data.goals || []);
      setAchievements(data.achievements || []);
      setTransactions(data.transactions || []);
      setLevel(data.level || 1);
      setExp(data.exp || 0);
      setTasksCompleted(data.tasksCompleted || 0);
      
      // Load streak data and check if streak is still valid
      if (data.streak) {
        const loadedStreak = data.streak as StreakData;
        const today = startOfDay(new Date());
        const lastCompletion = loadedStreak.lastCompletionDate 
          ? startOfDay(new Date(loadedStreak.lastCompletionDate))
          : null;
        
        if (lastCompletion) {
          const daysDiff = differenceInDays(today, lastCompletion);
          
          if (daysDiff === 0) {
            // Same day - keep streak as is
            setStreak(loadedStreak);
          } else if (daysDiff === 1) {
            // Yesterday - streak continues but not completed today
            setStreak({
              ...loadedStreak,
              todayCompleted: false,
            });
          } else {
            // Streak broken
            setStreak({
              currentStreak: 0,
              longestStreak: loadedStreak.longestStreak,
              lastCompletionDate: null,
              todayCompleted: false,
            });
          }
        } else {
          setStreak(loadedStreak);
        }
      }
    }
  }, []);

  useEffect(() => {
    const data = {
      tasks,
      goals,
      achievements,
      transactions,
      level,
      exp,
      tasksCompleted,
      streak,
    };
    localStorage.setItem("soloLevelingData", JSON.stringify(data));
  }, [tasks, goals, achievements, transactions, level, exp, tasksCompleted, streak]);

  const addExp = (amount: number) => {
    let newExp = exp + amount;
    let newLevel = level;

    while (newExp >= expToNextLevel && newLevel < maxLevel) {
      newExp = newExp - expToNextLevel;
      newLevel = newLevel + 1;
      setShowLevelUp(true);
      soundManager.playLevelUp();
      
      toast({
        title: "⚡ LEVEL UP!",
        description: `You've reached Level ${newLevel}! Keep pushing forward, Hunter.`,
      });
    }

    setExp(newExp);
    setLevel(newLevel);
  };

  const removeExp = (amount: number) => {
    let newExp = exp - amount;
    let newLevel = level;

    if (newExp < 0 && level > 1) {
      newLevel = level - 1;
      newExp = expToNextLevel + newExp;
      
      toast({
        title: "📉 Level Down",
        description: `You've dropped to Level ${newLevel}. Stay focused, Hunter!`,
      });
    } else if (newExp < 0) {
      newExp = 0;
    }

    setExp(newExp);
    setLevel(newLevel);
  };

  const updateStreak = () => {
    const today = startOfDay(new Date()).toISOString();
    
    // If already completed today, don't update streak
    if (streak.todayCompleted) return;

    const newStreak = streak.currentStreak + 1;
    const newLongestStreak = Math.max(newStreak, streak.longestStreak);

    // Check for milestone bonuses
    const milestone = STREAK_MILESTONES.find(m => m.days === newStreak);
    if (milestone) {
      soundManager.playLevelUp();
      addExp(milestone.bonus);
      toast({
        title: `🔥 ${milestone.title}`,
        description: `${newStreak} day streak! +${milestone.bonus} bonus EXP awarded!`,
      });
    } else if (newStreak > 1) {
      toast({
        title: "🔥 Streak Extended!",
        description: `${newStreak} day streak! Keep the fire burning, Hunter!`,
      });
    }

    setStreak({
      currentStreak: newStreak,
      longestStreak: newLongestStreak,
      lastCompletionDate: today,
      todayCompleted: true,
    });
  };

  const toggleTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (!task.completed) {
      setTasks(
        tasks.map((t) =>
          t.id === taskId ? { ...t, completed: true } : t
        )
      );
      soundManager.playTaskComplete();
      addExp(1);
      setTasksCompleted((prev) => prev + 1);
      
      // Update streak on first task completion of the day
      updateStreak();

      if ((tasksCompleted + 1) % 10 === 0) {
        toast({
          title: "🤖 Bot Challenge",
          description: "Hunter, you're getting stronger! Ready for a harder quest?",
        });
      }
    } else {
      setTasks(
        tasks.map((t) =>
          t.id === taskId ? { ...t, completed: false } : t
        )
      );
      soundManager.playClick();
      removeExp(1);
      setTasksCompleted((prev) => Math.max(0, prev - 1));
      
      toast({
        title: "↩️ Task Undone",
        description: "-1 EXP. The quest continues, Hunter.",
      });
    }
  };

  const handleViewStats = () => {
    soundManager.playClick();
    navigate("/statistics");
  };

  const handleViewJournal = () => {
    soundManager.playClick();
    navigate("/journal");
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-2 h-2 bg-primary/30 rounded-full animate-float" />
        <div className="absolute top-40 right-32 w-3 h-3 bg-secondary/30 rounded-full animate-float [animation-delay:0.5s]" />
        <div className="absolute bottom-32 left-40 w-2 h-2 bg-accent/30 rounded-full animate-float [animation-delay:1s]" />
        <div className="absolute bottom-20 right-20 w-3 h-3 bg-gold/30 rounded-full animate-float [animation-delay:1.5s]" />
        <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-primary/20 rounded-full animate-float [animation-delay:2s]" />
        <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-secondary/20 rounded-full animate-float [animation-delay:2.5s]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl animate-glow-pulse [animation-delay:1s]" />
      </div>

      {/* Header */}
      <div className="relative z-10 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <h1 className="text-4xl md:text-5xl font-bold text-primary text-glow-primary animate-fade-in">
            SOLO LEVELING
          </h1>
          <div className="flex gap-2">
            <Button
              onClick={handleViewJournal}
              variant="outline"
              className="border-gold/30 text-gold hover:bg-gold/10 glow-gold transition-all hover:scale-105"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Journal
            </Button>
            <Button
              onClick={handleViewStats}
              variant="outline"
              className="border-primary/30 text-primary hover:bg-primary/10 glow-primary transition-all hover:scale-105"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Statistics
            </Button>
          </div>
        </div>

        {/* Streak Banner */}
        {streak.currentStreak > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 animate-slide-up flex items-center justify-center gap-3">
            <Flame className={`w-6 h-6 text-orange-500 ${streak.currentStreak >= 7 ? 'animate-glow' : ''}`} />
            <span className="text-lg font-bold text-orange-500">
              {streak.currentStreak} Day Streak!
            </span>
            {streak.todayCompleted && (
              <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                ✓ Today
              </span>
            )}
            <Flame className={`w-6 h-6 text-orange-500 ${streak.currentStreak >= 7 ? 'animate-glow' : ''}`} />
          </div>
        )}

        {/* Daily Quote Banner */}
        <div className="mb-4 p-4 rounded-lg bg-gradient-gold border border-gold/30 animate-slide-up flex items-center gap-3">
          <Quote className="w-5 h-5 text-gold shrink-0" />
          <p className="text-sm text-foreground italic flex-1">
            "{quote.quote}" <span className="text-gold">— {quote.character}</span>
          </p>
        </div>

        {/* Level Progress */}
        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <span className="text-primary font-bold animate-glow-pulse">Level {level}</span>
          <div className="w-64 h-3 bg-muted rounded-full overflow-hidden border border-primary/30 relative">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 glow-primary"
              style={{ width: `${(exp / expToNextLevel) * 100}%` }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
          </div>
          <span>
            {exp}/{expToNextLevel} EXP
          </span>
        </div>
      </div>

      {/* 4 Column Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <TasksColumn
          tasks={tasks}
          setTasks={setTasks}
          onToggleTask={toggleTask}
        />
        <GoalsColumn goals={goals} setGoals={setGoals} />
        <AchievementsColumn
          achievements={achievements}
          level={level}
          exp={exp}
          tasksCompleted={tasksCompleted}
          streak={streak}
        />
        <FinanceColumn
          transactions={transactions}
          setTransactions={setTransactions}
        />
      </div>

      {/* Level Up Modal */}
      <LevelUpModal
        open={showLevelUp}
        onClose={() => setShowLevelUp(false)}
        level={level}
      />
    </div>
  );
};

export default Dashboard;
