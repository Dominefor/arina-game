import type {QuestInstance, QuestMetric, QuestScope} from '../types/game';

export interface QuestTemplate {
  id: string;
  scope: QuestScope;
  title: (param?: number) => string;
  description: (param?: number, target?: number) => string;
  metric: QuestMetric;
  targets: number[];
  params?: number[];
  rewardDiamonds: (target: number) => number;
  rewardWood: (target: number) => number;
  requiresWordTower?: boolean;
  requiresFocusLabyrinth?: boolean;
}

// Parameterized templates expand to 100+ unique quest variations
export const QUEST_TEMPLATES: QuestTemplate[] = [
  // Multiplication table mastery (8 tables * multiple targets = 24+ variations)
  {
    id: 'mul_table_master',
    scope: 'daily',
    title: (p) => `Покори таблицу на ${p}`,
    description: (p, t) => `Реши верно ${t} примеров на умножение с числом ${p}`,
    metric: 'solve_mul_table',
    params: [2, 3, 4, 5, 6, 7, 8, 9],
    targets: [5, 8, 10],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 20 + t * 2)),
    rewardWood: () => 2,
  },
  {
    id: 'mul_table_owl',
    scope: 'owl',
    title: (p) => `Совиный вызов: таблица ${p}`,
    description: (p, t) => `Мудрая Сова просит решить ${t} примеров из таблицы на ${p}`,
    metric: 'solve_mul_table',
    params: [3, 4, 6, 7, 8, 9],
    targets: [10, 12],
    rewardDiamonds: (t) => Math.min(70, Math.max(45, 26 + t * 3)),
    rewardWood: (t) => (t >= 12 ? 4 : 3),
  },
  {
    id: 'mul_table_weekly',
    scope: 'weekly',
    title: (p) => `Марафон таблицы на ${p}`,
    description: (p, t) => `Собери ${t} верных ответов в таблице умножения на ${p} за неделю`,
    metric: 'solve_mul_table',
    params: [4, 6, 7, 8, 9],
    targets: [25, 35],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 45 + t * 2)),
    rewardWood: (t) => (t >= 35 ? 8 : 6),
  },

  // Division quests
  {
    id: 'div_hunter_daily',
    scope: 'daily',
    title: () => 'Искательница деления',
    description: (_, t) => `Реши ${t} примеров на деление без подсказки босса`,
    metric: 'solve_div',
    targets: [6, 8, 10, 12],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 16 + t * 2)),
    rewardWood: () => 2,
  },
  {
    id: 'div_owl_challenge',
    scope: 'owl',
    title: () => 'Кристаллы поровну',
    description: (_, t) => `Раздели добычу честно: реши ${t} задач на деление`,
    metric: 'solve_div',
    targets: [12, 15],
    rewardDiamonds: (t) => Math.min(70, Math.max(45, 22 + t * 3)),
    rewardWood: (t) => (t >= 15 ? 4 : 3),
  },
  {
    id: 'div_weekly_marathon',
    scope: 'weekly',
    title: () => 'Большой марафон деления',
    description: (_, t) => `Реши ${t} примеров на деление в любых экспедициях`,
    metric: 'solve_div',
    targets: [30, 40, 50],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 40 + t * 2)),
    rewardWood: (t) => (t >= 50 ? 10 : t >= 40 ? 8 : 7),
  },

  // Attention / Zorky Glaz quests
  {
    id: 'attention_signs_daily',
    scope: 'daily',
    title: () => 'Зоркий Глаз у костра',
    description: (_, t) => `Реши ${t} заданий на внимательность («Найди знак» или «Верно/Ложь»)`,
    metric: 'solve_attention',
    targets: [5, 6, 8, 10],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 20 + t * 2)),
    rewardWood: () => 2,
  },
  {
    id: 'attention_owl',
    scope: 'owl',
    title: () => 'Ночной дозор Совы',
    description: (_, t) => `Раскрой ${t} ловушек и загадок на внимательность`,
    metric: 'solve_attention',
    targets: [10, 14],
    rewardDiamonds: (t) => Math.min(70, Math.max(45, 28 + t * 3)),
    rewardWood: (t) => (t >= 14 ? 4 : 3),
  },

  // Streaks & Combos
  {
    id: 'combo_spark_daily',
    scope: 'daily',
    title: () => 'Искра комбо-серии',
    description: (_, t) => `Сделай серию из ${t} верных ответов подряд в одном бою`,
    metric: 'streak_best',
    targets: [4, 5, 6, 8],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 20 + t * 2)),
    rewardWood: () => 2,
  },
  {
    id: 'combo_owl_perfect',
    scope: 'owl',
    title: () => 'Безупречный луч света',
    description: (_, t) => `Достигни комбо-серии ${t} подряд без единой ошибки`,
    metric: 'streak_best',
    targets: [7, 9, 10],
    rewardDiamonds: (t) => Math.min(70, Math.max(45, 30 + t * 3)),
    rewardWood: (t) => (t >= 9 ? 4 : 3),
  },

  // Fireflies
  {
    id: 'firefly_catcher_daily',
    scope: 'daily',
    title: () => 'Ловец светлячков',
    description: (_, t) => `Поймай ${t} золотых светлячков прямо во время боя`,
    metric: 'catch_fireflies',
    targets: [2, 3, 4],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 20 + t * 5)),
    rewardWood: () => 2,
  },
  {
    id: 'firefly_weekly',
    scope: 'weekly',
    title: () => 'Фонарик светлячков',
    description: (_, t) => `Поймай ${t} золотых светлячков за эту неделю`,
    metric: 'catch_fireflies',
    targets: [8, 12],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 60 + t * 5)),
    rewardWood: (t) => (t >= 12 ? 8 : 6),
  },

  // Revanches
  {
    id: 'revanche_hero_daily',
    scope: 'daily',
    title: () => 'Мастер Реванша',
    description: (_, t) => `Исправь ошибку и победи в раунде «РЕВАНШ!» ${t} раз(а)`,
    metric: 'win_revanche',
    targets: [1, 2, 3],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 22 + t * 5)),
    rewardWood: () => 2,
  },
  {
    id: 'revanche_weekly',
    scope: 'weekly',
    title: () => 'Несгибаемый дух',
    description: (_, t) => `Успешно возьми реванш над ошибками ${t} раз за неделю`,
    metric: 'win_revanche',
    targets: [5, 8],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 65 + t * 6)),
    rewardWood: (t) => (t >= 8 ? 8 : 6),
  },

  // Dress-up + Battle synergy
  {
    id: 'dress_battle_daily',
    scope: 'daily',
    title: () => 'Модный поход',
    description: () => 'Переодень Арину (новый наряд, крылья или питомец) и выйди в бой!',
    metric: 'dress_change_battle',
    targets: [1],
    rewardDiamonds: () => 30,
    rewardWood: () => 2,
  },

  // Expeditions & Bosses
  {
    id: 'expedition_clear_daily',
    scope: 'daily',
    title: () => 'Тропа к костру',
    description: (_, t) => `Пройди до конца ${t} экспедицию в Кристальном Лесу`,
    metric: 'win_expeditions',
    targets: [1, 2],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 15 + t * 12)),
    rewardWood: () => 2,
  },
  {
    id: 'boss_hunter_owl',
    scope: 'owl',
    title: () => 'Победитель Теневого Оленя',
    description: (_, t) => `Одолей финального босса в экспедиции ${t} раз(а)`,
    metric: 'defeat_boss',
    targets: [1, 2],
    rewardDiamonds: (t) => Math.min(70, Math.max(45, 30 + t * 20)),
    rewardWood: (t) => (t >= 2 ? 4 : 3),
  },
  {
    id: 'total_solve_weekly',
    scope: 'weekly',
    title: () => 'Большой поход знаний',
    description: (_, t) => `Реши ${t} любых примеров за неделю`,
    metric: 'solve_total',
    targets: [40, 60, 80],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 50 + Math.round(t * 1.1))),
    rewardWood: (t) => (t >= 80 ? 10 : t >= 60 ? 8 : 6),
  },
  {
    id: 'diamonds_weekly',
    scope: 'weekly',
    title: () => 'Сокровищница лагеря',
    description: (_, t) => `Собери ${t} алмазов в боях и сундуках за неделю`,
    metric: 'collect_diamonds',
    targets: [60, 90, 120],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 60 + Math.round(t * 0.6))),
    rewardWood: (t) => (t >= 120 ? 10 : t >= 90 ? 8 : 6),
  },

  // Word Tower quests (only drop once player visits Башня Слов)
  {
    id: 'wt_floors_daily',
    scope: 'daily',
    title: () => 'Этажи Башни Слов',
    description: (_, t) => `Построй ${t} этаж(а) в уютной Башне Мудрой Совы`,
    metric: 'wt_build_floors',
    targets: [1, 2],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 18 + t * 10)),
    rewardWood: () => 2,
    requiresWordTower: true,
  },
  {
    id: 'wt_clean_words_daily',
    scope: 'daily',
    title: () => 'Грамотная кладка',
    description: (_, t) => `Собери ${t} слов без единой ошибки в Башне Слов`,
    metric: 'wt_clean_words',
    targets: [5, 8],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 20 + t * 2)),
    rewardWood: () => 2,
    requiresWordTower: true,
  },
  {
    id: 'wt_floors_owl',
    scope: 'owl',
    title: () => 'Поручение Мудрой Совы',
    description: (_, t) => `Дострой ${t} новых этажа в Башне Слов и укрась окошки`,
    metric: 'wt_build_floors',
    targets: [2, 3],
    rewardDiamonds: (t) => Math.min(70, Math.max(45, 30 + t * 12)),
    rewardWood: (t) => (t >= 3 ? 4 : 3),
    requiresWordTower: true,
  },
  {
    id: 'wt_clean_words_weekly',
    scope: 'weekly',
    title: () => 'Мастер Русского Слова',
    description: (_, t) => `Реши ${t} заданий в Башне Слов с первой попытки за неделю`,
    metric: 'wt_clean_words',
    targets: [20, 30],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 60 + t * 2)),
    rewardWood: (t) => (t >= 30 ? 8 : 6),
    requiresWordTower: true,
  },

  // Focus Labyrinth quests (only drop once player visits Парк Приключений)
  {
    id: 'fl_run_daily',
    scope: 'daily',
    title: () => 'Спуск по Аква-Трассе',
    description: (_, t) => `Пройди ${t} заезд(а) в Парке Приключений (Аква-Трасса или Парк)`,
    metric: 'fl_complete_runs',
    targets: [1, 2],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 18 + t * 10)),
    rewardWood: () => 2,
    requiresFocusLabyrinth: true,
  },
  {
    id: 'fl_stroop_clean_daily',
    scope: 'daily',
    title: () => 'Ловушка цвета пройдена!',
    description: (_, t) => `Обойди ${t} ловушек цвета (Струп) без ошибок в Парке Приключений`,
    metric: 'fl_stroop_clean',
    targets: [3, 5],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 18 + t * 4)),
    rewardWood: () => 2,
    requiresFocusLabyrinth: true,
  },
  {
    id: 'fl_clean_gates_daily',
    scope: 'daily',
    title: () => 'Зоркие ворота',
    description: (_, t) => `Пройди ${t} ворот в Парке Приключений с первой попытки`,
    metric: 'fl_clean_gates',
    targets: [6, 8],
    rewardDiamonds: (t) => Math.min(40, Math.max(25, 16 + t * 2)),
    rewardWood: () => 2,
    requiresFocusLabyrinth: true,
  },
  {
    id: 'fl_runs_owl',
    scope: 'owl',
    title: () => 'Чемпион Солнечной Долины',
    description: (_, t) => `Заверши ${t} заезда в Аква-Трассе или Верёвочном Парке`,
    metric: 'fl_complete_runs',
    targets: [2, 3],
    rewardDiamonds: (t) => Math.min(70, Math.max(45, 30 + t * 12)),
    rewardWood: (t) => (t >= 3 ? 4 : 3),
    requiresFocusLabyrinth: true,
  },
  {
    id: 'fl_clean_gates_weekly',
    scope: 'weekly',
    title: () => 'Гран-при Внимания',
    description: (_, t) => `Пройди ${t} ворот без ошибок за неделю в Парке Приключений`,
    metric: 'fl_clean_gates',
    targets: [24, 32],
    rewardDiamonds: (t) => Math.min(150, Math.max(90, 56 + t * 2)),
    rewardWood: (t) => (t >= 32 ? 8 : 6),
    requiresFocusLabyrinth: true,
  },
];

