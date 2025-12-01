import { useState, useEffect, useCallback } from 'react';
import { 
  GameState, 
  Player, 
  Quest, 
  Item, 
  SkillNode, 
  Achievement,
  PlayerStats,
  getRank,
  getExpToNextLevel
} from '@/types/game';
import { useToast } from '@/hooks/use-toast';

const STORAGE_KEY = 'rpg-dashboard-state';

const initialStats: PlayerStats = {
  hp: 100,
  maxHp: 100,
  stamina: 100,
  maxStamina: 100,
  mana: 50,
  maxMana: 50,
  strength: 10,
  agility: 10,
  intelligence: 10,
};

const initialPlayer: Player = {
  level: 1,
  exp: 0,
  expToNext: 100,
  stats: initialStats,
  gold: 0,
  titles: ['Novice'],
  currentTitle: 'Novice',
};

const initialQuests: Quest[] = [
  {
    id: 'daily-1',
    title: 'Complete 3 Study Sessions',
    description: 'Focus on your studies for at least 3 sessions today',
    type: 'daily',
    expReward: 50,
    goldReward: 10,
    completed: false,
    progress: 0,
    target: 3,
    category: 'study',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'daily-2',
    title: 'Exercise for 30 minutes',
    description: 'Get your body moving with any physical activity',
    type: 'daily',
    expReward: 40,
    goldReward: 8,
    statReward: { strength: 1 },
    completed: false,
    progress: 0,
    target: 30,
    category: 'fitness',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'weekly-1',
    title: 'Read for 5 hours',
    description: 'Expand your knowledge through reading',
    type: 'weekly',
    expReward: 200,
    goldReward: 50,
    statReward: { intelligence: 2 },
    completed: false,
    progress: 0,
    target: 300,
    category: 'study',
    createdAt: new Date().toISOString(),
  },
];

const initialSkills: SkillNode[] = [
  // Combat Branch
  { id: 'combat-1', name: 'Power Strike', description: '+10% attack damage', branch: 'combat', tier: 1, expCost: 100, unlocked: false, statBoosts: { strength: 2 } },
  { id: 'combat-2', name: 'Iron Body', description: '+20 max HP', branch: 'combat', tier: 2, expCost: 250, unlocked: false, prerequisite: 'combat-1', statBoosts: { maxHp: 20 } },
  { id: 'combat-3', name: 'Battle Fury', description: '+5 STR, +5 AGI', branch: 'combat', tier: 3, expCost: 500, unlocked: false, prerequisite: 'combat-2', statBoosts: { strength: 5, agility: 5 } },
  // Mental Branch
  { id: 'mental-1', name: 'Focus Mind', description: '+10% EXP gain', branch: 'mental', tier: 1, expCost: 100, unlocked: false, statBoosts: { intelligence: 2 } },
  { id: 'mental-2', name: 'Deep Memory', description: '+20 max Mana', branch: 'mental', tier: 2, expCost: 250, unlocked: false, prerequisite: 'mental-1', statBoosts: { maxMana: 20 } },
  { id: 'mental-3', name: 'Enlightenment', description: '+10 INT', branch: 'mental', tier: 3, expCost: 500, unlocked: false, prerequisite: 'mental-2', statBoosts: { intelligence: 10 } },
  // Life Branch
  { id: 'life-1', name: 'Vitality', description: '+20 max Stamina', branch: 'life', tier: 1, expCost: 100, unlocked: false, statBoosts: { maxStamina: 20 } },
  { id: 'life-2', name: 'Quick Recovery', description: 'Faster stamina regen', branch: 'life', tier: 2, expCost: 250, unlocked: false, prerequisite: 'life-1' },
  { id: 'life-3', name: 'Perfect Balance', description: '+5 all stats', branch: 'life', tier: 3, expCost: 500, unlocked: false, prerequisite: 'life-2', statBoosts: { strength: 5, agility: 5, intelligence: 5 } },
];

const initialAchievements: Achievement[] = [
  { id: 'first-quest', title: 'First Steps', description: 'Complete your first quest', icon: '🎯', expReward: 25 },
  { id: 'level-10', title: 'Rising Star', description: 'Reach level 10', icon: '⭐', expReward: 100, titleReward: 'Rising Star' },
  { id: 'level-25', title: 'D-Rank Hunter', description: 'Reach level 25 (D-Rank)', icon: '🏅', expReward: 250, titleReward: 'D-Rank Hunter' },
  { id: 'level-50', title: 'C-Rank Hunter', description: 'Reach level 50 (C-Rank)', icon: '🎖️', expReward: 500, titleReward: 'C-Rank Hunter' },
  { id: 'first-boss', title: 'Boss Slayer', description: 'Defeat your first boss', icon: '⚔️', expReward: 100, titleReward: 'Boss Slayer' },
  { id: 'streak-7', title: 'Consistent', description: 'Maintain a 7-day streak', icon: '🔥', expReward: 150, titleReward: 'Consistent' },
  { id: 'gold-1000', title: 'Wealthy', description: 'Accumulate 1000 gold', icon: '💰', expReward: 100 },
];

