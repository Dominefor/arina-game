export interface LogicProblemDef {
  id: string;
  category: 'life' | 'logic' | 'multi-step';
  prompt: string;
  answer: number;
  explanation: string;
}

export function pluralRu(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.floor(n)) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

// 40 hand-crafted multi-step life & logic problems + 65 distinct parameterized scenarios = 105 problems
const STATIC_PROBLEMS: LogicProblemDef[] = [
  {
    id: 'st_01',
    category: 'life',
    prompt: 'Арина купила 3 тетрадки по 12 рублей и ручку за 14 рублей. Сколько сдачи она получит со 100 рублей?',
    answer: 50,
    explanation: '1) 3 × 12 = 36 руб. за тетрадки. 2) 36 + 14 = 50 руб. вся покупка. 3) 100 - 50 = 50 руб. сдачи.',
  },
  {
    id: 'st_02',
    category: 'life',
    prompt: 'В одной коробке 6 карандашей, а в другой в 3 раза больше. Сколько всего карандашей в двух коробках?',
    answer: 24,
    explanation: '1) 6 × 3 = 18 во второй коробке. 2) 6 + 18 = 24 карандаша всего.',
  },
  {
    id: 'st_03',
    category: 'life',
    prompt: 'Мама испекла 28 пирожков. 4 съели сразу, а остальные разложили поровну на 4 тарелки. Сколько пирожков на каждой тарелке?',
    answer: 6,
    explanation: '1) 28 - 4 = 24 пирожка осталось. 2) 24 ÷ 4 = 6 пирожков на каждой тарелке.',
  },
  {
    id: 'st_04',
    category: 'logic',
    prompt: 'На поляне гуляют 4 лисички и 3 пчёлки. Сколько всего лапок у зверей (без учёта крыльев)? У пчёлки 6 лапок, у лисички 4.',
    answer: 34,
    explanation: '1) 4 × 4 = 16 лап у лисичек. 2) 3 × 6 = 18 лапок у пчёлок. 3) 16 + 18 = 34.',
  },
  {
    id: 'st_05',
    category: 'life',
    prompt: 'Урок длится 40 минут, а перемена 15 минут. Через сколько минут после начала первого урока закончится второй урок?',
    answer: 95,
    explanation: '1) 40 + 15 = 55 мин (1-й урок и перемена). 2) 55 + 40 = 95 минут.',
  },
  {
    id: 'st_06',
    category: 'multi-step',
    prompt: 'В игре Roblox у Арины было 45 монет. За 2 квеста она получила по 15 монет и купила шапку за 30 монет. Сколько монет осталось?',
    answer: 45,
    explanation: '1) 2 × 15 = 30 заработала. 2) 45 + 30 = 75 стало. 3) 75 - 30 = 45 монет осталось.',
  },
  {
    id: 'st_07',
    category: 'logic',
    prompt: 'Сейчас Арине 9 лет, а её старшему брату 14 лет. Сколько лет будет брату, когда Арине исполнится 15 лет?',
    answer: 20,
    explanation: 'Разница в возрасте всегда 14 - 9 = 5 лет. Значит, 15 + 5 = 20 лет.',
  },
  {
    id: 'st_08',
    category: 'life',
    prompt: 'Для постройки домика в Minecraft нужно 48 досок. Из одного бревна получается 4 доски. У Арины есть 9 брёвен. Сколько брёвен ещё нужно добыть?',
    answer: 3,
    explanation: '1) 48 ÷ 4 = 12 брёвен нужно всего. 2) 12 - 9 = 3 бревна ещё нужно.',
  },
  {
    id: 'st_09',
    category: 'logic',
    prompt: 'Три подружки — Арина, Лера и Мила — встали в ряд. Сколько разных способов расставить их в разном порядке?',
    answer: 6,
    explanation: 'Для 1-го места 3 выбора, для 2-го — 2 выбора, для 3-го — 1: 3 × 2 × 1 = 6 способов.',
  },
  {
    id: 'st_10',
    category: 'life',
    prompt: 'Билет в кино стоит 250 рублей, а попкорн — на 100 рублей дешевле. Сколько заплатили за 2 билета и 1 попкорн?',
    answer: 650,
    explanation: '1) 250 - 100 = 150 руб. попкорн. 2) 250 × 2 = 500 руб. за билеты. 3) 500 + 150 = 650 руб.',
  },
  {
    id: 'st_11',
    category: 'logic',
    prompt: 'На одной чаше весов сидят 2 одинаковых котика и гиря 2 кг, а на другой — гиря 10 кг. Весы в равновесии. Сколько кг весит один котик?',
    answer: 4,
    explanation: '1) 10 - 2 = 8 кг весят два котика. 2) 8 ÷ 2 = 4 кг весит один котик.',
  },
  {
    id: 'st_12',
    category: 'life',
    prompt: 'В магазин привезли 5 ящиков яблок по 8 кг и ещё 15 кг груш. Сколько всего килограммов фруктов привезли?',
    answer: 55,
    explanation: '1) 5 × 8 = 40 кг яблок. 2) 40 + 15 = 55 кг фруктов всего.',
  },
  {
    id: 'st_13',
    category: 'logic',
    prompt: 'Бревно длиной 6 метров распилили на куски по 2 метра. Сколько распилов сделали?',
    answer: 2,
    explanation: '1) 6 ÷ 2 = 3 куска. Чтобы получить 3 куска, достаточно сделать 2 распила!',
  },
  {
    id: 'st_14',
    category: 'multi-step',
    prompt: 'У квадратного коврика сторона 7 см, а у прямоугольного — стороны 8 см и 5 см. На сколько сантиметров периметр квадрата больше?',
    answer: 2,
    explanation: '1) Периметр квадрата: 7 × 4 = 28 см. 2) Прямоугольника: (8 + 5) × 2 = 26 см. 3) 28 - 26 = 2 см.',
  },
  {
    id: 'st_15',
    category: 'life',
    prompt: 'Девочки собирали ракушки: Арина нашла 18 ракушек, а Лена — в 2 раза меньше. Все ракушки разложили поровну в 3 мешочка. Сколько в каждом?',
    answer: 9,
    explanation: '1) 18 ÷ 2 = 9 нашла Лена. 2) 18 + 9 = 27 всего. 3) 27 ÷ 3 = 9 в каждом мешочке.',
  },
  {
    id: 'st_16',
    category: 'logic',
    prompt: 'Поезд выехал в 10:20 и ехал 1 час 40 минут. Во сколько часов он приехал? Напиши только число часов.',
    answer: 12,
    explanation: '10 ч 20 мин + 1 ч 40 мин = 11 ч 60 мин = 12 часов ровно. Ответ: 12.',
  },
  {
    id: 'st_17',
    category: 'multi-step',
    prompt: 'В книге 90 страниц. В понедельник Арина прочитала 24 страницы, во вторник — на 6 больше. Сколько страниц осталось прочитать?',
    answer: 36,
    explanation: '1) 24 + 6 = 30 стр. во вторник. 2) 24 + 30 = 54 стр. прочитала. 3) 90 - 54 = 36 страниц.',
  },
  {
    id: 'st_18',
    category: 'logic',
    prompt: 'Найди следующее число в ряду: 3, 6, 12, 24, ...',
    answer: 48,
    explanation: 'Каждое следующее число умножается на 2: 24 × 2 = 48.',
  },
  {
    id: 'st_19',
    category: 'logic',
    prompt: 'В доме на каждом этаже по 4 квартиры. На каком этаже находится квартира №19?',
    answer: 5,
    explanation: '4 этажа — это 4 × 4 = 16 квартир. Значит, 17, 18, 19, 20 квартиры на 5-м этаже!',
  },
  {
    id: 'st_20',
    category: 'life',
    prompt: 'На праздник купили 4 пиццы, каждая разрезана на 8 кусочков. Пришло 10 гостей, каждый съел по 3 кусочка. Сколько кусочков осталось?',
    answer: 2,
    explanation: '1) 4 × 8 = 32 кусочка всего. 2) 10 × 3 = 30 съели. 3) 32 - 30 = 2 кусочка осталось.',
  },
  {
    id: 'st_21',
    category: 'logic',
    prompt: 'У четырёх щенков и нескольких утят вместе 22 лапы. Сколько утят?',
    answer: 3,
    explanation: '1) У 4 щенков 4 × 4 = 16 лап. 2) 22 - 16 = 6 лап у утят. 3) 6 ÷ 2 = 3 утёнка.',
  },
  {
    id: 'st_22',
    category: 'life',
    prompt: 'Мороженое стоит 45 рублей, а шоколадка на 15 рублей дороже. Сколько сдачи с 200 рублей получит Арина за 2 мороженых и 1 шоколадку?',
    answer: 50,
    explanation: '1) 45 + 15 = 60 руб. шоколадка. 2) 45 × 2 + 60 = 150 руб. 3) 200 - 150 = 50 руб.',
  },
  {
    id: 'st_23',
    category: 'multi-step',
    prompt: 'За 4 одинаковых наклейки заплатили 36 рублей. Сколько стоят 7 таких же наклеек?',
    answer: 63,
    explanation: '1) 36 ÷ 4 = 9 руб. стоит 1 наклейка. 2) 9 × 7 = 63 рубля стоят 7 наклеек.',
  },
  {
    id: 'st_24',
    category: 'logic',
    prompt: 'Бабушка связала 3 пары варежек. Сколько всего варежек на правую руку?',
    answer: 3,
    explanation: 'В каждой паре 1 левая и 1 правая варежка, значит на правую руку — 3 варежки.',
  },
  {
    id: 'st_25',
    category: 'life',
    prompt: 'В автобусе ехали 26 человек. На остановке вышли 9, а вошли 14. Сколько пассажиров стало в автобусе?',
    answer: 31,
    explanation: '1) 26 - 9 = 17 осталось. 2) 17 + 14 = 31 пассажир.',
  },
  {
    id: 'st_26',
    category: 'logic',
    prompt: 'Лестница состоит из 9 ступенек. На какой по счёту ступеньке стоит Арина, если она ровно посередине?',
    answer: 5,
    explanation: 'Снизу 4 ступеньки, сверху 4 ступеньки, а посередине — 5-я ступенька!',
  },
  {
    id: 'st_27',
    category: 'life',
    prompt: 'Из 24 метров ткани сшили 6 одинаковых платьев. Сколько метров ткани понадобится на 9 таких платьев?',
    answer: 36,
    explanation: '1) 24 ÷ 6 = 4 м на одно платье. 2) 4 × 9 = 36 метров.',
  },
  {
    id: 'st_28',
    category: 'multi-step',
    prompt: 'Котик спит 12 часов в сутки, а играет в 3 раза меньше. Сколько часов в сутки котик занимается другими делами (ест и мурчит)?',
    answer: 8,
    explanation: '1) 12 ÷ 3 = 4 часа играет. 2) 12 + 4 = 16 ч. 3) 24 - 16 = 8 часов.',
  },
  {
    id: 'st_29',
    category: 'logic',
    prompt: 'Сумма двух чисел равна 17, а одно из них больше другого на 3. Чему равно большее число?',
    answer: 10,
    explanation: '1) 17 - 3 = 14 (удвоенное меньшее). 2) 14 ÷ 2 = 7 (меньшее). 3) 7 + 3 = 10 (большее).',
  },
  {
    id: 'st_30',
    category: 'life',
    prompt: 'Пекарь разложил 42 булочки по 6 штук в пакеты и продал 4 пакета. Сколько булочек осталось?',
    answer: 18,
    explanation: '1) 42 ÷ 6 = 7 пакетов было. 2) 7 - 4 = 3 пакета осталось. 3) 3 × 6 = 18 булочек.',
  },
  {
    id: 'st_31',
    category: 'logic',
    prompt: 'Найди закономерность и вставь число: 5, 8, 12, 17, 23, ...',
    answer: 30,
    explanation: 'Прибавляется +3, +4, +5, +6, значит дальше +7: 23 + 7 = 30.',
  },
  {
    id: 'st_32',
    category: 'multi-step',
    prompt: 'Велосипедист едет 12 км в час. Сколько километров он проедет за 2 часа до обеда и ещё 3 часа после обеда?',
    answer: 60,
    explanation: '1) 2 + 3 = 5 часов всего в пути. 2) 12 × 5 = 60 км.',
  },
  {
    id: 'st_33',
    category: 'life',
    prompt: 'В аквариуме 14 золотых рыбок, а гуппи на 6 меньше. Сколько всего рыбок станет, если купят ещё 8?',
    answer: 30,
    explanation: '1) 14 - 6 = 8 гуппи. 2) 14 + 8 = 22 рыбки было. 3) 22 + 8 = 30 рыбок.',
  },
  {
    id: 'st_34',
    category: 'logic',
    prompt: 'Улитке нужно залезть на дерево высотой 10 метров. Днём она ползёт на 3 м вверх, ночью спускается на 1 м. На какой день она доберётся до вершины?',
    answer: 5,
    explanation: 'За 4 полных дня и ночи она поднимется на 4 × 2 = 8 м, а на 5-й день проползёт +2 м и уже наверху!',
  },
  {
    id: 'st_35',
    category: 'life',
    prompt: 'Для коктейля нужно 3 стакана молока по 200 мл и 150 мл клубничного сиропа. Сколько всего миллилитров получится?',
    answer: 750,
    explanation: '1) 3 × 200 = 600 мл молока. 2) 600 + 150 = 750 мл.',
  },
  {
    id: 'st_36',
    category: 'logic',
    prompt: 'Между двумя соседними деревьями вдоль аллеи 5 метров. Какое расстояние от 1-го до 7-го дерева?',
    answer: 30,
    explanation: 'От 1-го до 7-го дерева 6 промежутков! 6 × 5 = 30 метров.',
  },
  {
    id: 'st_37',
    category: 'multi-step',
    prompt: 'У Арины было 80 наклеек. Половину она отдала подруге, а из оставшихся подарила 12 сестре. Сколько осталось?',
    answer: 28,
    explanation: '1) 80 ÷ 2 = 40 осталось после подруги. 2) 40 - 12 = 28 наклеек.',
  },
  {
    id: 'st_38',
    category: 'life',
    prompt: 'Длина игровой комнаты 6 м, ширина 4 м. Сколько метров плинтуса нужно купить, если дверь занимает 1 м?',
    answer: 19,
    explanation: '1) Периметр (6 + 4) × 2 = 20 м. 2) Вычитаем дверь: 20 - 1 = 19 метров.',
  },
  {
    id: 'st_39',
    category: 'logic',
    prompt: 'В коробке 5 красных, 4 синих и 3 зелёных шарика. Сколько минимум шариков нужно вытащить не глядя, чтобы точно попался хотя бы 1 красный?',
    answer: 8,
    explanation: 'В худшем случае сначала попадутся все 4 синих и 3 зелёных (7 штук), и 8-й точно будет красным!',
  },
  {
    id: 'st_40',
    category: 'multi-step',
    prompt: 'В 3 одинаковых упаковках 27 фломастеров. Арина взяла 2 упаковки и потеряла 4 фломастера. Сколько осталось у неё?',
    answer: 14,
    explanation: '1) 27 ÷ 3 = 9 в 1 упаковке. 2) 9 × 2 = 18 в двух. 3) 18 - 4 = 14 фломастеров.',
  },
];

