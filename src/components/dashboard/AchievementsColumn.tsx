import { Card } from "@/components/ui/card";
import { Trophy, Zap, Target, Award, Flame } from "lucide-react";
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
    if (level >= 90) return "S-Rank";
    if (level >= 70) return "A-Rank";
    if (level >= 50) return "B-Rank";
    if (level >= 30) return "C-Rank";
    if (level >= 15) return "D-Rank";
    return "E-Rank";
  };

  const getNextMilestone = () => {
    const milestones = [3, 7, 14, 30, 60, 100];
    return milestones.find(m => m > streak.currentStreak) || null;
  };

  const nextMilestone = getNextMilestone();

  return (
    <Card className="p-6 bg-card border-glow-primary animate-slide-up [animation-delay:200ms]">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold text-primary text-glow-primary">
          Achievements
        </h2>
      </div>

      {/* Bot Assistant */}
      <div className="mb-4 p-4 rounded-lg bg-gradient-primary border border-primary/30">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary glow-primary">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-primary-foreground mb-1">
              System Bot
            </p>
            <p className="text-sm text-muted-foreground">{getBotMessage()}</p>
          </div>
        </div>
      </div>

      {/* Streak Display */}
      <div className="mb-4 p-4 rounded-lg bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/30">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Flame className={`w-5 h-5 text-orange-500 ${streak.currentStreak >= 3 ? 'animate-glow' : ''}`} />
            <span className="font-semibold text-orange-500">Daily Streak</span>
          </div>
          <span className="text-2xl font-bold text-orange-500">{streak.currentStreak}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Best: {streak.longestStreak} days</span>
          {nextMilestone && (
            <span className="text-orange-400">
              Next bonus: {nextMilestone} days ({nextMilestone - streak.currentStreak} to go)
            </span>
          )}
        </div>
        {!streak.todayCompleted && streak.currentStreak > 0 && (
          <p className="text-xs text-orange-400 mt-2 animate-glow-pulse">
            ⚠️ Complete a task to maintain your streak!
          </p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-3 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all">
          <Target className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-primary-foreground">{level}</p>
          <p className="text-xs text-muted-foreground">Level</p>
        </div>
        <div className="p-3 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all">
          <Award className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-primary-foreground">
            {getRank()}
          </p>
          <p className="text-xs text-muted-foreground">Rank</p>
        </div>
        <div className="p-3 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all">
          <Zap className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-primary-foreground">{exp}</p>
          <p className="text-xs text-muted-foreground">EXP</p>
        </div>
        <div className="p-3 rounded-lg bg-gradient-primary border border-primary/30 text-center hover:scale-105 transition-all">
          <Trophy className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-bold text-primary-foreground">
            {tasksCompleted}
          </p>
          <p className="text-xs text-muted-foreground">Quests</p>
        </div>
      </div>

      {/* Achievement History */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        <h3 className="text-sm font-semibold text-muted-foreground mb-2">
          Quest History
        </h3>
        {achievements.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 text-sm">
            Complete tasks to build your legacy.
          </p>
        ) : (
          achievements.map((achievement) => (
            <div
              key={achievement.id}
              className="p-3 rounded-lg bg-gradient-primary border border-primary/30 hover:scale-[1.02] transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-primary-foreground">
                  {achievement.title}
                </span>
                <span className="text-xs text-primary">+{achievement.exp} EXP</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(achievement.completedAt).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
