export type HeroOathGroupId = 'courage' | 'wisdom' | 'heart';

export interface HeroOathGroupMeta {
  id: HeroOathGroupId;
  title: string;
  subtitle: string;
}

export interface HeroOathOption {
  id: string;
  group: HeroOathGroupId;
  emoji: string;
  text: string;
  accent: string;
}

export interface PrologueChapter {
  id: string;
  chapter: number;
  title: string;
  paragraphs: string[];
  quote?: string;
  quoteSpeaker?: string;
  litParagraphs?: string[];
  litQuote?: string;
}

export const HERO_OATH_MAX_CUSTOM_LENGTH = 60;

export const HERO_OATH_GROUPS: HeroOathGroupMeta[] = [
  {
    id: 'courage',
    title: 'Смелость и сила духа',
    subtitle: 'Для отважных шагов вперёд',
  },
  {
    id: 'wisdom',
    title: 'Внимание и смекалка',
    subtitle: 'Секрет точных решений',
  },
  {
    id: 'heart',
    title: 'Доброта и мечта',
    subtitle: 'Тёплый свет для себя и друзей',
  },
];

export const HERO_OATHS: HeroOathOption[] = [
  // Courage & resilience
  {
    id: 'brave',
    group: 'courage',
    emoji: '✨',
    text: 'Я смелая и не боюсь ошибок!',
    accent: 'from-amber-400/30 to-yellow-500/15 border-amber-300/65',
  },
  {
    id: 'rescuer',
    group: 'courage',
    emoji: '🔥',
    text: 'Я спасу всех друзей до 99-й ночи!',
    accent: 'from-orange-400/30 to-rose-500/15 border-orange-300/65',
  },
  {
    id: 'stronger',
    group: 'courage',
    emoji: '💎',
    text: 'Каждая задачка делает меня сильнее!',
    accent: 'from-cyan-400/30 to-blue-500/15 border-cyan-300/65',
  },
  {
    id: 'steps',
    group: 'courage',
    emoji: '🌟',
    text: 'Ошибки — это ступеньки к победе!',
    accent: 'from-yellow-400/30 to-amber-500/15 border-yellow-300/65',
  },
  {
    id: 'armor',
    group: 'courage',
    emoji: '👑',
    text: 'Мой характер крепче алмазной брони!',
    accent: 'from-fuchsia-400/30 to-purple-500/15 border-fuchsia-300/65',
  },

  // Wisdom & focus
  {
    id: 'attentive',
    group: 'wisdom',
    emoji: '🦉',
    text: 'Я внимательная и всё замечаю!',
    accent: 'from-violet-400/30 to-indigo-500/15 border-violet-300/65',
  },
  {
    id: 'think_first',
    group: 'wisdom',
    emoji: '🦊',
    text: 'Сначала подумаю, потом нажму!',
    accent: 'from-amber-500/30 to-orange-500/15 border-amber-300/65',
  },
  {
    id: 'check_sign',
    group: 'wisdom',
    emoji: '⚡',
    text: 'Я проверяю знак и бью точно в цель!',
    accent: 'from-sky-400/30 to-indigo-500/15 border-sky-300/65',
  },
  {
    id: 'hidden_quest',
    group: 'wisdom',
    emoji: '🌈',
    text: 'Трудная задача — это просто скрытый квест!',
    accent: 'from-pink-400/30 to-amber-500/15 border-pink-300/65',
  },
  {
    id: 'song',
    group: 'wisdom',
    emoji: '🎶',
    text: 'Учиться — это как играть любимую песню!',
    accent: 'from-indigo-400/30 to-teal-500/15 border-indigo-300/65',
  },

  // Kindness & light
  {
    id: 'light',
    group: 'heart',
    emoji: '🌙',
    text: 'Даже в тёмном лесу я несу свет!',
    accent: 'from-indigo-400/30 to-violet-500/15 border-indigo-200/65',
  },
  {
    id: 'superpower',
    group: 'heart',
    emoji: '📚',
    text: 'Ум и доброта — моя суперсила!',
    accent: 'from-emerald-400/30 to-teal-500/15 border-emerald-300/65',
  },
  {
    id: 'own_pace',
    group: 'heart',
    emoji: '🍀',
    text: 'Я иду в своём темпе и всё смогу!',
    accent: 'from-emerald-400/30 to-lime-500/15 border-emerald-300/65',
  },
  {
    id: 'small_steps',
    group: 'heart',
    emoji: '🦋',
    text: 'Маленькие шаги ведут к большим чудесам!',
    accent: 'from-purple-400/30 to-pink-500/15 border-purple-300/65',
  },
  {
    id: 'help_friends',
    group: 'heart',
    emoji: '🐾',
    text: 'Я всегда помогу себе и своим друзьям!',
    accent: 'from-rose-400/30 to-amber-500/15 border-rose-300/65',
  },
];

