import { useState, useEffect, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { TasksColumn } from "@/components/dashboard/TasksColumn";
import { GoalsColumn } from "@/components/dashboard/GoalsColumn";
import { AchievementsColumn } from "@/components/dashboard/AchievementsColumn";
import { FinanceColumn } from "@/components/dashboard/FinanceColumn";
import { LevelUpModal } from "@/components/dashboard/LevelUpModal";
import { PomodoroTimer } from "@/components/student/PomodoroTimer";
import { HabitTracker } from "@/components/student/HabitTracker";
import { StudySchedule } from "@/components/student/StudySchedule";
import { HealthTracker } from "@/components/student/HealthTracker";
import { FloatingCrystal } from "@/components/3d/FloatingCrystal";
import { FloatingOrb } from "@/components/3d/FloatingOrb";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { soundManager } from "@/lib/sounds";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, BookOpen, Quote, Flame, Swords, Shield, Crown, Star, Zap,
  Target, Heart, Timer, Sparkles, Trophy, GraduationCap, LogOut, User, BookMarked, TrendingUp
} from "lucide-react";
import { getDailyQuote } from "@/lib/quotes";
import { startOfDay, differenceInDays } from "date-fns";
import { supabase } from "@/integrations/supabase/client";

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
  const { user, loading: authLoading, signOut } = useAuth();
  const [profile, setProfile] = useState<any>(null);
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
  const [activeTab, setActiveTab] = useState("quests");
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastCompletionDate: null,
    todayCompleted: false,
  });
  const [particles] = useState(() => 
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      size: Math.random() * 5 + 2,
      color: ['primary', 'secondary', 'accent', 'gold'][Math.floor(Math.random() * 4)],
    }))
  );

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
      
      if (data.streak) {
        const loadedStreak = data.streak as StreakData;
        const today = startOfDay(new Date());
        const lastCompletion = loadedStreak.lastCompletionDate 
          ? startOfDay(new Date(loadedStreak.lastCompletionDate))
          : null;
        
        if (lastCompletion) {
          const daysDiff = differenceInDays(today, lastCompletion);
          
          if (daysDiff === 0) {
            setStreak(loadedStreak);
          } else if (daysDiff === 1) {
            setStreak({
              ...loadedStreak,
              todayCompleted: false,
            });
          } else {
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

  // Check authentication and load profile
  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate("/auth");
      return;
    }

    // Load profile from database
    const loadProfile = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        setProfile(data);
      }
    };

    loadProfile();
  }, [user, authLoading, navigate]);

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

  const getRank = () => {
    if (level >= 90) return { rank: "S", class: "rank-s", color: "gold" };
    if (level >= 70) return { rank: "A", class: "rank-a", color: "primary" };
    if (level >= 50) return { rank: "B", class: "rank-b", color: "secondary" };
    if (level >= 30) return { rank: "C", class: "rank-c", color: "accent" };
    if (level >= 15) return { rank: "D", class: "rank-c", color: "muted-foreground" };
    return { rank: "E", class: "rank-c", color: "muted-foreground" };
  };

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
    
    if (streak.todayCompleted) return;

    const newStreak = streak.currentStreak + 1;
    const newLongestStreak = Math.max(newStreak, streak.longestStreak);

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

  const handlePomodoroComplete = (type: 'work' | 'break') => {
    if (type === 'work') {
      addExp(2);
      toast({
        title: "🧠 Focus Session Complete!",
        description: "+2 EXP for your concentration, Hunter.",
      });
    }
  };

  const handleHabitComplete = () => {
    addExp(1);
  };

  const handleViewStats = () => {
    soundManager.playClick();
    navigate("/statistics");
  };

  const handleViewJournal = () => {
    soundManager.playClick();
    navigate("/journal");
  };

  const rankInfo = getRank();

  return (
    <div className="min-h-screen bg-background p-3 md:p-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      <div className="absolute inset-0 hex-pattern opacity-30" />
      
      {/* Animated Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className={`particle bg-${particle.color}`}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animationDelay: `${particle.delay}s`,
              boxShadow: `0 0 ${particle.size * 2}px hsl(var(--${particle.color}) / 0.5)`,
            }}
          />
        ))}
      </div>

      {/* Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[100px] animate-glow-pulse [animation-delay:1s]" />
        <div className="absolute top-1/2 right-1/3 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[80px] animate-glow-pulse [animation-delay:2s]" />
        <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] bg-gold/5 rounded-full blur-[60px] animate-glow-pulse [animation-delay:0.5s]" />
      </div>

      {/* 3D Decorative Elements */}
      <div className="absolute top-4 right-4 w-20 h-20 pointer-events-none opacity-60 hidden lg:block">
        <Suspense fallback={null}>
          <FloatingCrystal color="#8b5cf6" scale={0.5} />
        </Suspense>
      </div>
      <div className="absolute bottom-24 left-4 w-24 h-24 pointer-events-none opacity-50 hidden lg:block">
        <Suspense fallback={null}>
          <FloatingOrb color="#00d4ff" scale={0.6} />
        </Suspense>
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-15">
        <Swords className="absolute top-20 left-[10%] w-6 h-6 text-primary animate-float" />
        <Shield className="absolute top-40 right-[15%] w-8 h-8 text-secondary animate-float [animation-delay:1s]" />
        <Crown className="absolute bottom-40 left-[20%] w-7 h-7 text-gold animate-float [animation-delay:2s]" />
        <Star className="absolute bottom-20 right-[25%] w-5 h-5 text-accent animate-float [animation-delay:0.5s]" />
        <Zap className="absolute top-[60%] left-[5%] w-6 h-6 text-primary animate-float [animation-delay:1.5s]" />
        <Trophy className="absolute top-[30%] right-[8%] w-5 h-5 text-gold animate-float [animation-delay:0.8s]" />
      </div>

      {/* Header */}
      <div className="relative z-10 mb-4 md:mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="relative">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center glow-primary">
                <Swords className="w-8 h-8 md:w-10 md:h-10 text-primary" />
              </div>
              <div className="absolute -top-2 -right-2">
                <span className={`rank-badge ${rankInfo.class} text-[10px] md:text-xs`}>{rankInfo.rank}</span>
              </div>
            </div>
            <div>
              <h1 className="font-game text-2xl md:text-3xl lg:text-4xl font-bold text-primary text-glow-primary tracking-wider">
                HUNTER HQ
              </h1>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-muted-foreground" />
                <p className="font-ui text-xs md:text-sm text-muted-foreground">Student Hunter • {rankInfo.rank}-Rank</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            {profile && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-card/70 rounded-lg border border-primary/20 backdrop-blur-sm">
                <User className="text-primary" size={16} />
                <span className="font-ui font-semibold text-foreground text-sm">{profile.username}</span>
              </div>
            )}
            <Button
              onClick={handleViewJournal}
              variant="outline"
              size="sm"
              className="font-ui border-gold/40 text-gold hover:bg-gold/10 glow-gold transition-all hover:scale-105 group"
            >
              <BookOpen className="w-4 h-4 mr-1.5 group-hover:animate-bounce" />
              Journal
            </Button>
            <Button
              onClick={handleViewStats}
              variant="outline"
              size="sm"
              className="font-ui border-primary/40 text-primary hover:bg-primary/10 glow-primary transition-all hover:scale-105 group"
            >
              <BarChart3 className="w-4 h-4 mr-1.5 group-hover:animate-bounce" />
              Stats
            </Button>
            <Button
              onClick={signOut}
              variant="outline"
              size="sm"
              className="font-ui border-destructive/40 text-destructive hover:bg-destructive/10 transition-all hover:scale-105 group"
            >
              <LogOut className="w-4 h-4 mr-1.5 group-hover:rotate-180 transition-transform" />
              Exit
            </Button>
          </div>
        </div>

        {/* Streak Banner */}
        {streak.currentStreak > 0 && (
          <div className="mb-3 p-3 rounded-xl bg-gradient-fire border border-destructive/40 animate-slide-up flex items-center justify-center gap-3 card-anime">
            <Flame className={`w-6 h-6 md:w-7 md:h-7 text-destructive flame-icon ${streak.currentStreak >= 7 ? 'animate-fire-pulse' : ''}`} />
            <div className="text-center">
              <span className="font-game text-xl md:text-2xl font-bold text-destructive text-glow-fire">
                {streak.currentStreak} DAY STREAK
              </span>
              {streak.todayCompleted && (
                <span className="ml-2 text-[10px] md:text-xs px-2 py-0.5 rounded-full bg-destructive/20 text-destructive border border-destructive/40">
                  ✓ TODAY
                </span>
              )}
            </div>
            <Flame className={`w-6 h-6 md:w-7 md:h-7 text-destructive flame-icon ${streak.currentStreak >= 7 ? 'animate-fire-pulse' : ''}`} />
          </div>
        )}

        {/* Daily Quote */}
        <div className="mb-3 p-3 rounded-xl bg-gradient-gold border border-gold/40 animate-slide-up flex items-center gap-3 card-anime">
          <Quote className="w-5 h-5 text-gold shrink-0" />
          <p className="font-ui text-xs md:text-sm text-foreground italic flex-1 line-clamp-2">
            "{quote.quote}" <span className="text-gold font-semibold">— {quote.character}</span>
          </p>
        </div>

        {/* Level Progress Bar */}
        <div className="bg-card/60 backdrop-blur-sm rounded-xl p-3 md:p-4 border border-primary/30 card-anime">
          <div className="flex items-center justify-between gap-3 text-sm mb-2">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="relative">
                <Shield className="w-7 h-7 md:w-8 md:h-8 text-primary" />
                <span className="absolute -bottom-1 -right-1 font-game text-[10px] md:text-xs bg-primary text-primary-foreground px-1 md:px-1.5 rounded">
                  {level}
                </span>
              </div>
              <div>
                <span className="font-game text-primary text-base md:text-lg">LEVEL {level}</span>
                <p className="font-ui text-[10px] md:text-xs text-muted-foreground">{rankInfo.rank}-Rank Hunter</p>
              </div>
            </div>
            <div className="font-ui text-muted-foreground text-xs md:text-sm">
              <span className="text-primary font-bold">{exp}</span> / {expToNextLevel} EXP
            </div>
          </div>
          <div className="relative h-3 md:h-4 bg-muted rounded-full overflow-hidden border border-primary/30">
            <div
              className="h-full bg-gradient-to-r from-primary via-primary to-secondary transition-all duration-700 relative"
              style={{ width: `${(exp / expToNextLevel) * 100}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="relative z-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-4 mb-4 bg-card/60 backdrop-blur-sm border border-border/50 p-1 rounded-xl">
            <TabsTrigger 
              value="quests" 
              className="font-ui text-xs md:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all"
            >
              <Swords className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Quests</span>
            </TabsTrigger>
            <TabsTrigger 
              value="growth"
              className="font-ui text-xs md:text-sm data-[state=active]:bg-accent data-[state=active]:text-accent-foreground rounded-lg transition-all"
            >
              <Target className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Growth</span>
            </TabsTrigger>
            <TabsTrigger 
              value="student"
              className="font-ui text-xs md:text-sm data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground rounded-lg transition-all"
            >
              <GraduationCap className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Study</span>
            </TabsTrigger>
            <TabsTrigger 
              value="vitals"
              className="font-ui text-xs md:text-sm data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground rounded-lg transition-all"
            >
              <Heart className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Vitals</span>
            </TabsTrigger>
          </TabsList>

          {/* Quests Tab */}
          <TabsContent value="quests" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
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
          </TabsContent>

          {/* Growth Tab */}
          <TabsContent value="growth" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
              <HabitTracker onHabitComplete={handleHabitComplete} />
              <GoalsColumn goals={goals} setGoals={setGoals} />
              <AchievementsColumn
                achievements={achievements}
                level={level}
                exp={exp}
                tasksCompleted={tasksCompleted}
                streak={streak}
              />
            </div>
          </TabsContent>

          {/* Student Tab */}
          <TabsContent value="student" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
              <PomodoroTimer onSessionComplete={handlePomodoroComplete} />
              <StudySchedule />
              <div className="space-y-3 md:space-y-4">
                <TasksColumn
                  tasks={tasks}
                  setTasks={setTasks}
                  onToggleTask={toggleTask}
                />
              </div>
            </div>
          </TabsContent>

          {/* Vitals Tab */}
          <TabsContent value="vitals" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
              <HealthTracker />
              <HabitTracker onHabitComplete={handleHabitComplete} />
              <FinanceColumn
                transactions={transactions}
                setTransactions={setTransactions}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Level Up Modal */}
      <LevelUpModal
        open={showLevelUp}
        onClose={() => setShowLevelUp(false)}
        level={level}
      />

      {/* Scan lines overlay */}
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-30" />
    </div>
  );
};

export default Dashboard;
