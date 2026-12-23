import type {WordTowerMechanic} from '../../../types/game';

export type OrthogramTopic =
  | 'жи-ши / ча-ща / чу-щу'
  | 'безударные гласные'
  | 'парные согласные'
  | 'непроизносимые согласные'
  | 'чк-чн-щн'
  | 'удвоенные согласные'
  | 'разделительный ь'
  | 'словарные слова'
  | 'о/ё после шипящих'
  | 'сыщик ошибок'
  | 'слоги и слова'
  | 'синонимы и антонимы'
  | 'ударение';

export interface TaskBase {
  difficulty?: 'base' | 'challenge';
}

export interface MissingLetterTask extends TaskBase {
  id: string;
  mechanic: 'missing-letter';
  topic: OrthogramTopic;
  displayWord: string; // e.g. 'л_сной'
  fullWord: string; // e.g. 'лесной'
  missingIndex?: number;
  correct: string; // e.g. 'е'
  options: string[]; // 2 or 3 letters (or '—' for no letter)
  rule: string; // 1 short kind line from Owl
  emoji: string;
}

export interface FindErrorTask extends TaskBase {
  id: string;
  mechanic: 'find-error';
  topic: OrthogramTopic;
  cards: string[]; // 3 similar words, 1 has typo
  wrongIndex: number; // 0..2
  correctedWord: string; // e.g. 'молоко'
  rule: string;
  emoji: string;
}

export interface BuildWordTask extends TaskBase {
  id: string;
  mechanic: 'build-word';
  topic: OrthogramTopic;
  targetWord: string; // uppercase joined, e.g. 'КОРЗИНКА'
  parts: string[]; // syllables or chunks, e.g. ['КОР', 'ЗИН', 'КА']
  clue: string; // short cozy hint
  emoji: string;
  rule: string;
}

export interface MatchPairItem {
  left: string;
  right: string;
}

export interface MatchPairsTask extends TaskBase {
  id: string;
  mechanic: 'match-pairs';
  topic: OrthogramTopic;
  relation: 'synonyms' | 'antonyms';
  prompt: string;
  pairs: [MatchPairItem, MatchPairItem, MatchPairItem];
  rule: string;
  emoji: string;
}

export interface StressAccentTask extends TaskBase {
  id: string;
  mechanic: 'stress-accent';
  topic: OrthogramTopic;
  plainWord: string;
  correctDisplay: string; // uppercase stressed vowel, e.g. 'бАнты'
  options: [string, string]; // 2 choices
  rule: string;
  emoji: string;
}

export type WordTowerTask =
  | MissingLetterTask
  | FindErrorTask
  | BuildWordTask
  | MatchPairsTask
  | StressAccentTask;

