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
  facts: string[];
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

export const GEM_EXCHANGE_DIAMONDS: Record<Rarity, number> = {
  common: 12,
  rare: 20,
  epic: 30,
  legendary: 45,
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

export const GEM_BOX_TITLE = 'Шкатулка Хозяйки Медной горы';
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.common,
    weight: 18,
    shape: 'malachite',
    facts: [
      'Название произошло от греческого слова «мальва» — за цвет, похожий на яркие зелёные листья этого цветка.',
      'Свой бархатный зелёный оттенок и узорчатые полосы камень получает благодаря меди, спрятанной в недрах земли.',
      'По уральским сказам Павла Бажова, именно малахит — любимый камень Хозяйки Медной горы, из него она делает свои шкатулки и палаты.',
      'Узоры на срезе малахита напоминают павлиньи перья, облака и лесные кольца — двух одинаковых камней не существует.',
      'Из знаменитого уральского малахита вырезали огромные вазы, шкатулки и даже украсили целый Малахитовый зал в Эрмитаже!',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.common,
    weight: 18,
    shape: 'crystal',
    facts: [
      'Слово «кристалл» пришло из греческого «кристаллос» — так древние люди называли лёд, потому что верили: горный хрусталь замёрз навсегда и не тает.',
      'Он совершенно прозрачный, потому что состоит из чистейшего кварца без примесей железа, меди и других металлов.',
      'На Урале кристаллы находят в горных «погребах» в виде острых шестигранных башенок — иногда размером выше человека!',
      'На ощупь горный хрусталь долго остаётся прохладным даже в жаркий летний день.',
      'Сегодня из его прозрачных пластинок делают детали для точных часов, линз, телескопов и даже сказочные люстры.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.common,
    weight: 17,
    shape: 'amethyst',
    facts: [
      'Аметист — это родной брат горного хрусталя, только его кристаллы окрашены в волшебный фиолетовый цвет.',
      'Такой красивый сиреневый оттенок ему придают крошечные следы железа и природная энергия горных пород.',
      'Чаще всего аметисты прячутся внутри круглых каменных шаров — жеод: снаружи обычный булыжник, а внутри сверкает фиолетовая пещерка!',
      'Старинная легенда гласит, что аметист помогает сохранять ясную голову, спокойствие и приносит добрые сны.',
      'Если долго держать камень под ярким солнцем, он может слегка выцвести, поэтому ювелиры хранят его в шкатулках.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.common,
    weight: 17,
    shape: 'carnelian',
    facts: [
      'По-русски его название звучит как «радующий сердце» — за тёплый оранжево-красный цвет, похожий на летний закат.',
      'Его огненный или медовый оттенок появляется благодаря крошечным частицам железа внутри минерала халцедона.',
      'Древние мастера верили, что сердолик хранит тепло солнца и помогает путешественникам не терять смелость.',
      'На просвет камень мягко светится, словно капелька янтарного мёда или маленький огонёк костра.',
      'Из сердолика тысячелетиями вырезали печати-перстни, амулеты, бусы и яркие камеи с картинками.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.rare,
    weight: 12,
    shape: 'jasper',
    facts: [
      'Слово «яшма» в переводе означает «пёстрый камень» — природа раскрашивает её в красные, жёлтые, зелёные и синие оттенки.',
      'Уральскую яшму называют «картинным камнем»: в её узорах легко увидеть горы, леса, реки и плывущие облака.',
      'Цветные полосы создают разные минералы — железо даёт алый и рыжий цвет, а глина и хлорит превращают камень в зелёный.',
      'Она невероятно прочная и твёрдая, поэтому древние люди делали из неё даже инструменты, а уральские мастера — огромные вазы и столешницы.',
      'Самая знаменитая «Царица ваз» из уральской ревневской яшмы весит почти 19 тонн и стоит в Эрмитаже!',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.rare,
    weight: 12,
    shape: 'rhodonite',
    facts: [
      'Название происходит от греческого слова «родон» — «роза», за нежный малиново-розовый цвет камня.',
      'Розовый оттенок родониту дарит элемент марганец, а чёрные «веточки» и кружева на нём — это узоры из оксидов марганца.',
      'На Урале его ласково называют «орлецом» и «камнем утренней зари» — по легенде, орлы носили его в гнёзда, чтобы беречь птенцов.',
      'Камень легко полируется до гладкого блеска, поэтому из него делают браслеты, шкатулки, фигурки зверьков и подсвечники.',
      'Настоящий уральский родонит прославился на весь мир: им даже украсили красивейшие колонны станций метро в Москве!',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.rare,
    weight: 12,
    shape: 'aquamarine',
    facts: [
      'Его латинское имя переводится буквально как «морская вода» — будто в камне застыла прозрачная волна.',
      'Голубой и бирюзовый цвет кристалл получает благодаря железу; если его чуть больше, камень становится насыщенно-морским.',
      'Моряки издавна брали аквамарин в дальнее плавание, веря, что он успокаивает бури и помогает безопасно вернуться домой.',
      'Если поворачивать камень на свету, можно заметить удивительное свойство: с одной стороны он голубой, а с другой — почти бесцветный.',
      'Аквамарин — родной брат изумруда, и ювелиры обожают вставлять его в кольца, подвески и короны.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.rare,
    weight: 11,
    shape: 'pyrite',
    facts: [
      'Имя камня происходит от греческого «пир» — «огонь», потому что при ударе о железо он высекает настоящие яркие искры!',
      'Пирит прозвали «золотом дураков»: его металлический блеск так похож на золото, что неопытные старатели часто ошибались.',
      'Золотой оттенок и блеск создают железо и сера, которые соединяются внутри камня в стройный узор.',
      'Природа сама выращивает пирит в виде поразительно ровных квадратных кубиков — прямо как будто их вырезали по линейке!',
      'В древности пирит использовали вместо спичек в кремнёвых огнивах, а сегодня он любимец коллекционеров минералов по всему миру.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.epic,
    weight: 7,
    shape: 'moonstone',
    facts: [
      'Название он получил за таинственное бело-голубое свечение, которое переливается внутри, как свет полной луны на воде.',
      'Это сияние (учёные зовут его «адуляресценцией») рождается, когда лучик света отражается от тончайших слоёв внутри камня.',
      'Старинные сказки рассказывают, что лунный камень умеет сиять ярче в полнолуние и помогает путникам найти верную дорогу ночью.',
      'Он довольно хрупкий и не любит ударов, поэтому ювелиры оправляют его в нежные гладкие кабошоны без острых углов.',
      'Чтобы показать всю красоту камня, его часто сочетают с серебром — получается украшение, словно сотканное из звёздного света.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.epic,
    weight: 7,
    shape: 'topaz',
    facts: [
      'Одна из версий связывает имя «топаз» с древним островом в Красном море, который часто скрывался в густом тумане.',
      'Уральские топазы славятся своим медово-золотистым и небесно-голубым сиянием, которое рождается из-за примесей железа и хрома.',
      'По поверьям старинных мастеров, золотистый топаз согревает в суровую зиму, прогоняет грусть и дарит чувство дружбы.',
      'Топаз — один из самых твёрдых самоцветов (8 из 10 по шкале Мооса!), его почти невозможно поцарапать стальным ножиком.',
      'Благодаря яркому стеклянно-зеркальному блеску топазы вставляют в парадные серьги, броши и королевские ожерелья.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.epic,
    weight: 6,
    shape: 'charoite',
    facts: [
      'Камень назвали в честь сибирской реки Чара — и в его имени слышится слово «чары», ведь от его рисунков трудно оторвать взгляд!',
      'Его густой сиренево-фиолетовый цвет с шёлковым блеском возникает благодаря уникальному сочетанию калия, кальция и марганца.',
      'Чароит — редчайшее чудо природы: на всей планете Земля его добывают только в одном месте — в России!',
      'Если приглядеться, переплетение лиловых, белых и чёрных волокон в чароите похоже на космическую туманность или закрученный вихрь.',
      'Из чароита создают волшебные шкатулки, резные фигурки, кулоны и подарочные вазы, которые ценятся коллекционерами всего мира.',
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
    duplicateDiamonds: GEM_EXCHANGE_DIAMONDS.legendary,
    weight: 3,
    shape: 'emerald',
    facts: [
      'Слово «изумруд» пришло к нам через древний Восток и Грецию от слова «смарагдос», что значит просто «зелёный камень».',
      'Неповторимый густой, бархатно-зелёный огонь уральскому изумруду дарят крошечные примеси хрома и ванадия.',
      'Уральские изумруды знамениты во всём мире! По легенде, их охраняет сама Хозяйка Медной горы, открывая жилы только добрым и смелым.',
      'Внутри почти каждого настоящего изумруда есть тончайшие трещинки и природные «садики» — по ним мастера отличают настоящий камень от подделки.',
      'Изумруд входит в пятёрку самых драгоценных камней Земли и с древности украшает короны, перстни и музейные сокровища.',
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
  /** Always 0 now: duplicates are saved as +1 count and exchanged manually in the jewel box */
  duplicateBonusDiamonds: number;
  unlockedMilestones: number[];
  milestoneDiamonds: number;
  milestoneWood: number;
  unlockedMasterTitle: boolean;
  nextGemsState: UralGemsState;
}

export interface GemExchangeResult {
  gem: UralGemDef;
  diamondsEarned: number;
  remainingCount: number;
  nextGemsState: UralGemsState;
}

/**
 * Exchanges 1 extra copy of a gem for diamonds based on rarity.
 * The first copy (count === 1) always remains in the collection and cannot be exchanged.
 */
export function exchangeDuplicateGem(
  currentState: UralGemsState | undefined,
  gemId: string
): GemExchangeResult | null {
  if (!currentState) return null;
  const gem = getUralGemById(gemId);
  if (!gem) return null;
  const count = Math.max(0, Math.floor(currentState.counts?.[gemId] ?? 0));
  if (count < 2) return null;

  const diamondsEarned = GEM_EXCHANGE_DIAMONDS[gem.rarity];
  const nextCounts = {...currentState.counts, [gemId]: count - 1};
  const nextGemsState: UralGemsState = {
    discoveredIds: [...currentState.discoveredIds],
    counts: nextCounts,
    claimedMilestones: [...currentState.claimedMilestones],
    masterTitleUnlocked: Boolean(currentState.masterTitleUnlocked),
    lastFoundGemId: currentState.lastFoundGemId ?? null,
  };

  return {
    gem,
    diamondsEarned,
    remainingCount: count - 1,
    nextGemsState,
  };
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
    duplicateBonusDiamonds: 0,
    unlockedMilestones,
    milestoneDiamonds,
    milestoneWood,
    unlockedMasterTitle,
    nextGemsState: base,
  };
}