export interface CampfireCalendarReward {
  day: number;
  label: string;
  diamonds: number;
  wood: number;
  bonusItemId?: string;
  bonusLuckyKey?: number;
}

export const CAMPFIRE_CALENDAR: CampfireCalendarReward[] = [
  {day: 1, label: 'Искорка', diamonds: 15, wood: 2},
  {day: 2, label: 'Тёплый свет', diamonds: 20, wood: 2},
  {day: 3, label: 'Звёздный чай', diamonds: 25, wood: 3},
  {day: 4, label: 'Кристалл удачи', diamonds: 35, wood: 3},
  {day: 5, label: 'Песня костра', diamonds: 45, wood: 4},
  {day: 6, label: 'Сияние ночи', diamonds: 60, wood: 5},
  {day: 7, label: 'Ключ удачи!', diamonds: 120, wood: 8, bonusLuckyKey: 1},
];

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIsoWeekKey(date: Date = new Date()): string {
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedStr: string): () => number {
  let s = hashSeed(seedStr) || 123456789;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function instantiateTemplate(
  tpl: QuestTemplate,
  scopeKey: string,
  rng: () => number
): {quest: QuestInstance; comboKey: string} {
  const param =
    tpl.params && tpl.params.length > 0
      ? tpl.params[Math.floor(rng() * tpl.params.length)]
      : undefined;
  const target = tpl.targets[Math.floor(rng() * tpl.targets.length)];
  const comboKey = param !== undefined ? `${tpl.id}:${param}` : tpl.id;

  return {
    comboKey,
    quest: {
      id: `${scopeKey}_${comboKey}_${Math.floor(rng() * 10000)}`,
      templateId: comboKey,
      scope: tpl.scope,
      title: tpl.title(param),
      description: tpl.description(param, target),
      metric: tpl.metric,
      target,
      progress: 0,
      rewardDiamonds: tpl.rewardDiamonds(target),
      rewardWood: tpl.rewardWood(target),
      claimed: false,
      filterValue: param,
    },
  };
}

function pickUniqueQuests(
  scope: QuestScope,
  count: number,
  seedKey: string,
  recentHistory: string[],
  wordTowerVisited = false,
  focusLabyrinthVisited = false
): {quests: QuestInstance[]; pickedKeys: string[]} {
  const rng = createRng(`${scope}:${seedKey}`);
  const pool = QUEST_TEMPLATES.filter(
    (t) =>
      t.scope === scope &&
      (!t.requiresWordTower || wordTowerVisited) &&
      (!t.requiresFocusLabyrinth || focusLabyrinthVisited)
  );
  const picked: QuestInstance[] = [];
  const pickedKeys: string[] = [];
  const usedMetrics = new Set<string>();

  // Expand all template+param combos so anti-repeat filters cleanly
  const candidates: Array<{tpl: QuestTemplate; param?: number; comboKey: string}> = [];
  for (const tpl of pool) {
    if (tpl.params && tpl.params.length > 0) {
      for (const p of tpl.params) {
        candidates.push({tpl, param: p, comboKey: `${tpl.id}:${p}`});
      }
    } else {
      candidates.push({tpl, comboKey: tpl.id});
    }
  }

  // Deterministic Fisher-Yates shuffle
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  // Prefer not in recentHistory and distinct metric
  const pass1 = candidates.filter((c) => !recentHistory.includes(c.comboKey));
  const ordered = [...pass1, ...candidates.filter((c) => recentHistory.includes(c.comboKey))];

  for (const cand of ordered) {
    if (picked.length >= count) break;
    if (pickedKeys.includes(cand.comboKey)) continue;
    if (usedMetrics.has(cand.tpl.metric) && pool.length >= count) continue;

    const target = cand.tpl.targets[Math.floor(rng() * cand.tpl.targets.length)];
    pickedKeys.push(cand.comboKey);
    usedMetrics.add(cand.tpl.metric);
    picked.push({
      id: `${seedKey}_${cand.comboKey}`,
      templateId: cand.comboKey,
      scope,
      title: cand.tpl.title(cand.param),
      description: cand.tpl.description(cand.param, target),
      metric: cand.tpl.metric,
      target,
      progress: 0,
      rewardDiamonds: cand.tpl.rewardDiamonds(target),
      rewardWood: cand.tpl.rewardWood(target),
      claimed: false,
      filterValue: cand.param,
    });
  }

  // Fallback if unique metric constraint left < count
  if (picked.length < count) {
    for (const cand of ordered) {
      if (picked.length >= count) break;
      if (pickedKeys.includes(cand.comboKey)) continue;
      const inst = instantiateTemplate(cand.tpl, seedKey, rng);
      pickedKeys.push(inst.comboKey);
      picked.push(inst.quest);
    }
  }

  return {quests: picked, pickedKeys};
}

export function refreshQuestsIfNeeded(
  current: {
    dailyDateKey: string;
    weeklyKey: string;
    items: QuestInstance[];
    recentTemplateIds: string[];
  },
  now: Date = new Date(),
  wordTowerVisited = false,
  focusLabyrinthVisited = false
): {
  dailyDateKey: string;
  weeklyKey: string;
  items: QuestInstance[];
  recentTemplateIds: string[];
} {
  const todayKey = getLocalDateKey(now);
  const weekKey = getIsoWeekKey(now);

  let items = [...current.items];
  let recent = [...current.recentTemplateIds];

  if (current.dailyDateKey !== todayKey || items.filter((q) => q.scope !== 'weekly').length === 0) {
    const weeklyKeep = items.filter((q) => q.scope === 'weekly');
    const daily = pickUniqueQuests(
      'daily',
      3,
      todayKey,
      recent,
      wordTowerVisited,
      focusLabyrinthVisited
    );
    recent = [...daily.pickedKeys, ...recent].slice(0, 20);
    const owl = pickUniqueQuests(
      'owl',
      1,
      `${todayKey}_owl`,
      recent,
      wordTowerVisited,
      focusLabyrinthVisited
    );
    recent = [...owl.pickedKeys, ...recent].slice(0, 20);
    items = [...daily.quests, ...owl.quests, ...weeklyKeep];
  }

  if (current.weeklyKey !== weekKey || items.filter((q) => q.scope === 'weekly').length === 0) {
    const nonWeekly = items.filter((q) => q.scope !== 'weekly');
    const weekly = pickUniqueQuests(
      'weekly',
      3,
      weekKey,
      recent,
      wordTowerVisited,
      focusLabyrinthVisited
    );
    recent = [...weekly.pickedKeys, ...recent].slice(0, 20);
    items = [...nonWeekly, ...weekly.quests];
  }

  return {
    dailyDateKey: todayKey,
    weeklyKey: weekKey,
    items,
    recentTemplateIds: recent.slice(0, 20),
  };
}

export interface QuestProgressEvent {
  type: QuestMetric;
  amount: number;
  tableNumber?: number;
  isAbsoluteMax?: boolean;
}

export function applyQuestEvent(
  items: QuestInstance[],
  event: QuestProgressEvent
): QuestInstance[] {
  return items.map((q) => {
    if (q.claimed || q.metric !== event.type) return q;
    if (q.metric === 'solve_mul_table' && q.filterValue !== undefined) {
      if (event.tableNumber !== Number(q.filterValue)) return q;
    }
    const nextProgress = event.isAbsoluteMax
      ? Math.max(q.progress, event.amount)
      : q.progress + event.amount;
    return {
      ...q,
      progress: Math.min(q.target, nextProgress),
    };
  });
}
