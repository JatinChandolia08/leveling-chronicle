import { useState, useEffect, useCallback } from 'react';
import { Boss, BattleState, Player } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sword, Shield, Sparkles, Skull, Trophy, Heart } from 'lucide-react';

interface BossBattleProps {
  player: Player;
  onBattleComplete: (victory: boolean, exp: number, gold: number) => void;
  onDamage: (amount: number) => void;
}

const BOSSES: Boss[] = [
  {
    id: 'slime-king',
    name: 'Slime King',
    level: 5,
    hp: 100,
    maxHp: 100,
    attack: 8,
    defense: 3,
    expReward: 100,
    goldReward: 25,
    itemDrops: ['health-potion'],
  },
  {
    id: 'dark-wolf',
    name: 'Shadow Wolf',
    level: 15,
    hp: 200,
    maxHp: 200,
    attack: 15,
    defense: 8,
    expReward: 250,
    goldReward: 50,
    itemDrops: ['agility-ring'],
  },
  {
    id: 'stone-golem',
    name: 'Stone Golem',
    level: 30,
    hp: 400,
    maxHp: 400,
    attack: 25,
    defense: 20,
    expReward: 500,
    goldReward: 100,
    itemDrops: ['iron-armor'],
  },
  {
    id: 'dragon-elder',
    name: 'Elder Dragon',
    level: 50,
    hp: 800,
    maxHp: 800,
    attack: 40,
    defense: 30,
    expReward: 1000,
    goldReward: 250,
    itemDrops: ['dragon-scale'],
  },
  {
    id: 'demon-lord',
    name: 'Demon Lord',
    level: 100,
    hp: 2000,
    maxHp: 2000,
    attack: 75,
    defense: 50,
    expReward: 3000,
    goldReward: 1000,
    itemDrops: ['legendary-sword'],
  },
];

