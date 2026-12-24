import {getChronicleChapterByNight} from '../../../data/forestChronicle';

export interface BossMilestoneChronicle {
  night: number;
  bossId: string;
  preBattleQuote: string;
  chronicleTitle: string;
  chronicleText: string;
  emoji?: string;
}

const RAW_BOSS_MILESTONES: BossMilestoneChronicle[] = [
  {
    night: 1,
    bossId: 'b01',
    preBattleQuote: 'Буль-буль! Проверим, как ярко горит твоя первая искра!',
    chronicleTitle: 'Ночь 1 · Почему погас Большой Костёр',
    chronicleText: '',
  },
  {
    night: 5,
    bossId: 'b02',
    preBattleQuote: 'Вьюга любит быстрых! Покажи мне силу таблицы умножения!',
    chronicleTitle: 'Ночь 5 · Следы на инее',
    chronicleText: '',
  },
  {
    night: 10,
    bossId: 'b03',
    preBattleQuote: 'Десятая ночь — испытание костра. Выдержишь ли мой взгляд?',
    chronicleTitle: 'Ночь 10 · Загадка Теневого Оленя',
    chronicleText: '',
  },
  {
    night: 15,
    bossId: 'b08',
    preBattleQuote: 'Мои изумрудные загадки не любят спешки!',
    chronicleTitle: 'Ночь 15 · Голос изумрудных пещер',
    chronicleText: '',
  },
  {
    night: 20,
    bossId: 'b04',
    preBattleQuote: 'Сверкают крылья — докажи, что достойна клада пещер!',
    chronicleTitle: 'Ночь 20 · Чешуйка света',
    chronicleText: '',
  },
  {
    night: 25,
    bossId: 'b05',
    preBattleQuote: 'Моя броня из обсидиана, но твоя смекалка острее!',
    chronicleTitle: 'Ночь 25 · Каменная память',
    chronicleText: '',
  },
  {
    night: 30,
    bossId: 'b06',
    preBattleQuote: 'Ярче кометы! Зажги пламя знания до самого неба!',
    chronicleTitle: 'Ночь 30 · Перо Феникса',
    chronicleText: '',
  },
  {
    night: 40,
    bossId: 'b07',
    preBattleQuote: 'Сугробы выше сосен — шаг за шагом дойдёшь и до вершины!',
    chronicleTitle: 'Ночь 40 · Перевал ветров',
    chronicleText: '',
  },
  {
    night: 50,
    bossId: 'b09',
    preBattleQuote: 'Половина пути пройдена! Разгадай мою главную загадку!',
    chronicleTitle: 'Ночь 50 · Половина дороги',
    chronicleText: '',
  },
  {
    night: 60,
    bossId: 'b10',
    preBattleQuote: 'Чем ближе рассвет, тем хитрее тени ночи!',
    chronicleTitle: 'Ночь 60 · Прощание с тенями',
    chronicleText: '',
  },
  {
    night: 75,
    bossId: 'b14',
    preBattleQuote: 'Полярное сияние танцует для тех, кто не сдаётся!',
    chronicleTitle: 'Ночь 75 · Корона северного сияния',
    chronicleText: '',
  },
  {
    night: 85,
    bossId: 'b15',
    preBattleQuote: 'Остался последний рубеж перед рассветом, хранительница!',
    chronicleTitle: 'Ночь 85 · Порог Рассвета',
    chronicleText:
      'Хранитель 99 Ночи опустил посох и улыбнулся: Арина готова к встрече с Императором Великого Рассвета. Весь лес затаил дыхание.',
    emoji: '🌅',
  },
  {
    night: 99,
    bossId: 'b40',
    preBattleQuote: 'Вот она — 99-я ночь! Покажи всю силу твоего светлого сердца!',
    chronicleTitle: 'Ночь 99 · Великий Рассвет',
    chronicleText: '',
  },
];

export const BOSS_MILESTONES: BossMilestoneChronicle[] = RAW_BOSS_MILESTONES.map((m) => {
  const ch = getChronicleChapterByNight(m.night);
  if (!ch) return m;
  return {
    ...m,
    emoji: ch.emoji,
    chronicleTitle: `Ночь ${ch.night} · Глава ${ch.chapter}: ${ch.title}`,
    chronicleText: ch.text,
  };
});

export const BOSS_MILESTONE_BY_NIGHT: Record<number, BossMilestoneChronicle> =
  Object.fromEntries(BOSS_MILESTONES.map((m) => [m.night, m]));

const MILESTONE_BOSS_ID_SET = new Set(BOSS_MILESTONES.map((m) => m.bossId));

export function isMilestoneBossId(bossId: string): boolean {
  return MILESTONE_BOSS_ID_SET.has(bossId);
}

export function getMilestoneForNight(night: number): BossMilestoneChronicle | undefined {
  return BOSS_MILESTONE_BY_NIGHT[night];
}