// Parameterized generators producing 65+ distinct multi-step scenarios (total >= 105 problems!)
function buildDynamicBank(): LogicProblemDef[] {
  const list: LogicProblemDef[] = [...STATIC_PROBLEMS];

  // 1) Shopping sets + change (12 variants)
  const items: Array<[[string, string, string], string]> = [
    [['булочку', 'булочки', 'булочек'], 'сок'],
    [['заколку', 'заколки', 'заколок'], 'бантик'],
    [['наклейку', 'наклейки', 'наклеек'], 'альбом'],
    [['яблоко', 'яблока', 'яблок'], 'грушу'],
  ];
  for (let i = 0; i < 12; i++) {
    const [[one, few, many], extra] = items[i % items.length];
    const count = 3 + (i % 4);
    const price = 7 + (i % 5) * 2;
    const extraPrice = 15 + (i % 3) * 5;
    const bill = 100;
    const total = count * price + extraPrice;
    const change = bill - total;
    list.push({
      id: `dyn_shop_${i}`,
      category: 'life',
      prompt: `В буфете Арина купила ${count} ${pluralRu(count, one, few, many)} по ${price} рублей и ещё ${extra} за ${extraPrice} рублей. Сколько сдачи она получит со ${bill} рублей?`,
      answer: change,
      explanation: `1) ${count} × ${price} = ${count * price} руб. 2) ${count * price} + ${extraPrice} = ${total} руб. 3) ${bill} - ${total} = ${change} руб.`,
    });
  }

  // 2) Sharing baskets / equal groups after adding or eating (12 variants)
  for (let i = 0; i < 12; i++) {
    const bags = 3 + (i % 5); // 3..7
    const perBag = 4 + (i % 6); // 4..9
    const eaten = 3 + (i % 4);
    const remainingBerries = bags * perBag;
    const totalInitial = remainingBerries + eaten;
    list.push({
      id: `dyn_share_${i}`,
      category: 'multi-step',
      prompt: `Собрали ${totalInitial} ${pluralRu(totalInitial, 'лесную ягоду', 'лесные ягоды', 'лесных ягод')}. ${eaten} ${pluralRu(eaten, 'ягоду', 'ягоды', 'ягод')} съели по дороге, а остальные разложили поровну в ${bags} ${pluralRu(bags, 'корзинку', 'корзинки', 'корзинок')}. Сколько ягод в каждой корзинке?`,
      answer: perBag,
      explanation: `1) ${totalInitial} - ${eaten} = ${remainingBerries} ${pluralRu(remainingBerries, 'ягода осталась', 'ягоды осталось', 'ягод осталось')}. 2) ${remainingBerries} ÷ ${bags} = ${perBag} ${pluralRu(perBag, 'ягода', 'ягоды', 'ягод')} в корзинке.`,
    });
  }

  // 3) "Times more" + total sum (12 variants)
  for (let i = 0; i < 12; i++) {
    const small = 4 + (i % 6);
    const mult = 2 + (i % 4);
    const extra = 3 + (i % 5);
    const big = small * mult;
    const total = small + big - extra;
    list.push({
      id: `dyn_mult_${i}`,
      category: 'multi-step',
      prompt: `На первой полке ${small} ${pluralRu(small, 'книга', 'книги', 'книг')}, на второй — в ${mult} ${pluralRu(mult, 'раз', 'раза', 'раз')} больше. Когда с полок взяли ${extra} ${pluralRu(extra, 'книгу', 'книги', 'книг')} почитать, сколько книг осталось на двух полках?`,
      answer: total,
      explanation: `1) ${small} × ${mult} = ${big} на второй полке. 2) ${small} + ${big} = ${small + big} было. 3) ${small + big} - ${extra} = ${total}.`,
    });
  }

  // 4) Crafting & Roblox/Minecraft resource conversions (12 variants)
  for (let i = 0; i < 12; i++) {
    const rate = 3 + (i % 4); // 3..6 crystals per key
    const neededItems = 4 + (i % 5); // 4..8 keys
    const alreadyHave = 5 + (i % 6);
    const totalNeeded = rate * neededItems;
    const remaining = totalNeeded - alreadyHave;
    list.push({
      id: `dyn_craft_${i}`,
      category: 'life',
      prompt: `Для создания ${neededItems} волшебных ключей нужно по ${rate} ${pluralRu(rate, 'кристаллу', 'кристалла', 'кристаллов')} на каждый. У Арины уже есть ${alreadyHave} ${pluralRu(alreadyHave, 'кристалл', 'кристалла', 'кристаллов')}. Сколько ещё нужно добыть?`,
      answer: remaining,
      explanation: `1) ${neededItems} × ${rate} = ${totalNeeded} нужно всего. 2) ${totalNeeded} - ${alreadyHave} = ${remaining} ${pluralRu(remaining, 'кристалл', 'кристалла', 'кристаллов')}.`,
    });
  }

  // 5) Logic number sequences & age/perimeter puzzles (17 variants)
  for (let i = 0; i < 17; i++) {
    if (i % 2 === 0) {
      const start = 4 + i;
      const step = 3 + (i % 5);
      const ans = start + step * 4;
      list.push({
        id: `dyn_seq_${i}`,
        category: 'logic',
        prompt: `Разгадай правило числового ряда и найди пятое число: ${start}, ${start + step}, ${start + step * 2}, ${start + step * 3}, ...`,
        answer: ans,
        explanation: `Каждое следующее число больше предыдущего на ${step}: ${start + step * 3} + ${step} = ${ans}.`,
      });
    } else {
      const sideA = 3 + i;
      const sideB = sideA + 2 + (i % 4);
      const wire = (sideA + sideB) * 2 + 5;
      list.push({
        id: `dyn_perim_${i}`,
        category: 'logic',
        prompt: `Чтобы огородить клумбу со сторонами ${sideA} м и ${sideB} м, хватило ленты, и ещё осталось 5 метров. Какой длины была вся лента?`,
        answer: wire,
        explanation: `1) Периметр клумбы (${sideA} + ${sideB}) × 2 = ${(sideA + sideB) * 2} м. 2) ${(sideA + sideB) * 2} + 5 = ${wire} м.`,
      });
    }
  }

  return list;
}

export const LOGIC_PROBLEMS_BANK: LogicProblemDef[] = buildDynamicBank();

export function pickRandomLogicProblem(rng: () => number = Math.random): LogicProblemDef {
  return LOGIC_PROBLEMS_BANK[Math.floor(rng() * LOGIC_PROBLEMS_BANK.length)];
}
