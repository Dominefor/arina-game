import type {MonsterDef} from './monsterTypes';

// 100 unique additional regular monsters (m31..m130) -> combined pool: 130
export const EXTENDED_REGULAR_MONSTERS: MonsterDef[] = [
  // Slimes (m31..m38)
  {id: 'm31', name: 'Мятный Желей', kind: 'slime', accessory: 'none', animStyle: 'bounce', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Прыг-плюх!', colors: ['#6ee7b7', '#059669', '#064e3b']},
  {id: 'm32', name: 'Космический Слизень', kind: 'slime', accessory: 'halo', animStyle: 'orbit', trait: 'star_aura', isBoss: false, baseHp: 55, taunt: 'Орбита цифр!', colors: ['#818cf8', '#312e81', '#fde047']},
  {id: 'm33', name: 'Медовый Пудинг', kind: 'slime', accessory: 'crown', animStyle: 'pulse', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Сладкий пример!', colors: ['#fbbf24', '#d97706', '#fef3c7']},
  {id: 'm34', name: 'Черничный Прыгун', kind: 'slime', accessory: 'crystals', animStyle: 'bounce', trait: 'crystal', isBoss: false, baseHp: 30, taunt: 'Буль-буль!', colors: ['#a78bfa', '#6d28d9', '#ddd6fe']},
  {id: 'm35', name: 'Лимонный Каплежор', kind: 'slime', accessory: 'spikes', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 30, taunt: 'Кислый разряд!', colors: ['#fde047', '#ca8a04', '#fef9c3']},
  {id: 'm36', name: 'Облачный Зефирка', kind: 'slime', accessory: 'wings', animStyle: 'float', trait: 'frost', isBoss: false, baseHp: 30, taunt: 'Лечу-лечу!', colors: ['#f1f5f9', '#cbd5e1', '#38bdf8']},
  {id: 'm37', name: 'Болотный Пузырь', kind: 'slime', accessory: 'none', animStyle: 'pulse', trait: 'toxic', isBoss: false, baseHp: 30, taunt: 'Плюх из тины!', colors: ['#a3e635', '#4d7c0f', '#ecfccb']},
  {id: 'm38', name: 'Кварцевый Кубик', kind: 'slime', accessory: 'rune_ring', animStyle: 'glimmer', trait: 'mirror', isBoss: false, baseHp: 30, taunt: 'Поймай отражение!', colors: ['#f9a8d4', '#be185d', '#e0f2fe']},

  // Wolves & Fox Spirits (m39..m48)
  {id: 'm39', name: 'Мшистый Волк', kind: 'wolf', accessory: 'none', animStyle: 'stalk', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Тихий след!', colors: ['#4ade80', '#166534', '#dcfce7']},
  {id: 'm40', name: 'Пепельный Гончий', kind: 'wolf', accessory: 'spikes', animStyle: 'stalk', trait: 'armored', isBoss: false, baseHp: 55, taunt: 'Не догонишь!', colors: ['#94a3b8', '#475569', '#0f172a']},
  {id: 'm41', name: 'Грозовой Койот', kind: 'wolf', accessory: 'horns', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 55, taunt: 'Тр-рах!', colors: ['#38bdf8', '#1e3a8a', '#fde047']},
  {id: 'm42', name: 'Неоновый Шакал', kind: 'wolf', accessory: 'rune_ring', animStyle: 'glimmer', trait: 'mystic', isBoss: false, baseHp: 60, taunt: 'Свет в глазах!', colors: ['#22d3ee', '#7e22ce', '#f472b6']},
  {id: 'm43', name: 'Лисица Тумана', kind: 'fox_spirit', accessory: 'none', animStyle: 'sway', trait: 'shadow_veil', isBoss: false, baseHp: 30, taunt: 'Шу-шух!', colors: ['#c4b5fd', '#5b21b6', '#f8fafc']},
  {id: 'm44', name: 'Огненная Кицунэ', kind: 'fox_spirit', accessory: 'flames', animStyle: 'float', trait: 'ember', isBoss: false, baseHp: 60, taunt: 'Огненный хвост!', colors: ['#fb923c', '#c2410c', '#fef08a']},
  {id: 'm45', name: 'Снежная Лисонька', kind: 'fox_spirit', accessory: 'crystals', animStyle: 'glimmer', trait: 'frost', isBoss: false, baseHp: 30, taunt: 'Иней на ушках!', colors: ['#e0f2fe', '#38bdf8', '#0284c7']},
  {id: 'm46', name: 'Лунный Лис', kind: 'fox_spirit', accessory: 'halo', animStyle: 'orbit', trait: 'star_aura', isBoss: false, baseHp: 60, taunt: 'Звёздный прыжок!', colors: ['#a78bfa', '#312e81', '#fef08a']},
  {id: 'm47', name: 'Янтарный Плутишка', kind: 'fox_spirit', accessory: 'crown', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Отгадаешь?', colors: ['#fbbf24', '#b45309', '#fff7ed']},
  {id: 'm48', name: 'Изумрудный Дух-Лис', kind: 'fox_spirit', accessory: 'wings', animStyle: 'sway', trait: 'mystic', isBoss: false, baseHp: 30, taunt: 'Следуй за мной!', colors: ['#2dd4bf', '#0f766e', '#fef08a']},

  // Mushrooms & Mimics (m49..m58)
  {id: 'm49', name: 'Пятнистый Боровичок', kind: 'mushroom', accessory: 'none', animStyle: 'bounce', trait: 'toxic', isBoss: false, baseHp: 30, taunt: 'Прыг из мха!', colors: ['#f59e0b', '#92400e', '#fef3c7']},
  {id: 'm50', name: 'Сапфировый Опенёк', kind: 'mushroom', accessory: 'crystals', animStyle: 'glimmer', trait: 'crystal', isBoss: false, baseHp: 30, taunt: 'Я светлюсь!', colors: ['#60a5fa', '#1d4ed8', '#dbeafe']},
  {id: 'm51', name: 'Лиловая Поганочка', kind: 'mushroom', accessory: 'rune_ring', animStyle: 'sway', trait: 'mystic', isBoss: false, baseHp: 30, taunt: 'Не тронь шляпку!', colors: ['#c084fc', '#6b21a8', '#f5d0fe']},
  {id: 'm52', name: 'Клубничный Грибок', kind: 'mushroom', accessory: 'crown', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Сладкий сюрприз!', colors: ['#fb7185', '#be123c', '#ffe4e6']},
  {id: 'm53', name: 'Фосфорный Трюфель', kind: 'mushroom', accessory: 'halo', animStyle: 'pulse', trait: 'star_aura', isBoss: false, baseHp: 55, taunt: 'Сияю в темноте!', colors: ['#34d399', '#065f46', '#fef08a']},
  {id: 'm54', name: 'Огненная Лисичка', kind: 'mushroom', accessory: 'flames', animStyle: 'sway', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Жгучий споровик!', colors: ['#fb923c', '#9a3412', '#fde047']},
  {id: 'm55', name: 'Королевский Шампиньон', kind: 'mimic', accessory: 'crown', animStyle: 'stalk', trait: 'giant', isBoss: false, baseHp: 60, taunt: 'Уступи дорогу!', colors: ['#e2e8f0', '#64748b', '#fbbf24']},
  {id: 'm56', name: 'Сыроежка-Загадка', kind: 'mimic', accessory: 'none', animStyle: 'sway', trait: 'mirror', isBoss: false, baseHp: 30, taunt: 'Где правда?', colors: ['#f472b6', '#9d174d', '#fdf2f8']},
  {id: 'm57', name: 'Моховой Груздь', kind: 'mimic', accessory: 'spikes', animStyle: 'pulse', trait: 'armored', isBoss: false, baseHp: 30, taunt: 'Толстая шляпка!', colors: ['#84cc16', '#365314', '#d9f99d']},
  {id: 'm58', name: 'Ледяной Сморчок', kind: 'mimic', accessory: 'crystals', animStyle: 'tremble', trait: 'frost', isBoss: false, baseHp: 55, taunt: 'Хруст-хруст!', colors: ['#7dd3fc', '#0369a1', '#e0f2fe']},

  // Golems & Beetles (m59..m68)
  {id: 'm59', name: 'Гранитный Громила', kind: 'golem', accessory: 'none', animStyle: 'stalk', trait: 'giant', isBoss: false, baseHp: 60, taunt: 'Бам-бум!', colors: ['#9ca3af', '#4b5563', '#1f2937']},
  {id: 'm60', name: 'Аметистовый Страж', kind: 'golem', accessory: 'crystals', animStyle: 'pulse', trait: 'crystal', isBoss: false, baseHp: 60, taunt: 'Фиолетовая мощь!', colors: ['#c084fc', '#581c87', '#e9d5ff']},
  {id: 'm61', name: 'Песчаный Колосс', kind: 'golem', accessory: 'horns', animStyle: 'sway', trait: 'armored', isBoss: false, baseHp: 60, taunt: 'Ветер пустыни!', colors: ['#fcd34d', '#b45309', '#78350f']},
  {id: 'm62', name: 'Базальтовый Кубик', kind: 'golem', accessory: 'flames', animStyle: 'tremble', trait: 'ember', isBoss: false, baseHp: 60, taunt: 'Лава внутри!', colors: ['#78716c', '#292524', '#fb923c']},
  {id: 'm63', name: 'Рубиновый Жук', kind: 'beetle', accessory: 'crystals', animStyle: 'orbit', trait: 'armored', isBoss: false, baseHp: 30, taunt: 'Жу-жу!', colors: ['#fb7185', '#9f1239', '#fecdd3']},
  {id: 'm64', name: 'Золотой Скарабей', kind: 'beetle', accessory: 'crown', animStyle: 'glimmer', trait: 'star_aura', isBoss: false, baseHp: 30, taunt: 'Блестящий панцирь!', colors: ['#fde047', '#b45309', '#fef9c3']},
  {id: 'm65', name: 'Сапфировый Рогач', kind: 'beetle', accessory: 'horns', animStyle: 'stalk', trait: 'giant', isBoss: false, baseHp: 60, taunt: 'Ого-го, рога!', colors: ['#38bdf8', '#1e40af', '#bae6fd']},
  {id: 'm66', name: 'Ночной Светляк-Жук', kind: 'beetle', accessory: 'halo', animStyle: 'float', trait: 'mystic', isBoss: false, baseHp: 30, taunt: 'Догони огонёк!', colors: ['#a78bfa', '#3730a3', '#fde047']},
  {id: 'm67', name: 'Медный Щитоносец', kind: 'beetle', accessory: 'spikes', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 30, taunt: 'Звяк-бряк!', colors: ['#fb923c', '#7c2d12', '#e2e8f0']},
  {id: 'm68', name: 'Изумрудный Скарабей', kind: 'beetle', accessory: 'wings', animStyle: 'bounce', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Вжих по листу!', colors: ['#34d399', '#065f46', '#a7f3d0']},

  // Bats (m69..m76)
  {id: 'm69', name: 'Крошка-Нетопырь', kind: 'bat', accessory: 'none', animStyle: 'float', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Пик-пик!', colors: ['#64748b', '#1e293b', '#c084fc']},
  {id: 'm70', name: 'Пурпурная Крылатка', kind: 'bat', accessory: 'wings', animStyle: 'orbit', trait: 'shadow_veil', isBoss: false, baseHp: 30, taunt: 'Тень летит!', colors: ['#a855f7', '#3b0764', '#f472b6']},
  {id: 'm71', name: 'Ягодная Летучка', kind: 'bat', accessory: 'crown', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Перевернусь!', colors: ['#f472b6', '#831843', '#fde047']},
  {id: 'm72', name: 'Ледяная Крылоночь', kind: 'bat', accessory: 'crystals', animStyle: 'glimmer', trait: 'frost', isBoss: false, baseHp: 30, taunt: 'Морозный взмах!', colors: ['#7dd3fc', '#0c4a6e', '#e0f2fe']},
  {id: 'm73', name: 'Грозовая Нетопырка', kind: 'bat', accessory: 'spikes', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 30, taunt: 'Пик-молния!', colors: ['#fde047', '#312e81', '#38bdf8']},
  {id: 'm74', name: 'Угольный Крылан', kind: 'bat', accessory: 'flames', animStyle: 'float', trait: 'ember', isBoss: false, baseHp: 55, taunt: 'Искра в небе!', colors: ['#f97316', '#431407', '#fef08a']},
  {id: 'm75', name: 'Зеркальная Крылатка', kind: 'bat', accessory: 'rune_ring', animStyle: 'orbit', trait: 'mirror', isBoss: false, baseHp: 55, taunt: 'Сколько нас?', colors: ['#818cf8', '#1e1b4b', '#22d3ee']},
  {id: 'm76', name: 'Звёздный Вампирчик', kind: 'bat', accessory: 'halo', animStyle: 'glimmer', trait: 'star_aura', isBoss: false, baseHp: 55, taunt: 'Люблю смех!', colors: ['#c084fc', '#1e1b4b', '#fde047']},

  // Crystal Orbs (m77..m84)
  {id: 'm77', name: 'Осколок Зари', kind: 'crystal_orb', accessory: 'none', animStyle: 'orbit', trait: 'star_aura', isBoss: false, baseHp: 30, taunt: 'Динь-динь!', colors: ['#fde047', '#f472b6', '#ffffff']},
  {id: 'm78', name: 'Лазурный Шар Рун', kind: 'crystal_orb', accessory: 'rune_ring', animStyle: 'glimmer', trait: 'mystic', isBoss: false, baseHp: 30, taunt: 'Кручу загадку!', colors: ['#38bdf8', '#1e3a8a', '#bae6fd']},
  {id: 'm79', name: 'Изумрудный Маятник', kind: 'crystal_orb', accessory: 'crystals', animStyle: 'sway', trait: 'crystal', isBoss: false, baseHp: 30, taunt: 'Тик-так!', colors: ['#34d399', '#065f46', '#a7f3d0']},
  {id: 'm80', name: 'Рубиновое Ядро', kind: 'crystal_orb', accessory: 'flames', animStyle: 'pulse', trait: 'ember', isBoss: false, baseHp: 60, taunt: 'Пылаю!', colors: ['#fb7185', '#9f1239', '#fde047']},
  {id: 'm81', name: 'Призма Снежинки', kind: 'crystal_orb', accessory: 'halo', animStyle: 'orbit', trait: 'frost', isBoss: false, baseHp: 55, taunt: 'Искрюсь льдом!', colors: ['#bae6fd', '#0284c7', '#ffffff']},
  {id: 'm82', name: 'Зеркальная Сфера', kind: 'crystal_orb', accessory: 'rune_ring', animStyle: 'glimmer', trait: 'mirror', isBoss: false, baseHp: 60, taunt: 'Отражу ошибку!', colors: ['#e0e7ff', '#6366f1', '#f472b6']},
  {id: 'm83', name: 'Штормовая Капля', kind: 'crystal_orb', accessory: 'spikes', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 55, taunt: 'Бзз-з-з!', colors: ['#facc15', '#1d4ed8', '#e0f2fe']},
  {id: 'm84', name: 'Теневой Орбик', kind: 'crystal_orb', accessory: 'wings', animStyle: 'float', trait: 'shadow_veil', isBoss: false, baseHp: 60, taunt: 'Угадай формулу!', colors: ['#7e22ce', '#1e1b4b', '#22d3ee']},

  // Lantern Imps (m85..m92)
  {id: 'm85', name: 'Огонёк-Шалун', kind: 'lantern_imp', accessory: 'none', animStyle: 'bounce', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Прыг к костру!', colors: ['#fbbf24', '#ea580c', '#fef9c3']},
  {id: 'm86', name: 'Синий Фонарщик', kind: 'lantern_imp', accessory: 'crystals', animStyle: 'float', trait: 'frost', isBoss: false, baseHp: 30, taunt: 'Свет холодный!', colors: ['#38bdf8', '#1d4ed8', '#e0f2fe']},
  {id: 'm87', name: 'Зелёный Блуждай', kind: 'lantern_imp', accessory: 'rune_ring', animStyle: 'sway', trait: 'toxic', isBoss: false, baseHp: 30, taunt: 'Не сверни!', colors: ['#4ade80', '#14532d', '#fef08a']},
  {id: 'm88', name: 'Тыквенный Чертик', kind: 'lantern_imp', accessory: 'horns', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Бу! Испугалась?', colors: ['#fb923c', '#7c2d12', '#fde047']},
  {id: 'm89', name: 'Звёздный Лампадник', kind: 'lantern_imp', accessory: 'halo', animStyle: 'glimmer', trait: 'star_aura', isBoss: false, baseHp: 30, taunt: 'Свети, фонарик!', colors: ['#a78bfa', '#4c1d95', '#fef08a']},
  {id: 'm90', name: 'Грозовой Светочек', kind: 'lantern_imp', accessory: 'spikes', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 55, taunt: 'Искра-вспышка!', colors: ['#fde047', '#ca8a04', '#38bdf8']},
  {id: 'm91', name: 'Малиновый Имп', kind: 'lantern_imp', accessory: 'wings', animStyle: 'orbit', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Не поймаешь!', colors: ['#f472b6', '#be185d', '#fde047']},
  {id: 'm92', name: 'Сумеречный Светоч', kind: 'lantern_imp', accessory: 'crown', animStyle: 'pulse', trait: 'shadow_veil', isBoss: false, baseHp: 60, taunt: 'Маленький король!', colors: ['#6366f1', '#1e1b4b', '#fbbf24']},

  // Boars (m93..m98)
  {id: 'm93', name: 'Желудёвый Кабанчик', kind: 'boar', accessory: 'none', animStyle: 'stalk', trait: 'giant', isBoss: false, baseHp: 30, taunt: 'Хрум-хрю!', colors: ['#b45309', '#78350f', '#fde68a']},
  {id: 'm94', name: 'Ледяной Хрячок', kind: 'boar', accessory: 'crystals', animStyle: 'tremble', trait: 'frost', isBoss: false, baseHp: 55, taunt: 'Сосулька-пятачок!', colors: ['#bae6fd', '#0369a1', '#f8fafc']},
  {id: 'm95', name: 'Бронебойный Вепрь', kind: 'boar', accessory: 'spikes', animStyle: 'stalk', trait: 'armored', isBoss: false, baseHp: 60, taunt: 'Я как танк!', colors: ['#64748b', '#334155', '#f8fafc']},
  {id: 'm96', name: 'Угольный Поросёнок', kind: 'boar', accessory: 'flames', animStyle: 'bounce', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Горячий пятачок!', colors: ['#fb923c', '#9a3412', '#fef08a']},
  {id: 'm97', name: 'Радужный Хрюня', kind: 'boar', accessory: 'crown', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Хрю-хи-хи!', colors: ['#f9a8d4', '#a855f7', '#fde047']},
  {id: 'm98', name: 'Громовой Кабан', kind: 'boar', accessory: 'horns', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 60, taunt: 'Топ-гром!', colors: ['#475569', '#1e1b4b', '#fde047']},

  // Spiders (m99..m105)
  {id: 'm99', name: 'Паучок-Снежинка', kind: 'spider', accessory: 'crystals', animStyle: 'sway', trait: 'frost', isBoss: false, baseHp: 30, taunt: 'Серебряная нить!', colors: ['#e0f2fe', '#0284c7', '#ffffff']},
  {id: 'm100', name: 'Карамельный Ткач', kind: 'spider', accessory: 'none', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Липкая паутина!', colors: ['#f472b6', '#be185d', '#fef3c7']},
  {id: 'm101', name: 'Ядовитый Прядёныш', kind: 'spider', accessory: 'spikes', animStyle: 'stalk', trait: 'toxic', isBoss: false, baseHp: 30, taunt: 'Ш-ш-ш!', colors: ['#a3e635', '#365314', '#bef264']},
  {id: 'm102', name: 'Кварцевый Паук', kind: 'spider', accessory: 'rune_ring', animStyle: 'glimmer', trait: 'mirror', isBoss: false, baseHp: 30, taunt: 'Восемь зеркал!', colors: ['#c084fc', '#4c1d95', '#38bdf8']},
  {id: 'm103', name: 'Искорка-Паутинка', kind: 'spider', accessory: 'flames', animStyle: 'orbit', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Жаркая сеть!', colors: ['#fb923c', '#7c2d12', '#fde047']},
  {id: 'm104', name: 'Электрический Прях', kind: 'spider', accessory: 'horns', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 55, taunt: 'Зудит лапка!', colors: ['#fde047', '#1e3a8a', '#38bdf8']},
  {id: 'm105', name: 'Шёлковый Астролог', kind: 'spider', accessory: 'halo', animStyle: 'float', trait: 'star_aura', isBoss: false, baseHp: 60, taunt: 'Сетка созвездий!', colors: ['#818cf8', '#312e81', '#fef08a']},

  // Owls (m106..m111)
  {id: 'm106', name: 'Лесной Сычик', kind: 'owl', accessory: 'none', animStyle: 'sway', trait: 'mystic', isBoss: false, baseHp: 30, taunt: 'Угу! Считай!', colors: ['#a16207', '#713f12', '#fef3c7']},
  {id: 'm107', name: 'Полярная Совушка', kind: 'owl', accessory: 'crystals', animStyle: 'glimmer', trait: 'frost', isBoss: false, baseHp: 30, taunt: 'Зимняя мудрость!', colors: ['#f8fafc', '#60a5fa', '#0c4a6e']},
  {id: 'm108', name: 'Медная Сова', kind: 'owl', accessory: 'spikes', animStyle: 'pulse', trait: 'armored', isBoss: false, baseHp: 55, taunt: 'Бронзовые перья!', colors: ['#fb923c', '#9a3412', '#fef3c7']},
  {id: 'm109', name: 'Неоновая Неясыть', kind: 'owl', accessory: 'rune_ring', animStyle: 'orbit', trait: 'mirror', isBoss: false, baseHp: 55, taunt: 'Смотри в оба!', colors: ['#22d3ee', '#312e81', '#f472b6']},
  {id: 'm110', name: 'Феникс-Совёнок', kind: 'owl', accessory: 'flames', animStyle: 'float', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Тёплое крыло!', colors: ['#f97316', '#b91c1c', '#fde047']},
  {id: 'm111', name: 'Галактический Филин', kind: 'owl', accessory: 'crown', animStyle: 'glimmer', trait: 'star_aura', isBoss: false, baseHp: 60, taunt: 'Знаю все числа!', colors: ['#6366f1', '#1e1b4b', '#fde047']},

  // Crabs (m112..m117)
  {id: 'm112', name: 'Коралловый Крабик', kind: 'crab', accessory: 'none', animStyle: 'sway', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Бочком-бочком!', colors: ['#fb7185', '#e11d48', '#ffe4e6']},
  {id: 'm113', name: 'Алмазный Краб', kind: 'crab', accessory: 'crystals', animStyle: 'glimmer', trait: 'crystal', isBoss: false, baseHp: 30, taunt: 'Щёлк-алмаз!', colors: ['#22d3ee', '#0e7490', '#e0f2fe']},
  {id: 'm114', name: 'Железный Клешник', kind: 'crab', accessory: 'spikes', animStyle: 'stalk', trait: 'armored', isBoss: false, baseHp: 60, taunt: 'Прочный панцирь!', colors: ['#94a3b8', '#334155', '#38bdf8']},
  {id: 'm115', name: 'Песчаный Щипун', kind: 'crab', accessory: 'crown', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Клац-сюрприз!', colors: ['#fbbf24', '#b45309', '#fef3c7']},
  {id: 'm116', name: 'Электрический Омар', kind: 'crab', accessory: 'horns', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 55, taunt: 'Щёлк-искра!', colors: ['#38bdf8', '#1e3a8a', '#fde047']},
  {id: 'm117', name: 'Глубоководный Краб', kind: 'crab', accessory: 'rune_ring', animStyle: 'pulse', trait: 'shadow_veil', isBoss: false, baseHp: 60, taunt: 'Из глубин!', colors: ['#818cf8', '#1e1b4b', '#2dd4bf']},

  // Cacti (m118..m123)
  {id: 'm118', name: 'Мексиканский Кактусик', kind: 'cactus', accessory: 'crown', animStyle: 'sway', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Ой, колючка!', colors: ['#4ade80', '#15803d', '#f472b6']},
  {id: 'm119', name: 'Цветочный Опунчик', kind: 'cactus', accessory: 'halo', animStyle: 'pulse', trait: 'star_aura', isBoss: false, baseHp: 30, taunt: 'Нюхай цветок!', colors: ['#2dd4bf', '#0f766e', '#fde047']},
  {id: 'm120', name: 'Ледяной Суккулент', kind: 'cactus', accessory: 'crystals', animStyle: 'glimmer', trait: 'frost', isBoss: false, baseHp: 55, taunt: 'Морозные иголки!', colors: ['#bae6fd', '#0284c7', '#e0f2fe']},
  {id: 'm121', name: 'Огненный Колючка', kind: 'cactus', accessory: 'flames', animStyle: 'tremble', trait: 'ember', isBoss: false, baseHp: 30, taunt: 'Горячие шипы!', colors: ['#84cc16', '#365314', '#fb923c']},
  {id: 'm122', name: 'Боевой Кактусище', kind: 'cactus', accessory: 'spikes', animStyle: 'stalk', trait: 'armored', isBoss: false, baseHp: 60, taunt: 'Крепкий ствол!', colors: ['#16a34a', '#14532d', '#fde047']},
  {id: 'm123', name: 'Лунный Кактус', kind: 'cactus', accessory: 'rune_ring', animStyle: 'sway', trait: 'mystic', isBoss: false, baseHp: 55, taunt: 'Цвету ночью!', colors: ['#a78bfa', '#4c1d95', '#f9a8d4']},

  // Ghosts (m124..m130)
  {id: 'm124', name: 'Пугливый Дух', kind: 'ghost', accessory: 'none', animStyle: 'float', trait: 'swift', isBoss: false, baseHp: 30, taunt: 'Ой, прячусь!', colors: ['#f1f5f9', '#94a3b8', '#334155']},
  {id: 'm125', name: 'Мятное Привидение', kind: 'ghost', accessory: 'halo', animStyle: 'float', trait: 'toxic', isBoss: false, baseHp: 30, taunt: 'Свежий ветерок!', colors: ['#a7f3d0', '#10b981', '#064e3b']},
  {id: 'm126', name: 'Сахарный Призрак', kind: 'ghost', accessory: 'crown', animStyle: 'bounce', trait: 'trickster', isBoss: false, baseHp: 30, taunt: 'Конфетки или счёт?', colors: ['#fbcfe8', '#db2777', '#831843']},
  {id: 'm127', name: 'Ледяная Тень', kind: 'ghost', accessory: 'crystals', animStyle: 'glimmer', trait: 'frost', isBoss: false, baseHp: 55, taunt: 'Бр-р, сквозняк!', colors: ['#bae6fd', '#38bdf8', '#075985']},
  {id: 'm128', name: 'Огненный Фантом', kind: 'ghost', accessory: 'flames', animStyle: 'orbit', trait: 'ember', isBoss: false, baseHp: 55, taunt: 'Яркий как свеча!', colors: ['#fed7aa', '#f97316', '#7c2d12']},
  {id: 'm129', name: 'Грозовое Облачко', kind: 'ghost', accessory: 'spikes', animStyle: 'tremble', trait: 'thunder', isBoss: false, baseHp: 55, taunt: 'Ба-бах!', colors: ['#e2e8f0', '#64748b', '#fde047']},
  {id: 'm130', name: 'Кристальный Фантом', kind: 'ghost', accessory: 'wings', animStyle: 'orbit', trait: 'mirror', isBoss: false, baseHp: 60, taunt: 'Пройди зеркало!', colors: ['#e9d5ff', '#7e22ce', '#22d3ee']},
];

// 25 unique towering additional bosses (b16..b40) -> combined pool: 40
export const EXTENDED_BOSS_MONSTERS: MonsterDef[] = [
  {id: 'b16', name: 'Грозовой Грифон-Король', kind: 'phoenix_boss', accessory: 'horns', animStyle: 'orbit', trait: 'thunder', isBoss: true, baseHp: 175, taunt: 'Мои крылья гремят как гром!', colors: ['#38bdf8', '#1e3a8a', '#fde047']},
  {id: 'b17', name: 'Архи-Жук Бриллиант', kind: 'golem_king', accessory: 'crystals', animStyle: 'glimmer', trait: 'shield_phase', isBoss: true, baseHp: 195, taunt: 'Алмазный щит не пробить!', colors: ['#22d3ee', '#0e7490', '#e0f2fe']},
  {id: 'b18', name: 'Император Мотыльков', kind: 'moth_boss', accessory: 'wings', animStyle: 'float', trait: 'mirror', isBoss: true, baseHp: 170, taunt: 'Миллион огней — выбери верный!', colors: ['#f9a8d4', '#7e22ce', '#fde047']},
  {id: 'b19', name: 'Кракен Глубин', kind: 'kraken_boss', accessory: 'crystals', animStyle: 'sway', trait: 'frost', isBoss: true, baseHp: 210, taunt: 'Восемь щупалец — восемь задач!', colors: ['#2dd4bf', '#134e4a', '#e0f2fe']},
  {id: 'b20', name: 'Огненный Змей Горыныч', kind: 'serpent_boss', accessory: 'flames', animStyle: 'sway', trait: 'enrage_fast', isBoss: true, baseHp: 215, taunt: 'Быстрый счёт спасёт от жара!', colors: ['#fb923c', '#991b1b', '#fef08a']},
  {id: 'b21', name: 'Комета-Странник', kind: 'comet_boss', accessory: 'halo', animStyle: 'orbit', trait: 'star_aura', isBoss: true, baseHp: 200, taunt: 'Успей за хвостом кометы!', colors: ['#fde047', '#4f46e5', '#f472b6']},
  {id: 'b22', name: 'Малиновый Король Жвачек', kind: 'slime_boss', accessory: 'crown', animStyle: 'bounce', trait: 'trickster', isBoss: true, baseHp: 155, taunt: 'Мой замок из пружинок!', colors: ['#f472b6', '#be185d', '#fde047']},
  {id: 'b23', name: 'Волк Северного Ветра', kind: 'wolf_boss', accessory: 'wings', animStyle: 'stalk', trait: 'swift', isBoss: true, baseHp: 170, taunt: 'Я быстрее самой вьюги!', colors: ['#e0f2fe', '#1d4ed8', '#38bdf8']},
  {id: 'b24', name: 'Золотой Олень Зари', kind: 'deer_boss', accessory: 'halo', animStyle: 'glimmer', trait: 'star_aura', isBoss: true, baseHp: 215, taunt: 'Свет рогов проверит твою силу!', colors: ['#fde047', '#b45309', '#fef9c3']},
  {id: 'b25', name: 'Рубиновый Виверн', kind: 'dragon_boss', accessory: 'spikes', animStyle: 'float', trait: 'enrage_fast', isBoss: true, baseHp: 215, taunt: 'Рубины охраняет пламя!', colors: ['#fb7185', '#881337', '#fde047']},
  {id: 'b26', name: 'Мраморный Колосс', kind: 'golem_king', accessory: 'crown', animStyle: 'pulse', trait: 'armored', isBoss: true, baseHp: 210, taunt: 'Твёрже самой скалы!', colors: ['#e2e8f0', '#475569', '#fbbf24']},
  {id: 'b27', name: 'Лунная Королева Мотыльков', kind: 'moth_boss', accessory: 'halo', animStyle: 'glimmer', trait: 'shadow_veil', isBoss: true, baseHp: 190, taunt: 'Танцуй под светом луны!', colors: ['#c084fc', '#312e81', '#e0f2fe']},
  {id: 'b28', name: 'Осьминог Зеркального Моря', kind: 'kraken_boss', accessory: 'rune_ring', animStyle: 'orbit', trait: 'mirror', isBoss: true, baseHp: 210, taunt: 'Где настоящее сокровище?', colors: ['#818cf8', '#1e1b4b', '#f472b6']},
  {id: 'b29', name: 'Нефритовый Змей', kind: 'serpent_boss', accessory: 'crystals', animStyle: 'sway', trait: 'toxic', isBoss: true, baseHp: 185, taunt: 'Изумрудные кольца тайны!', colors: ['#34d399', '#064e3b', '#a7f3d0']},
  {id: 'b30', name: 'Астероид-Хранитель', kind: 'comet_boss', accessory: 'rune_ring', animStyle: 'pulse', trait: 'giant', isBoss: true, baseHp: 215, taunt: 'Я тяжелее тысячи гор!', colors: ['#94a3b8', '#312e81', '#fb923c']},
  {id: 'b31', name: 'Титановый Мамонт', kind: 'mammoth_boss', accessory: 'spikes', animStyle: 'stalk', trait: 'armored', isBoss: true, baseHp: 215, taunt: 'Моя броня блестит!', colors: ['#cbd5e1', '#334155', '#22d3ee']},
  {id: 'b32', name: 'Сапфировый Василиск', kind: 'basilisk_boss', accessory: 'horns', animStyle: 'tremble', trait: 'shield_phase', isBoss: true, baseHp: 195, taunt: 'Не мигай перед щитом!', colors: ['#38bdf8', '#1e3a8a', '#fde047']},
  {id: 'b33', name: 'Фараон-Сфинкс Загадок', kind: 'sphinx_boss', accessory: 'halo', animStyle: 'pulse', trait: 'mystic', isBoss: true, baseHp: 210, taunt: 'Ответь верно — открою клад!', colors: ['#f59e0b', '#78350f', '#22d3ee']},
  {id: 'b34', name: 'Лорд Полярных Теней', kind: 'shadow_lord', accessory: 'crystals', animStyle: 'float', trait: 'frost', isBoss: true, baseHp: 220, taunt: 'Твоё тепло — твой главный щит!', colors: ['#38bdf8', '#0f172a', '#a78bfa']},
  {id: 'b35', name: 'Пламенный Дракон Заката', kind: 'dragon_boss', accessory: 'flames', animStyle: 'orbit', trait: 'ember', isBoss: true, baseHp: 220, taunt: 'Закат окрасит небо!', colors: ['#f97316', '#9d174d', '#fde047']},
  {id: 'b36', name: 'Солнечный Мотылёк', kind: 'moth_boss', accessory: 'crown', animStyle: 'float', trait: 'star_aura', isBoss: true, baseHp: 205, taunt: 'Приветствую свет знаний!', colors: ['#fde047', '#ea580c', '#fff7ed']},
  {id: 'b37', name: 'Царь Глубин Кракенус', kind: 'kraken_boss', accessory: 'crown', animStyle: 'pulse', trait: 'shield_phase', isBoss: true, baseHp: 215, taunt: 'Волна за волной!', colors: ['#60a5fa', '#1e3a8a', '#fde047']},
  {id: 'b38', name: 'Галактический Змей', kind: 'serpent_boss', accessory: 'halo', animStyle: 'orbit', trait: 'mirror', isBoss: true, baseHp: 220, taunt: 'Кольца Млечного пути!', colors: ['#c084fc', '#1e1b4b', '#22d3ee']},
  {id: 'b39', name: 'Хранитель Комет 99', kind: 'comet_boss', accessory: 'wings', animStyle: 'glimmer', trait: 'enrage_fast', isBoss: true, baseHp: 220, taunt: 'Полный вперёд к рассвету!', colors: ['#22d3ee', '#7e22ce', '#fde047']},
  {id: 'b40', name: 'Император Великого Рассвета', kind: 'golem_king', accessory: 'halo', animStyle: 'orbit', trait: 'star_aura', isBoss: true, baseHp: 220, taunt: 'Достойная Хранительница леса!', colors: ['#fde047', '#db2777', '#2dd4bf']},
];
