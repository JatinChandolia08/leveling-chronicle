import { useState, useEffect, useRef, useCallback } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { usePlayerStats } from "@/hooks/usePlayerStats";
import { useTasks } from "@/hooks/useTasks";
import { useScreenEffects } from "@/hooks/useScreenEffects";
import { useAchievements } from "@/hooks/useAchievements";
import { LevelUpModal } from "@/components/dashboard/LevelUpModal";
import { RoleUpgradeModal } from "@/components/dashboard/RoleUpgradeModal";
import { AchievementUnlockModal } from "@/components/dashboard/AchievementUnlockModal";
import { soundManager } from "@/lib/sounds";
import { supabase } from "@/integrations/supabase/client";
import NatureAmbience from "@/components/nature/NatureAmbience";
import AmbientSoundPlayer from "@/components/nature/AmbientSoundPlayer";
import DarkModeToggle from "@/components/DarkModeToggle";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import { Button } from "@/components/ui/button";
import { getDailyQuote } from "@/lib/quotes";
import { startOfDay, differenceInDays } from "date-fns";
import {
  Swords, GraduationCap, Target, Heart, Shield, Flame, Wallet, Brain,
  Quote, BarChart3, BookOpen, LogOut, Calendar, Settings, ChevronRight
} from "lucide-react";

export interface Task { id: string; text: string; completed: boolean; date: Date; }
export interface Goal { id: string; title: string; description: string; progress: number; category: "short" | "long"; color: string; }
export interface Achievement { id: string; title: string; completedAt: Date; exp: number; }
export interface StreakData { currentStreak: number; longestStreak: number; lastCompletionDate: string | null; todayCompleted: boolean; }

