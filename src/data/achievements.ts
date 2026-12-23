import {computeUnlockedFriends} from './campfireProgress';
import {COLORING_PAGES} from './coloringPages';
import {isArtworkComplete} from './coloringPalette';
import {computeUnlockedChronicles} from './forestChronicle';
import type {PlayerState} from '../types/game';

export type AchievementCategory = 'mine' | 'tower' | 'park' | 'camp' | 'creative';
export type AchievementFilter = 'all' | 'ready' | AchievementCategory;

export const ACHIEVEMENT_FILTER_OPTIONS: Array<{
  id: AchievementFilter;
  label: string;
}> = [
  {id: 'all', label: 'Все'},
  {id: 'ready', label: 'Готовые!'},
  {id: 'mine', label: 'Шахты'},
  {id: 'tower', label: 'Башня'},
  {id: 'park', label: 'Парк'},
  {id: 'camp', label: 'Лагерь'},
  {id: 'creative', label: 'Творчество'},
];

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  icon: string;
  title: string;
  description: string;
  rewardDiamonds: number;
  target: number;
  getCurrent: (state: PlayerState) => number;
}

export interface AchievementStatus {
  def: AchievementDef;
  current: number;
  target: number;
  unlocked: boolean;
  claimed: boolean;
  pct: number;
}

export function countCompletedArtworks(state: PlayerState): number {
  const artworks = state.artStudio?.artworks;
  if (!artworks) return 0;
  let count = 0;
  for (const page of COLORING_PAGES) {
    const entry = artworks[page.id];
    if (!entry) continue;
    if (entry.rewardClaimed || isArtworkComplete(page.regions.map((r) => r.id), entry)) {
      count += 1;
    }
  }
  return count;
}

function getUnlockedFriendsCount(state: PlayerState): number {
  return computeUnlockedFriends(
    Math.max(1, state.campfireLevel ?? 1),
    state.nightsSurvived,
    state.savedAnimals
  ).length;
}

function getOwlLettersProgress(state: PlayerState): number {
  const readCount = Math.max(0, Math.floor(state.owlLettersReadCount ?? 0));
  const unlockedChronicles = computeUnlockedChronicles(
    state.nightsSurvived,
    state.unlockedChronicles ?? []
  ).length;
  return Math.max(readCount, unlockedChronicles);
}

function getRealLifeQuestsCount(state: PlayerState): number {
  return Math.max(0, Math.floor(state.realLifeQuests?.guitarCount ?? 0));
}

