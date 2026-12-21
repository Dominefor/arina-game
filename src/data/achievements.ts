import {computeUnlockedFriends} from './campfireProgress';
import {COLORING_PAGES} from './coloringPages';
import {isArtworkComplete} from './coloringPalette';
import {computeUnlockedChronicles} from './forestChronicle';
import type {PlayerState} from '../types/game';

export interface AchievementDef {
  id: string;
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
  const rl = state.realLifeQuests;
  return (
    Math.max(0, Math.floor(rl?.guitarCount ?? 0)) +
    Math.max(0, Math.floor(rl?.artSparks ?? 0)) +
    Math.max(0, Math.floor(rl?.walkSportCount ?? 0))
  );
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_mine_win',
    icon: '⛏️',
    title: 'Первая победа в Шахте',
    description: 'Пройди первый поход в Кристальные Шахты.',
    rewardDiamonds: 25,
    target: 1,
    getCurrent: (s) => Math.max(0, s.stats.expeditionsWon ?? 0),
  },
  {
    id: 'five_boss_wins',
    icon: '👑',
    title: 'Покорительница боссов',
    description: 'Одержи 5 побед над лесными боссами.',
    rewardDiamonds: 40,
    target: 5,
    getCurrent: (s) => Math.max(0, s.bossesDefeatedCount ?? 0),
  },
  {
    id: 'streak_10',
    icon: '🔥',
    title: 'Огненная серия',
    description: 'Дай 10 верных ответов подряд без ошибок.',
    rewardDiamonds: 35,
    target: 10,
    getCurrent: (s) => Math.max(0, s.stats.bestStreak ?? 0),
  },
  {
    id: 'solved_100',
    icon: '🧠',
    title: 'Сотня примеров',
    description: 'Реши 100 примеров в Кристальных Шахтах.',
    rewardDiamonds: 50,
    target: 100,
    getCurrent: (s) => Math.max(0, s.stats.totalProblemsSolved ?? 0),
  },
  {
    id: 'sniper_win',
    icon: '🎯',
    title: 'Снайпер',
    description: 'Пройди поход в Шахтах с точностью 100%.',
    rewardDiamonds: 40,
    target: 1,
    getCurrent: (s) => Math.max(0, s.sniperWinCount ?? 0),
  },
  {
    id: 'first_friend',
    icon: '🐾',
    title: 'Первая дружба',
    description: 'Спаси своего первого лесного друга.',
    rewardDiamonds: 25,
    target: 1,
    getCurrent: (s) => getUnlockedFriendsCount(s),
  },
  {
    id: 'five_friends',
    icon: '🦌',
    title: 'Большая компания',
    description: 'Собери 5 лесных друзей у Костра.',
    rewardDiamonds: 50,
    target: 5,
    getCurrent: (s) => getUnlockedFriendsCount(s),
  },
  {
    id: 'first_book_owl',
    icon: '🦉',
    title: 'Первая книга',
    description: 'Прочитай 5 писем Совы и историй Леса.',
    rewardDiamonds: 30,
    target: 5,
    getCurrent: (s) => getOwlLettersProgress(s),
  },
  {
    id: 'tower_floor_3',
    icon: '🏰',
    title: 'Строитель',
    description: 'Построй 3-й этаж в Башне Слов.',
    rewardDiamonds: 30,
    target: 3,
    getCurrent: (s) => Math.max(0, s.wordTower?.highestFloor ?? 0),
  },
  {
    id: 'tower_floor_10',
    icon: '☁️',
    title: 'Высота',
    description: 'Доберись до 10-го этажа в Башне Слов.',
    rewardDiamonds: 50,
    target: 10,
    getCurrent: (s) => Math.max(0, s.wordTower?.highestFloor ?? 0),
  },
  {
    id: 'park_first_run',
    icon: '🎢',
    title: 'Быстрый вираж',
    description: 'Заверши 1-й заезд в Парке Приключений.',
    rewardDiamonds: 25,
    target: 1,
    getCurrent: (s) => Math.max(0, s.focusLabyrinth?.totalRunsCompleted ?? 0),
  },
  {
    id: 'stroop_10',
    icon: '👀',
    title: 'Зоркий глаз',
    description: 'Пройди 10 ловушек цвета в Парке Приключений.',
    rewardDiamonds: 40,
    target: 10,
    getCurrent: (s) => Math.max(0, s.focusLabyrinth?.ruleStats?.stroop?.correct ?? 0),
  },
  {
    id: 'first_artwork',
    icon: '🎨',
    title: 'Юный Художник',
    description: 'Закончи 1-ю раскраску в Творческой Мастерской.',
    rewardDiamonds: 35,
    target: 1,
    getCurrent: (s) => countCompletedArtworks(s),
  },
  {
    id: 'ural_gems_3',
    icon: '💎',
    title: 'Знаток Урала',
    description: 'Найди 3 уральских самоцвета.',
    rewardDiamonds: 40,
    target: 3,
    getCurrent: (s) => s.uralGems?.discoveredIds?.length ?? 0,
  },
  {
    id: 'ural_gems_12',
    icon: '✨',
    title: 'Полная шкатулка',
    description: 'Собери все 12 уральских самоцветов.',
    rewardDiamonds: 60,
    target: 12,
    getCurrent: (s) => s.uralGems?.discoveredIds?.length ?? 0,
  },
  {
    id: 'real_life_5',
    icon: '🎸',
    title: 'Гитаристка недели',
    description: 'Отметь 5 занятий в Живых Квестах.',
    rewardDiamonds: 50,
    target: 5,
    getCurrent: (s) => getRealLifeQuestsCount(s),
  },
  {
    id: 'sleepy_guardian_5',
    icon: '🌙',
    title: 'Сонная стражница',
    description: 'Проведи 5 спокойных вечеров к 20:00.',
    rewardDiamonds: 45,
    target: 5,
    getCurrent: (s) => Math.max(0, s.sleepyEveningCount ?? 0),
  },
  {
    id: 'triad_3',
    icon: '🏆',
    title: 'Триада Дня',
    description: 'Собери Большой Сундук Дня 3 раза.',
    rewardDiamonds: 50,
    target: 3,
    getCurrent: (s) =>
      Math.max(Math.floor(s.triadCompletedCount ?? 0), s.dailySynergy?.bonusClaimed ? 1 : 0),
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