const sectionCards = [
  {
    id: "quests",
    title: "Quest Board",
    desc: "Daily missions & objectives",
    icon: Swords,
    color: "primary",
    route: "/quests",
    gradient: "from-primary/15 to-primary/5",
    borderColor: "border-primary/25",
  },
  {
    id: "study",
    title: "Study Zone",
    desc: "Deep focus & schedules",
    icon: GraduationCap,
    color: "secondary",
    route: "/study",
    gradient: "from-secondary/15 to-secondary/5",
    borderColor: "border-secondary/25",
  },
  {
    id: "growth",
    title: "Growth Hub",
    desc: "Skills, goals & achievements",
    icon: Target,
    color: "accent",
    route: "/growth",
    gradient: "from-accent/15 to-accent/5",
    borderColor: "border-accent/25",
  },
  {
    id: "vitals",
    title: "Vitals & Health",
    desc: "Body metrics & nutrition",
    icon: Heart,
    color: "destructive",
    route: "/vitals",
    gradient: "from-destructive/15 to-destructive/5",
    borderColor: "border-destructive/25",
  },
  {
    id: "treasury",
    title: "Treasury",
    desc: "Budget & finance tracking",
    icon: Wallet,
    color: "gold",
    route: "/treasury",
    gradient: "from-gold/15 to-gold/5",
    borderColor: "border-gold/25",
  },
  {
    id: "skills-academy",
    title: "Skills Academy",
    desc: "Master real-life skills with AI",
    icon: Brain,
    color: "primary",
    route: "/skills-academy",
    gradient: "from-primary/10 via-secondary/10 to-accent/10",
    borderColor: "border-primary/25",
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { currentLevel, currentExp, rankInfo, stats } = usePlayerStats();
  const { completedTasks: dbCompletedTasks } = useTasks();
  const { triggerLevelUp } = useScreenEffects();
  const { checkAndUnlockAchievements, newlyUnlocked, clearNewlyUnlocked } = useAchievements();
  const [profile, setProfile] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>("hunter");
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showRoleUpgrade, setShowRoleUpgrade] = useState(false);
  const [newRole, setNewRole] = useState<'elite_hunter' | 'guild_master' | 'shadow_monarch' | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [quote] = useState(getDailyQuote());
  const [streak, setStreak] = useState<StreakData>({ currentStreak: 0, longestStreak: 0, lastCompletionDate: null, todayCompleted: false });

  const prevLevelRef = useRef<number | null>(null);
  const prevRoleRef = useRef<string | null>(null);

  const playerLevel = currentLevel;
  const playerExp = currentExp;
  const expToNextLevel = 20;

  useEffect(() => {
    const savedData = localStorage.getItem("soloLevelingData");
    if (savedData) {
      const data = JSON.parse(savedData);
      if (data.streak) {
        const loadedStreak = data.streak as StreakData;
        const today = startOfDay(new Date());
        const lastCompletion = loadedStreak.lastCompletionDate ? startOfDay(new Date(loadedStreak.lastCompletionDate)) : null;
        if (lastCompletion) {
          const daysDiff = differenceInDays(today, lastCompletion);
          if (daysDiff === 0) setStreak(loadedStreak);
          else if (daysDiff === 1) setStreak({ ...loadedStreak, todayCompleted: false });
          else setStreak({ currentStreak: 0, longestStreak: loadedStreak.longestStreak, lastCompletionDate: null, todayCompleted: false });
        }
      }
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/auth"); return; }
    const loadProfile = async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (data) setProfile(data);
    };
    const loadRole = async () => {
      const { data } = await supabase.rpc('get_user_role', { _user_id: user.id });
      if (data) { setUserRole(data); prevRoleRef.current = data; }
    };
    loadProfile();
    loadRole();
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (prevLevelRef.current !== null && currentLevel > prevLevelRef.current) {
      soundManager.playLevelUp();
      triggerLevelUp();
      setPreviousLevel(prevLevelRef.current);
      setShowLevelUp(true);
      const checkRoleUpgrade = async () => {
        if (!user) return;
        const { data: newRoleData } = await supabase.rpc('get_user_role', { _user_id: user.id });
        if (newRoleData && newRoleData !== prevRoleRef.current) {
          setUserRole(newRoleData);
          if (['elite_hunter', 'guild_master', 'shadow_monarch'].includes(newRoleData)) {
            setTimeout(() => { setNewRole(newRoleData as any); setShowRoleUpgrade(true); }, 2000);
          }
          prevRoleRef.current = newRoleData;
        }
      };
      checkRoleUpgrade();
    }
    prevLevelRef.current = currentLevel;
  }, [currentLevel, triggerLevelUp, user]);

  useEffect(() => {
    if (stats && user) {
      checkAndUnlockAchievements({
        level: currentLevel,
        totalExp: stats.total_exp || 0,
        tasksCompleted: dbCompletedTasks.length,
        currentStreak: stats.current_streak || 0,
        longestStreak: stats.longest_streak || 0,
      });
    }
  }, [currentLevel, stats, dbCompletedTasks.length, checkAndUnlockAchievements, user]);

  const playHover = useCallback(() => soundManager.playHover(), []);

  return (
    <PageTransition><div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
      <NatureAmbience showLeaves showFireflies showBreathing showCherryBlossoms leavesCount={5} firefliesCount={10} breathingVariant="mist" />

      {/* Header */}
      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/15 to-secondary/10 border border-primary/20 flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <span className={`absolute -top-1.5 -right-1.5 rank-badge ${rankInfo.class} text-[9px]`}>{rankInfo.rank}</span>
            </div>
            <div>
              <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground tracking-wide">
                Welcome back{profile ? `, ${profile.username}` : ''}
              </h1>
              <p className="font-ui text-sm text-muted-foreground">Level {playerLevel} • {rankInfo.rank}-Rank Hunter</p>
            </div>
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            <ProfileAvatar profile={profile} size="md" onProfileUpdate={setProfile} />
            <DarkModeToggle />
            <Button variant="ghost" size="icon" onClick={() => navigate("/settings")} onMouseEnter={playHover} className="rounded-full hover:bg-muted">
              <Settings className="w-5 h-5 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="icon" onClick={signOut} onMouseEnter={playHover} className="rounded-full hover:bg-destructive/10">
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Level Bar */}
        <div className="bg-card/70 backdrop-blur-sm rounded-2xl p-4 border border-border/50 mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-game text-primary">LEVEL {playerLevel}</span>
            <span className="font-ui text-muted-foreground"><span className="text-primary font-bold">{playerExp}</span> / {expToNextLevel} EXP</span>
          </div>
          <div className="relative h-3 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-700 relative" style={{ width: `${(playerExp / expToNextLevel) * 100}%` }}>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Streak + Quote Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {streak.currentStreak > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-destructive/8 to-gold/8 border border-destructive/20 flex items-center gap-3">
              <Flame className="w-7 h-7 text-destructive" />
              <div>
                <span className="font-game text-lg font-bold text-destructive">{streak.currentStreak} DAY STREAK</span>
                {streak.todayCompleted && <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-destructive/15 text-destructive">✓ TODAY</span>}
              </div>
            </div>
          )}
          <div className={`p-4 rounded-2xl bg-gradient-to-r from-gold/8 to-primary/5 border border-gold/20 flex items-center gap-3 ${streak.currentStreak <= 0 ? 'md:col-span-2' : ''}`}>
            <Quote className="w-5 h-5 text-gold shrink-0" />
            <p className="font-ui text-sm text-foreground/80 italic line-clamp-2">
              "{quote.quote}" <span className="text-gold font-semibold">— {quote.character}</span>
            </p>
          </div>
        </div>

        {/* Quick Nav Buttons */}
        <div className="flex gap-2 flex-wrap mb-8">
          {[
            { label: "Streak", icon: Calendar, route: "/streak", hoverColor: "hover:bg-primary/10 hover:text-primary" },
            { label: "Journal", icon: BookOpen, route: "/journal", hoverColor: "hover:bg-gold/10 hover:text-gold" },
            { label: "Stats", icon: BarChart3, route: "/statistics", hoverColor: "hover:bg-secondary/10 hover:text-secondary" },
          ].map(item => (
            <Button
              key={item.label}
              variant="outline"
              size="sm"
              onClick={() => { soundManager.playClick(); navigate(item.route); }}
              onMouseEnter={playHover}
              className={`font-ui rounded-full border-border/50 text-muted-foreground ${item.hoverColor} transition-all`}
            >
              <item.icon className="w-4 h-4 mr-1.5" />
              {item.label}
            </Button>
          ))}
        </div>

        {/* Section Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sectionCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => { soundManager.playClick(); navigate(card.route); }}
                onMouseEnter={playHover}
                className={`group relative p-6 rounded-2xl bg-gradient-to-br ${card.gradient} border ${card.borderColor} backdrop-blur-sm text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-lg animate-fade-in`}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-11 h-11 rounded-xl bg-${card.color}/10 border border-${card.color}/20 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-5 h-5 text-${card.color}`} />
                    </div>
                    <div>
                      <h3 className="font-game text-lg font-bold text-foreground">{card.title}</h3>
                      <p className="font-ui text-sm text-muted-foreground">{card.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 group-hover:text-foreground transition-all" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Modals */}
      <LevelUpModal open={showLevelUp} onClose={() => setShowLevelUp(false)} level={playerLevel} previousLevel={previousLevel ?? undefined} />
      {newRole && <RoleUpgradeModal open={showRoleUpgrade} onClose={() => { setShowRoleUpgrade(false); setNewRole(null); }} newRole={newRole} level={playerLevel} />}
      <AchievementUnlockModal open={newlyUnlocked.length > 0} onClose={clearNewlyUnlocked} achievements={newlyUnlocked} />

      <div className="fixed bottom-4 right-4 z-50"><AmbientSoundPlayer /></div>
    </div></PageTransition>
  );
};

export default Dashboard;
