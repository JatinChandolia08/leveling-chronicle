import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, Dumbbell, PersonStanding, Brain, 
  Timer, Play, Pause, RotateCcw, Zap 
} from 'lucide-react';
import { TrainingActivity, PlayerStats } from '@/types/game';

interface TrainingSimulatorProps {
  stamina: number;
  onTrainingComplete: (exp: number, stats: Partial<PlayerStats>) => void;
  onStaminaConsume: (amount: number) => boolean;
}

const TRAINING_ACTIVITIES: TrainingActivity[] = [
  {
    id: 'study',
    name: 'Study Session',
    icon: 'BookOpen',
    statBoosts: { intelligence: 1 },
    expPerMinute: 10,
    staminaCost: 5,
    duration: 1500, // 25 minutes (pomodoro)
  },
  {
    id: 'workout',
    name: 'Strength Training',
    icon: 'Dumbbell',
    statBoosts: { strength: 2, maxHp: 1 },
    expPerMinute: 8,
    staminaCost: 15,
    duration: 1800, // 30 minutes
  },
  {
    id: 'running',
    name: 'Cardio Run',
    icon: 'PersonStanding',
    statBoosts: { agility: 2, maxStamina: 1 },
    expPerMinute: 6,
    staminaCost: 20,
    duration: 1200, // 20 minutes
  },
  {
    id: 'meditation',
    name: 'Meditation',
    icon: 'Brain',
    statBoosts: { maxMana: 2, intelligence: 1 },
    expPerMinute: 5,
    staminaCost: 3,
    duration: 600, // 10 minutes
  },
];

const IconMap: Record<string, React.ElementType> = {
  BookOpen,
  Dumbbell,
  PersonStanding,
  Brain,
};

export const TrainingSimulator = ({ 
  stamina, 
  onTrainingComplete, 
  onStaminaConsume 
}: TrainingSimulatorProps) => {
  const [selectedActivity, setSelectedActivity] = useState<TrainingActivity | null>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalTime, setTotalTime] = useState(0);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTraining = useCallback((activity: TrainingActivity) => {
    if (!onStaminaConsume(activity.staminaCost)) return;
    
    setSelectedActivity(activity);
    setTimeRemaining(activity.duration);
    setTotalTime(activity.duration);
    setIsTraining(true);
  }, [onStaminaConsume]);

  const pauseTraining = () => {
    setIsTraining(false);
  };

  const resumeTraining = () => {
    setIsTraining(true);
  };

  const cancelTraining = () => {
    setSelectedActivity(null);
    setIsTraining(false);
    setTimeRemaining(0);
  };

  useEffect(() => {
    if (!isTraining || timeRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Training complete
          if (selectedActivity) {
            const minutesTrained = selectedActivity.duration / 60;
            const expEarned = Math.floor(minutesTrained * selectedActivity.expPerMinute);
            onTrainingComplete(expEarned, selectedActivity.statBoosts);
          }
          setIsTraining(false);
          setSelectedActivity(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTraining, timeRemaining, selectedActivity, onTrainingComplete]);

  const progress = totalTime > 0 ? ((totalTime - timeRemaining) / totalTime) * 100 : 0;

  return (
    <div className="glass-card rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Training Simulator
        </h2>
        <div className="flex items-center gap-2 text-sm">
          <Zap className="w-4 h-4 text-stamina" />
          <span className="font-mono text-stamina">{stamina}</span>
        </div>
      </div>

      {selectedActivity ? (
        <div className="space-y-4">
          {/* Active Training */}
          <div className="text-center py-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/30 mb-4">
              {(() => {
                const Icon = IconMap[selectedActivity.icon];
                return <Icon className="w-10 h-10 text-primary" />;
              })()}
            </div>
            <h3 className="font-display text-xl font-bold text-foreground mb-1">
              {selectedActivity.name}
            </h3>
            <p className="text-3xl font-mono font-bold text-primary">
              {formatTime(timeRemaining)}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-center text-muted-foreground">
              {Math.floor(progress)}% Complete
            </p>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-3">
            {isTraining ? (
              <Button
                variant="outline"
                size="lg"
                onClick={pauseTraining}
                className="gap-2"
              >
                <Pause className="w-4 h-4" />
                Pause
              </Button>
            ) : (
              <Button
                variant="default"
                size="lg"
                onClick={resumeTraining}
                className="gap-2"
              >
                <Play className="w-4 h-4" />
                Resume
              </Button>
            )}
            <Button
              variant="destructive"
              size="lg"
              onClick={cancelTraining}
              className="gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Cancel
            </Button>
          </div>

          {/* Rewards Preview */}
          <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-2">Completion Rewards:</p>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-primary font-mono">
                +{Math.floor((selectedActivity.duration / 60) * selectedActivity.expPerMinute)} XP
              </span>
              {Object.entries(selectedActivity.statBoosts).map(([stat, value]) => (
                <span key={stat} className="text-accent font-mono">
                  +{value} {stat.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {TRAINING_ACTIVITIES.map((activity) => {
            const Icon = IconMap[activity.icon];
            const canAfford = stamina >= activity.staminaCost;
            
            return (
              <button
                key={activity.id}
                onClick={() => startTraining(activity)}
                disabled={!canAfford}
                className={`p-4 rounded-xl border transition-all text-left ${
                  canAfford
                    ? 'bg-muted/30 border-border/50 hover:bg-muted/50 hover:border-primary/30'
                    : 'bg-muted/10 border-border/20 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground text-sm">{activity.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {Math.floor(activity.duration / 60)} min
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-primary">
                    +{Math.floor((activity.duration / 60) * activity.expPerMinute)} XP
                  </span>
                  <span className="flex items-center gap-1 text-stamina">
                    <Zap className="w-3 h-3" />
                    {activity.staminaCost}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