export const BossBattle = ({ player, onBattleComplete, onDamage }: BossBattleProps) => {
  const [selectedBoss, setSelectedBoss] = useState<Boss | null>(null);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const availableBosses = BOSSES.filter(boss => boss.level <= player.level + 10);

  const startBattle = (boss: Boss) => {
    setSelectedBoss(boss);
    setBattle({
      boss: { ...boss },
      playerHp: player.stats.hp,
      bossHp: boss.hp,
      turn: 'player',
      log: [`Battle against ${boss.name} begins!`],
      isActive: true,
    });
  };

  const calculateDamage = (attacker: 'player' | 'boss'): number => {
    const baseAttack = attacker === 'player' 
      ? player.stats.strength * 2 + Math.floor(Math.random() * 10)
      : battle!.boss.attack + Math.floor(Math.random() * 5);
    
    const defense = attacker === 'player' 
      ? battle!.boss.defense 
      : Math.floor(player.stats.agility / 2);
    
    return Math.max(1, baseAttack - defense);
  };

  const playerAttack = useCallback(() => {
    if (!battle || !battle.isActive || battle.turn !== 'player' || isAnimating) return;

    setIsAnimating(true);
    const damage = calculateDamage('player');
    const newBossHp = Math.max(0, battle.bossHp - damage);

    setBattle(prev => ({
      ...prev!,
      bossHp: newBossHp,
      log: [...prev!.log, `You deal ${damage} damage!`],
      turn: newBossHp > 0 ? 'boss' : 'player',
      isActive: newBossHp > 0,
      result: newBossHp <= 0 ? 'victory' : undefined,
    }));

    setTimeout(() => {
      setIsAnimating(false);
      if (newBossHp <= 0) {
        setShowResult(true);
      }
    }, 500);
  }, [battle, isAnimating]);

  const playerDefend = useCallback(() => {
    if (!battle || !battle.isActive || battle.turn !== 'player' || isAnimating) return;

    setIsAnimating(true);
    setBattle(prev => ({
      ...prev!,
      log: [...prev!.log, 'You brace for impact! (Damage reduced)'],
      turn: 'boss',
    }));

    setTimeout(() => setIsAnimating(false), 500);
  }, [battle, isAnimating]);

  const playerSkill = useCallback(() => {
    if (!battle || !battle.isActive || battle.turn !== 'player' || isAnimating) return;
    if (player.stats.mana < 10) return;

    setIsAnimating(true);
    const damage = calculateDamage('player') * 2;
    const newBossHp = Math.max(0, battle.bossHp - damage);

    setBattle(prev => ({
      ...prev!,
      bossHp: newBossHp,
      log: [...prev!.log, `Power Strike! ${damage} critical damage!`],
      turn: newBossHp > 0 ? 'boss' : 'player',
      isActive: newBossHp > 0,
      result: newBossHp <= 0 ? 'victory' : undefined,
    }));

    setTimeout(() => {
      setIsAnimating(false);
      if (newBossHp <= 0) {
        setShowResult(true);
      }
    }, 500);
  }, [battle, player.stats.mana, isAnimating]);

  // Boss turn
  useEffect(() => {
    if (!battle || !battle.isActive || battle.turn !== 'boss' || isAnimating) return;

    const timeout = setTimeout(() => {
      setIsAnimating(true);
      const damage = calculateDamage('boss');
      const newPlayerHp = Math.max(0, battle.playerHp - damage);

      setBattle(prev => ({
        ...prev!,
        playerHp: newPlayerHp,
        log: [...prev!.log, `${prev!.boss.name} attacks for ${damage} damage!`],
        turn: newPlayerHp > 0 ? 'player' : 'boss',
        isActive: newPlayerHp > 0,
        result: newPlayerHp <= 0 ? 'defeat' : undefined,
      }));

      onDamage(damage);

      setTimeout(() => {
        setIsAnimating(false);
        if (newPlayerHp <= 0) {
          setShowResult(true);
        }
      }, 500);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [battle, isAnimating, onDamage]);

  const closeBattle = () => {
    if (battle?.result) {
      onBattleComplete(
        battle.result === 'victory',
        battle.result === 'victory' ? battle.boss.expReward : 0,
        battle.result === 'victory' ? battle.boss.goldReward : 0
      );
    }
    setBattle(null);
    setSelectedBoss(null);
    setShowResult(false);
  };

  const BossCard = ({ boss }: { boss: Boss }) => {
    const canFight = player.level >= boss.level - 10;
    
    return (
      <button
        onClick={() => canFight && startBattle(boss)}
        disabled={!canFight}
        className={`p-4 rounded-xl border text-left transition-all ${
          canFight
            ? 'bg-muted/30 border-border/50 hover:bg-muted/50 hover:border-destructive/30'
            : 'bg-muted/10 border-border/20 opacity-40 cursor-not-allowed'
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-lg bg-destructive/20 border border-destructive/30 flex items-center justify-center">
            <Skull className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <h3 className="font-medium text-foreground">{boss.name}</h3>
            <p className="text-xs text-muted-foreground">Level {boss.level}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-hp">
            <Heart className="w-3 h-3" />
            {boss.hp}
          </span>
          <span className="text-primary">+{boss.expReward} XP</span>
          <span className="text-gold">+{boss.goldReward} G</span>
        </div>
      </button>
    );
  };

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <h2 className="font-display text-lg font-semibold text-foreground">
        Boss Battles
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {availableBosses.map(boss => (
          <BossCard key={boss.id} boss={boss} />
        ))}
      </div>

      {availableBosses.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">
          No bosses available yet. Keep leveling up!
        </p>
      )}

      {/* Battle Dialog */}
      <Dialog open={!!battle} onOpenChange={() => !battle?.isActive && closeBattle()}>
        <DialogContent className="glass-panel border-destructive/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl flex items-center gap-2">
              <Sword className="w-5 h-5 text-destructive" />
              Battle: {selectedBoss?.name}
            </DialogTitle>
          </DialogHeader>

          {battle && (
            <div className="space-y-4">
              {/* HP Bars */}
              <div className="space-y-3">
                {/* Player HP */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground">You</span>
                    <span className="font-mono text-hp">{battle.playerHp}/{player.stats.hp}</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-hp transition-all duration-300 ${isAnimating && battle.turn === 'boss' ? 'animate-damage-flash' : ''}`}
                      style={{ width: `${(battle.playerHp / player.stats.hp) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Boss HP */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-destructive">{battle.boss.name}</span>
                    <span className="font-mono text-destructive">{battle.bossHp}/{battle.boss.maxHp}</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-destructive transition-all duration-300 ${isAnimating && battle.turn === 'player' ? 'animate-damage-flash' : ''}`}
                      style={{ width: `${(battle.bossHp / battle.boss.maxHp) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Battle Log */}
              <div className="h-24 overflow-y-auto p-3 rounded-lg bg-muted/30 border border-border/50">
                {battle.log.slice(-5).map((log, i) => (
                  <p key={i} className="text-xs text-muted-foreground">
                    {log}
                  </p>
                ))}
              </div>

              {/* Actions */}
              {battle.isActive && battle.turn === 'player' && (
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    onClick={playerAttack}
                    disabled={isAnimating}
                    className="gap-2"
                    variant="destructive"
                  >
                    <Sword className="w-4 h-4" />
                    Attack
                  </Button>
                  <Button
                    onClick={playerDefend}
                    disabled={isAnimating}
                    className="gap-2"
                    variant="outline"
                  >
                    <Shield className="w-4 h-4" />
                    Defend
                  </Button>
                  <Button
                    onClick={playerSkill}
                    disabled={isAnimating || player.stats.mana < 10}
                    className="gap-2"
                    variant="secondary"
                  >
                    <Sparkles className="w-4 h-4" />
                    Skill
                  </Button>
                </div>
              )}

              {/* Result */}
              {showResult && (
                <div className={`text-center p-4 rounded-lg ${
                  battle.result === 'victory' 
                    ? 'bg-accent/20 border border-accent/30' 
                    : 'bg-destructive/20 border border-destructive/30'
                }`}>
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {battle.result === 'victory' ? (
                      <Trophy className="w-8 h-8 text-gold" />
                    ) : (
                      <Skull className="w-8 h-8 text-destructive" />
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold mb-2">
                    {battle.result === 'victory' ? 'Victory!' : 'Defeat'}
                  </h3>
                  {battle.result === 'victory' && (
                    <p className="text-sm text-muted-foreground">
                      +{battle.boss.expReward} XP, +{battle.boss.goldReward} Gold
                    </p>
                  )}
                  <Button onClick={closeBattle} className="mt-3">
                    Continue
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
