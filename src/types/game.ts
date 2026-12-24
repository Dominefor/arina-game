export type ScreenId =
  | 'hub'
  | 'expedition-setup'
  | 'battle'
  | 'word-tower'
  | 'wardrobe'
  | 'quests'
  | 'parent'
  | 'art-studio'
  | 'focus-labyrinth';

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

export type WeaponEffectKind = 'wand' | 'diamond_sword' | 'pickaxe' | 'lantern' | 'bard';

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
  seasonalExclusive?: boolean;
  unlockHint?: string;
}

export type SeasonalThemeSetting = 'auto' | 'default' | 'new_year';

export type MathOperation = '+' | '-' | '×' | '÷';
export type QuestionFormat =
  | 'classic'
  | 'missing'
  | 'find-operator'
  | 'true-false'
  | 'logic-life'
  | 'order-ops';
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
  isManualAnswerMode?: boolean;
  tempo: TempoMode;
  waveCount: 3 | 4 | 5 | 6 | 8 | 12 | 15 | 20;
  contentPackId?: string;
  bossDoubleReward?: boolean;
  focusFacts?: string[]; // e.g. ['6x7', '7x8', '8x9'] for targeted tricky-fact training
}

export interface FactStat {
  attempts: number;
  correct: number;
  totalTimeMs: number;
}

export interface SrsFactEntry {
  box: number; // 0..3 (3 = Mastered / Побеждён)
  nextDueDate: string; // YYYY-MM-DD
  streak: number;
  wrongCount: number;
  lastSeenDate: string; // YYYY-MM-DD
}

