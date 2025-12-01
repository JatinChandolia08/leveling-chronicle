import { Player, getRank, getRankClass } from '@/types/game';
import { Heart, Zap, Sparkles, Sword, Wind, Brain, Trophy } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface StatusPanelProps {
  player: Player;
}

export const StatusPanel = ({ player }: StatusPanelProps) => {
  const rank = getRank(player.level);
  const rankClass = getRankClass(rank);
  const expPercent = (player.exp / player.expToNext) * 100;

  const StatBar = ({ 
    label, 
    current, 
    max, 
    color, 
    icon: Icon 
  }: { 
    label: string; 
    current: number; 
    max: number; 
    color: string;
    icon: React.ElementType;
  }) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <Icon className={`w-3 h-3 ${color}`} />
          <span className="text-muted-foreground font-medium">{label}</span>
        </div>
        <span className="font-mono text-foreground">{current}/{max}</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${color.replace('text-', 'bg-')}`}
          style={{ width: `${(current / max) * 100}%` }}
        />
      </div>
    </div>
  );

  const StatValue = ({ 
    label, 
    value, 
    color,
    icon: Icon 
  }: { 
    label: string; 
    value: number; 
    color: string;
    icon: React.ElementType;
  }) => (
    <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border border-border/50">
      <div className={`p-1.5 rounded-md ${color.replace('text-', 'bg-')}/20`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-mono font-bold text-foreground">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-5">
      {/* Header with Level & Rank */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center">
              <span className="font-display text-2xl font-bold text-primary">{player.level}</span>
            </div>
            <div className="absolute -top-1 -right-1">
              <span className={`rank-badge ${rankClass} text-[10px] px-1.5 py-0.5`}>{rank}</span>
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Level</p>
            <h2 className="font-display text-xl font-bold text-foreground">
              {player.level}
            </h2>
            <p className="text-xs text-muted-foreground">{player.currentTitle}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-gold">
            <Trophy className="w-4 h-4" />
            <span className="font-mono font-bold">{player.gold}</span>
          </div>
          <p className="text-xs text-muted-foreground">Gold</p>
        </div>
      </div>

      {/* EXP Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Experience</span>
          <span className="font-mono text-primary">
            {player.exp} / {player.expToNext} XP
          </span>
        </div>
        <div className="relative h-3 bg-muted rounded-full overflow-hidden border border-primary/20">
          <div 
            className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-700 relative"
            style={{ width: `${expPercent}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_2s_infinite]" />
          </div>
        </div>
      </div>

      {/* Vital Stats */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Vitals</h3>
        <StatBar 
          label="HP" 
          current={player.stats.hp} 
          max={player.stats.maxHp} 
          color="text-hp" 
          icon={Heart}
        />
        <StatBar 
          label="Stamina" 
          current={player.stats.stamina} 
          max={player.stats.maxStamina} 
          color="text-stamina" 
          icon={Zap}
        />
        <StatBar 
          label="Mana" 
          current={player.stats.mana} 
          max={player.stats.maxMana} 
          color="text-mana" 
          icon={Sparkles}
        />
      </div>

      {/* Attributes */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Attributes</h3>
        <div className="grid grid-cols-3 gap-2">
          <StatValue 
            label="STR" 
            value={player.stats.strength} 
            color="text-strength" 
            icon={Sword}
          />
          <StatValue 
            label="AGI" 
            value={player.stats.agility} 
            color="text-agility" 
            icon={Wind}
          />
          <StatValue 
            label="INT" 
            value={player.stats.intelligence} 
            color="text-intelligence" 
            icon={Brain}
          />
        </div>
      </div>
    </div>
  );
};