export const FEATURED_OATH_IDS = ['brave', 'attentive', 'rescuer'] as const;

export const PROLOGUE_CHAPTERS: PrologueChapter[] = [
  {
    id: 'prologue-1',
    chapter: 1,
    title: 'Вечер, когда погасли звёзды',
    paragraphs: [
      'Давным-давно над Звёздным Лесом тихо шумели золотые сосны, и ни одна тропинка не знала темноты. В самом сердце поляны день и ночь горел Великий Костёр — его искры долетали до облаков и превращались в тёплые созвездия.',
      'Но однажды с дальних вершин подул ледяной ветер Долгих Сумерек. Пламя вздохнуло и уснуло, птицы затихли в густых кронах, а на землю легла фиолетовая мгла.',
      'Двадцать четыре лесных друга — пушистых, крылатых и озорных — разбежались по дуплам и глубоким пещерам, тихонько выглядывая оттуда в ожидании рассвета.',
    ],
  },
  {
    id: 'prologue-2',
    chapter: 2,
    title: 'Письмо от Старой Совы',
    paragraphs: [
      'Сквозь сонный туман прямо на подоконник к Арине плавно опустилось серебряное перо. Оно не упало, а мягко замерло, словно принесло с собой запах сосновой смолы и звёздной пыли.',
      'И в тот же миг из темноты прозвучал негромкий, удивительно добрый шёпот Старой Совы. Древняя Искра искала по всему свету не просто сильного героя, а человека с открытым сердцем и ясным умом.',
      'Едва Арина коснулась пера, по ладони побежали золотистые огоньки: лес сам узнал свою будущую Хранительницу 99 Ночей.',
    ],
    quote: '«Хранительницей может стать лишь та, кто умеет не бояться трудных загадок…»',
    quoteSpeaker: 'Шёпот Старой Совы',
  },
  {
    id: 'prologue-3',
    chapter: 3,
    title: 'Зажги первую Искру',
    paragraphs: [
      'Когда Арина ступила на лесную поляну, Великий Костёр был совсем холодным. На камнях дремали серые тени, но внутри поленьев ещё теплился крошечный уголёк, который ждал именно её.',
      'Положи ладонь на круг света — удерживай его или нажми три раза, чтобы разбудить самое первое пламя!',
    ],
    litParagraphs: [
      'Волшебство свершилось! Первое пламя затрещало, взлетая золотой лентой прямо к звёздам, и над поляной поплыл уютный тёплый дымок с ароматом свежей хвои и липового мёда.',
      'Тени тихо отступили за круг камней, а сосны благодарно зашумели. Пока горит твой огонёк, ни одна ночь в этом лесу не сможет победить свет!',
    ],
    quote: '«Слышишь, как поют искры? Значит, наше приключение началось!»',
    quoteSpeaker: 'Лесной ветерок',
  },
  {
    id: 'prologue-4',
    chapter: 4,
    title: 'Тайна Теневого Оленя',
    paragraphs: [
      'Высоко над поляной иногда мелькает величественный силуэт. Это Теневой Олень — и пусть его рога кажутся загадочными, он вовсе не злой монстр.',
      'Когда-то он был светлым древним стражем этих рощ, бережно охранял сны зверят и зажигал рассветные огни. Но ветер Долгих Сумерек окутал его рога холодным туманом и усыпил память.',
      'С каждой пройденной ночью лес просыпается, а каждые десять ночей открывают новую страницу в «Лесной Хронике» — шаг за шагом ты узнаешь, как вернуть стражу его сияние.',
    ],
  },
  {
    id: 'prologue-5',
    chapter: 5,
    title: 'Два Великих Пути',
    paragraphs: [
      'От горящего Костра расходятся две волшебные тропы, и каждая бережёт своё сокровище.',
      'Слева мерцает изумрудная Кристальная Шахта: её своды тихо звенят, а числа там работают как настоящие заклинания света — ими ты отгоняешь сумрачных монстров, добываешь дрова для Костра и сверкающие алмазы.',
      'Справа в медово-лавандовом небе поднимается Башня Совы: за каждое верное слово и найденную орфограмму на стене вырастает новый этаж сказочной библиотеки с уютными комнатками!',
    ],
  },
  {
    id: 'prologue-6',
    chapter: 6,
    title: 'Лагерь у Костра и друзья',
    paragraphs: [
      'Ты никогда не останешься в этом лесу одна. Чем жарче горит Костёр и чем дальше ты проходишь сквозь ночи, тем смелее выходят из укрытий все двадцать четыре друга.',
      'От крошечного Оленёнка Огонька до загадочного Дракончика — каждый зверёк принесёт на поляну свою маленькую жизненную историю, поделится воспоминанием и даст добрый совет.',
      'Эти мудрые слова пригодятся тебе не только среди звёздных сосен, но и в обычных школьных днях, когда захочется поверить в себя.',
    ],
  },
  {
    id: 'prologue-7',
    chapter: 7,
    title: 'Секрет ошибок и смелости',
    paragraphs: [
      'Перед тем как откроются врата Лагеря, Старая Сова плавно спустилась на ветку рядом с открытой книгой. Её глаза блестели тепло и спокойно, словно два маленьких фонарика.',
      'В сказках и в учёбе никто не рождается всезнайкой. Ошибиться на сложной задаче или в хитром слове — не страшно: это значит, что ты пробуешь новое и становишься умнее прямо сейчас.',
      'Если вдруг станет непросто — сделай тихий вдох, прислушайся к подсказке и попробуй снова. Даже самая запутанная тропинка любит настойчивых путников!',
    ],
    quote:
      '«Помни, Арина: в нашем лесу ошибка — это не проигрыш, а светлячок-подсказка. Посмотри на неё внимательно, сделай вдох — и в следующий раз загадка сама уступит тебе дорогу!»',
    quoteSpeaker: 'Мудрая Сова',
  },
  {
    id: 'prologue-8',
    chapter: 8,
    title: 'Клятва Хранительницы',
    paragraphs: [
      'Над горизонтом уже дрожит первая тонкая полоска рассвета, и Костёр приветливо потрескивает. Остался всего один шаг, прежде чем лес распахнёт перед тобой свои ворота.',
      'Выбери девиз, который будет сиять рядом с именем Арины у Большого Костра — его всегда можно будет поменять, просто нажав на плашку девиза!',
    ],
    litParagraphs: [
      'Над горизонтом уже дрожит первая тонкая полоска рассвета, и Большой Костёр приветливо потрескивает. В тот вечер Арина дала свою Клятву Хранительницы — и с тех пор каждый шаг в Кристальных Шахтах, Башне Слов и Парке Приключений приближает возвращение света! А поменять свой девиз всегда можно прямо в окне Большого Костра, нажав на его плашку.',
    ],
  },
];

