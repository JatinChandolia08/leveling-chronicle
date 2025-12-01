import { Achievement } from '@/types/game';
import { Trophy, Lock, Star } from 'lucide-react';

interface AchievementsProps {
  achievements: Achievement[];
  titles: string[];
  currentTitle: string;
  onSetTitle: (title: string) => void;
}

export const Achievements = ({ 
  achievements, 
  titles, 
  currentTitle,
  onSetTitle 
}: AchievementsProps) => {
  const unlockedCount = achievements.filter(a => a.unlockedAt).length;

  return (
    <div className="glass-card rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Achievements
        </h2>
        <span className="text-xs text-muted-foreground">
          {unlockedCount}/{achievements.length}
        </span>
      </div>

      {/* Titles Section */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <Star className="w-3 h-3 text-gold" />
          Titles
        </h3>
        <div className="flex flex-wrap gap-2">
          {titles.map(title => (
            <button
              key={title}
              onClick={() => onSetTitle(title)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                title === currentTitle
                  ? 'bg-gold/20 border border-gold/50 text-gold'
                  : 'bg-muted/30 border border-border/50 text-muted-foreground hover:border-gold/30'
              }`}
            >
              {title}
            </button>
          ))}
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <Trophy className="w-3 h-3 text-gold" />
          Badges
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {achievements.map(achievement => (
            <div
              key={achievement.id}
              className={`p-3 rounded-xl border transition-all ${
                achievement.unlockedAt
                  ? 'bg-gold/10 border-gold/30'
                  : 'bg-muted/20 border-border/30 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">
                  {achievement.unlockedAt ? achievement.icon : '🔒'}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-medium truncate ${
                    achievement.unlockedAt ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {achievement.title}
                  </h4>
                </div>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {achievement.description}
              </p>
              {achievement.unlockedAt && (
                <p className="text-[10px] text-gold mt-2">
                  +{achievement.expReward} XP
                  {achievement.titleReward && ` • "${achievement.titleReward}" title`}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
