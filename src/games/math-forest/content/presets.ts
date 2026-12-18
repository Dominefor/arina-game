import type {ExpeditionConfig} from '../../../types/game';

export interface ExpeditionPreset {
  id: string;
  title: string;
  subtitle: string;
  accentColor: string;
  badge: string;
  config: ExpeditionConfig;
}

export const EXPEDITION_PRESETS: ExpeditionPreset[] = [
  {
    id: 'sunny_warmup',
    title: 'Солнечная разминка',
    subtitle: 'Сложение и вычитание до 100 в уютном темпе',
    accentColor: '#f59e0b',
    badge: 'Спокойный старт',
    config: {
      presetId: 'sunny_warmup',
      title: 'Солнечная разминка',
      operations: ['+', '-'],
      tables: [2, 3, 4, 5],
      addSubRange: 100,
      formats: ['classic'],
      answerMode: 'crystals',
      tempo: 'cozy',
      waveCount: 8,
    },
  },
  {
    id: 'mul_hunt',
    title: 'Охота на умножение',
    subtitle: 'Таблицы 2–9 и быстрые криты за смекалку',
    accentColor: '#34d399',
    badge: 'Главная цель',
    config: {
      presetId: 'mul_hunt',
      title: 'Охота на умножение',
      operations: ['×'],
      tables: [2, 3, 4, 5, 6, 7, 8, 9],
      addSubRange: 100,
      formats: ['classic', 'missing'],
      answerMode: 'crystals',
      tempo: 'crit-bonus',
      waveCount: 12,
    },
  },
  {
    id: 'div_mystery',
    title: 'Тайна деления',
    subtitle: 'Деление без остатка и поиск пропущенных чисел',
    accentColor: '#38bdf8',
    badge: 'Прокачка ÷',
    config: {
      presetId: 'div_mystery',
      title: 'Тайна деления',
      operations: ['÷'],
      tables: [2, 3, 4, 5, 6, 7, 8, 9],
      addSubRange: 100,
      formats: ['classic', 'missing'],
      answerMode: 'mix',
      tempo: 'crit-bonus',
      waveCount: 12,
    },
  },
  {
    id: 'keen_eye',
    title: 'Зоркий Глаз',
    subtitle: 'Внимательность: найди знак и поймай ложь монстра!',
    accentColor: '#a78bfa',
    badge: 'Внимательность',
    config: {
      presetId: 'keen_eye',
      title: 'Зоркий Глаз',
      operations: ['+', '-', '×', '÷'],
      tables: [2, 3, 4, 5, 6, 7, 8, 9],
      addSubRange: 100,
      formats: ['find-operator', 'true-false', 'missing'],
      answerMode: 'crystals',
      tempo: 'crit-bonus',
      waveCount: 12,
    },
  },
  {
    id: 'night_deer_boss',
    title: 'Ночной Босс Олень',
    subtitle: 'Смесь × и ÷, босс с двойной наградой алмазами!',
    accentColor: '#f472b6',
    badge: 'Награда ×2',
    config: {
      presetId: 'night_deer_boss',
      title: 'Ночной Босс Олень',
      operations: ['×', '÷'],
      tables: [3, 4, 5, 6, 7, 8, 9],
      addSubRange: 100,
      formats: ['classic', 'missing', 'find-operator'],
      answerMode: 'mix',
      tempo: 'crit-bonus',
      waveCount: 15,
      bossDoubleReward: true,
    },
  },
  {
    id: 'logic_stories',
    title: 'Тайны и Логика',
    subtitle: '100+ жизненных и логических задач в 2–3 действия!',
    accentColor: '#fb923c',
    badge: 'Логика · 2–3 шага',
    config: {
      presetId: 'logic_stories',
      title: 'Тайны и Логика',
      operations: ['+', '-', '×', '÷'],
      tables: [2, 3, 4, 5, 6, 7, 8, 9],
      addSubRange: 100,
      formats: ['logic-life'],
      answerMode: 'crystals',
      tempo: 'cozy',
      waveCount: 8,
    },
  },
];