export const PROLOGUE_FRIENDS_PETS = [
  'pet_fawn',
  'pet_bunny',
  'pet_owl',
  'pet_hedgehog',
  'pet_mint_cat',
  'pet_slime',
] as const;

export function formatHeroOathValue(oath: HeroOathOption): string {
  return `${oath.emoji} «${oath.text}»`;
}

export function formatCustomHeroOath(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, HERO_OATH_MAX_CUSTOM_LENGTH);
  if (!cleaned) return '';
  if (cleaned.includes('«') && cleaned.includes('»')) return cleaned;
  return `⭐ «${cleaned}»`;
}

export function stripHeroOathDecorations(value?: string): string {
  if (!value) return '';
  const match = value.match(/«([^»]+)»/);
  if (match && match[1]) return match[1].trim();
  return value.trim();
}

export function isKnownPresetHeroOath(value?: string): boolean {
  if (!value || !value.trim()) return false;
  return HERO_OATHS.some((o) => formatHeroOathValue(o) === value || o.text === value);
}

export function isValidHeroOath(value?: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= HERO_OATH_MAX_CUSTOM_LENGTH + 16;
}

export function getHeroOathByValue(value?: string): HeroOathOption | undefined {
  if (!value) return undefined;
  return HERO_OATHS.find((o) => formatHeroOathValue(o) === value || o.text === value);
}
