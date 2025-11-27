import { Card } from "@/components/ui/card";
import { Trophy, Zap, Target, Award, Flame, Shield, Crown, Star, Swords } from "lucide-react";
import { Achievement, StreakData } from "@/pages/Dashboard";

interface AchievementsColumnProps {
  achievements: Achievement[];
  level: number;
  exp: number;
  tasksCompleted: number;
  streak: StreakData;
}

export const AchievementsColumn = ({
  achievements,
  level,
  exp,
  tasksCompleted,
  streak,
}: AchievementsColumnProps) => {
  const getBotMessage = () => {
    if (streak.currentStreak >= 30) {
      return `${streak.currentStreak} day streak! You've become a legendary Hunter!`;
    } else if (streak.currentStreak >= 7) {
      return `🔥 ${streak.currentStreak} day streak! Your dedication is unmatched!`;
    } else if (streak.currentStreak >= 3) {
      return `${streak.currentStreak} day streak! The fire within you grows stronger!`;
    } else if (!streak.todayCompleted && streak.currentStreak > 0) {
      return "Complete a quest today to keep your streak alive!";
    } else if (tasksCompleted === 0) {
      return "Hunter, welcome! Your first quest awaits.";
    } else if (tasksCompleted % 10 === 0) {
      return `${tasksCompleted} tasks completed! Ready for a greater challenge?`;
    } else if (level >= 50) {
      return "Impressive, Hunter. You're among the elite now.";
    } else if (level >= 25) {
      return "Your growth is remarkable. Keep pushing forward!";
    } else {
      return "Every completed task makes you stronger, Hunter.";
    }
  };

  const getRank = () => {
    if (level >= 90) return { rank: "S-RANK", class: "text-gold text-glow-gold", badge: "rank-s" };
    if (level >= 70) return { rank: "A-RANK", class: "text-primary text-glow-primary", badge: "rank-a" };
    if (level >= 50) return { rank: "B-RANK", class: "text-secondary text-glow-secondary", badge: "rank-b" };
    if (level >= 30) return { rank: "C-RANK", class: "text-accent text-glow-accent", badge: "rank-c" };
    if (level >= 15) return { rank: "D-RANK", class: "text-muted-foreground", badge: "rank-c" };
    return { rank: "E-RANK", class: "text-muted-foreground", badge: "rank-c" };
  };

  const getNextMilestone = () => {
    const milestones = [3, 7, 14, 30, 60, 100];
    return milestones.find(m => m > streak.currentStreak) || null;
  };

  const nextMilestone = getNextMilestone();
  const rankInfo = getRank();

  return (
    <Card className="p-6 bg-card border-primary/40 animate-slide-up [animation-delay:200ms] card-anime">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <Trophy className="w-7 h-7 text-primary" />
          <div className="absolute -inset-1 bg-primary/20 rounded-full blur-md -z-10" />
        </div>
        <h2 className="font-game text-xl font-bold text-primary text-glow-primary tracking-wide">
          HUNTER STATUS
        </h2>
      </div>

      {/* Bot Assistant */}
      <div className="mb-4 p-4 rounded-lg bg-gradient-primary border border-primary/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-xl" />
        <div className="flex items-start gap-3 relative">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary glow-primary animate-glow-pulse">
            <Zap className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-game text-sm font-semibold text-primary mb-1">
              SYSTEM
            </p>
            <p className="font-ui text-sm text-muted-foreground">{getBotMessage()}</p>
          </div>
        </div>
      </div>

      {/* Streak Display */}
      <div className="mb-4 p-4 rounded-lg bg-gradient-fire border border-destructive/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-16 h-16 bg-destructive/20 rounded-full blur-xl animate-glow-pulse" />
        <div className="flex items-center justify-between mb-2 relative">
          <div className="flex items-center gap-2">
            <Flame className={`w-6 h-6 text-destructive flame-icon ${streak.currentStreak >= 3 ? 'animate-fire-pulse' : ''}`} />
            <span className="font-game font-semibold text-destructive">STREAK</span>
          </div>
          <span className="font-game text-3xl font-bold text-destructive text-glow-fire">{streak.currentStreak}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground font-ui">
          <span>Best: {streak.longestStreak} days</span>
          {nextMilestone && (
            <span className="text-destructive/80">
              Next: {nextMilestone}d ({nextMilestone - streak.currentStreak} to go)
            </span>
          )}
        </div>
        {!streak.todayCompleted && streak.currentStreak > 0 && (
          <p className="font-ui text-xs text-destructive mt-2 animate-glow-pulse flex items-center gap-1">
            <span>⚠️</span> Complete a task to maintain streak!
          </p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-4 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all cursor-default group">
          <Shield className="w-6 h-6 text-primary mx-auto mb-2 group-hover:animate-bounce" />
          <p className="font-game text-2xl font-bold text-foreground">{level}</p>
          <p className="font-ui text-xs text-muted-foreground">Level</p>
        </div>
        <div className="p-4 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all cursor-default group">
          <Crown className="w-6 h-6 text-primary mx-auto mb-2 group-hover:animate-bounce" />
          <p className={`font-game text-lg font-bold ${rankInfo.class}`}>
            {rankInfo.rank}
          </p>
          <p className="font-ui text-xs text-muted-foreground">Rank</p>
        </div>
        <div className="p-4 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all cursor-default group">
          <Zap className="w-6 h-6 text-primary mx-auto mb-2 group-hover:animate-bounce" />
          <p className="font-game text-2xl font-bold text-foreground">{exp}</p>
          <p className="font-ui text-xs text-muted-foreground">EXP</p>
        </div>
        <div className="p-4 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all cursor-default group">
          <Swords className="w-6 h-6 text-primary mx-auto mb-2 group-hover:animate-bounce" />
          <p className="font-game text-2xl font-bold text-foreground">
            {tasksCompleted}
          </p>
          <p className="font-ui text-xs text-muted-foreground">Quests</p>
        </div>
      </div>

      {/* Achievement History */}
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        <h3 className="font-game text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
          <Star className="w-4 h-4" />
          QUEST HISTORY
        </h3>
        {achievements.length === 0 ? (
          <div className="text-center py-6">
            <Trophy className="w-10 h-10 text-primary/30 mx-auto mb-2" />
            <p className="font-ui text-sm text-muted-foreground">
              Complete tasks to build your legacy.
            </p>
          </div>
        ) : (
          achievements.map((achievement, index) => (
            <div
              key={achievement.id}
              className="quest-item p-3 rounded-lg bg-gradient-primary border border-primary/30"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="font-ui text-sm text-foreground">
                  {achievement.title}
                </span>
                <span className="font-game text-xs text-primary">+{achievement.exp} EXP</span>
              </div>
              <p className="font-ui text-xs text-muted-foreground mt-1">
                {new Date(achievement.completedAt).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};