const initialState: GameState = {
  player: initialPlayer,
  quests: initialQuests,
  inventory: [],
  skills: initialSkills,
  achievements: initialAchievements,
  lastStaminaRegen: new Date().toISOString(),
  lastManaRegen: new Date().toISOString(),
};

export const useGameState = () => {
  const { toast } = useToast();
  const [state, setState] = useState<GameState>(initialState);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState({ ...initialState, ...parsed });
      } catch (e) {
        console.error('Failed to load game state:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save state to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, isLoaded]);

  // Stamina regeneration (1 point every 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        if (prev.player.stats.stamina < prev.player.stats.maxStamina) {
          return {
            ...prev,
            player: {
              ...prev.player,
              stats: {
                ...prev.player.stats,
                stamina: Math.min(prev.player.stats.stamina + 1, prev.player.stats.maxStamina),
              },
            },
            lastStaminaRegen: new Date().toISOString(),
          };
        }
        return prev;
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Mana regeneration (1 point every 60 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        if (prev.player.stats.mana < prev.player.stats.maxMana) {
          return {
            ...prev,
            player: {
              ...prev.player,
              stats: {
                ...prev.player.stats,
                mana: Math.min(prev.player.stats.mana + 1, prev.player.stats.maxMana),
              },
            },
            lastManaRegen: new Date().toISOString(),
          };
        }
        return prev;
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const addExp = useCallback((amount: number) => {
    setState(prev => {
      let newExp = prev.player.exp + amount;
      let newLevel = prev.player.level;
      let expToNext = prev.player.expToNext;
      let leveledUp = false;

      while (newExp >= expToNext) {
        newExp -= expToNext;
        newLevel++;
        expToNext = getExpToNextLevel(newLevel);
        leveledUp = true;
      }

      if (leveledUp) {
        const oldRank = getRank(prev.player.level);
        const newRank = getRank(newLevel);
        
        if (oldRank !== newRank) {
          toast({
            title: `🎉 Rank Up! ${newRank}-RANK`,
            description: `You've achieved ${newRank}-Rank! Keep pushing forward!`,
          });
        } else {
          toast({
            title: `⬆️ Level Up! Level ${newLevel}`,
            description: `You've grown stronger! +5 to all base stats.`,
          });
        }

        // Stat increases on level up
        return {
          ...prev,
          player: {
            ...prev.player,
            level: newLevel,
            exp: newExp,
            expToNext,
            stats: {
              ...prev.player.stats,
              maxHp: prev.player.stats.maxHp + 5,
              hp: prev.player.stats.maxHp + 5,
              maxStamina: prev.player.stats.maxStamina + 2,
              stamina: prev.player.stats.maxStamina + 2,
              maxMana: prev.player.stats.maxMana + 2,
              mana: prev.player.stats.maxMana + 2,
              strength: prev.player.stats.strength + 1,
              agility: prev.player.stats.agility + 1,
              intelligence: prev.player.stats.intelligence + 1,
            },
          },
        };
      }

      return {
        ...prev,
        player: {
          ...prev.player,
          exp: newExp,
        },
      };
    });
  }, [toast]);

  const addGold = useCallback((amount: number) => {
    setState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        gold: prev.player.gold + amount,
      },
    }));
  }, []);

  const updateStats = useCallback((updates: Partial<PlayerStats>) => {
    setState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        stats: {
          ...prev.player.stats,
          ...updates,
        },
      },
    }));
  }, []);

  const consumeStamina = useCallback((amount: number): boolean => {
    if (state.player.stats.stamina < amount) {
      toast({
        title: "Not enough Stamina!",
        description: "Wait for your stamina to regenerate.",
        variant: "destructive",
      });
      return false;
    }
    updateStats({ stamina: state.player.stats.stamina - amount });
    return true;
  }, [state.player.stats.stamina, updateStats, toast]);

  const consumeMana = useCallback((amount: number): boolean => {
    if (state.player.stats.mana < amount) {
      toast({
        title: "Not enough Mana!",
        description: "Wait for your mana to regenerate.",
        variant: "destructive",
      });
      return false;
    }
    updateStats({ mana: state.player.stats.mana - amount });
    return true;
  }, [state.player.stats.mana, updateStats, toast]);

  const completeQuest = useCallback((questId: string) => {
    setState(prev => {
      const quest = prev.quests.find(q => q.id === questId);
      if (!quest || quest.completed) return prev;

      addExp(quest.expReward);
      addGold(quest.goldReward);

      if (quest.statReward) {
        updateStats(quest.statReward as Partial<PlayerStats>);
      }

      toast({
        title: "Quest Complete!",
        description: `+${quest.expReward} EXP, +${quest.goldReward} Gold`,
      });

      return {
        ...prev,
        quests: prev.quests.map(q =>
          q.id === questId ? { ...q, completed: true } : q
        ),
      };
    });
  }, [addExp, addGold, updateStats, toast]);

  const updateQuestProgress = useCallback((questId: string, progress: number) => {
    setState(prev => {
      const quest = prev.quests.find(q => q.id === questId);
      if (!quest || quest.completed) return prev;

      const newProgress = Math.min(progress, quest.target);
      
      if (newProgress >= quest.target) {
        // Auto-complete when target reached
        setTimeout(() => completeQuest(questId), 500);
      }

      return {
        ...prev,
        quests: prev.quests.map(q =>
          q.id === questId ? { ...q, progress: newProgress } : q
        ),
      };
    });
  }, [completeQuest]);

  const addQuest = useCallback((quest: Omit<Quest, 'id' | 'createdAt'>) => {
    const newQuest: Quest = {
      ...quest,
      id: `custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState(prev => ({
      ...prev,
      quests: [...prev.quests, newQuest],
    }));
  }, []);

  const unlockSkill = useCallback((skillId: string) => {
    setState(prev => {
      const skill = prev.skills.find(s => s.id === skillId);
      if (!skill || skill.unlocked) return prev;

      if (prev.player.exp < skill.expCost) {
        toast({
          title: "Not enough EXP!",
          description: `You need ${skill.expCost} EXP to unlock this skill.`,
          variant: "destructive",
        });
        return prev;
      }

      if (skill.prerequisite) {
        const prereq = prev.skills.find(s => s.id === skill.prerequisite);
        if (!prereq?.unlocked) {
          toast({
            title: "Prerequisite not met!",
            description: "Unlock the required skill first.",
            variant: "destructive",
          });
          return prev;
        }
      }

      toast({
        title: "Skill Unlocked!",
        description: `${skill.name} - ${skill.description}`,
      });

      const newStats = skill.statBoosts 
        ? { ...prev.player.stats, ...Object.fromEntries(
            Object.entries(skill.statBoosts).map(([key, value]) => [
              key,
              (prev.player.stats[key as keyof PlayerStats] || 0) + (value || 0)
            ])
          )}
        : prev.player.stats;

      return {
        ...prev,
        player: {
          ...prev.player,
          exp: prev.player.exp - skill.expCost,
          stats: newStats as PlayerStats,
        },
        skills: prev.skills.map(s =>
          s.id === skillId ? { ...s, unlocked: true } : s
        ),
      };
    });
  }, [toast]);

  const unlockAchievement = useCallback((achievementId: string) => {
    setState(prev => {
      const achievement = prev.achievements.find(a => a.id === achievementId);
      if (!achievement || achievement.unlockedAt) return prev;

      toast({
        title: `🏆 Achievement Unlocked!`,
        description: achievement.title,
      });

      addExp(achievement.expReward);

      const newTitles = achievement.titleReward 
        ? [...prev.player.titles, achievement.titleReward]
        : prev.player.titles;

      return {
        ...prev,
        player: {
          ...prev.player,
          titles: newTitles,
        },
        achievements: prev.achievements.map(a =>
          a.id === achievementId ? { ...a, unlockedAt: new Date().toISOString() } : a
        ),
      };
    });
  }, [addExp, toast]);

  const addItem = useCallback((item: Omit<Item, 'quantity'>) => {
    setState(prev => {
      const existing = prev.inventory.find(i => i.id === item.id);
      if (existing) {
        return {
          ...prev,
          inventory: prev.inventory.map(i =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return {
        ...prev,
        inventory: [...prev.inventory, { ...item, quantity: 1 }],
      };
    });
  }, []);

  const equipItem = useCallback((itemId: string) => {
    setState(prev => {
      const item = prev.inventory.find(i => i.id === itemId);
      if (!item) return prev;

      // Unequip other items of the same type
      const updatedInventory = prev.inventory.map(i => {
        if (i.type === item.type && i.id !== itemId) {
          return { ...i, equipped: false };
        }
        if (i.id === itemId) {
          return { ...i, equipped: !i.equipped };
        }
        return i;
      });

      return {
        ...prev,
        inventory: updatedInventory,
      };
    });
  }, []);

  const setTitle = useCallback((title: string) => {
    if (state.player.titles.includes(title)) {
      setState(prev => ({
        ...prev,
        player: {
          ...prev.player,
          currentTitle: title,
        },
      }));
    }
  }, [state.player.titles]);

  const resetGame = useCallback(() => {
    setState(initialState);
    localStorage.removeItem(STORAGE_KEY);
    toast({
      title: "Game Reset",
      description: "All progress has been reset.",
    });
  }, [toast]);

  return {
    state,
    isLoaded,
    addExp,
    addGold,
    updateStats,
    consumeStamina,
    consumeMana,
    completeQuest,
    updateQuestProgress,
    addQuest,
    unlockSkill,
    unlockAchievement,
    addItem,
    equipItem,
    setTitle,
    resetGame,
  };
};
