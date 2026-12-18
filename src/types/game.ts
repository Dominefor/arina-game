export type ScreenId =
  | 'hub'
  | 'expedition-setup'
  | 'battle'
  | 'wardrobe'
  | 'quests'
  | 'parent';

export type ItemCategory =
  | 'skinTone'
  | 'faceExpr'
  | 'hairStyle'
  | 'hairColor'
  | 'outfit'
  | 'backItem'
  | 'headAccessory'
  | 'weapon'
  | 'pet';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface AvatarConfig {
  skinTone: string;
  faceExpr: string;
  hairStyle: string;
  hairColor: string;
  outfit: string;
  backItem: string;
  headAccessory: string;
  weapon: string;
  pet: string;
}

export type PetEffectKind =
  | 'shield'
  | 'combo'
  | 'firefly'
  | 'charge'
  | 'dragon'
  | 'damage'
  | 'diamonds'
  | 'crit';

export type WeaponEffectKind = 'wand' | 'diamond_sword' | 'pickaxe' | 'lantern';

export interface CatalogItem {
  id: string;
  category: ItemCategory;
  name: string;
  description: string;
  price: number;
  rarity: Rarity;
  defaultOwned?: boolean;
  previewColors: [string, string];
  petBonus?: string;
  petEffect?: PetEffectKind;
  weaponBonus?: string;
  weaponEffect?: WeaponEffectKind;
  variant?: string;
}

export type MathOperation = '+' | '-' | '×' | '÷';
export type QuestionFormat = 'classic' | 'missing' | 'find-operator' | 'true-false' | 'logic-life';
export type AnswerMode = 'crystals' | 'keypad' | 'mix';
export type TempoMode = 'cozy' | 'crit-bonus' | 'extreme';

export interface ExpeditionConfig {
  presetId?: string;
  title: string;
  operations: MathOperation[];
  tables: number[]; // 2..9
  addSubRange: 20 | 100 | 1000;
  formats: QuestionFormat[];
  answerMode: AnswerMode;
  tempo: TempoMode;
  waveCount: 8 | 12 | 15 | 20;
  contentPackId?: string;
  bossDoubleReward?: boolean;
}

export interface FactStat {
  attempts: number;
  correct: number;
  totalTimeMs: number;
}

export interface OpStat {
  attempts: number;
  correct: number;
}

export interface ContentPack {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  mode: 'rules' | 'custom-lines';
  rules?: {
    operations: MathOperation[];
    tables: number[];
    addSubRange: 20 | 100 | 1000;
    formats: QuestionFormat[];
  };
  customLines?: string[];
}

export type QuestScope = 'daily' | 'owl' | 'weekly';

export type QuestMetric =
  | 'solve_total'
  | 'solve_mul_table'
  | 'solve_div'
  | 'solve_attention'
  | 'streak_best'
  | 'catch_fireflies'
  | 'win_revanche'
  | 'win_expeditions'
  | 'defeat_boss'
  | 'collect_diamonds'
  | 'dress_change_battle';

export interface QuestInstance {
  id: string;
  templateId: string;
  scope: QuestScope;
  title: string;
  description: string;
  metric: QuestMetric;
  target: number;
  progress: number;
  rewardDiamonds: number;
  rewardWood: number;
  claimed: boolean;
  filterValue?: number | string;
}

export interface PushSettings {
  serverUrl: string;
  reminderTime: string;
  daysOfWeek: number[]; // 0=Sun..6=Sat
  selectedPresetIndex: number;
  customMessage: string;
  subscribedEndpoint: string | null;
}

export interface AudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export interface PlayerState {
  version: number;
  name: string;
  nightsSurvived: number; // 1..99+
  campfireWarmth: number; // 0..100
  campfireLevel?: number; // 1..6
  campfireWoodSpent?: number;
  diamonds: number;
  wood: number;
  savedAnimals: string[];
  encounteredMonsters?: string[];
  ownedItems: string[];
  avatar: AvatarConfig;
  lastBattleOutfitHash: string;
  outfitChangedSinceLastBattle: boolean;
  factStats: Record<string, FactStat>;
  opStats: Record<MathOperation | 'attention', OpStat>;
  contentPacks: ContentPack[];
  quests: {
    dailyDateKey: string;
    weeklyKey: string;
    items: QuestInstance[];
    recentTemplateIds: string[];
    loginStreak: number;
    lastLoginDate: string;
    claimedLoginDays: number[]; // 1..7
    chestOpensToday: number;
    chestLastDate: string;
    freeChestLastDate?: string;
    bossWinsTowardKey?: number; // 0..2
    luckyKeys?: number;
  };
  audio: AudioSettings;
  push: PushSettings;
  stats: {
    totalProblemsSolved: number;
    bestStreak: number;
    expeditionsWon: number;
    firefliesCaught: number;
    revanchesWon: number;
  };
}
