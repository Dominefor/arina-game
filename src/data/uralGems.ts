import type {Rarity, UralGemsState} from '../types/game';

export interface UralGemDef {
  id: string;
  name: string;
  rarity: Rarity;
  colorName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  duplicateDiamonds: number;
  weight: number;
  facts: [string, string];
  shape:
    | 'malachite'
    | 'crystal'
    | 'amethyst'
    | 'carnelian'
    | 'jasper'
    | 'rhodonite'
    | 'aquamarine'
    | 'pyrite'
    | 'moonstone'
    | 'topaz'
    | 'charoite'
    | 'emerald';
}

export const GEM_RARITY_LABELS: Record<Rarity, string> = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

export const GEM_RARITY_STYLES: Record<Rarity, {badge: string; ring: string; glow: string}> = {
  common: {
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
    ring: 'border-emerald-400/35',
    glow: 'shadow-[0_0_14px_rgba(52,211,153,0.18)]',
  },
  rare: {
    badge: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    ring: 'border-sky-400/45',
    glow: 'shadow-[0_0_16px_rgba(56,189,248,0.24)]',
  },
  epic: {
    badge: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45',
    ring: 'border-fuchsia-400/50',
    glow: 'shadow-[0_0_18px_rgba(232,121,249,0.28)]',
  },
  legendary: {
    badge: 'bg-amber-400/25 text-amber-200 border-amber-300/65',
    ring: 'border-amber-300/70',
    glow: 'shadow-[0_0_24px_rgba(251,191,36,0.42)]',
  },
};

export const GEM_SET_MILESTONES = [3, 6, 9, 12] as const;
export const GEM_SET_BONUS_DIAMONDS = 45;
export const GEM_SET_BONUS_WOOD = 2;
export const GEM_MASTER_BONUS_DIAMONDS = 150;
export const GEM_MASTER_TITLE = 'Знаток Самоцветов';