/**
 * 42 Keeper Medals across 5 categories:
 * - mine: 12 (5 existing + 7 new)
 * - tower: 6 (2 existing + 4 new)
 * - park: 6 (2 existing + 4 new)
 * - camp: 12 (7 existing + 5 new)
 * - creative: 6 (2 existing + 4 new)
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  // === Existing 18 medals (IDs & rewards preserved verbatim) ===
  {
    id: 'first_mine_win',
    category: 'mine',
    icon: '⛏️',
    title: 'Первая победа в Шахте',
    description: 'Пройди первый поход в Кристальные Шахты.',
    rewardDiamonds: 25,
    target: 1,
    getCurrent: (s) => Math.max(0, s.stats.expeditionsWon ?? 0),
  },
  {
    id: 'five_boss_wins',
    category: 'mine',
    icon: '👑',
    title: 'Покорительница боссов',
    description: 'Одержи 5 побед над лесными боссами.',
    rewardDiamonds: 40,
    target: 5,
    getCurrent: (s) => Math.max(0, s.bossesDefeatedCount ?? 0),
  },
  {
    id: 'streak_10',
    category: 'mine',
    icon: '🔥',
    title: 'Огненная серия',
    description: 'Дай 10 верных ответов подряд без ошибок.',
    rewardDiamonds: 35,
    target: 10,
    getCurrent: (s) => Math.max(0, s.stats.bestStreak ?? 0),
  },
  {
    id: 'solved_100',
    category: 'mine',
    icon: '🧠',
    title: 'Сотня примеров',
    description: 'Реши 100 примеров в Кристальных Шахтах.',
    rewardDiamonds: 50,
    target: 100,
    getCurrent: (s) => Math.max(0, s.stats.totalProblemsSolved ?? 0),
  },
  {
    id: 'sniper_win',
    category: 'mine',
    icon: '🎯',
    title: 'Снайпер',
    description: 'Пройди поход в Шахтах с точностью 100%.',
    rewardDiamonds: 40,
    target: 1,
    getCurrent: (s) => Math.max(0, s.sniperWinCount ?? 0),
  },
  {
    id: 'first_friend',
    category: 'camp',
    icon: '🐾',
    title: 'Первая дружба',
    description: 'Спаси своего первого лесного друга.',
    rewardDiamonds: 25,
    target: 1,
    getCurrent: (s) => getUnlockedFriendsCount(s),
  },
  {
    id: 'five_friends',
    category: 'camp',
    icon: '🦌',
    title: 'Большая компания',
    description: 'Собери 5 лесных друзей у Костра.',
    rewardDiamonds: 50,
    target: 5,
    getCurrent: (s) => getUnlockedFriendsCount(s),
  },
  {
    id: 'first_book_owl',
    category: 'camp',
    icon: '🦉',
    title: 'Первая книга',
    description: 'Прочитай 5 писем Совы и историй Леса.',
    rewardDiamonds: 30,
    target: 5,
    getCurrent: (s) => getOwlLettersProgress(s),
  },
  {
    id: 'tower_floor_3',
    category: 'tower',
    icon: '🏰',
    title: 'Строитель',
    description: 'Построй 3-й этаж в Башне Слов.',
    rewardDiamonds: 30,
    target: 3,
    getCurrent: (s) => Math.max(0, s.wordTower?.highestFloor ?? 0),
  },
  {
    id: 'tower_floor_10',
    category: 'tower',
    icon: '☁️',
    title: 'Высота',
    description: 'Доберись до 10-го этажа в Башне Слов.',
    rewardDiamonds: 50,
    target: 10,
    getCurrent: (s) => Math.max(0, s.wordTower?.highestFloor ?? 0),
  },
  {
    id: 'park_first_run',
    category: 'park',
    icon: '🎢',
    title: 'Быстрый вираж',
    description: 'Заверши 1-й заезд в Парке Приключений.',
    rewardDiamonds: 25,
    target: 1,
    getCurrent: (s) => Math.max(0, s.focusLabyrinth?.totalRunsCompleted ?? 0),
  },
  {
    id: 'stroop_10',
    category: 'park',
    icon: '👀',
    title: 'Зоркий глаз',
    description: 'Пройди 10 ловушек цвета в Парке Приключений.',
    rewardDiamonds: 40,
    target: 10,
    getCurrent: (s) => Math.max(0, s.focusLabyrinth?.ruleStats?.stroop?.correct ?? 0),
  },
  {
    id: 'first_artwork',
    category: 'creative',
    icon: '🎨',
    title: 'Юный Художник',
    description: 'Закончи 1-ю раскраску в Творческой Мастерской.',
    rewardDiamonds: 35,
    target: 1,
    getCurrent: (s) => countCompletedArtworks(s),
  },
  {
    id: 'ural_gems_3',
    category: 'camp',
    icon: '💎',
    title: 'Знаток Урала',
    description: 'Найди 3 уральских самоцвета.',
    rewardDiamonds: 40,
    target: 3,
    getCurrent: (s) => s.uralGems?.discoveredIds?.length ?? 0,
  },
  {
    id: 'ural_gems_12',
    category: 'camp',
    icon: '✨',
    title: 'Полная шкатулка',
    description: 'Собери все 12 уральских самоцветов.',
    rewardDiamonds: 60,
    target: 12,
    getCurrent: (s) => s.uralGems?.discoveredIds?.length ?? 0,
  },
  {
    id: 'real_life_5',
    category: 'creative',
    icon: '🎸',
    title: 'Гитаристка недели',
    description: 'Отметь 5 занятий на гитаре в Живых Квестах.',
    rewardDiamonds: 50,
    target: 5,
    getCurrent: (s) => getRealLifeQuestsCount(s),
  },
  {
    id: 'sleepy_guardian_5',
    category: 'camp',
    icon: '🌙',
    title: 'Сонная стражница',
    description: 'Проведи 5 спокойных вечеров к 20:00.',
    rewardDiamonds: 45,
    target: 5,
    getCurrent: (s) => Math.max(0, s.sleepyEveningCount ?? 0),
  },
  {
    id: 'triad_3',
    category: 'camp',
    icon: '🏆',
    title: 'Триада Дня',
    description: 'Собери Большой Сундук Дня 3 раза.',
    rewardDiamonds: 50,
    target: 3,
    getCurrent: (s) =>
      Math.max(Math.floor(s.triadCompletedCount ?? 0), s.dailySynergy?.bonusClaimed ? 1 : 0),
  },

  // === New 24 medals (total = 42!) ===
  // Шахты (+7 -> 12)
  {
    id: 'solved_250',
    category: 'mine',
    icon: '🧮',
    title: 'Мастер счёта',
    description: 'Реши 250 примеров в Кристальных Шахтах.',
    rewardDiamonds: 50,
    target: 250,
    getCurrent: (s) => Math.max(0, s.stats.totalProblemsSolved ?? 0),
  },
  {
    id: 'solved_500',
    category: 'mine',
    icon: '🌟',
    title: 'Легенда Шахты',
    description: 'Реши 500 примеров в Кристальных Шахтах.',
    rewardDiamonds: 80,
    target: 500,
    getCurrent: (s) => Math.max(0, s.stats.totalProblemsSolved ?? 0),
  },
  {
    id: 'boss_wins_15',
    category: 'mine',
    icon: '⚔️',
    title: 'Гроза боссов',
    description: 'Одержи 15 побед над лесными боссами.',
    rewardDiamonds: 55,
    target: 15,
    getCurrent: (s) => Math.max(0, s.bossesDefeatedCount ?? 0),
  },
  {
    id: 'streak_20',
    category: 'mine',
    icon: '☄️',
    title: 'Метеоритная серия',
    description: 'Дай 20 верных ответов подряд без ошибок.',
    rewardDiamonds: 55,
    target: 20,
    getCurrent: (s) => Math.max(0, s.stats.bestStreak ?? 0),
  },
  {
    id: 'mul_correct_30',
    category: 'mine',
    icon: '✖️',
    title: 'Сила умножения',
    description: 'Реши верно 30 примеров на умножение.',
    rewardDiamonds: 40,
    target: 30,
    getCurrent: (s) => Math.max(0, s.opStats?.['×']?.correct ?? 0),
  },
  {
    id: 'div_correct_30',
    category: 'mine',
    icon: '➗',
    title: 'Точность деления',
    description: 'Реши верно 30 примеров на деление.',
    rewardDiamonds: 40,
    target: 30,
    getCurrent: (s) => Math.max(0, s.opStats?.['÷']?.correct ?? 0),
  },
  {
    id: 'boss_enraged_win',
    category: 'mine',
    icon: '🛡️',
    title: 'Стойкий огонь',
    description: 'Победи босса, когда он перешёл в фазу Ярости.',
    rewardDiamonds: 30,
    target: 1,
    getCurrent: (s) => Math.max(0, s.bossEnragedWinCount ?? 0),
  },

  // Башня Слов (+4 -> 6)
  {
    id: 'tower_floor_20',
    category: 'tower',
    icon: '🌠',
    title: 'Выше облаков',
    description: 'Построй 20-й этаж в Башне Слов.',
    rewardDiamonds: 60,
    target: 20,
    getCurrent: (s) => Math.max(0, s.wordTower?.highestFloor ?? 0),
  },
  {
    id: 'tower_words_50',
    category: 'tower',
    icon: '📚',
    title: 'Книжный домик',
    description: 'Собери 50 верных слов в Башне Слов.',
    rewardDiamonds: 30,
    target: 50,
    getCurrent: (s) => Math.max(0, s.wordTower?.completedWordsCount ?? 0),
  },
  {
    id: 'tower_clean_floor',
    category: 'tower',
    icon: '🧱',
    title: 'Идеальная кладка',
    description: 'Построй целый этаж в Башне без единой ошибки.',
    rewardDiamonds: 35,
    target: 1,
    getCurrent: (s) => Math.max(0, s.wordTower?.cleanFloorsCount ?? 0),
  },
  {
    id: 'tower_ambient_5',
    category: 'tower',
    icon: '🛸',
    title: 'Ловкая гостья',
    description: 'Поймай 5 фоновых событий у Башни (НЛО, паучок, лягушка).',
    rewardDiamonds: 35,
    target: 5,
    getCurrent: (s) =>
      Math.max(
        s.wordTower?.ambientCaughtTotal ?? 0,
        s.wordTower?.ambientCaughtToday ?? 0
      ),
  },

  // Парк Приключений (+4 -> 6)
  {
    id: 'park_stage_5',
    category: 'park',
    icon: '🌊',
    title: 'Волна удачи',
    description: 'Пройди 5-й этап в Парке Приключений.',
    rewardDiamonds: 30,
    target: 5,
    getCurrent: (s) => Math.max(0, s.focusLabyrinth?.highestStage ?? 0),
  },
  {
    id: 'park_stage_15',
    category: 'park',
    icon: '⚡',
    title: 'Чемпионка долины',
    description: 'Пройди 15-й этап в Парке Приключений.',
    rewardDiamonds: 50,
    target: 15,
    getCurrent: (s) => Math.max(0, s.focusLabyrinth?.highestStage ?? 0),
  },
  {
    id: 'stroop_30',
    category: 'park',
    icon: '🎨',
    title: 'Мастер цвета букв',
    description: 'Пройди 30 ловушек цвета в Парке Приключений.',
    rewardDiamonds: 45,
    target: 30,
    getCurrent: (s) => Math.max(0, s.focusLabyrinth?.ruleStats?.stroop?.correct ?? 0),
  },
  {
    id: 'park_tubes_5',
    category: 'park',
    icon: '🛟',
    title: 'Парад ватрушек',
    description: 'Собери 5 ватрушек в Парке Приключений.',
    rewardDiamonds: 40,
    target: 5,
    getCurrent: (s) => s.focusLabyrinth?.unlockedTubes?.length ?? 0,
  },

  // Лагерь и коллекция (+5 -> 12)
  {
    id: 'night_10',
    category: 'camp',
    icon: '🌌',
    title: 'Десятая ночь',
    description: 'Доберёшься до 10-й ночи у Большого Костра.',
    rewardDiamonds: 45,
    target: 10,
    getCurrent: (s) => Math.max(0, s.nightsSurvived ?? 1),
  },
  {
    id: 'night_25',
    category: 'camp',
    icon: '🕯️',
    title: 'Четверть пути',
    description: 'Дойди до 25-й ночи на дороге к рассвету.',
    rewardDiamonds: 65,
    target: 25,
    getCurrent: (s) => Math.max(0, s.nightsSurvived ?? 1),
  },
  {
    id: 'friends_12',
    category: 'camp',
    icon: '🦊',
    title: 'Половина леса',
    description: 'Собери 12 лесных друзей у Костра.',
    rewardDiamonds: 60,
    target: 12,
    getCurrent: (s) => getUnlockedFriendsCount(s),
  },
  {
    id: 'friends_24',
    category: 'camp',
    icon: '🌈',
    title: 'Вся семья вместе!',
    description: 'Спаси всех 24 лесных друзей!',
    rewardDiamonds: 100,
    target: 24,
    getCurrent: (s) => getUnlockedFriendsCount(s),
  },
  {
    id: 'campfire_lv6',
    category: 'camp',
    icon: '🔥',
    title: 'Великое пламя',
    description: 'Разожги Большой Костёр до 6-го уровня.',
    rewardDiamonds: 60,
    target: 6,
    getCurrent: (s) => Math.max(1, s.campfireLevel ?? 1),
  },

  // Творчество и Гардероб (+4 -> 6)
  {
    id: 'artworks_5',
    category: 'creative',
    icon: '🖼️',
    title: 'Маленькая галерея',
    description: 'Закончи 5 раскрасок в Творческой Мастерской.',
    rewardDiamonds: 45,
    target: 5,
    getCurrent: (s) => countCompletedArtworks(s),
  },
  {
    id: 'guitar_5',
    category: 'creative',
    icon: '🎶',
    title: 'Первые мелодии',
    description: 'Сыграй 5 мелодий на гитаре «Струны Барда».',
    rewardDiamonds: 40,
    target: 5,
    getCurrent: (s) => s.completedGuitarMelodies?.length ?? 0,
  },
  {
    id: 'guitar_15',
    category: 'creative',
    icon: '🎵',
    title: 'Бард Звёздного Леса',
    description: 'Изучи все 15 мелодий на гитаре.',
    rewardDiamonds: 75,
    target: 15,
    getCurrent: (s) => s.completedGuitarMelodies?.length ?? 0,
  },
  {
    id: 'wardrobe_15',
    category: 'creative',
    icon: '👗',
    title: 'Стильный образ',
    description: 'Собери 15 вещей в Домике Стиля.',
    rewardDiamonds: 35,
    target: 15,
    getCurrent: (s) => s.ownedItems?.length ?? 0,
  },
];

export function getTotalMedalsCount(): number {
  return ACHIEVEMENTS.length;
}

export function evaluateAchievements(state: PlayerState): AchievementStatus[] {
  const claimedSet = new Set(state.claimedAchievements ?? []);
  return ACHIEVEMENTS.map((def) => {
    const raw = Math.max(0, Math.floor(def.getCurrent(state)));
    const current = Math.min(def.target, raw);
    const unlocked = raw >= def.target;
    const claimed = claimedSet.has(def.id);
    const pct = Math.min(100, Math.round((current / Math.max(1, def.target)) * 100));
    return {
      def,
      current,
      target: def.target,
      unlocked,
      claimed,
      pct,
    };
  });
}

/**
 * Ready-to-claim medals always come first, then active/in-progress medals
 * sorted by descending progress %, then already-claimed medals at the bottom.
 */