export interface WeeklyDayEntry {
  mathSolved: number;
  mathCorrect: number;
  wordSolved: number;
  wordCorrect: number;
  focusSolved: number;
  focusCorrect: number;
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
  | 'dress_change_battle'
  | 'wt_build_floors'
  | 'wt_clean_words'
  | 'wt_play_mechanic'
  | 'fl_complete_runs'
  | 'fl_stroop_clean'
  | 'fl_clean_gates';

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

export type WordTowerMechanic =
  | 'missing-letter'
  | 'find-error'
  | 'build-word'
  | 'match-pairs'
  | 'stress-accent';

export interface WordTowerStat {
  attempts: number;
  correct: number;
}

export interface WordTowerState {
  visited: boolean;
  floor: number; // current floor to build (starts at 1)
  highestFloor: number; // highest completed floor (starts at 0)
  decorUnlocked: string[];
  decorEnabled: string[];
  bestCombo: number;
  completedWordsCount: number;
  totalAttempts: number;
  correctFirstTry: number;
  recentTaskIds: string[];
  topicStats: Record<string, WordTowerStat>;
  mechanicStats: Record<WordTowerMechanic, WordTowerStat>;
  unlockAllMechanics?: boolean;
  announcedMechanics?: WordTowerMechanic[];
  wordTowerIntroSeen?: boolean;
  ambientDateKey?: string;
  ambientCaughtToday?: number;
  ambientCaughtTotal?: number;
  cleanFloorsCount?: number;
}

export type ArtStickerKind =
  // Небо и волшебство (8)
  | 'star'
  | 'crescent'
  | 'rainbow'
  | 'cloud'
  | 'snowflake'
  | 'lightning'
  | 'firefly'
  | 'flame'
  // Природа и милота (8)
  | 'heart'
  | 'butterfly'
  | 'flower'
  | 'daisy'
  | 'leaf'
  | 'mushroom'
  | 'paw'
  | 'strawberry'
  // Сокровища и музыка (4)
  | 'note'
  | 'guitar'
  | 'crystal'
  | 'crown';

export interface ArtSticker {
  id: string;
  kind: ArtStickerKind;
  x: number; // 0..100 percent within viewBox
  y: number; // 0..100 percent within viewBox
  scale: number; // 0.55..2.6
  rotation?: number; // degrees, default 0
}

export interface SavedArtwork {
  pageId: string;
  regionColors: Record<string, string>; // regionId -> colorId or gradientId
  stickers: ArtSticker[];
  autoFrame?: boolean;
  rewardClaimed?: boolean;
  updatedAt?: string;
}

export interface ArtStudioState {
  artworks: Record<string, SavedArtwork>;
  framedPageId: string | null;
  artSparks?: number;
}

export interface UralGemsState {
  discoveredIds: string[];
  counts: Record<string, number>;
  claimedMilestones: number[]; // e.g. [3, 6, 9, 12]
  masterTitleUnlocked?: boolean;
  lastFoundGemId?: string | null;
}

export type FocusRuleKind =
  | 'color-shape'
  | 'stroop'
  | 'numbers'
  | 'words'
  | 'memory'
  | 'double-rule';

export type FocusTubeId =
  | 'orange_ring'
  | 'yellow_duck'
  | 'watermelon_slice'
  | 'pink_flamingo'
  | 'strawberry_lime'
  | 'star_donut'
  | 'aqua_wave'
  | 'rainbow_turtle'
  | 'mint_cat'
  | 'cloud_raft'
  | 'fox_boat'
  | 'ice_snowflake'
  | 'neon_shark'
  | 'unicorn_glider'
  | 'cosmic_comet'
  | 'golden_dragon'
  // legacy IDs retained safely for older localStorage saves
  | 'rainbow_raft'
  | 'crystal_dragon';

export interface FocusRuleStat {
  attempts: number;
  correct: number;
}

export interface FocusLabyrinthState {
  visited: boolean;
  focusIntroSeen?: boolean;
  stage: number; // current stage to play (starts at 1)
  highestStage: number; // highest completed stage (starts at 0)
  selectedTube: FocusTubeId;
  unlockedTubes: FocusTubeId[];
  runsDateKey: string;
  aquaRunsToday: number;
  noTimer?: boolean;
  unlockAllRules?: boolean;
  totalRunsCompleted: number;
  totalGatesPassed: number;
  bestCombo: number;
  ruleStats: Record<FocusRuleKind, FocusRuleStat>;
}

export interface DailyUsageState {
  date: string;
  secondsUsed: number;
  bonusMinutes: number;
  todayRuns: number;
  todayEarnedDiamonds: number;
  todayEarnedWood?: number;
  todayProblemsSolved?: number;
  mathRunsToday?: number;
  wordFloorsToday?: number;
  focusRunsToday?: number;
}

export interface DailySynergyState {
  date: string;
  mathDone: boolean;
  wordDone: boolean;
  focusDone: boolean;
  bonusClaimed: boolean;
}

export type FtueStage = 'mine' | 'quests' | 'wardrobe' | 'complete';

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
  campfireFriends?: string[];
  encounteredMonsters?: string[];
  ownedItems: string[];
  avatar: AvatarConfig;
  lastBattleOutfitHash: string;
  outfitChangedSinceLastBattle: boolean;
  factStats: Record<string, FactStat>;
  opStats: Record<MathOperation | 'attention', OpStat> & {'order-ops'?: OpStat};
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
  introSeen?: boolean;
  mathForestIntroSeen?: boolean;
  bossDefenseIntroSeen?: boolean;
  artStudioIntroSeen?: boolean;
  hubTourDone?: boolean;
  welcomeGiftClaimed?: boolean;
  ftueStage?: FtueStage;
  starterQuestClaimed?: boolean;
  starterWardrobeGiftClaimed?: boolean;
  uniquePlayDates?: string[];
  unlockAllLocations?: boolean;
  artStudioUnlockedNotified?: boolean;
  announcedUnlocks?: string[];
  unlockAllModes?: boolean;
  recentBossIds?: string[];
  unlockedChronicles?: number[];
  heroOath?: string;
  wordTower?: WordTowerState;
  artStudio?: ArtStudioState;
  uralGems?: UralGemsState;
  focusLabyrinth?: FocusLabyrinthState;
  dailyLimitEnabled?: boolean;
  dailyLimitMinutes?: number;
  dailyUsage?: DailyUsageState;
  dailySynergy?: DailySynergyState;
  realLifeQuests?: {
    guitarCount?: number;
    /** @deprecated Сохраняется только для обратной совместимости старых сохранений */
    artSparks?: number;
    /** @deprecated Сохраняется только для обратной совместимости старых сохранений */
    walkSportCount?: number;
  };
  bossesDefeatedCount?: number;
  bossEnragedWinCount?: number;
  seasonalTheme?: SeasonalThemeSetting;
  newYearGiftClaimed?: boolean;
  srsFacts?: Record<string, SrsFactEntry>;
  weeklyLog?: Record<string, WeeklyDayEntry>;
  claimedAchievements?: string[];
  lastPetFeedDate?: string;
  sniperWinCount?: number;
  triadCompletedCount?: number;
  sleepyEveningCount?: number;
  lastSleepyEveningDate?: string;
  owlLettersReadCount?: number;
  completedGuitarMelodies?: string[];
  parentPassword?: string;
  parentPasswordHint?: string;
  parentPasswordNumeric?: boolean;
  birthdayDate?: string; // local MM-DD format
  lastBirthdayClaimedYear?: number;
  bossPowersEnabled?: boolean;
  seenBossPowers?: string[];
  parentLockEnabled?: boolean;
  parentLockReason?: string;
  parentLockUntil?: number | null;
  cloudBackupKey?: string;
  lastCloudBackupAt?: number;
  stats: {
    totalProblemsSolved: number;
    bestStreak: number;
    expeditionsWon: number;
    firefliesCaught: number;
    revanchesWon: number;
  };
}