export const URAL_GEMS: UralGemDef[] = [
  {
    id: 'malachite',
    name: 'Малахит',
    rarity: 'common',
    colorName: 'Зелёный узорчатый',
    primaryColor: '#10b981',
    secondaryColor: '#065f46',
    accentColor: '#6ee7b7',
    duplicateDiamonds: 8,
    weight: 18,
    shape: 'malachite',
    facts: [
      'На Урале из малахита делали настоящие сказочные шкатулки и даже целые залы с колоннами!',
      'Его завитки похожи на лесные кольца и павлиньи перья — двух одинаковых камней не бывает.',
    ],
  },
  {
    id: 'rock_crystal',
    name: 'Горный хрусталь',
    rarity: 'common',
    colorName: 'Прозрачный ледяной',
    primaryColor: '#e0f2fe',
    secondaryColor: '#7dd3fc',
    accentColor: '#ffffff',
    duplicateDiamonds: 8,
    weight: 18,
    shape: 'crystal',
    facts: [
      'Люди в древности думали, что это кусочек льда, который так сильно замёрз, что больше никогда не тает!',
      'Он вырастает внутри гор в виде острых шестигранных башенок, прямо как кристальные башни в шахтах.',
    ],
  },
  {
    id: 'amethyst',
    name: 'Аметист',
    rarity: 'common',
    colorName: 'Фиолетовый',
    primaryColor: '#a855f7',
    secondaryColor: '#581c87',
    accentColor: '#e9d5ff',
    duplicateDiamonds: 8,
    weight: 17,
    shape: 'amethyst',
    facts: [
      'Аметисты прячутся внутри круглых каменных шаров — жеод. Снаружи они серые, а внутри полны фиолетовых искр!',
      'Если аметист очень долго лежит на ярком солнце, его сиреневый цвет постепенно светлеет.',
    ],
  },
  {
    id: 'carnelian',
    name: 'Сердолик',
    rarity: 'common',
    colorName: 'Тёпло-оранжевый',
    primaryColor: '#f97316',
    secondaryColor: '#9a3412',
    accentColor: '#fed7aa',
    duplicateDiamonds: 8,
    weight: 17,
    shape: 'carnelian',
    facts: [
      'Его название связано со словом «сердце» — за тёплый оранжево-медовый цвет, будто внутри спрятан огонёк костра!',
      'На просвет сердолик мягко светится, словно капелька солнечного янтарного сока.',
    ],
  },
  {
    id: 'jasper',
    name: 'Яшма',
    rarity: 'rare',
    colorName: 'Пёстрая осенняя',
    primaryColor: '#d97706',
    secondaryColor: '#7f1d1d',
    accentColor: '#fde68a',
    duplicateDiamonds: 10,
    weight: 12,
    shape: 'jasper',
    facts: [
      'Уральскую яшму называют «картинным камнем»: в её узорах можно разглядеть горы, облака и осенний лес!',
      'Она невероятно крепкая — мастера любят полировать её до зеркального блеска.',
    ],
  },
  {
    id: 'rhodonite',
    name: 'Родонит',
    rarity: 'rare',
    colorName: 'Розовый с узорами',
    primaryColor: '#f472b6',
    secondaryColor: '#831843',
    accentColor: '#fce7f3',
    duplicateDiamonds: 10,
    weight: 12,
    shape: 'rhodonite',
    facts: [
      'Его зовут «камнем утренней зари» за нежно-розовый цвет с тёмными веточками-узорами!',
      'По легенде, орёл приносил такие камешки в гнездо, чтобы птенцам было спокойно и не страшно.',
    ],
  },
  {
    id: 'aquamarine',
    name: 'Аквамарин',
    rarity: 'rare',
    colorName: 'Цвет морской волны',
    primaryColor: '#22d3ee',
    secondaryColor: '#0e7490',
    accentColor: '#cffafe',
    duplicateDiamonds: 10,
    weight: 12,
    shape: 'aquamarine',
    facts: [
      'Его имя переводится как «морская вода» — цвет прямо как у солнечной волны в аквапарке!',
      'Если посмотреть на аквамарин с разных сторон, он меняет оттенок от прозрачно-голубого до бирюзового.',
    ],
  },
  {
    id: 'pyrite',
    name: 'Пирит',
    rarity: 'rare',
    colorName: 'Золотой кубик',
    primaryColor: '#eab308',
    secondaryColor: '#713f12',
    accentColor: '#fef9c3',
    duplicateDiamonds: 10,
    weight: 11,
    shape: 'pyrite',
    facts: [
      'Его зовут «золотом дураков», потому что искатели принимали его блестящие кубики за настоящее золото!',
      'Удивительно, но природа сама вырезает пирит в форме ровных квадратных кубиков, прямо как блоки в игре!',
    ],
  },
  {
    id: 'moonstone',
    name: 'Лунный камень',
    rarity: 'epic',
    colorName: 'Жемчужно-голубой',
    primaryColor: '#bae6fd',
    secondaryColor: '#4f46e5',
    accentColor: '#ffffff',
    duplicateDiamonds: 12,
    weight: 7,
    shape: 'moonstone',
    facts: [
      'Когда поворачиваешь лунный камень в ладонях, по нему пробегает голубое сияние, похожее на лунную дорожку!',
      'Древние путешественники верили, что этот камень освещает дорогу в самую тёмную ночь.',
    ],
  },
  {
    id: 'topaz',
    name: 'Топаз',
    rarity: 'epic',
    colorName: 'Золотисто-медовый',
    primaryColor: '#fbbf24',
    secondaryColor: '#b45309',
    accentColor: '#fef3c7',
    duplicateDiamonds: 12,
    weight: 7,
    shape: 'topaz',
    facts: [
      'Уральские топазы сияют, как капли застывшего цветочного мёда на закате.',
      'Он твёрже многих других самоцветов — его почти невозможно поцарапать обычным железом!',
    ],
  },
  {
    id: 'charoite',
    name: 'Чароит',
    rarity: 'epic',
    colorName: 'Сиреневые вихри',
    primaryColor: '#c084fc',
    secondaryColor: '#4c1d95',
    accentColor: '#f3e8ff',
    duplicateDiamonds: 12,
    weight: 6,
    shape: 'charoite',
    facts: [
      'Этот чарующий камень с шёлковыми сиреневыми вихрями встречается на всей Земле только в одном месте — в России!',
      'Похоже, будто кто-то аккуратно перемешал в камне краски фиолетовых сумерек и перламутра.',
    ],
  },
  {
    id: 'ural_emerald',
    name: 'Уральский Изумруд',
    rarity: 'legendary',
    colorName: 'Легендарное сияние',
    primaryColor: '#34d399',
    secondaryColor: '#047857',
    accentColor: '#d1fae5',
    duplicateDiamonds: 15,
    weight: 3,
    shape: 'emerald',
    facts: [
      'Настоящее сокровище Урала! Его густой бархатно-зелёный огонь ценится во всём мире.',
      'Уральские изумруды называют «хранителями леса» — говорят, они приносят радость и ясную память.',
    ],
  },
];

