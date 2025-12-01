// Core Game Types

export interface PlayerStats {
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  mana: number;
  maxMana: number;
  strength: number;
  agility: number;
  intelligence: number;
}

export interface Player {
  level: number;
  exp: number;
  expToNext: number;
  stats: PlayerStats;
  gold: number;
  titles: string[];
  currentTitle: string;
}

export type RankTier = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'custom';
  expReward: number;
  goldReward: number;
  statReward?: Partial<PlayerStats>;
  completed: boolean;
  progress: number;
  target: number;
  category: 'study' | 'fitness' | 'health' | 'productivity' | 'social';
  createdAt: string;
  expiresAt?: string;
}

export interface TrainingActivity {
  id: string;
  name: string;
  icon: string;
  statBoosts: Partial<PlayerStats>;
  expPerMinute: number;
  staminaCost: number;
  duration: number; // in seconds
}

export interface Boss {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  expReward: number;
  goldReward: number;
  itemDrops: string[];
  image?: string;
}

export interface BattleState {
  boss: Boss;
  playerHp: number;
  bossHp: number;
  turn: 'player' | 'boss';
  log: string[];
  isActive: boolean;
  result?: 'victory' | 'defeat';
}

export interface Item {
  id: string;
  name: string;
  type: 'weapon' | 'armor' | 'potion' | 'artifact';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  statBoosts?: Partial<PlayerStats>;
  effect?: string;
  quantity: number;
  equipped?: boolean;
}

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  branch: 'combat' | 'mental' | 'life';
  tier: number;
  expCost: number;
  unlocked: boolean;
  prerequisite?: string;
  statBoosts?: Partial<PlayerStats>;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  expReward: number;
  titleReward?: string;
}

export interface GameState {
  player: Player;
  quests: Quest[];
  inventory: Item[];
  skills: SkillNode[];
  achievements: Achievement[];
  battleState?: BattleState;
  lastStaminaRegen: string;
  lastManaRegen: string;
}

// Rank calculation
export const getRank = (level: number): RankTier => {
  if (level >= 250) return 'S';
  if (level >= 150) return 'A';
  if (level >= 100) return 'B';
  if (level >= 50) return 'C';
  if (level >= 25) return 'D';
  return 'E';
};

export const getRankClass = (rank: RankTier): string => {
  const classes: Record<RankTier, string> = {
    'E': 'rank-e',
    'D': 'rank-d',
    'C': 'rank-c',
    'B': 'rank-b',
    'A': 'rank-a',
    'S': 'rank-s',
  };
  return classes[rank];
};

export const getExpToNextLevel = (level: number): number => {
  return Math.floor(100 * Math.pow(1.15, level - 1));
};
