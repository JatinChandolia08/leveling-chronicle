import { useState } from 'react';
import { Quest } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Target, CheckCircle2, Circle, Plus, BookOpen, 
  Dumbbell, Heart, Briefcase, Users, Sparkles 
} from 'lucide-react';

interface QuestBoardProps {
  quests: Quest[];
  onCompleteQuest: (questId: string) => void;
  onUpdateProgress: (questId: string, progress: number) => void;
  onAddQuest: (quest: Omit<Quest, 'id' | 'createdAt'>) => void;
}

const categoryIcons: Record<string, React.ElementType> = {
  study: BookOpen,
  fitness: Dumbbell,
  health: Heart,
  productivity: Briefcase,
  social: Users,
};

const categoryColors: Record<string, string> = {
  study: 'text-intelligence',
  fitness: 'text-strength',
  health: 'text-hp',
  productivity: 'text-primary',
  social: 'text-secondary',
};

export const QuestBoard = ({ 
  quests, 
  onCompleteQuest, 
  onUpdateProgress,
  onAddQuest 
}: QuestBoardProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newQuest, setNewQuest] = useState({
    title: '',
    description: '',
    type: 'custom' as const,
    expReward: 50,
    goldReward: 10,
    target: 1,
    category: 'productivity' as const,
  });

  const dailyQuests = quests.filter(q => q.type === 'daily');
  const weeklyQuests = quests.filter(q => q.type === 'weekly');
  const customQuests = quests.filter(q => q.type === 'custom');

  const handleAddQuest = () => {
    onAddQuest({
      ...newQuest,
      completed: false,
      progress: 0,
    });
    setNewQuest({
      title: '',
      description: '',
      type: 'custom',
      expReward: 50,
      goldReward: 10,
      target: 1,
      category: 'productivity',
    });
    setIsAddDialogOpen(false);
  };

  const QuestCard = ({ quest }: { quest: Quest }) => {
    const Icon = categoryIcons[quest.category] || Target;
    const colorClass = categoryColors[quest.category] || 'text-primary';
    const progress = (quest.progress / quest.target) * 100;

    return (
      <div 
        className={`quest-card p-4 rounded-xl border transition-all ${
          quest.completed 
            ? 'bg-accent/10 border-accent/30' 
            : 'bg-muted/30 border-border/50 hover:border-primary/30'
        }`}
      >
        <div className="flex items-start gap-3">
          <button
            onClick={() => {
              if (!quest.completed && quest.progress >= quest.target - 1) {
                onCompleteQuest(quest.id);
              } else if (!quest.completed) {
                onUpdateProgress(quest.id, quest.progress + 1);
              }
            }}
            className="mt-0.5"
          >
            {quest.completed ? (
              <CheckCircle2 className="w-5 h-5 text-accent" />
            ) : (
              <Circle className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Icon className={`w-4 h-4 ${colorClass}`} />
              <h3 className={`font-medium text-sm ${quest.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                {quest.title}
              </h3>
            </div>
            
            {quest.description && (
              <p className="text-xs text-muted-foreground mb-2 line-clamp-1">
                {quest.description}
              </p>
            )}

            {!quest.completed && quest.target > 1 && (
              <div className="mb-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-mono text-foreground">{quest.progress}/{quest.target}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 text-xs">
              <span className="text-primary font-mono">+{quest.expReward} XP</span>
              <span className="text-gold font-mono">+{quest.goldReward} G</span>
              {quest.statReward && (
                <span className="text-accent font-mono flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Stats
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Quest Board
        </h2>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              New Quest
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-panel border-border/50">
            <DialogHeader>
              <DialogTitle className="font-display">Create Custom Quest</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Quest title"
                value={newQuest.title}
                onChange={(e) => setNewQuest({ ...newQuest, title: e.target.value })}
              />
              <Input
                placeholder="Description (optional)"
                value={newQuest.description}
                onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Category</label>
                  <Select
                    value={newQuest.category}
                    onValueChange={(value) => setNewQuest({ ...newQuest, category: value as Quest['category'] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="study">Study</SelectItem>
                      <SelectItem value="fitness">Fitness</SelectItem>
                      <SelectItem value="health">Health</SelectItem>
                      <SelectItem value="productivity">Productivity</SelectItem>
                      <SelectItem value="social">Social</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Target</label>
                  <Input
                    type="number"
                    min={1}
                    value={newQuest.target}
                    onChange={(e) => setNewQuest({ ...newQuest, target: parseInt(e.target.value) || 1 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">XP Reward</label>
                  <Input
                    type="number"
                    min={1}
                    value={newQuest.expReward}
                    onChange={(e) => setNewQuest({ ...newQuest, expReward: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Gold Reward</label>
                  <Input
                    type="number"
                    min={0}
                    value={newQuest.goldReward}
                    onChange={(e) => setNewQuest({ ...newQuest, goldReward: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <Button 
                onClick={handleAddQuest} 
                className="w-full"
                disabled={!newQuest.title.trim()}
              >
                Create Quest
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="w-full grid grid-cols-3 bg-muted/50">
          <TabsTrigger value="daily" className="text-xs">
            Daily ({dailyQuests.filter(q => !q.completed).length})
          </TabsTrigger>
          <TabsTrigger value="weekly" className="text-xs">
            Weekly ({weeklyQuests.filter(q => !q.completed).length})
          </TabsTrigger>
          <TabsTrigger value="custom" className="text-xs">
            Custom ({customQuests.filter(q => !q.completed).length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-4 space-y-3">
          {dailyQuests.length > 0 ? (
            dailyQuests.map(quest => <QuestCard key={quest.id} quest={quest} />)
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              No daily quests available
            </p>
          )}
        </TabsContent>

        <TabsContent value="weekly" className="mt-4 space-y-3">
          {weeklyQuests.length > 0 ? (
            weeklyQuests.map(quest => <QuestCard key={quest.id} quest={quest} />)
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              No weekly quests available
            </p>
          )}
        </TabsContent>

        <TabsContent value="custom" className="mt-4 space-y-3">
          {customQuests.length > 0 ? (
            customQuests.map(quest => <QuestCard key={quest.id} quest={quest} />)
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Create your own quests!
            </p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