export function getUralGemById(id: string | null | undefined): UralGemDef | undefined {
  if (!id) return undefined;
  return URAL_GEMS.find((g) => g.id === id);
}

export interface GemDropResult {
  gem: UralGemDef;
  isNew: boolean;
  duplicateBonusDiamonds: number;
  unlockedMilestones: number[];
  milestoneDiamonds: number;
  milestoneWood: number;
  unlockedMasterTitle: boolean;
  nextGemsState: UralGemsState;
}

/**
 * Picks a gem drop with weighted rarities, favoring undiscovered gems gently
 * so a young player reliably experiences completing the 12/12 jewel box.
 */
export function rollGemDrop(
  currentState: UralGemsState | undefined,
  opts: {
    guaranteed?: boolean;
    dropChance?: number;
    rng?: () => number;
  } = {}
): GemDropResult | null {
  const rng = opts.rng ?? Math.random;
  const dropChance = opts.guaranteed ? 1 : (opts.dropChance ?? 0.85);
  if (rng() > dropChance) {
    return null;
  }

  const base: UralGemsState = currentState
    ? {
        discoveredIds: [...currentState.discoveredIds],
        counts: {...currentState.counts},
        claimedMilestones: [...currentState.claimedMilestones],
        masterTitleUnlocked: Boolean(currentState.masterTitleUnlocked),
        lastFoundGemId: currentState.lastFoundGemId ?? null,
      }
    : {
        discoveredIds: [],
        counts: {},
        claimedMilestones: [],
        masterTitleUnlocked: false,
        lastFoundGemId: null,
      };

  const discoveredSet = new Set(base.discoveredIds);
  const weightedPool = URAL_GEMS.map((gem) => ({
    gem,
    // Boost undiscovered gems slightly so the collection progresses joyfully
    effectiveWeight: discoveredSet.has(gem.id) ? gem.weight * 0.65 : gem.weight * 1.45,
  }));
  const totalWeight = weightedPool.reduce((acc, p) => acc + p.effectiveWeight, 0);
  let cursor = rng() * totalWeight;
  let picked = weightedPool[weightedPool.length - 1].gem;
  for (const item of weightedPool) {
    cursor -= item.effectiveWeight;
    if (cursor <= 0) {
      picked = item.gem;
      break;
    }
  }

  return applyGemFound(base, picked);
}

export function applyGemFound(currentState: UralGemsState | undefined, gem: UralGemDef): GemDropResult {
  const base: UralGemsState = currentState
    ? {
        discoveredIds: [...currentState.discoveredIds],
        counts: {...currentState.counts},
        claimedMilestones: [...currentState.claimedMilestones],
        masterTitleUnlocked: Boolean(currentState.masterTitleUnlocked),
        lastFoundGemId: gem.id,
      }
    : {
        discoveredIds: [],
        counts: {},
        claimedMilestones: [],
        masterTitleUnlocked: false,
        lastFoundGemId: gem.id,
      };

  const isNew = !base.discoveredIds.includes(gem.id);
  if (isNew) {
    base.discoveredIds.push(gem.id);
  }
  base.counts[gem.id] = (base.counts[gem.id] ?? 0) + 1;

  const unlockedMilestones: number[] = [];
  let milestoneDiamonds = 0;
  let milestoneWood = 0;
  let unlockedMasterTitle = false;

  if (isNew) {
    const totalFound = base.discoveredIds.length;
    for (const m of GEM_SET_MILESTONES) {
      if (totalFound >= m && !base.claimedMilestones.includes(m)) {
        base.claimedMilestones.push(m);
        unlockedMilestones.push(m);
        milestoneDiamonds += GEM_SET_BONUS_DIAMONDS;
        milestoneWood += GEM_SET_BONUS_WOOD;
      }
    }
    if (totalFound >= URAL_GEMS.length && !base.masterTitleUnlocked) {
      base.masterTitleUnlocked = true;
      unlockedMasterTitle = true;
      milestoneDiamonds += GEM_MASTER_BONUS_DIAMONDS;
    }
  }

  return {
    gem,
    isNew,
    duplicateBonusDiamonds: isNew ? 0 : gem.duplicateDiamonds,
    unlockedMilestones,
    milestoneDiamonds,
    milestoneWood,
    unlockedMasterTitle,
    nextGemsState: base,
  };
}