export function sortAchievementsForDisplay(list: AchievementStatus[]): AchievementStatus[] {
  return [...list].sort((a, b) => {
    const rank = (x: AchievementStatus) => (x.unlocked && !x.claimed ? 0 : !x.unlocked ? 1 : 2);
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 1 && b.pct !== a.pct) return b.pct - a.pct;
    return 0;
  });
}

export function filterAchievements(
  list: AchievementStatus[],
  filter: AchievementFilter
): AchievementStatus[] {
  if (filter === 'all') return list;
  if (filter === 'ready') return list.filter((a) => a.unlocked && !a.claimed);
  return list.filter((a) => a.def.category === filter);
}

export function getUnlockedAchievementIds(state: PlayerState): string[] {
  return evaluateAchievements(state)
    .filter((a) => a.unlocked)
    .map((a) => a.def.id);
}

export function getUnclaimedAchievements(state: PlayerState): AchievementStatus[] {
  return evaluateAchievements(state).filter((a) => a.unlocked && !a.claimed);
}

export function claimAchievementReward(
  state: PlayerState,
  achievementId: string
): {nextState: PlayerState; rewardDiamonds: number; claimedDef: AchievementDef | null} {
  const statuses = evaluateAchievements(state);
  const found = statuses.find((s) => s.def.id === achievementId);
  if (!found || !found.unlocked || found.claimed) {
    return {nextState: state, rewardDiamonds: 0, claimedDef: null};
  }
  const nextClaimed = Array.from(new Set([...(state.claimedAchievements ?? []), achievementId]));
  return {
    nextState: {
      ...state,
      diamonds: state.diamonds + found.def.rewardDiamonds,
      claimedAchievements: nextClaimed,
    },
    rewardDiamonds: found.def.rewardDiamonds,
    claimedDef: found.def,
  };
}
