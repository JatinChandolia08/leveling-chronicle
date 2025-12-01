import { useGameState } from '@/hooks/useGameState';
import { StatusPanel } from '@/components/game/StatusPanel';
import { TrainingSimulator } from '@/components/game/TrainingSimulator';
import { QuestBoard } from '@/components/game/QuestBoard';
import { BossBattle } from '@/components/game/BossBattle';
import { Inventory } from '@/components/game/Inventory';
import { SkillTree } from '@/components/game/SkillTree';
import { Achievements } from '@/components/game/Achievements';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getRank, getRankClass, PlayerStats } from '@/types/game';
import { Target, Swords, Sparkles, Trophy, Settings, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Dashboard = () => {
  const {
    state,
    isLoaded,
    addExp,
    addGold,
    updateStats,
    consumeStamina,
    completeQuest,
    updateQuestProgress,
    addQuest,
    unlockSkill,
    addItem,
    equipItem,
    setTitle,
    resetGame,
  } = useGameState();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const rank = getRank(state.player.level);
  const rankClass = getRankClass(rank);

  const handleTrainingComplete = (exp: number, stats: Partial<PlayerStats>) => {
    addExp(exp);
    if (stats) {
      const newStats = { ...state.player.stats };
      Object.entries(stats).forEach(([key, value]) => {
        if (key in newStats && typeof value === 'number') {
          (newStats as any)[key] = (newStats as any)[key] + value;
        }
      });
      updateStats(newStats);
    }
  };

  const handleBattleComplete = (victory: boolean, exp: number, gold: number) => {
    if (victory) {
      addExp(exp);
      addGold(gold);
      // Chance to drop item
      if (Math.random() > 0.5) {
        addItem({
          id: `item-${Date.now()}`,
          name: 'Health Potion',
          type: 'potion',
          rarity: 'common',
          effect: 'Restores 50 HP',
        });
      }
    }
  };

  const handleDamage = (amount: number) => {
    const newHp = Math.max(0, state.player.stats.hp - amount);
    updateStats({ hp: newHp });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Background */}
      <div className="fixed inset-0 grid-pattern opacity-20 pointer-events-none" />
      <div className="fixed inset-0 hex-pattern opacity-10 pointer-events-none" />
      
      {/* Ambient Glows */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl font-bold text-foreground">
              LEVEL<span className="text-primary">UP</span>
            </h1>
            <span className={`rank-badge ${rankClass} text-xs`}>{rank}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="glass-panel border-border/50">
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset Progress?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will delete all your progress including level, quests, items, and achievements. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={resetGame} className="bg-destructive text-destructive-foreground">
                    Reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Status Panel */}
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <StatusPanel player={state.player} />
            </div>
          </aside>

          {/* Center - Main Content */}
          <div className="lg:col-span-6">
            <Tabs defaultValue="quests" className="w-full">
              <TabsList className="w-full grid grid-cols-4 bg-muted/30 border border-border/50 p-1 rounded-xl mb-6">
                <TabsTrigger value="quests" className="gap-2 data-[state=active]:bg-primary/20">
                  <Target className="w-4 h-4" />
                  <span className="hidden sm:inline">Quests</span>
                </TabsTrigger>
                <TabsTrigger value="training" className="gap-2 data-[state=active]:bg-accent/20">
                  <Sparkles className="w-4 h-4" />
                  <span className="hidden sm:inline">Train</span>
                </TabsTrigger>
                <TabsTrigger value="battle" className="gap-2 data-[state=active]:bg-destructive/20">
                  <Swords className="w-4 h-4" />
                  <span className="hidden sm:inline">Battle</span>
                </TabsTrigger>
                <TabsTrigger value="skills" className="gap-2 data-[state=active]:bg-secondary/20">
                  <Trophy className="w-4 h-4" />
                  <span className="hidden sm:inline">Skills</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="quests" className="mt-0 animate-fade-in">
                <QuestBoard
                  quests={state.quests}
                  onCompleteQuest={completeQuest}
                  onUpdateProgress={updateQuestProgress}
                  onAddQuest={addQuest}
                />
              </TabsContent>

              <TabsContent value="training" className="mt-0 animate-fade-in">
                <TrainingSimulator
                  stamina={state.player.stats.stamina}
                  onTrainingComplete={handleTrainingComplete}
                  onStaminaConsume={consumeStamina}
                />
              </TabsContent>

              <TabsContent value="battle" className="mt-0 animate-fade-in">
                <BossBattle
                  player={state.player}
                  onBattleComplete={handleBattleComplete}
                  onDamage={handleDamage}
                />
              </TabsContent>

              <TabsContent value="skills" className="mt-0 animate-fade-in">
                <SkillTree
                  skills={state.skills}
                  currentExp={state.player.exp}
                  onUnlock={unlockSkill}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Sidebar - Inventory & Achievements */}
          <aside className="lg:col-span-3 space-y-6">
            <Inventory items={state.inventory} onEquip={equipItem} />
            <Achievements
              achievements={state.achievements}
              titles={state.player.titles}
              currentTitle={state.player.currentTitle}
              onSetTitle={setTitle}
            />
          </aside>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