// 1. «Буква-Ключ» — 110 curated 3rd-grade Russian orthograms
const MISSING_LETTER_TASKS: MissingLetterTask[] = [
  // ЖИ-ШИ, ЧА-ЩА, ЧУ-ЩУ (18)
  {id: 'ml_01', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ч_шка', fullWord: 'чашка', correct: 'а', options: ['а', 'я'], rule: 'ЧА–ЩА пиши всегда с буквой А!', emoji: '☕'},
  {id: 'ml_02', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ш_шка', fullWord: 'шишка', correct: 'и', options: ['и', 'ы'], rule: 'ЖИ–ШИ пиши всегда с буквой И!', emoji: '🌲'},
  {id: 'ml_03', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ч_до', fullWord: 'чудо', correct: 'у', options: ['у', 'ю'], rule: 'ЧУ–ЩУ пиши всегда с буквой У!', emoji: '✨'},
  {id: 'ml_04', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'лыж_', fullWord: 'лыжи', correct: 'и', options: ['и', 'ы'], rule: 'ЖИ–ШИ пиши всегда с буквой И!', emoji: '🎿'},
  {id: 'ml_05', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'рощ_', fullWord: 'роща', correct: 'а', options: ['а', 'я'], rule: 'ЧА–ЩА пиши всегда с буквой А!', emoji: '🌳'},
  {id: 'ml_06', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'щ_ка', fullWord: 'щука', correct: 'у', options: ['у', 'ю'], rule: 'ЧУ–ЩУ пиши всегда с буквой У!', emoji: '🐟'},
  {id: 'ml_07', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ж_раф', fullWord: 'жираф', correct: 'и', options: ['и', 'ы'], rule: 'ЖИ–ШИ пиши всегда с буквой И!', emoji: '🦒'},
  {id: 'ml_08', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'туч_', fullWord: 'туча', correct: 'а', options: ['а', 'я'], rule: 'ЧА–ЩА пиши всегда с буквой А!', emoji: '☁️'},
  {id: 'ml_09', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ч_лан', fullWord: 'чулан', correct: 'у', options: ['у', 'ю'], rule: 'ЧУ–ЩУ пиши всегда с буквой У!', emoji: '🚪'},
  {id: 'ml_10', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'малыш_', fullWord: 'малыши', correct: 'и', options: ['и', 'ы'], rule: 'ЖИ–ШИ пиши всегда с буквой И!', emoji: '🐣'},
  {id: 'ml_11', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'площ_дка', fullWord: 'площадка', correct: 'а', options: ['а', 'я'], rule: 'ЧА–ЩА пиши всегда с буквой А!', emoji: '🛝'},
  {id: 'ml_12', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ищ_', fullWord: 'ищу', correct: 'у', options: ['у', 'ю'], rule: 'ЧУ–ЩУ пиши всегда с буквой У!', emoji: '🔍'},
  {id: 'ml_61', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'камыш_', fullWord: 'камыши', correct: 'и', options: ['и', 'ы'], rule: 'ЖИ–ШИ пиши всегда с буквой И!', emoji: '🌾'},
  {id: 'ml_62', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ч_йник', fullWord: 'чайник', correct: 'а', options: ['а', 'я'], rule: 'ЧА–ЩА пиши всегда с буквой А!', emoji: '🫖'},
  {id: 'ml_63', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'ч_жой', fullWord: 'чужой', correct: 'у', options: ['у', 'ю'], rule: 'ЧУ–ЩУ пиши всегда с буквой У!', emoji: '🧭'},
  {id: 'ml_64', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'пруж_на', fullWord: 'пружина', correct: 'и', options: ['и', 'ы'], rule: 'ЖИ–ШИ пиши всегда с буквой И!', emoji: '🌀'},
  {id: 'ml_65', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'пищ_', fullWord: 'пища', correct: 'а', options: ['а', 'я'], rule: 'ЧА–ЩА пиши всегда с буквой А!', emoji: '🍲'},
  {id: 'ml_66', mechanic: 'missing-letter', topic: 'жи-ши / ча-ща / чу-щу', displayWord: 'тащ_', fullWord: 'тащу', correct: 'у', options: ['у', 'ю'], rule: 'ЧУ–ЩУ пиши всегда с буквой У!', emoji: '🎒'},

  // Безударные гласные в корне (26)
  {id: 'ml_13', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'л_сной', fullWord: 'лесной', correct: 'е', options: ['е', 'и', 'я'], rule: 'Проверь словом лЕс!', emoji: '🌲'},
  {id: 'ml_14', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'гр_бы', fullWord: 'грибы', correct: 'и', options: ['и', 'е'], rule: 'Проверь словом грИб!', emoji: '🍄'},
  {id: 'ml_15', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'в_да', fullWord: 'вода', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом вОды!', emoji: '💧'},
  {id: 'ml_16', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'тр_ва', fullWord: 'трава', correct: 'а', options: ['а', 'о'], rule: 'Проверь словом трАвы!', emoji: '🌿'},
  {id: 'ml_17', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'с_сна', fullWord: 'сосна', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом сОсны!', emoji: '🌲'},
  {id: 'ml_18', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'з_ма', fullWord: 'зима', correct: 'и', options: ['и', 'е'], rule: 'Проверь словом зИмы!', emoji: '❄️'},
  {id: 'ml_19', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'р_ка', fullWord: 'река', correct: 'е', options: ['е', 'и'], rule: 'Проверь словом рЕки!', emoji: '🌊'},
  {id: 'ml_20', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'зв_зда', fullWord: 'звезда', correct: 'е', options: ['е', 'и', 'я'], rule: 'Проверь словом звЁзды!', emoji: '⭐'},
  {id: 'ml_21', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'стр_ла', fullWord: 'стрела', correct: 'е', options: ['е', 'и'], rule: 'Проверь словом стрЕлы!', emoji: '🏹'},
  {id: 'ml_22', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'к_вёр', fullWord: 'ковёр', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом кОврик!', emoji: '🧶'},
  {id: 'ml_23', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'сл_за', fullWord: 'слеза', correct: 'е', options: ['е', 'и'], rule: 'Проверь словом слЁзы!', emoji: '💎'},
  {id: 'ml_24', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'ст_на', fullWord: 'стена', correct: 'е', options: ['е', 'и'], rule: 'Проверь словом стЕны!', emoji: '🧱'},
  {id: 'ml_25', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'г_ра', fullWord: 'гора', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом гОры!', emoji: '⛰️'},
  {id: 'ml_26', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'п_ляна', fullWord: 'поляна', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом пОле!', emoji: '🌼'},
  {id: 'ml_67', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'д_жди', fullWord: 'дожди', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом дОждь!', emoji: '🌧️'},
  {id: 'ml_68', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'скв_рец', fullWord: 'скворец', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом сквОрушка!', emoji: '🐦'},
  {id: 'ml_69', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'л_сток', fullWord: 'листок', correct: 'и', options: ['и', 'е'], rule: 'Проверь словом лИст!', emoji: '🍃'},
  {id: 'ml_70', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'в_лна', fullWord: 'волна', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом вОлны!', emoji: '🌊'},
  {id: 'ml_71', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'с_ва', fullWord: 'сова', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом сОвы!', emoji: '🦉'},
  {id: 'ml_72', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'гр_за', fullWord: 'гроза', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом грОзы!', emoji: '⛈️'},
  {id: 'ml_73', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'цв_ток', fullWord: 'цветок', correct: 'е', options: ['е', 'и'], rule: 'Проверь словом цвЕт!', emoji: '🌺'},
  {id: 'ml_74', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'см_ла', fullWord: 'смола', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом смОлы!', emoji: '🌲'},
  {id: 'ml_75', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'угр_жать', fullWord: 'угрожать', correct: 'о', options: ['о', 'а'], rule: 'Проверь словом угрОза!', emoji: '⚡'},
  {id: 'ml_76', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'уд_вительный', fullWord: 'удивительный', correct: 'и', options: ['и', 'е'], rule: 'Проверь словом дИво!', emoji: '🪄'},
  {id: 'ml_77', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'прим_рять друзей', fullWord: 'примирять', correct: 'и', options: ['и', 'е'], rule: 'Проверь словом мИр!', emoji: '🤝'},
  {id: 'ml_78', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'безударные гласные', displayWord: 'объ_снить', fullWord: 'объяснить', correct: 'я', options: ['я', 'е', 'и'], rule: 'Проверь словом Ясно!', emoji: '💡'},

  // Парные согласные (18)
  {id: 'ml_27', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'ска_ка', fullWord: 'сказка', correct: 'з', options: ['з', 'с'], rule: 'Проверь: скаЗочка, скаЗывать!', emoji: '📖'},
  {id: 'ml_28', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'ры_ка', fullWord: 'рыбка', correct: 'б', options: ['б', 'п'], rule: 'Проверь словом рыБа!', emoji: '🐠'},
  {id: 'ml_29', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'шу_ка', fullWord: 'шубка', correct: 'б', options: ['б', 'п'], rule: 'Проверь словом шуБа!', emoji: '🧥'},
  {id: 'ml_30', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'ло_ка', fullWord: 'лодка', correct: 'д', options: ['д', 'т'], rule: 'Проверь словом лоДочка!', emoji: '⛵'},
  {id: 'ml_31', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'берё_ка', fullWord: 'берёзка', correct: 'з', options: ['з', 'с'], rule: 'Проверь словом берёЗа!', emoji: '🌿'},
  {id: 'ml_32', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'кру_ка', fullWord: 'кружка', correct: 'ж', options: ['ж', 'ш'], rule: 'Проверь словом круЖечка!', emoji: '☕'},
  {id: 'ml_33', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'ша_ка', fullWord: 'шапка', correct: 'п', options: ['п', 'б'], rule: 'Проверь словом шаПочка!', emoji: '🧢'},
  {id: 'ml_34', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'тра_ка', fullWord: 'травка', correct: 'в', options: ['в', 'ф'], rule: 'Проверь словом траВа!', emoji: '🍀'},
  {id: 'ml_35', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'сне_ки', fullWord: 'снежки', correct: 'ж', options: ['ж', 'ш'], rule: 'Проверь словом снеЖок!', emoji: '☃️'},
  {id: 'ml_36', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'яго_ка', fullWord: 'ягодка', correct: 'д', options: ['д', 'т'], rule: 'Проверь словом ягоДа!', emoji: '🍓'},
  {id: 'ml_79', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'зага_ка', fullWord: 'загадка', correct: 'д', options: ['д', 'т'], rule: 'Проверь словом загаДать!', emoji: '❓'},
  {id: 'ml_80', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'про_ьба', fullWord: 'просьба', correct: 'с', options: ['с', 'з'], difficulty: 'challenge', rule: 'Проверь словом проСить!', emoji: '🙏'},
  {id: 'ml_81', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'рука_чик', fullWord: 'рукавчик', correct: 'в', options: ['в', 'ф'], rule: 'Проверь словом рукаВа!', emoji: '🧥'},
  {id: 'ml_82', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'гря_ка', fullWord: 'грядка', correct: 'д', options: ['д', 'т'], rule: 'Проверь словом гряДа!', emoji: '🥕'},
  {id: 'ml_83', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'улы_ка', fullWord: 'улыбка', correct: 'б', options: ['б', 'п'], rule: 'Проверь словом улыБаться!', emoji: '😊'},
  {id: 'ml_84', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'доро_ка', fullWord: 'дорожка', correct: 'ж', options: ['ж', 'ш'], rule: 'Проверь словом дороЖенька!', emoji: '🛤️'},
  {id: 'ml_85', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'сла_кий', fullWord: 'сладкий', correct: 'д', options: ['д', 'т'], rule: 'Проверь словом слаДок!', emoji: '🍬'},
  {id: 'ml_86', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'парные согласные', displayWord: 'мя_кий', fullWord: 'мягкий', correct: 'г', options: ['г', 'к', 'х'], rule: 'Проверь словом мяГок!', emoji: '🧸'},

  // Непроизносимые согласные (14)
  {id: 'ml_37', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'со_нце', fullWord: 'солнце', correct: 'л', options: ['л', '—'], rule: 'Проверь словом соЛнышко!', emoji: '☀️'},
  {id: 'ml_38', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'сер_це', fullWord: 'сердце', correct: 'д', options: ['д', '—'], rule: 'Проверь словом серДечко!', emoji: '💛'},
  {id: 'ml_39', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'звёз_ный', fullWord: 'звёздный', correct: 'д', options: ['д', '—'], rule: 'Проверь словом звезДа!', emoji: '🌟'},
  {id: 'ml_40', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'радос_ный', fullWord: 'радостный', correct: 'т', options: ['т', '—'], rule: 'Проверь словом радосТь!', emoji: '😊'},
  {id: 'ml_41', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'чес_ный', fullWord: 'честный', correct: 'т', options: ['т', '—'], rule: 'Проверь словом чесТь!', emoji: '🤝'},
  {id: 'ml_42', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'чудес_ный', fullWord: 'чудесный', correct: '—', options: ['т', '—'], rule: 'Нет буквы Т! Проверь: чудеса!', emoji: '✨'},
  {id: 'ml_43', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'вкус_ный', fullWord: 'вкусный', correct: '—', options: ['т', '—'], rule: 'Нет буквы Т! Проверь: вкусы!', emoji: '🧁'},
  {id: 'ml_44', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'праз_ник', fullWord: 'праздник', correct: 'д', options: ['д', '—'], rule: 'Запомни букву Д в слове праздник!', emoji: '🎉'},
  {id: 'ml_87', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'поз_ний', fullWord: 'поздний', correct: 'д', options: ['д', '—'], rule: 'Проверь словом опозДать!', emoji: '🌙'},
  {id: 'ml_88', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'лес_ница', fullWord: 'лестница', correct: 'т', options: ['т', '—'], rule: 'Словарное слово: пиши лесТница!', emoji: '🪜'},
  {id: 'ml_89', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'прекрас_ный', fullWord: 'прекрасный', correct: '—', options: ['т', '—'], rule: 'Нет буквы Т! Проверь: прекрасен!', emoji: '🌺'},
  {id: 'ml_90', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'опас_ный', fullWord: 'опасный', correct: '—', options: ['т', '—'], rule: 'Нет буквы Т! Проверь: опасен!', emoji: '⚠️'},
  {id: 'ml_91', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'счас_ливый', fullWord: 'счастливый', correct: 'т', options: ['т', '—'], rule: 'Проверь словом счасТье!', emoji: '🍀'},
  {id: 'ml_92', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'непроизносимые согласные', displayWord: 'гиган_ский', fullWord: 'гигантский', correct: 'т', options: ['т', '—'], rule: 'Проверь словом гиганТ!', emoji: '🦕'},

  // ЧК-ЧН-ЩН и разделительный Ь (14)
  {id: 'ml_45', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'девоч_ка', fullWord: 'девочка', correct: '—', options: ['—', 'ь'], rule: 'ЧК–ЧН пиши без мягкого знака!', emoji: '👧'},
  {id: 'ml_46', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'ноч_ной', fullWord: 'ночной', correct: '—', options: ['—', 'ь'], rule: 'ЧК–ЧН пиши без мягкого знака!', emoji: '🌙'},
  {id: 'ml_47', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'реч_ка', fullWord: 'речка', correct: '—', options: ['—', 'ь'], rule: 'ЧК–ЧН пиши без мягкого знака!', emoji: '🏞️'},
  {id: 'ml_48', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'помощ_ник', fullWord: 'помощник', correct: '—', options: ['—', 'ь'], rule: 'ЩН пиши без мягкого знака!', emoji: '🦉'},
  {id: 'ml_49', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'белоч_ка', fullWord: 'белочка', correct: '—', options: ['—', 'ь'], rule: 'ЧК–ЧН пиши без мягкого знака!', emoji: '🐿️'},
  {id: 'ml_50', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'цветоч_ный', fullWord: 'цветочный', correct: '—', options: ['—', 'ь'], rule: 'ЧК–ЧН пиши без мягкого знака!', emoji: '🌸'},
  {id: 'ml_93', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'руч_ка', fullWord: 'ручка', correct: '—', options: ['—', 'ь'], rule: 'ЧК–ЧН пиши без мягкого знака!', emoji: '🖊️'},
  {id: 'ml_94', mechanic: 'missing-letter', topic: 'чк-чн-щн', displayWord: 'туч_ка', fullWord: 'тучка', correct: '—', options: ['—', 'ь'], rule: 'ЧК–ЧН пиши без мягкого знака!', emoji: '🌦️'},
  {id: 'ml_95', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'разделительный ь', displayWord: 'друз_я', fullWord: 'друзья', correct: 'ь', options: ['ь', 'ъ', '—'], rule: 'Перед Я в корне пиши разделительный Ь!', emoji: '🤗'},
  {id: 'ml_96', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'разделительный ь', displayWord: 'лист_я', fullWord: 'листья', correct: 'ь', options: ['ь', 'ъ'], rule: 'Разделительный Ь перед Я в корне слова!', emoji: '🍂'},
  {id: 'ml_97', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'разделительный ь', displayWord: 'в_юга', fullWord: 'вьюга', correct: 'ь', options: ['ь', 'ъ'], rule: 'Перед Ю в корне пиши разделительный Ь!', emoji: '🌨️'},
  {id: 'ml_98', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'разделительный ь', displayWord: 'мурав_и', fullWord: 'муравьи', correct: 'ь', options: ['ь', '—'], rule: 'Перед И в корне пиши разделительный Ь!', emoji: '🐜'},
  {id: 'ml_99', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'удвоенные согласные', displayWord: 'а_ея', fullWord: 'аллея', correct: 'лл', options: ['лл', 'л'], rule: 'В слове «аЛЛея» пишется двойная ЛЛ!', emoji: '🌳'},
  {id: 'ml_100', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'удвоенные согласные', displayWord: 'су_ота', fullWord: 'суббота', correct: 'бб', options: ['бб', 'б'], rule: 'В слове «суББота» пишется двойная ББ!', emoji: '📅'},

  // Словарные слова 3 класса (20)
  {id: 'ml_51', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'м_дведь', fullWord: 'медведь', correct: 'е', options: ['е', 'и'], rule: 'Словарное слово: «мёд ведает» — буква Е!', emoji: '🐻'},
  {id: 'ml_52', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'м_локо', fullWord: 'молоко', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «мОлОко»!', emoji: '🥛'},
  {id: 'ml_53', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'с_бака', fullWord: 'собака', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «сОбака»!', emoji: '🐶'},
  {id: 'ml_54', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'к_рова', fullWord: 'корова', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «кОрова»!', emoji: '🐮'},
  {id: 'ml_55', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'в_робей', fullWord: 'воробей', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: «вОрОбей» (ОРО)!', emoji: '🐦'},
  {id: 'ml_56', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'с_рока', fullWord: 'сорока', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: «сОрОка» (ОРО)!', emoji: '🪶'},
  {id: 'ml_57', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'к_пуста', fullWord: 'капуста', correct: 'а', options: ['а', 'о'], rule: 'Словарное слово: пиши «кАпуста»!', emoji: '🥬'},
  {id: 'ml_58', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'м_рковь', fullWord: 'морковь', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «мОрковь»!', emoji: '🥕'},
  {id: 'ml_59', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'уч_ник', fullWord: 'ученик', correct: 'е', options: ['е', 'и'], rule: 'Словарное слово: пиши «учЕник»!', emoji: '🎒'},
  {id: 'ml_60', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'т_традь', fullWord: 'тетрадь', correct: 'е', options: ['е', 'и'], rule: 'Словарное слово: пиши «тЕтрадь»!', emoji: '📓'},
  {id: 'ml_101', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'к_рзина', fullWord: 'корзина', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «кОрзина»!', emoji: '🧺'},
  {id: 'ml_102', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'з_мляника', fullWord: 'земляника', correct: 'е', options: ['е', 'и'], rule: 'От слова «зЕмля» — пиши «зЕмляника»!', emoji: '🍓'},
  {id: 'ml_103', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'ог_род', fullWord: 'огород', correct: 'о', options: ['о', 'а'], rule: 'Запомни три О: «ОгОрОд»!', emoji: '🌱'},
  {id: 'ml_104', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'к_стюм', fullWord: 'костюм', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «кОстюм»!', emoji: '🧥'},
  {id: 'ml_105', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'р_кета', fullWord: 'ракета', correct: 'а', options: ['а', 'о'], rule: 'Словарное слово: пиши «рАкета»!', emoji: '🚀'},
  {id: 'ml_106', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'к_рабль', fullWord: 'корабль', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «кОрабль»!', emoji: '🚢'},
  {id: 'ml_107', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'п_года', fullWord: 'погода', correct: 'о', options: ['о', 'а'], rule: 'Словарное слово: пиши «пОгода»!', emoji: '🌤️'},
  {id: 'ml_108', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'о/ё после шипящих', displayWord: 'ж_лтый', fullWord: 'жёлтый', correct: 'ё', options: ['ё', 'о'], rule: 'Проверь словом «жЕлтеть» — буква Ё!', emoji: '💛'},
  {id: 'ml_109', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'о/ё после шипящих', displayWord: 'ш_рох', fullWord: 'шорох', correct: 'о', options: ['о', 'ё'], rule: 'Слово-исключение: «шОрох» пиши с О!', emoji: '🍂'},
  {id: 'ml_110', difficulty: 'challenge', mechanic: 'missing-letter', topic: 'словарные слова', displayWord: 'календ_рь', fullWord: 'календарь', correct: 'а', options: ['а', 'о'], rule: 'Словарное слово: пиши «календАрь»!', emoji: '🗓️'},
];

// 2. «Сыщик Ошибок» — 75 sets of 3 cards (1 typo to spot)
const FIND_ERROR_TASKS: FindErrorTask[] = [
  {id: 'fe_01', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['малоко', 'корова', 'дорога'], wrongIndex: 0, correctedWord: 'молоко', rule: 'Словарное слово пишется с О: «мОлОко»!', emoji: '🥛'},
  {id: 'fe_02', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['цветочек', 'листочька', 'звёздочка'], wrongIndex: 1, correctedWord: 'листочка', rule: 'ЧК–ЧН пиши без мягкого знака: «листочка»!', emoji: '🍂'},
  {id: 'fe_03', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['лыжи', 'шышка', 'малыши'], wrongIndex: 1, correctedWord: 'шишка', rule: 'ЖИ–ШИ пиши с буквой И: «шИшка»!', emoji: '🌲'},
  {id: 'fe_04', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['сабака', 'лисица', 'заяц'], wrongIndex: 0, correctedWord: 'собака', rule: 'Словарное слово: пиши «сОбака»!', emoji: '🐶'},
  {id: 'fe_05', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['чашка', 'роща', 'чюдо'], wrongIndex: 2, correctedWord: 'чудо', rule: 'ЧУ–ЩУ пиши с буквой У: «чУдо»!', emoji: '✨'},
  {id: 'fe_06', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['белочка', 'бабочка', 'девочька'], wrongIndex: 2, correctedWord: 'девочка', rule: 'ЧК пишется без мягкого знака: «девочка»!', emoji: '👧'},
  {id: 'fe_07', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['сонце', 'сердце', 'праздник'], wrongIndex: 0, correctedWord: 'солнце', rule: 'Проверь словом «соЛнышко» — пишем «соЛнце»!', emoji: '☀️'},
  {id: 'fe_08', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['рыбка', 'шубка', 'скаска'], wrongIndex: 2, correctedWord: 'сказка', rule: 'Проверь словом «скаЗочка» — буква З!', emoji: '📖'},
  {id: 'fe_09', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['воробей', 'варона', 'сорока'], wrongIndex: 1, correctedWord: 'ворона', rule: 'Запомни сочетание ОРО: «вОрОна»!', emoji: '🐦'},
  {id: 'fe_10', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['щявель', 'чаща', 'свеча'], wrongIndex: 0, correctedWord: 'щавель', rule: 'ЧА–ЩА пиши с буквой А: «щАвель»!', emoji: '🌿'},
  {id: 'fe_11', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['капуста', 'марковь', 'огород'], wrongIndex: 1, correctedWord: 'морковь', rule: 'Словарное слово: пиши «мОрковь»!', emoji: '🥕'},
  {id: 'fe_12', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['ягода', 'яблоко', 'берёса'], wrongIndex: 2, correctedWord: 'берёза', rule: 'Словарное слово: пиши «берёЗа»!', emoji: '🌳'},
  {id: 'fe_13', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['жираф', 'жызнь', 'пружина'], wrongIndex: 1, correctedWord: 'жизнь', rule: 'ЖИ–ШИ пиши с буквой И: «жИзнь»!', emoji: '🌱'},
  {id: 'fe_14', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['тучя', 'чайник', 'площадь'], wrongIndex: 0, correctedWord: 'туча', rule: 'ЧА–ЩА пиши с буквой А: «тучА»!', emoji: '☁️'},
  {id: 'fe_15', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['щука', 'чучело', 'щюпальца'], wrongIndex: 2, correctedWord: 'щупальца', rule: 'ЧУ–ЩУ пиши с буквой У: «щУпальца»!', emoji: '🐙'},
  {id: 'fe_16', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['лисной', 'грибной', 'водяной'], wrongIndex: 0, correctedWord: 'лесной', rule: 'Проверь словом «лЕс» — «лЕсной»!', emoji: '🌲'},
  {id: 'fe_17', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['лотка', 'ягодка', 'шубка'], wrongIndex: 0, correctedWord: 'лодка', rule: 'Проверь словом «лоДочка» — буква Д!', emoji: '⛵'},
  {id: 'fe_18', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['титрадь', 'пенал', 'учитель'], wrongIndex: 0, correctedWord: 'тетрадь', rule: 'Словарное слово: пиши «тЕтрадь»!', emoji: '📓'},
  {id: 'fe_19', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['помощь', 'помощьник', 'хищник'], wrongIndex: 1, correctedWord: 'помощник', rule: 'ЩН пиши без мягкого знака: «помощник»!', emoji: '🦉'},
  {id: 'fe_20', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['грустный', 'чесный', 'устный'], wrongIndex: 1, correctedWord: 'честный', rule: 'Проверь словом «чесТь» — пишем «чесТный»!', emoji: '🤝'},
  {id: 'fe_21', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['вкусный', 'чудестный', 'опасный'], wrongIndex: 1, correctedWord: 'чудесный', rule: 'Нет буквы Т! Проверь: «чудеса»!', emoji: '✨'},
  {id: 'fe_22', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['речька', 'печка', 'тучка'], wrongIndex: 0, correctedWord: 'речка', rule: 'ЧК пишется без мягкого знака!', emoji: '🏞️'},
  {id: 'fe_23', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['мидведь', 'петух', 'снегирь'], wrongIndex: 0, correctedWord: 'медведь', rule: 'Словарное слово: пиши «мЕдведь»!', emoji: '🐻'},
  {id: 'fe_24', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['зема', 'весна', 'осень'], wrongIndex: 0, correctedWord: 'зима', rule: 'Проверь словом «зИмы» — «зИма»!', emoji: '❄️'},
  {id: 'fe_25', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['долина', 'паляна', 'тропинка'], wrongIndex: 1, correctedWord: 'поляна', rule: 'Проверь словом «пОле» — «пОляна»!', emoji: '🌼'},
  {id: 'fe_26', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['крушка', 'пирожки', 'дорожка'], wrongIndex: 0, correctedWord: 'кружка', rule: 'Проверь словом «круЖечка» — буква Ж!', emoji: '☕'},
  {id: 'fe_27', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['карандаш', 'картина', 'кастюм'], wrongIndex: 2, correctedWord: 'костюм', rule: 'Словарное слово: пиши «кОстюм»!', emoji: '👗'},
  {id: 'fe_28', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['мароз', 'метель', 'сугроб'], wrongIndex: 0, correctedWord: 'мороз', rule: 'Запомни ОРО: «мОрОз»!', emoji: '🥶'},
  {id: 'fe_29', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['аблако', 'туман', 'ветер'], wrongIndex: 0, correctedWord: 'облако', rule: 'Словарное слово: пиши «Облако»!', emoji: '☁️'},
  {id: 'fe_30', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['ракета', 'карабль', 'самолёт'], wrongIndex: 1, correctedWord: 'корабль', rule: 'Словарное слово: пиши «кОрабль»!', emoji: '🚢'},
  {id: 'fe_31', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['серце', 'лестница', 'солнце'], wrongIndex: 0, correctedWord: 'сердце', rule: 'Проверь словом «серДечко» — буква Д!', emoji: '💛'},
  {id: 'fe_32', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['рисунак', 'краски', 'альбом'], wrongIndex: 0, correctedWord: 'рисунок', rule: 'Пишется «рисунОк» с буквой О!', emoji: '🎨'},
  {id: 'fe_33', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['заец', 'волк', 'олень'], wrongIndex: 0, correctedWord: 'заяц', rule: 'Словарное слово: пиши «заЯц»!', emoji: '🐰'},
  {id: 'fe_34', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['агурец', 'помидор', 'горох'], wrongIndex: 0, correctedWord: 'огурец', rule: 'Словарное слово: пиши «Огурец»!', emoji: '🥒'},
  {id: 'fe_35', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['пальто', 'сапоги', 'валинки'], wrongIndex: 2, correctedWord: 'валенки', rule: 'Пишется с буквой Е: «валЕнки»!', emoji: '👢'},
  {id: 'fe_36', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['пагода', 'гроза', 'радуга'], wrongIndex: 0, correctedWord: 'погода', rule: 'Словарное слово: пиши «пОгода»!', emoji: '🌈'},
  {id: 'fe_37', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['неделя', 'месиц', 'вторник'], wrongIndex: 1, correctedWord: 'месяц', rule: 'Словарное слово: пиши «месЯц»!', emoji: '📅'},
  {id: 'fe_38', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['субота', 'четверг', 'пятница'], wrongIndex: 0, correctedWord: 'суббота', rule: 'Пишется удвоенная ББ: «суББота»!', emoji: '🗓️'},
  {id: 'fe_39', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['класс', 'алея', 'группа'], wrongIndex: 1, correctedWord: 'аллея', rule: 'Пишется удвоенная ЛЛ: «аЛЛея»!', emoji: '🌳'},
  {id: 'fe_40', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['колекция', 'аккуратно', 'хоккей'], wrongIndex: 0, correctedWord: 'коллекция', rule: 'Пишется удвоенная ЛЛ: «коЛЛекция»!', emoji: '💎'},
  {id: 'fe_41', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['деревня', 'квартира', 'камната'], wrongIndex: 2, correctedWord: 'комната', rule: 'Словарное слово: пиши «кОмната»!', emoji: '🛏️'},
  {id: 'fe_42', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['тарелка', 'ложка', 'вилька'], wrongIndex: 2, correctedWord: 'вилка', rule: 'В слове «вилка» нет мягкого знака!', emoji: '🍴'},
  {id: 'fe_43', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['звезда', 'камета', 'планета'], wrongIndex: 1, correctedWord: 'комета', rule: 'Словарное слово: пиши «кОмета»!', emoji: '☄️'},
  {id: 'fe_44', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['шапка', 'варешка', 'шарфик'], wrongIndex: 1, correctedWord: 'варежка', rule: 'Проверь словом «вареЖечка» — буква Ж!', emoji: '🧤'},
  {id: 'fe_45', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['счастливый', 'звёздный', 'прекрастный'], wrongIndex: 2, correctedWord: 'прекрасный', rule: 'Нет буквы Т! Проверь: «прекрасен»!', emoji: '🌟'},
  {id: 'fe_46', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['трамвай', 'афтобус', 'метро'], wrongIndex: 1, correctedWord: 'автобус', rule: 'Пиши с буквой В: «аВтобус»!', emoji: '🚌'},
  {id: 'fe_47', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['арбуз', 'дыня', 'яблако'], wrongIndex: 2, correctedWord: 'яблоко', rule: 'Словарное слово: пиши «яблОко»!', emoji: '🍎'},
  {id: 'fe_48', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['партфель', 'книга', 'дневник'], wrongIndex: 0, correctedWord: 'портфель', rule: 'Словарное слово: пиши «пОртфель»!', emoji: '🎒'},
  {id: 'fe_49', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['питух', 'курица', 'цыплёнок'], wrongIndex: 0, correctedWord: 'петух', rule: 'Словарное слово: пиши «пЕтух»!', emoji: '🐓'},
  {id: 'fe_50', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['синица', 'снегирь', 'свирестель'], wrongIndex: 2, correctedWord: 'свиристель', rule: 'Пиши букву И: «свирИстель»!', emoji: '🐦'},
  {id: 'fe_51', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['лесница', 'крыльцо', 'ступенька'], wrongIndex: 0, correctedWord: 'лестница', rule: 'Непроизносимая Т: пиши «лесТница»!', emoji: '🪜'},
  {id: 'fe_52', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['здраствуй', 'спасибо', 'привет'], wrongIndex: 0, correctedWord: 'здравствуй', rule: 'Проверочное слово «здраВие» — пиши В!', emoji: '👋'},
  {id: 'fe_53', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['ручьи', 'воробьи', 'друзя'], wrongIndex: 2, correctedWord: 'друзья', rule: 'Нужен разделительный Ь: «друзЬя»!', emoji: '🤝'},
  {id: 'fe_54', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['вьетнамка', 'вьюга', 'вюнок'], wrongIndex: 2, correctedWord: 'вьюнок', rule: 'Нужен разделительный Ь: «вЬюнок»!', emoji: '🌸'},
  {id: 'fe_55', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['снегири', 'голуби', 'снежинька'], wrongIndex: 2, correctedWord: 'снежинка', rule: 'НК пиши без мягкого знака: «снежинка»!', emoji: '❄️'},
  {id: 'fe_56', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['кастёр', 'палатка', 'рюкзак'], wrongIndex: 0, correctedWord: 'костёр', rule: 'Словарное слово: пиши «кОстёр»!', emoji: '🔥'},
  {id: 'fe_57', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['сирень', 'ландыш', 'ромашъка'], wrongIndex: 2, correctedWord: 'ромашка', rule: 'ШК пиши без твёрдого знака: «ромашка»!', emoji: '🌼'},
  {id: 'fe_58', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['гитара', 'пионино', 'скрипка'], wrongIndex: 1, correctedWord: 'пианино', rule: 'Словарное слово: пиши «пиАнино»!', emoji: '🎹'},
  {id: 'fe_59', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['шоколад', 'мороженое', 'карамел'], wrongIndex: 2, correctedWord: 'карамель', rule: 'В конце нужен мягкий знак: «карамелЬ»!', emoji: '🍬'},
  {id: 'fe_60', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['корзина', 'лукошко', 'видро'], wrongIndex: 2, correctedWord: 'ведро', rule: 'Проверь словом «вЁдра» — буква Е!', emoji: '🪣'},
  {id: 'fe_61', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['тролейбус', 'вокзал', 'перрон'], wrongIndex: 0, correctedWord: 'троллейбус', rule: 'Удвоенная ЛЛ: «троЛЛейбус»!', emoji: '🚎'},
  {id: 'fe_62', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['жужжит', 'дрожжит', 'звенит'], wrongIndex: 1, correctedWord: 'дрожит', rule: 'В слове «дрожит» одна буква Ж!', emoji: '🐝'},
  {id: 'fe_63', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['перон', 'шоссе', 'тоннель'], wrongIndex: 0, correctedWord: 'перрон', rule: 'Удвоенная РР: «пеРРон»!', emoji: '🚉'},
  {id: 'fe_64', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['русский', 'класный', 'ранний'], wrongIndex: 1, correctedWord: 'классный', rule: 'Удвоенная СС от «клаСС»!', emoji: '🏫'},
  {id: 'fe_65', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['чащя', 'пища', 'роща'], wrongIndex: 0, correctedWord: 'чаща', rule: 'ЧА–ЩА пиши всегда с А: «чащА»!', emoji: '🌲'},
  {id: 'fe_66', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['чулан', 'чюлок', 'щука'], wrongIndex: 1, correctedWord: 'чулок', rule: 'ЧУ–ЩУ пиши всегда с У: «чУлок»!', emoji: '🧦'},
  {id: 'fe_67', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['мыши', 'камышы', 'стрижи'], wrongIndex: 1, correctedWord: 'камыши', rule: 'ЖИ–ШИ пиши с И: «камышИ»!', emoji: '🌾'},
  {id: 'fe_68', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['картошка', 'памидор', 'фасоль'], wrongIndex: 1, correctedWord: 'помидор', rule: 'Словарное слово: пиши «пОмидор»!', emoji: '🍅'},
  {id: 'fe_69', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['завтрак', 'ужен', 'полдник'], wrongIndex: 1, correctedWord: 'ужин', rule: 'ЖИ–ШИ пиши с буквой И: «ужИн»!', emoji: '🍽️'},
  {id: 'fe_70', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['библиотека', 'музей', 'тиатр'], wrongIndex: 2, correctedWord: 'театр', rule: 'Словарное слово: пиши «тЕатр»!', emoji: '🎭'},
  {id: 'fe_71', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['празник', 'опасный', 'прекрасный'], wrongIndex: 0, correctedWord: 'праздник', rule: 'Запомни непроизносимую Д: «празДник»!', emoji: '🎉'},
  {id: 'fe_72', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['муравьи', 'листя', 'соловьи'], wrongIndex: 1, correctedWord: 'листья', rule: 'Нужен разделительный Ь: «листЬя»!', emoji: '🍂'},
  {id: 'fe_73', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['гаризонт', 'путешествие', 'компас'], wrongIndex: 0, correctedWord: 'горизонт', rule: 'Словарное слово: пиши «гОризонт»!', emoji: '🧭'},
  {id: 'fe_74', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['шорох', 'крыжовник', 'шопот'], wrongIndex: 2, correctedWord: 'шёпот', rule: 'Проверь словом «шЕпчет» — пиши Ё: «шЁпот»!', emoji: '🤫'},
  {id: 'fe_75', difficulty: 'challenge', mechanic: 'find-error', topic: 'сыщик ошибок', cards: ['болото', 'равнина', 'далина'], wrongIndex: 2, correctedWord: 'долина', rule: 'Проверь словом «дОл» — пишем «дОлина»!', emoji: '🏞️'},
];

// 3. «Собери Слово» — 70 syllable / chunk assembly puzzles
const BUILD_WORD_TASKS: BuildWordTask[] = [
  {id: 'bw_01', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КОРЗИНКА', parts: ['КОР', 'ЗИН', 'КА'], clue: 'Туда кладут ягоды и грибы', emoji: '🧺', rule: 'КОР-ЗИН-КА — три ровных слога!'},
  {id: 'bw_02', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'БАБОЧКА', parts: ['БА', 'БОЧ', 'КА'], clue: 'Порхает над летней поляной', emoji: '🦋', rule: 'БА-БОЧ-КА — без мягкого знака в ЧК!'},
  {id: 'bw_03', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'МОЛОКО', parts: ['МО', 'ЛО', 'КО'], clue: 'Белый тёплый напиток', emoji: '🥛', rule: 'МО-ЛО-КО — три буквы О!'},
  {id: 'bw_04', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'РОМАШКА', parts: ['РО', 'МАШ', 'КА'], clue: 'Цветок с жёлтой серединкой', emoji: '🌼', rule: 'РО-МАШ-КА — через О в первом слоге!'},
  {id: 'bw_05', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СОЛОВЕЙ', parts: ['СО', 'ЛО', 'ВЕЙ'], clue: 'Звонкий лесной певец', emoji: '🐦', rule: 'СО-ЛО-ВЕЙ — сочетание ОЛО!'},
  {id: 'bw_06', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ВОРОБЕЙ', parts: ['ВО', 'РО', 'БЕЙ'], clue: 'Маленькая шустрая птичка', emoji: '🪶', rule: 'ВО-РО-БЕЙ — сочетание ОРО!'},
  {id: 'bw_07', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЗЕМЛЯНИКА', parts: ['ЗЕМ', 'ЛЯ', 'НИ', 'КА'], clue: 'Сладкая красная ягодка в лесу', emoji: '🍓', rule: 'ЗЕМ-ЛЯ-НИ-КА — от слова «земля»!'},
  {id: 'bw_08', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КАРАНДАШ', parts: ['КА', 'РАН', 'ДАШ'], clue: 'Им рисуют в альбоме', emoji: '✏️', rule: 'КА-РАН-ДАШ — с двумя А!'},
  {id: 'bw_09', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СНЕЖИНКА', parts: ['СНЕ', 'ЖИН', 'КА'], clue: 'Падает зимой с неба', emoji: '❄️', rule: 'СНЕ-ЖИН-КА — ЖИ пиши с И!'},
  {id: 'bw_10', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЛИСИЧКА', parts: ['ЛИ', 'СИЧ', 'КА'], clue: 'Рыжая хитрая подружка', emoji: '🦊', rule: 'ЛИ-СИЧ-КА — ЧК без мягкого знака!'},
  {id: 'bw_11', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'БЕЛОЧКА', parts: ['БЕ', 'ЛОЧ', 'КА'], clue: 'Прыгает по веткам за орехами', emoji: '🐿️', rule: 'БЕ-ЛОЧ-КА — ЧК без мягкого знака!'},
  {id: 'bw_12', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПОДРУЖКА', parts: ['ПО', 'ДРУЖ', 'КА'], clue: 'С ней весело играть вместе', emoji: '👯', rule: 'ПО-ДРУЖ-КА — проверь: подруЖечка!'},
  {id: 'bw_13', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КОРОЛЕВА', parts: ['КО', 'РО', 'ЛЕ', 'ВА'], clue: 'Живёт в замке в короне', emoji: '👑', rule: 'КО-РО-ЛЕ-ВА — сочетание ОРО!'},
  {id: 'bw_14', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КЛЮКВА', parts: ['КЛЮК', 'ВА'], clue: 'Кислая лесная ягода', emoji: '🫐', rule: 'КЛЮК-ВА — два слога!'},
  {id: 'bw_15', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'РАДУГА', parts: ['РА', 'ДУ', 'ГА'], clue: 'Семь цветов после дождика', emoji: '🌈', rule: 'РА-ДУ-ГА — яркая дуга!'},
  {id: 'bw_16', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ФОНАРИК', parts: ['ФО', 'НА', 'РИК'], clue: 'Светит в тёмном лесу', emoji: '🔦', rule: 'ФО-НА-РИК — запоминай букву О!'},
  {id: 'bw_17', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЗВЁЗДОЧКА', parts: ['ЗВЁЗ', 'ДОЧ', 'КА'], clue: 'Мерцает на ночном небе', emoji: '⭐', rule: 'ЗВЁЗ-ДОЧ-КА — без Ь в ЧК!'},
  {id: 'bw_18', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КАПУСТА', parts: ['КА', 'ПУС', 'ТА'], clue: 'Хрустящий зелёный овощ', emoji: '🥬', rule: 'КА-ПУС-ТА — словарное слово!'},
  {id: 'bw_19', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'МОРКОВКА', parts: ['МОР', 'КОВ', 'КА'], clue: 'Любимое угощение зайки', emoji: '🥕', rule: 'МОР-КОВ-КА — через О!'},
  {id: 'bw_20', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ОДУВАНЧИК', parts: ['О', 'ДУ', 'ВАН', 'ЧИК'], clue: 'Пушистый белый шарик на лугу', emoji: '🌼', rule: 'О-ДУ-ВАН-ЧИК — четыре слога!'},
  {id: 'bw_21', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ТЕТРАДКА', parts: ['ТЕТ', 'РАД', 'КА'], clue: 'Линейка и клеточки внутри', emoji: '📓', rule: 'ТЕТ-РАД-КА — проверь: тетраДочка!'},
  {id: 'bw_22', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'МЕДВЕЖОНОК', parts: ['МЕД', 'ВЕ', 'ЖО', 'НОК'], clue: 'Маленький любитель мёда', emoji: '🐻', rule: 'МЕД-ВЕ-ЖО-НОК — под ударением О!'},
  {id: 'bw_23', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КУЗНЕЧИК', parts: ['КУЗ', 'НЕ', 'ЧИК'], clue: 'Зелёный прыгун в траве', emoji: '🦗', rule: 'КУЗ-НЕ-ЧИК — три слога!'},
  {id: 'bw_24', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЯБЛОЧКО', parts: ['ЯБ', 'ЛОЧ', 'КО'], clue: 'Спелый плод на ветке', emoji: '🍎', rule: 'ЯБ-ЛОЧ-КО — без мягкого знака в ЧК!'},
  {id: 'bw_25', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПОДУШКА', parts: ['ПО', 'ДУШ', 'КА'], clue: 'Мягкая спутница сладких снов', emoji: '🛏️', rule: 'ПО-ДУШ-КА — через О!'},
  {id: 'bw_26', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ВАРЕЖКА', parts: ['ВА', 'РЕЖ', 'КА'], clue: 'Греет ладошки зимой', emoji: '🧤', rule: 'ВА-РЕЖ-КА — проверь: вареЖечка!'},
  {id: 'bw_27', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ОГОРОДИК', parts: ['О', 'ГО', 'РО', 'ДИК'], clue: 'Грядки с овощами', emoji: '🌱', rule: 'О-ГО-РО-ДИК — сочетание ОРО!'},
  {id: 'bw_28', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'САМОЛЁТ', parts: ['СА', 'МО', 'ЛЁТ'], clue: 'Летит выше облаков', emoji: '✈️', rule: 'СА-МО-ЛЁТ — соединительная гласная О!'},
  {id: 'bw_29', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КОРАБЛИК', parts: ['КО', 'РАБ', 'ЛИК'], clue: 'Плывёт по ручейку', emoji: '⛵', rule: 'КО-РАБ-ЛИК — словарное слово «корабль»!'},
  {id: 'bw_30', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ОЗЕРО', parts: ['О', 'ЗЕ', 'РО'], clue: 'Тихая вода посреди леса', emoji: '🏞️', rule: 'О-ЗЕ-РО — проверь: озЁра!'},
  {id: 'bw_31', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СКАЗКА', parts: ['СКА', 'ЗКА'], clue: 'Волшебная история на ночь', emoji: '📖', rule: 'СКА-ЗКА — проверь: скаЗочка!'},
  {id: 'bw_32', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ШИПОВНИК', parts: ['ШИ', 'ПОВ', 'НИК'], clue: 'Куст с полезными ягодами', emoji: '🌹', rule: 'ШИ-ПОВ-НИК — ЖИ–ШИ пиши с И!'},
  {id: 'bw_33', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЧЕРНИКА', parts: ['ЧЕР', 'НИ', 'КА'], clue: 'Тёмно-синяя лесная ягода', emoji: '🫐', rule: 'ЧЕР-НИ-КА — от слова «чёрный»!'},
  {id: 'bw_34', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СОВЁНОК', parts: ['СО', 'ВЁ', 'НОК'], clue: 'Маленький ученик Мудрой Совы', emoji: '🦉', rule: 'СО-ВЁ-НОК — проверь: сОвы!'},
  {id: 'bw_35', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КОЛОБОК', parts: ['КО', 'ЛО', 'БОК'], clue: 'Румяный герой из сказки', emoji: '🥐', rule: 'КО-ЛО-БОК — сочетание ОЛО!'},
  {id: 'bw_36', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'БЕРЁЗКА', parts: ['БЕ', 'РЁЗ', 'КА'], clue: 'Белоствольное деревце', emoji: '🌿', rule: 'БЕ-РЁЗ-КА — проверь: берёЗа!'},
  {id: 'bw_37', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ОЛЕНИ', parts: ['О', 'ЛЕ', 'НИ'], clue: 'Благородные жители леса', emoji: '🦌', rule: 'О-ЛЕ-НИ — через О!'},
  {id: 'bw_38', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПЕРЧАТКА', parts: ['ПЕР', 'ЧАТ', 'КА'], clue: 'На каждый пальчик свой домик', emoji: '🧤', rule: 'ПЕР-ЧАТ-КА — ЧА пиши с А!'},
  {id: 'bw_39', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПИРОЖОК', parts: ['ПИ', 'РО', 'ЖОК'], clue: 'Вкусная выпечка из печки', emoji: '🥧', rule: 'ПИ-РО-ЖОК — три слога!'},
  {id: 'bw_40', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КНИЖЕЧКА', parts: ['КНИ', 'ЖЕЧ', 'КА'], clue: 'Маленький сборник стихов', emoji: '📚', rule: 'КНИ-ЖЕЧ-КА — без Ь в ЧК!'},
  {id: 'bw_41', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПОДСНЕЖНИК', parts: ['ПОД', 'СНЕЖ', 'НИК'], clue: 'Первый весенний цветок из-под снега', emoji: '🌱', rule: 'ПОД-СНЕЖ-НИК — приставка ПОД-!'},
  {id: 'bw_42', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СКВОРЕЧНИК', parts: ['СКВО', 'РЕЧ', 'НИК'], clue: 'Деревянный домик для птиц', emoji: '🏡', rule: 'СКВО-РЕЧ-НИК — проверь: сквОрушка, ЧН без Ь!'},
  {id: 'bw_43', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПУТЕШЕСТВИЕ', parts: ['ПУ', 'ТЕ', 'ШЕСТ', 'ВИЕ'], clue: 'Дальняя дорога к приключениям', emoji: '🧭', rule: 'ПУ-ТЕ-ШЕСТ-ВИЕ — соединительная Е!'},
  {id: 'bw_44', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'КОЛОКОЛЬЧИК', parts: ['КО', 'ЛО', 'КОЛЬ', 'ЧИК'], clue: 'Звенит на лугу синим цветком', emoji: '🔔', rule: 'КО-ЛО-КОЛЬ-ЧИК — сочетание ОЛО!'},
  {id: 'bw_45', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПОДСОЛНУХ', parts: ['ПОД', 'СОЛ', 'НУХ'], clue: 'Тянет жёлтую шляпку к солнцу', emoji: '🌻', rule: 'ПОД-СОЛ-НУХ — с буквой Л от «солнце»!'},
  {id: 'bw_46', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЛИСТОПАД', parts: ['ЛИС', 'ТО', 'ПАД'], clue: 'Осенний танец жёлтых листьев', emoji: '🍂', rule: 'ЛИС-ТО-ПАД — соединительная гласная О!'},
  {id: 'bw_47', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СТРЕКОЗА', parts: ['СТРЕ', 'КО', 'ЗА'], clue: 'Прозрачные крылышки над прудом', emoji: '🪰', rule: 'СТРЕ-КО-ЗА — через Е и О!'},
  {id: 'bw_48', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'МУРАВЕЙНИК', parts: ['МУ', 'РА', 'ВЕЙ', 'НИК'], clue: 'Большой дом трудолюбивых муравьёв', emoji: '🐜', rule: 'МУ-РА-ВЕЙ-НИК — от слова «муравей»!'},
  {id: 'bw_49', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ВОЛШЕБНИЦА', parts: ['ВОЛ', 'ШЕБ', 'НИ', 'ЦА'], clue: 'Творит добрые чудеса', emoji: '🪄', rule: 'ВОЛ-ШЕБ-НИ-ЦА — через О!'},
  {id: 'bw_50', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПЕРЕМЕНА', parts: ['ПЕ', 'РЕ', 'МЕ', 'НА'], clue: 'Весёлый отдых между уроками', emoji: '🔔', rule: 'ПЕ-РЕ-МЕ-НА — приставка ПЕРЕ-!'},
  {id: 'bw_51', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'АКВАРИУМ', parts: ['АК', 'ВА', 'РИ', 'УМ'], clue: 'Стеклянный домик для рыбок', emoji: '🐠', rule: 'АК-ВА-РИ-УМ — четыре слога!'},
  {id: 'bw_52', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ТЕЛЕСКОП', parts: ['ТЕ', 'ЛЕ', 'СКОП'], clue: 'Помогает разглядеть далёкие звёзды', emoji: '🔭', rule: 'ТЕ-ЛЕ-СКОП — три слога!'},
  {id: 'bw_53', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПРИКЛЮЧЕНИЕ', parts: ['ПРИ', 'КЛЮ', 'ЧЕ', 'НИЕ'], clue: 'Захватывающее событие в парке', emoji: '🗺️', rule: 'ПРИ-КЛЮ-ЧЕ-НИЕ — четыре слога!'},
  {id: 'bw_54', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СВЕТОФОР', parts: ['СВЕ', 'ТО', 'ФОР'], clue: 'Подмигивает красным и зелёным', emoji: '🚦', rule: 'СВЕ-ТО-ФОР — ударение на О!'},
  {id: 'bw_55', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СНЕГОВИК', parts: ['СНЕ', 'ГО', 'ВИК'], clue: 'Зимний дружок с морковкой-носом', emoji: '⛄', rule: 'СНЕ-ГО-ВИК — проверь: снЕг!'},
  {id: 'bw_56', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ГИРЛЯНДА', parts: ['ГИР', 'ЛЯН', 'ДА'], clue: 'Светится огоньками на ёлке', emoji: '🏮', rule: 'ГИР-ЛЯН-ДА — пишется с буквой И!'},
  {id: 'bw_57', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'МАНДАРИН', parts: ['МАН', 'ДА', 'РИН'], clue: 'Ароматный оранжевый цитрус', emoji: '🍊', rule: 'МАН-ДА-РИН — новогодний плод!'},
  {id: 'bw_58', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'САМОВАР', parts: ['СА', 'МО', 'ВАР'], clue: 'Кипятит воду для душистого чая', emoji: '🫖', rule: 'СА-МО-ВАР — соединительная О!'},
  {id: 'bw_59', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ШОКОЛАДКА', parts: ['ШО', 'КО', 'ЛАД', 'КА'], clue: 'Сладкая плитка к чаю', emoji: '🍫', rule: 'ШО-КО-ЛАД-КА — проверь: шоколаДочка!'},
  {id: 'bw_60', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЗЕРКАЛЬЦЕ', parts: ['ЗЕР', 'КАЛЬ', 'ЦЕ'], clue: 'Отражает улыбку принцессы', emoji: '🪞', rule: 'ЗЕР-КАЛЬ-ЦЕ — с мягким знаком после Л!'},
  {id: 'bw_61', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПРАЗДНИЧНЫЙ', parts: ['ПРАЗД', 'НИЧ', 'НЫЙ'], clue: 'Нарядный день с подарками', emoji: '🎁', rule: 'ПРАЗД-НИЧ-НЫЙ — с непроизносимой Д!'},
  {id: 'bw_62', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЧЕРЕПАХА', parts: ['ЧЕ', 'РЕ', 'ПА', 'ХА'], clue: 'Несёт уютный панцирь на спинке', emoji: '🐢', rule: 'ЧЕ-РЕ-ПА-ХА — сочетание ЕРЕ!'},
  {id: 'bw_63', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'БАРАБАН', parts: ['БА', 'РА', 'БАН'], clue: 'Громко отбивает ритм марша', emoji: '🥁', rule: 'БА-РА-БАН — три буквы А!'},
  {id: 'bw_64', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЗАЙЧОНОК', parts: ['ЗАЙ', 'ЧО', 'НОК'], clue: 'Длинноухий малыш под кустом', emoji: '🐰', rule: 'ЗАЙ-ЧО-НОК — под ударением О после Ч!'},
  {id: 'bw_65', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЛИСЁНОК', parts: ['ЛИ', 'СЁ', 'НОК'], clue: 'Пушистый рыжий хитрец', emoji: '🦊', rule: 'ЛИ-СЁ-НОК — проверь: лИс!'},
  {id: 'bw_66', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ПАУТИНКА', parts: ['ПА', 'У', 'ТИН', 'КА'], clue: 'Тонкая серебряная ниточка паучка', emoji: '🕸️', rule: 'ПА-У-ТИН-КА — четыре слога!'},
  {id: 'bw_67', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ГОВОРЛИВЫЙ', parts: ['ГО', 'ВОР', 'ЛИ', 'ВЫЙ'], clue: 'Любит много болтать и щебетать', emoji: '🦜', rule: 'ГО-ВОР-ЛИ-ВЫЙ — проверь: гОвор, разговОр!'},
  {id: 'bw_68', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'ЗВЕЗДОПАД', parts: ['ЗВЕЗ', 'ДО', 'ПАД'], clue: 'Волшебная ночь падающих звёзд', emoji: '🌠', rule: 'ЗВЕЗ-ДО-ПАД — соединительная О!'},
  {id: 'bw_69', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'РУКАВИЧКА', parts: ['РУ', 'КА', 'ВИЧ', 'КА'], clue: 'Тёплая зимняя варежка из сказки', emoji: '🧤', rule: 'РУ-КА-ВИЧ-КА — ЧК без мягкого знака!'},
  {id: 'bw_70', difficulty: 'challenge', mechanic: 'build-word', topic: 'слоги и слова', targetWord: 'СЕРЕБРИСТЫЙ', parts: ['СЕ', 'РЕБ', 'РИС', 'ТЫЙ'], clue: 'Сияет лунным серебром', emoji: '✨', rule: 'СЕ-РЕБ-РИС-ТЫЙ — сочетание ЕРЕ!'},
];

// 4. «Пары-Магниты» — 55 sets (synonyms & antonyms, 3 pairs each = 165 pairs)
const MATCH_PAIRS_TASKS: MatchPairsTask[] = [
  {id: 'mp_01', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Синонимы — слова с близким смыслом!', pairs: [{left: 'смелый', right: 'храбрый'}, {left: 'быстрый', right: 'скорый'}, {left: 'весёлый', right: 'радостный'}]},
  {id: 'mp_02', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Антонимы — слова с противоположным смыслом!', pairs: [{left: 'день', right: 'ночь'}, {left: 'тепло', right: 'холод'}, {left: 'свет', right: 'тьма'}]},
  {id: 'mp_03', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Синонимы помогают говорить красиво и точно!', pairs: [{left: 'большой', right: 'огромный'}, {left: 'маленький', right: 'крошечный'}, {left: 'умный', right: 'мудрый'}]},
  {id: 'mp_04', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Антонимы всегда спорят друг с другом!', pairs: [{left: 'высокий', right: 'низкий'}, {left: 'сладкий', right: 'горький'}, {left: 'тихий', right: 'громкий'}]},
  {id: 'mp_05', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Близкие по смыслу слова — это синонимы!', pairs: [{left: 'друг', right: 'товарищ'}, {left: 'дом', right: 'жилище'}, {left: 'путь', right: 'дорога'}]},
  {id: 'mp_06', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Противоположности притягиваются!', pairs: [{left: 'правда', right: 'ложь'}, {left: 'мир', right: 'ссора'}, {left: 'начало', right: 'конец'}]},
  {id: 'mp_07', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Одинаковые по смыслу слова заменяют друг друга!', pairs: [{left: 'вьюга', right: 'метель'}, {left: 'чудесный', right: 'прекрасный'}, {left: 'шагать', right: 'идти'}]},
  {id: 'mp_08', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Антонимы — как север и юг!', pairs: [{left: 'зима', right: 'лето'}, {left: 'утро', right: 'вечер'}, {left: 'север', right: 'юг'}]},
  {id: 'mp_09', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Сова любит богатый словарный запас!', pairs: [{left: 'печальный', right: 'грустный'}, {left: 'ласковый', right: 'нежный'}, {left: 'чистый', right: 'опрятный'}]},
  {id: 'mp_10', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Проверь себя смыслом каждого слова!', pairs: [{left: 'открыть', right: 'закрыть'}, {left: 'войти', right: 'выйти'}, {left: 'найти', right: 'потерять'}]},
  {id: 'mp_11', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Синонимы звучат по-разному, но смысл схож!', pairs: [{left: 'скакать', right: 'прыгать'}, {left: 'смотреть', right: 'глядеть'}, {left: 'беседовать', right: 'разговаривать'}]},
  {id: 'mp_12', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Антоним к доброму — злой!', pairs: [{left: 'добрый', right: 'злой'}, {left: 'отважный', right: 'трусливый'}, {left: 'щедрый', right: 'жадный'}]},
  {id: 'mp_13', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Подбирай самые точные слова-друзья!', pairs: [{left: 'мороз', right: 'стужа'}, {left: 'дождь', right: 'ливень'}, {left: 'лес', right: 'бор'}]},
  {id: 'mp_14', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Противоположное действие — антоним!', pairs: [{left: 'строить', right: 'ломать'}, {left: 'давать', right: 'брать'}, {left: 'хвалить', right: 'ругать'}]},
  {id: 'mp_15', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Одно и то же чувство можно назвать по-разному!', pairs: [{left: 'радость', right: 'восторг'}, {left: 'тишина', right: 'покой'}, {left: 'тайна', right: 'секрет'}]},
  {id: 'mp_16', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Сравнивай качества предметов!', pairs: [{left: 'мягкий', right: 'твёрдый'}, {left: 'гладкий', right: 'шершавый'}, {left: 'лёгкий', right: 'тяжёлый'}]},
  {id: 'mp_17', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Слова-близнецы делают речь яркой!', pairs: [{left: 'сказочный', right: 'волшебный'}, {left: 'сверкать', right: 'блестеть'}, {left: 'рисовать', right: 'чертить'}]},
  {id: 'mp_18', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Широкий и узкий — антонимы!', pairs: [{left: 'широкий', right: 'узкий'}, {left: 'длинный', right: 'короткий'}, {left: 'толстый', right: 'тонкий'}]},
  {id: 'mp_19', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Слушай оттенок каждого слова!', pairs: [{left: 'труд', right: 'работа'}, {left: 'сила', right: 'мощь'}, {left: 'узор', right: 'рисунок'}]},
  {id: 'mp_20', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Молодчина, пары-магниты найдены!', pairs: [{left: 'сухой', right: 'мокрый'}, {left: 'новый', right: 'старый'}, {left: 'чистый', right: 'грязный'}]},
  {id: 'mp_21', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Два разных слова — один добрый смысл!', pairs: [{left: 'ветер', right: 'вихрь'}, {left: 'ручей', right: 'родник'}, {left: 'луг', right: 'поляна'}]},
  {id: 'mp_22', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Вверху — внизу, вправо — влево!', pairs: [{left: 'верх', right: 'низ'}, {left: 'право', right: 'лево'}, {left: 'вперёд', right: 'назад'}]},
  {id: 'mp_23', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Отлично сочетаешь значения!', pairs: [{left: 'аромат', right: 'запах'}, {left: 'улыбка', right: 'усмешка'}, {left: 'мечта', right: 'фантазия'}]},
  {id: 'mp_24', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Противоположное время суток и дела!', pairs: [{left: 'рано', right: 'поздно'}, {left: 'много', right: 'мало'}, {left: 'далеко', right: 'близко'}]},
  {id: 'mp_25', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Прекрасное чутьё к языку!', pairs: [{left: 'помощь', right: 'поддержка'}, {left: 'успех', right: 'победа'}, {left: 'скала', right: 'утёс'}]},
  {id: 'mp_26', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Сравнивай громкость и погоду!', pairs: [{left: 'ясный', right: 'пасмурный'}, {left: 'летний', right: 'зимний'}, {left: 'глубокий', right: 'мелкий'}]},
  {id: 'mp_27', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Каждое слово — кирпичик мудрости!', pairs: [{left: 'жара', right: 'зной'}, {left: 'огонь', right: 'пламя'}, {left: 'туман', right: 'дымка'}]},
  {id: 'mp_28', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Смех и плач — антонимы!', pairs: [{left: 'товарищ', right: 'враг'}, {left: 'смех', right: 'плач'}, {left: 'сон', right: 'бодрость'}]},
  {id: 'mp_29', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Близкие слова оживляют рассказ!', pairs: [{left: 'стараться', right: 'трудиться'}, {left: 'думать', right: 'размышлять'}, {left: 'беречь', right: 'охранять'}]},
  {id: 'mp_30', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Точные пары готовы!', pairs: [{left: 'молчать', right: 'говорить'}, {left: 'грустить', right: 'веселиться'}, {left: 'помнить', right: 'забывать'}]},
  {id: 'mp_31', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Красивая речь — украшение Башни!', pairs: [{left: 'ученик', right: 'школьник'}, {left: 'врач', right: 'доктор'}, {left: 'боец', right: 'воин'}]},
  {id: 'mp_32', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Храбрый не боится, а трусливый прячется!', pairs: [{left: 'белый', right: 'чёрный'}, {left: 'горячий', right: 'ледяной'}, {left: 'острый', right: 'тупой'}]},
  {id: 'mp_33', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Синонимы звучат по-разному, а значат одно!', pairs: [{left: 'подарок', right: 'сюрприз'}, {left: 'изучать', right: 'исследовать'}, {left: 'просить', right: 'умолять'}]},
  {id: 'mp_34', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Умная Сова сразу видит пары!', pairs: [{left: 'сильный', right: 'слабый'}, {left: 'быстрый', right: 'медленный'}, {left: 'богатый', right: 'бедный'}]},
  {id: 'mp_35', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Разные оттенки глаголов движения!', pairs: [{left: 'мчаться', right: 'нестись'}, {left: 'брести', right: 'тащиться'}, {left: 'шептать', right: 'бормотать'}]},
  {id: 'mp_36', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Противоположные действия!', pairs: [{left: 'взлететь', right: 'приземлиться'}, {left: 'зажечь', right: 'погасить'}, {left: 'собрать', right: 'разобрать'}]},
  {id: 'mp_37', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Синонимы из лесных сказок!', pairs: [{left: 'чаща', right: 'глушь'}, {left: 'тропинка', right: 'стезя'}, {left: 'хижина', right: 'избушка'}]},
  {id: 'mp_38', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Сравниваем характер и поступки!', pairs: [{left: 'вежливый', right: 'грубый'}, {left: 'трудолюбивый', right: 'ленивый'}, {left: 'аккуратный', right: 'неряшливый'}]},
  {id: 'mp_39', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Богатый словарь делает текст живым!', pairs: [{left: 'изумрудный', right: 'зелёный'}, {left: 'алый', right: 'красный'}, {left: 'лазурный', right: 'голубой'}]},
  {id: 'mp_40', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Всё получилось точно!', pairs: [{left: 'полезный', right: 'вредный'}, {left: 'свежий', right: 'чёрствый'}, {left: 'пустой', right: 'полный'}]},
  {id: 'mp_41', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Проверь смысл каждого слова!', pairs: [{left: 'беседа', right: 'разговор'}, {left: 'отвага', right: 'мужество'}, {left: 'восторг', right: 'ликование'}]},
  {id: 'mp_42', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Первое — последнее, раннее — позднее!', pairs: [{left: 'первый', right: 'последний'}, {left: 'лёгкий', right: 'трудный'}, {left: 'весёлый', right: 'скучный'}]},
  {id: 'mp_43', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Глаголы-синонимы украшают речь!', pairs: [{left: 'сияет', right: 'искрится'}, {left: 'журчит', right: 'звенит'}, {left: 'порхает', right: 'летает'}]},
  {id: 'mp_44', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Противоположные состояния природы!', pairs: [{left: 'рассвет', right: 'закат'}, {left: 'жара', right: 'стужа'}, {left: 'штиль', right: 'буря'}]},
  {id: 'mp_45', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Синонимы о чувствах и мыслях!', pairs: [{left: 'удивление', right: 'изумление'}, {left: 'тревога', right: 'волнение'}, {left: 'надежда', right: 'вера'}]},
  {id: 'mp_46', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Отлично соединяешь противоположности!', pairs: [{left: 'встречать', right: 'провожать'}, {left: 'терять', right: 'находить'}, {left: 'плакать', right: 'смеяться'}]},
  {id: 'mp_47', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Близкие по значению слова!', pairs: [{left: 'крепость', right: 'замок'}, {left: 'знамя', right: 'флаг'}, {left: 'пища', right: 'еда'}]},
  {id: 'mp_48', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Вершина Башни всё ближе!', pairs: [{left: 'прямой', right: 'кривой'}, {left: 'частый', right: 'редкий'}, {left: 'твёрдый', right: 'мягкий'}]},
  {id: 'mp_49', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Собираем мудрые слова!', pairs: [{left: 'забавный', right: 'смешной'}, {left: 'хмурый', right: 'угрюмый'}, {left: 'проворный', right: 'ловкий'}]},
  {id: 'mp_50', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Помни о смысле каждого слова!', pairs: [{left: 'любить', right: 'ненавидеть'}, {left: 'помогать', right: 'мешать'}, {left: 'расти', right: 'уменьшаться'}]},
  {id: 'mp_51', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Очень точный подбор синонимов!', pairs: [{left: 'источник', right: 'ключ'}, {left: 'небосвод', right: 'небо'}, {left: 'сокровище', right: 'клад'}]},
  {id: 'mp_52', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Сравниваем звуки и вкусы!', pairs: [{left: 'звонкий', right: 'глухой'}, {left: 'кислый', right: 'пресный'}, {left: 'солёный', right: 'сладкий'}]},
  {id: 'mp_53', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Истинный знаток русского языка!', pairs: [{left: 'нежный', right: 'чуткий'}, {left: 'щедрый', right: 'добродушный'}, {left: 'скромный', right: 'тихий'}]},
  {id: 'mp_54', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'antonyms', prompt: 'Соедини противоположные слова (антонимы)', emoji: '⚖️', rule: 'Антонимы всегда на разных полюсах!', pairs: [{left: 'увеличить', right: 'уменьшить'}, {left: 'победить', right: 'проиграть'}, {left: 'спросить', right: 'ответить'}]},
  {id: 'mp_55', difficulty: 'challenge', mechanic: 'match-pairs', topic: 'синонимы и антонимы', relation: 'synonyms', prompt: 'Соедини слова-друзья (синонимы)', emoji: '🧲', rule: 'Слова-друзья дружат в предложении!', pairs: [{left: 'препятствие', right: 'преграда'}, {left: 'отдых', right: 'досуг'}, {left: 'задача', right: 'поручение'}]},
];

// 5. «Звонкое Ударение» — 55 classic Russian stress challenges
const STRESS_ACCENT_TASKS: StressAccentTask[] = [
  {id: 'sa_01', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'банты', correctDisplay: 'бАнты', options: ['бАнты', 'бантЫ'], rule: 'Правильно говорить «бАнты» (как бант)!', emoji: '🎀'},
  {id: 'sa_02', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'торты', correctDisplay: 'тОрты', options: ['тОрты', 'тортЫ'], rule: 'Правильно говорить «тОрты» (ударение на О)!', emoji: '🎂'},
  {id: 'sa_03', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'звонит', correctDisplay: 'звонИт', options: ['звОнит', 'звонИт'], rule: 'Правильно говорить «звонИт» (он звонИт)!', emoji: '📞'},
  {id: 'sa_04', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'красивее', correctDisplay: 'красИвее', options: ['красИвее', 'красивЕе'], rule: 'Правильно говорить «красИвее» (как красИвый)!', emoji: '✨'},
  {id: 'sa_05', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'шарфы', correctDisplay: 'шАрфы', options: ['шАрфы', 'шарфЫ'], rule: 'Правильно говорить «шАрфы» (как шарф)!', emoji: '🧣'},
  {id: 'sa_06', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'туфля', correctDisplay: 'тУфля', options: ['тУфля', 'туфлЯ'], rule: 'Правильно говорить «тУфля» (ударение на У)!', emoji: '🥿'},
  {id: 'sa_07', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'щавель', correctDisplay: 'щавЕль', options: ['щАвель', 'щавЕль'], rule: 'Правильно говорить «щавЕль» (на второй слог)!', emoji: '🌿'},
  {id: 'sa_08', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'свёкла', correctDisplay: 'свЕкла', options: ['свЕкла', 'свеклА'], rule: 'Пишется «свёкла», буква Ё всегда ударная!', emoji: '🟣'},
  {id: 'sa_09', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'арбуз', correctDisplay: 'арбУз', options: ['Арбуз', 'арбУз'], rule: 'Ударение падает на У: «арбУз»!', emoji: '🍉'},
  {id: 'sa_10', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'статуя', correctDisplay: 'стАтуя', options: ['стАтуя', 'статУя'], rule: 'Правильно говорить «стАтуя» (ударение на А)!', emoji: '🗽'},
  {id: 'sa_11', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'алфавит', correctDisplay: 'алфавИт', options: ['алфАвит', 'алфавИт'], rule: 'Правильно говорить «алфавИт» (на И)!', emoji: '🔤'},
  {id: 'sa_12', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'километр', correctDisplay: 'киломЕтр', options: ['килОметр', 'киломЕтр'], rule: 'Правильно говорить «киломЕтр» (как метр)!', emoji: '📏'},
  {id: 'sa_13', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'магазин', correctDisplay: 'магазИн', options: ['магАзин', 'магазИн'], rule: 'Правильно говорить «магазИн» (на И)!', emoji: '🛍️'},
  {id: 'sa_14', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'портфель', correctDisplay: 'портфЕль', options: ['пОртфель', 'портфЕль'], rule: 'Правильно говорить «портфЕль» (на Е)!', emoji: '🎒'},
  {id: 'sa_15', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'столяр', correctDisplay: 'столЯр', options: ['стОляр', 'столЯр'], rule: 'Правильно говорить «столЯр» (на Я)!', emoji: '🪚'},
  {id: 'sa_16', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'жалюзи', correctDisplay: 'жалюзИ', options: ['жАлюзи', 'жалюзИ'], rule: 'Правильно говорить «жалюзИ» (на последний слог)!', emoji: '🪟'},
  {id: 'sa_17', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'кухонный', correctDisplay: 'кУхонный', options: ['кУхонный', 'кухОнный'], rule: 'Правильно говорить «кУхонный» (как кУхня)!', emoji: '🍳'},
  {id: 'sa_18', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'сливовый', correctDisplay: 'слИвовый', options: ['слИвовый', 'сливОвый'], rule: 'Правильно говорить «слИвовый» (от слова слИва)!', emoji: '🍑'},
  {id: 'sa_19', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'краны', correctDisplay: 'крАны', options: ['крАны', 'кранЫ'], rule: 'Правильно говорить «крАны» (как кран)!', emoji: '🚰'},
  {id: 'sa_20', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'цепочка', correctDisplay: 'цепОчка', options: ['цЕпочка', 'цепОчка'], rule: 'Правильно говорить «цепОчка» (на О)!', emoji: '📿'},
  {id: 'sa_21', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'взяла', correctDisplay: 'взялА', options: ['взЯла', 'взялА'], rule: 'Правильно говорить «взялА» (на последний слог)!', emoji: '🤲'},
  {id: 'sa_22', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'поняла', correctDisplay: 'понялА', options: ['пОняла', 'понялА'], rule: 'Правильно говорить «понялА» (на последний слог)!', emoji: '💡'},
  {id: 'sa_23', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'начать', correctDisplay: 'начАть', options: ['нАчать', 'начАть'], rule: 'Правильно говорить «начАть» (на А)!', emoji: '▶️'},
  {id: 'sa_24', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'повторит', correctDisplay: 'повторИт', options: ['повтОрит', 'повторИт'], rule: 'Правильно говорить «повторИт» (на И)!', emoji: '🔁'},
  {id: 'sa_25', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'документ', correctDisplay: 'докумЕнт', options: ['докУмент', 'докумЕнт'], rule: 'Правильно говорить «докумЕнт» (на Е)!', emoji: '📄'},
  {id: 'sa_26', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'инструмент', correctDisplay: 'инструмЕнт', options: ['инстрУмент', 'инструмЕнт'], rule: 'Правильно говорить «инструмЕнт» (на Е)!', emoji: '🎻'},
  {id: 'sa_27', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'каталог', correctDisplay: 'каталОг', options: ['катАлог', 'каталОг'], rule: 'Правильно говорить «каталОг» (на О)!', emoji: '📚'},
  {id: 'sa_28', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'светофор', correctDisplay: 'светофОр', options: ['светОфор', 'светофОр'], rule: 'Правильно говорить «светофОр» (на О)!', emoji: '🚦'},
  {id: 'sa_29', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'договор', correctDisplay: 'договОр', options: ['дОговор', 'договОр'], rule: 'Правильно говорить «договОр» (ударение на последний О)!', emoji: '📜'},
  {id: 'sa_30', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'дремлет', correctDisplay: 'дрЕмлет', options: ['дрЕмлет', 'дремлЕт'], rule: 'Правильно говорить «дрЕмлет» (на первый слог)!', emoji: '😴'},
  {id: 'sa_31', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'сверлит', correctDisplay: 'сверлИт', options: ['свЕрлит', 'сверлИт'], rule: 'Правильно говорить «сверлИт» (на И)!', emoji: '🛠️'},
  {id: 'sa_32', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'грушевый', correctDisplay: 'грУшевый', options: ['грУшевый', 'грушЕвый'], rule: 'Правильно говорить «грУшевый» (от слова грУша)!', emoji: '🍐'},
  {id: 'sa_33', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'оптовый', correctDisplay: 'оптОвый', options: ['Оптовый', 'оптОвый'], rule: 'Правильно говорить «оптОвый» (на О)!', emoji: '📦'},
  {id: 'sa_34', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'завидно', correctDisplay: 'завИдно', options: ['зАвидно', 'завИдно'], rule: 'Правильно говорить «завИдно» (на И)!', emoji: '👀'},
  {id: 'sa_35', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'досуг', correctDisplay: 'досУг', options: ['дОсуг', 'досУг'], rule: 'Правильно говорить «досУг» (на У)!', emoji: '🎨'},
  {id: 'sa_36', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'позвонит', correctDisplay: 'позвонИт', options: ['позвОнит', 'позвонИт'], rule: 'Правильно говорить «позвонИт» (ударение на И)!', emoji: '☎️'},
  {id: 'sa_37', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'включит', correctDisplay: 'включИт', options: ['вклЮчит', 'включИт'], rule: 'Правильно говорить «включИт» (ударение на И)!', emoji: '💡'},
  {id: 'sa_38', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'облегчит', correctDisplay: 'облегчИт', options: ['облЕгчит', 'облегчИт'], rule: 'Правильно говорить «облегчИт» (на И)!', emoji: '🪶'},
  {id: 'sa_39', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'маляр', correctDisplay: 'малЯр', options: ['мАляр', 'малЯр'], rule: 'Правильно говорить «малЯр» (ударение на Я)!', emoji: '🖌️'},
  {id: 'sa_40', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'шофёр', correctDisplay: 'шофЕр', options: ['шОфер', 'шофЕр'], rule: 'Пишется «шофёр», буква Ё всегда под ударением!', emoji: '🚌'},
  {id: 'sa_41', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'средства', correctDisplay: 'срЕдства', options: ['срЕдства', 'средствА'], rule: 'Правильно говорить «срЕдства» (на Е)!', emoji: '🧰'},
  {id: 'sa_42', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'клала', correctDisplay: 'клАла', options: ['клАла', 'клалА'], rule: 'Правильно говорить «клАла» (ударение на А)!', emoji: '📦'},
  {id: 'sa_43', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'брала', correctDisplay: 'бралА', options: ['брАла', 'бралА'], rule: 'Правильно говорить «бралА» (на последний слог)!', emoji: '🍓'},
  {id: 'sa_44', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'ждала', correctDisplay: 'ждалА', options: ['ждАла', 'ждалА'], rule: 'Правильно говорить «ждалА» (на последний слог)!', emoji: '⏳'},
  {id: 'sa_45', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'звала', correctDisplay: 'звалА', options: ['звАла', 'звалА'], rule: 'Правильно говорить «звалА» (на последний слог)!', emoji: '📣'},
  {id: 'sa_46', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'полила', correctDisplay: 'полилА', options: ['полИла', 'полилА'], rule: 'Правильно говорить «полилА» (на А)!', emoji: '🪴'},
  {id: 'sa_47', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'красивейший', correctDisplay: 'красИвейший', options: ['красИвейший', 'красивЕйший'], rule: 'Правильно говорить «красИвейший» (на И)!', emoji: '👑'},
  {id: 'sa_48', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'цемент', correctDisplay: 'цемЕнт', options: ['цЕмент', 'цемЕнт'], rule: 'Правильно говорить «цемЕнт» (ударение на Е)!', emoji: '🧱'},
  {id: 'sa_49', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'процент', correctDisplay: 'процЕнт', options: ['прОцент', 'процЕнт'], rule: 'Правильно говорить «процЕнт» (на Е)!', emoji: '📊'},
  {id: 'sa_50', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'квартал', correctDisplay: 'квартАл', options: ['квАртал', 'квартАл'], rule: 'Правильно говорить «квартАл» (на второй А)!', emoji: '🏘️'},
  {id: 'sa_51', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'баловать', correctDisplay: 'баловАть', options: ['бАловать', 'баловАть'], rule: 'Правильно говорить «баловАть» (на А)!', emoji: '🧸'},
  {id: 'sa_52', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'гербы', correctDisplay: 'гербЫ', options: ['гЕрбы', 'гербЫ'], rule: 'Правильно говорить «гербЫ» (на последний слог)!', emoji: '🛡️'},
  {id: 'sa_53', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'туфли', correctDisplay: 'тУфли', options: ['тУфли', 'туфлИ'], rule: 'Правильно говорить «тУфли» (как тУфля)!', emoji: '👠'},
  {id: 'sa_54', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'подняла', correctDisplay: 'поднялА', options: ['поднЯла', 'поднялА'], rule: 'Правильно говорить «поднялА» (на А)!', emoji: '🙌'},
  {id: 'sa_55', difficulty: 'challenge', mechanic: 'stress-accent', topic: 'ударение', plainWord: 'отдала', correctDisplay: 'отдалА', options: ['отдАла', 'отдалА'], rule: 'Правильно говорить «отдалА» (на А)!', emoji: '🎁'},
];

export const WORD_BANK_BY_MECHANIC: Record<WordTowerMechanic, WordTowerTask[]> = {
  'missing-letter': MISSING_LETTER_TASKS,
  'find-error': FIND_ERROR_TASKS,
  'build-word': BUILD_WORD_TASKS,
  'match-pairs': MATCH_PAIRS_TASKS,
  'stress-accent': STRESS_ACCENT_TASKS,
};

export const ALL_WORD_TOWER_TASKS: WordTowerTask[] = [
  ...MISSING_LETTER_TASKS,
  ...FIND_ERROR_TASKS,
  ...BUILD_WORD_TASKS,
  ...MATCH_PAIRS_TASKS,
  ...STRESS_ACCENT_TASKS,
];
