import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { GoalsColumn } from "@/components/dashboard/GoalsColumn";
import { AchievementsColumn } from "@/components/dashboard/AchievementsColumn";
import { TreasuryPanel } from "@/components/dashboard/TreasuryPanel";
import { LevelUpModal } from "@/components/dashboard/LevelUpModal";
import { RoleUpgradeModal } from "@/components/dashboard/RoleUpgradeModal";
import { AchievementUnlockModal } from "@/components/dashboard/AchievementUnlockModal";
import { SkillTreePanel } from "@/components/dashboard/SkillTreePanel";
import { PomodoroTimer } from "@/components/student/PomodoroTimer";
import { HabitTracker } from "@/components/student/HabitTracker";
import { StudySchedule } from "@/components/student/StudySchedule";
import { HealthTracker } from "@/components/student/HealthTracker";
import { BodyMetricsTracker } from "@/components/vitals/BodyMetricsTracker";
import { NutritionTracker } from "@/components/vitals/NutritionTracker";
import { ProteinFoodGuide } from "@/components/vitals/ProteinFoodGuide";
import { VitalityDashboard } from "@/components/vitals/VitalityDashboard";
import { QuestPanel } from "@/components/dashboard/QuestPanel";
import { PlayerStatsCard } from "@/components/dashboard/PlayerStatsCard";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { usePlayerStats } from "@/hooks/usePlayerStats";
import { useTasks } from "@/hooks/useTasks";
import { useScreenEffects } from "@/hooks/useScreenEffects";
import { useAchievements } from "@/hooks/useAchievements";
import { soundManager } from "@/lib/sounds";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, BookOpen, Quote, Flame, Swords, Shield, Crown, Star, Zap,
  Target, Heart, Sparkles, Trophy, GraduationCap, LogOut, User, Calendar
} from "lucide-react";
import { getDailyQuote } from "@/lib/quotes";
import { startOfDay, differenceInDays } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import NatureAmbience from "@/components/nature/NatureAmbience";
import AmbientSoundPlayer from "@/components/nature/AmbientSoundPlayer";
import DarkModeToggle from "@/components/DarkModeToggle";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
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
  const { currentLevel, currentExp, rankInfo, stats } = usePlayerStats();
  const { completedTasks: dbCompletedTasks } = useTasks();
  const { triggerLevelUp } = useScreenEffects();
  const { 
    checkAndUnlockAchievements, 
    newlyUnlocked, 
    clearNewlyUnlocked,
    getProgress: getAchievementProgress 
  } = useAchievements();
  const [profile, setProfile] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>("hunter");
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showRoleUpgrade, setShowRoleUpgrade] = useState(false);
  const [newRole, setNewRole] = useState<'elite_hunter' | 'guild_master' | 'shadow_monarch' | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [quote] = useState(getDailyQuote());
  const [activeTab, setActiveTab] = useState("quests");
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastCompletionDate: null,
    todayCompleted: false,
  });
  
  // Track previous level and role to detect upgrades
  const prevLevelRef = useRef<number | null>(null);
  const prevRoleRef = useRef<string | null>(null);
  
  // Memoize particles for performance
  const particles = useMemo(() => 
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      size: Math.random() * 4 + 2,
      color: ['primary', 'secondary', 'accent', 'gold'][Math.floor(Math.random() * 4)],
    }))
  , []);

  // Use database values for level/exp
  const playerLevel = currentLevel;
  const playerExp = currentExp;
  const completedTasksCount = dbCompletedTasks.length;

  const expToNextLevel = 20;
  const maxLevel = 300;

  // Load local data for goals, achievements, transactions, streak (not tasks/level/exp which are DB-driven)
  useEffect(() => {
    const savedData = localStorage.getItem("soloLevelingData");
    if (savedData) {
      const data = JSON.parse(savedData);
      setGoals(data.goals || []);
      setAchievements(data.achievements || []);
      
      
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

  // Check authentication and load profile + role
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

    // Load user role
    const loadRole = async () => {
      const { data, error } = await supabase.rpc('get_user_role', { _user_id: user.id });
      if (!error && data) {
        setUserRole(data);
        prevRoleRef.current = data;
      }
    };

    loadProfile();
    loadRole();
  }, [user, authLoading, navigate]);

  // Detect level ups and trigger effects
  useEffect(() => {
    if (prevLevelRef.current !== null && currentLevel > prevLevelRef.current) {
      soundManager.playLevelUp();
      triggerLevelUp();
      setPreviousLevel(prevLevelRef.current);
      setShowLevelUp(true);
      
      // Check for role upgrades
      const checkRoleUpgrade = async () => {
        if (!user) return;
        const { data: newRoleData } = await supabase.rpc('get_user_role', { _user_id: user.id });
        if (newRoleData && newRoleData !== prevRoleRef.current) {
          setUserRole(newRoleData);
          if (newRoleData === 'elite_hunter' || newRoleData === 'guild_master' || newRoleData === 'shadow_monarch') {
            setTimeout(() => {
              setNewRole(newRoleData as 'elite_hunter' | 'guild_master' | 'shadow_monarch');
              setShowRoleUpgrade(true);
            }, 2000); // Show after level up modal
          }
          prevRoleRef.current = newRoleData;
        }
      };
      checkRoleUpgrade();
    }
    prevLevelRef.current = currentLevel;
  }, [currentLevel, triggerLevelUp, user]);

  // Check achievements when stats change
  useEffect(() => {
    if (stats && user) {
      checkAndUnlockAchievements({
        level: currentLevel,
        totalExp: stats.total_exp || 0,
        tasksCompleted: completedTasksCount,
        currentStreak: stats.current_streak || 0,
        longestStreak: stats.longest_streak || 0,
      });
    }
  }, [currentLevel, stats, completedTasksCount, checkAndUnlockAchievements, user]);

  // Save local data (only goals, achievements, streak)
  useEffect(() => {
    const data = {
      goals,
      achievements,
      streak,
    };
    localStorage.setItem("soloLevelingData", JSON.stringify(data));
  }, [goals, achievements, streak]);

  const updateStreak = () => {
    const today = startOfDay(new Date()).toISOString();
    
    if (streak.todayCompleted) return;

    const newStreak = streak.currentStreak + 1;
    const newLongestStreak = Math.max(newStreak, streak.longestStreak);

    const milestone = STREAK_MILESTONES.find(m => m.days === newStreak);
    if (milestone) {
      soundManager.playLevelUp();
      toast({
        title: `🔥 ${milestone.title}`,
        description: `${newStreak} day streak! Bonus EXP will be added when integrated.`,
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

  const handlePomodoroComplete = (type: 'work' | 'break') => {
    if (type === 'work') {
      toast({
        title: "🧠 Focus Session Complete!",
        description: "Great concentration session, Hunter!",
      });
    }
  };

  const handleHabitComplete = () => {
    toast({
      title: "✓ Habit Completed!",
      description: "Keep building those habits, Hunter!",
    });
  };

  const handleViewStats = () => {
    soundManager.playClick();
    navigate("/statistics");
  };

  const handleViewJournal = () => {
    soundManager.playClick();
    navigate("/journal");
  };

  const playHover = useCallback(() => {
    soundManager.playHover();
  }, []);

  const handleTabChange = useCallback((value: string) => {
    soundManager.playClick();
    setActiveTab(value);
  }, []);

  return (
    <div className="min-h-screen bg-background p-3 md:p-6 relative overflow-hidden">
      {/* Nature Ambience - Subtle for dashboard */}
      <NatureAmbience 
        showLeaves={true} 
        showFireflies={true} 
        showBreathing={true}
        leavesCount={5}
        firefliesCount={8}
        breathingVariant="subtle"
      />
      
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

      {/* Decorative Elements - Using CSS instead of 3D for performance */}
      <div className="absolute top-4 right-4 w-16 h-16 pointer-events-none hidden lg:block">
        <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 rounded-xl rotate-45 animate-float blur-sm" />
        <div className="absolute inset-2 bg-gradient-to-br from-primary/50 to-secondary/50 rounded-lg rotate-45 animate-float [animation-delay:0.5s]" />
      </div>
      <div className="absolute bottom-24 left-4 w-12 h-12 pointer-events-none hidden lg:block">
        <div className="w-full h-full bg-gradient-radial from-accent/40 to-transparent rounded-full animate-pulse-glow" />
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
            <ProfileAvatar 
              profile={profile} 
              size="md" 
              onProfileUpdate={setProfile}
            />
            {profile && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-card/70 rounded-lg border border-primary/20 backdrop-blur-sm">
                <span className="font-ui font-semibold text-foreground text-sm">{profile.username}</span>
              </div>
            )}
            <DarkModeToggle />
            <Button
              onClick={() => { soundManager.playClick(); navigate("/streak"); }}
              onMouseEnter={playHover}
              variant="outline"
              size="sm"
              className="font-ui border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10 transition-all hover:scale-105 group"
            >
              <Calendar className="w-4 h-4 mr-1.5 group-hover:animate-bounce" />
              Streak
            </Button>
            <Button
              onClick={handleViewJournal}
              onMouseEnter={playHover}
              variant="outline"
              size="sm"
              className="font-ui border-gold/40 text-gold hover:bg-gold/10 glow-gold transition-all hover:scale-105 group"
            >
              <BookOpen className="w-4 h-4 mr-1.5 group-hover:animate-bounce" />
              Journal
            </Button>
            <Button
              onClick={handleViewStats}
              onMouseEnter={playHover}
              variant="outline"
              size="sm"
              className="font-ui border-primary/40 text-primary hover:bg-primary/10 glow-primary transition-all hover:scale-105 group"
            >
              <BarChart3 className="w-4 h-4 mr-1.5 group-hover:animate-bounce" />
              Stats
            </Button>
            <Button
              onClick={signOut}
              onMouseEnter={playHover}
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
                  {playerLevel}
                </span>
              </div>
              <div>
                <span className="font-game text-primary text-base md:text-lg">LEVEL {playerLevel}</span>
                <p className="font-ui text-[10px] md:text-xs text-muted-foreground">{rankInfo.rank}-Rank Hunter</p>
              </div>
            </div>
            <div className="font-ui text-muted-foreground text-xs md:text-sm">
              <span className="text-primary font-bold">{playerExp}</span> / {expToNextLevel} EXP
            </div>
          </div>
          <div className="relative h-3 md:h-4 bg-muted rounded-full overflow-hidden border border-primary/30">
            <div
              className="h-full bg-gradient-to-r from-primary via-primary to-secondary transition-all duration-700 relative"
              style={{ width: `${(playerExp / expToNextLevel) * 100}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="relative z-10">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="w-full grid grid-cols-4 mb-4 bg-card/60 backdrop-blur-sm border border-border/50 p-1 rounded-xl">
            <TabsTrigger 
              value="quests" 
              onMouseEnter={playHover}
              className="font-ui text-xs md:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all"
            >
              <Swords className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Quests</span>
            </TabsTrigger>
            <TabsTrigger 
              value="growth"
              onMouseEnter={playHover}
              className="font-ui text-xs md:text-sm data-[state=active]:bg-accent data-[state=active]:text-accent-foreground rounded-lg transition-all"
            >
              <Target className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Growth</span>
            </TabsTrigger>
            <TabsTrigger 
              value="student"
              onMouseEnter={playHover}
              className="font-ui text-xs md:text-sm data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground rounded-lg transition-all"
            >
              <GraduationCap className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Study</span>
            </TabsTrigger>
            <TabsTrigger 
              value="vitals"
              onMouseEnter={playHover}
              className="font-ui text-xs md:text-sm data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground rounded-lg transition-all"
            >
              <Heart className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Vitals</span>
            </TabsTrigger>
          </TabsList>

          {/* Quests Tab */}
          <TabsContent value="quests" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
              <QuestPanel />
              <GoalsColumn goals={goals} setGoals={setGoals} />
              <AchievementsColumn
                achievements={achievements}
                level={playerLevel}
                exp={playerExp}
                tasksCompleted={completedTasksCount}
                streak={streak}
              />
              <TreasuryPanel />
            </div>
          </TabsContent>

          {/* Growth Tab */}
          <TabsContent value="growth" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
              <SkillTreePanel />
              <div className="space-y-3 md:space-y-4">
                <HabitTracker onHabitComplete={handleHabitComplete} />
                <AchievementsColumn
                  achievements={achievements}
                  level={playerLevel}
                  exp={playerExp}
                  tasksCompleted={completedTasksCount}
                  streak={streak}
                />
              </div>
            </div>
          </TabsContent>

          {/* Student Tab */}
          <TabsContent value="student" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
              <PomodoroTimer onSessionComplete={handlePomodoroComplete} />
              <StudySchedule />
              <div className="space-y-3 md:space-y-4">
                <QuestPanel />
              </div>
            </div>
          </TabsContent>

          {/* Vitals Tab */}
          <TabsContent value="vitals" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
              <VitalityDashboard />
              <BodyMetricsTracker />
              <NutritionTracker />
              <div className="space-y-3 md:space-y-4">
                <ProteinFoodGuide />
                <HealthTracker />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Level Up Modal */}
      <LevelUpModal
        open={showLevelUp}
        onClose={() => setShowLevelUp(false)}
        level={playerLevel}
        previousLevel={previousLevel ?? undefined}
      />

      {/* Role Upgrade Modal */}
      {newRole && (
        <RoleUpgradeModal
          open={showRoleUpgrade}
          onClose={() => {
            setShowRoleUpgrade(false);
            setNewRole(null);
          }}
          newRole={newRole}
          level={playerLevel}
        />
      )}

      {/* Achievement Unlock Modal */}
      <AchievementUnlockModal
        open={newlyUnlocked.length > 0}
        onClose={clearNewlyUnlocked}
        achievements={newlyUnlocked}
      />

      {/* Ambient Sound Player - Fixed position */}
      <div className="fixed bottom-4 right-4 z-50">
        <AmbientSoundPlayer />
      </div>

      {/* Scan lines overlay */}
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-30" />
    </div>
  );
};

export default Dashboard;
