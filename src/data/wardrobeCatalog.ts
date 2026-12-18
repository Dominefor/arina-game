import type {AvatarConfig, CatalogItem, ItemCategory, PetEffectKind, Rarity} from '../types/game';

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  outfit: 'Наряды',
  pet: 'Питомцы',
  hairStyle: 'Причёски',
  hairColor: 'Цвет волос',
  headAccessory: 'Голова',
  backItem: 'Крылья / Спина',
  weapon: 'Оружие',
  faceExpr: 'Лицо',
  skinTone: 'Тон кожи',
};

const EFFECT_BONUS_LABELS: Record<PetEffectKind, string> = {
  shield: '+1 Щит в начале каждого боя',
  combo: '+5 к урону комбо и +2 💎 за босса',
  firefly: 'Золотые светлячки прилетают в 2 раза чаще',
  charge: 'Супер-удар заряжается за 3 ответа вместо 4',
  dragon: '+10 урона ко всем атакам и +1 ❤️ при входе к боссу',
  damage: '+8 к урону каждой атаки',
  diamonds: '+2 💎 за победу над боссом',
  crit: '+15 к урону быстрых критов',
};

export const WARDROBE_CATALOG: CatalogItem[] = [
  // ======================== 1. SKIN TONES (20) ========================
  {id: 'skin_fair', category: 'skinTone', name: 'Светлый персик', description: 'Тёплый нежный оттенок', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#ffe0cc', '#f4bfa1']},
  {id: 'skin_warm', category: 'skinTone', name: 'Медовый', description: 'Золотистый летний загар', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#f1c27d', '#d99b52']},
  {id: 'skin_tan', category: 'skinTone', name: 'Карамельный', description: 'Тёплый ореховый тон', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#c68642', '#9b6027']},
  {id: 'skin_berry', category: 'skinTone', name: 'Лунный свет', description: 'Сказочный сияющий тон', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#fff0e6', '#ecc9bc']},
  {id: 'skin_apricot', category: 'skinTone', name: 'Абрикосовый', description: 'Мягкий фруктовый румянец', price: 10, rarity: 'common', previewColors: ['#ffd5b8', '#eda680']},
  {id: 'skin_pearl', category: 'skinTone', name: 'Розовый жемчуг', description: 'Нежный перламутровый блеск', price: 12, rarity: 'common', previewColors: ['#ffe8f0', '#f3bdd0']},
  {id: 'skin_olive', category: 'skinTone', name: 'Оливковый', description: 'Средиземноморский оттенок', price: 12, rarity: 'common', previewColors: ['#e0c097', '#b99366']},
  {id: 'skin_bronze', category: 'skinTone', name: 'Золотая бронза', description: 'Сияние солнечного пляжа', price: 14, rarity: 'rare', previewColors: ['#d4975c', '#a86b35']},
  {id: 'skin_cocoa', category: 'skinTone', name: 'Шоколадный', description: 'Тёплый какао-оттенок', price: 14, rarity: 'rare', previewColors: ['#8d5524', '#633712']},
  {id: 'skin_vanilla', category: 'skinTone', name: 'Ванильный пломбир', description: 'Светлый сливочный тон', price: 12, rarity: 'common', previewColors: ['#fff5eb', '#ebd5c3']},
  {id: 'skin_elf_mint', category: 'skinTone', name: 'Лесная фея', description: 'Сказочный нежно-мятный тон', price: 22, rarity: 'epic', previewColors: ['#d1fae5', '#6ee7b7']},
  {id: 'skin_sky_sprite', category: 'skinTone', name: 'Небесная нимфа', description: 'Лёгкий голубоватый оттенок', price: 22, rarity: 'epic', previewColors: ['#e0f2fe', '#93c5fd']},
  {id: 'skin_lavender', category: 'skinTone', name: 'Лавандовый сон', description: 'Сиреневое свечение луны', price: 24, rarity: 'epic', previewColors: ['#f3e8ff', '#d8b4fe']},
  {id: 'skin_frost', category: 'skinTone', name: 'Снежная королева', description: 'Прохладный ледяной фарфор', price: 20, rarity: 'rare', previewColors: ['#f0f9ff', '#bae6fd']},
  {id: 'skin_coral', category: 'skinTone', name: 'Коралловый закат', description: 'Тёплый розоватый тон', price: 16, rarity: 'rare', previewColors: ['#ffd6cf', '#f59e91']},
  {id: 'skin_sand', category: 'skinTone', name: 'Пустынный песок', description: 'Мягкий золотистый оттенок', price: 14, rarity: 'common', previewColors: ['#f5d7b3', '#cfa87e']},
  {id: 'skin_stardust', category: 'skinTone', name: 'Звёздная пыль', description: 'Волшебный тон галактики', price: 30, rarity: 'legendary', previewColors: ['#ede9fe', '#a78bfa']},
  {id: 'skin_strawberry', category: 'skinTone', name: 'Клубничное молоко', description: 'Сладкий пастельный оттенок', price: 18, rarity: 'rare', previewColors: ['#ffe4ec', '#f9a8d4']},
  {id: 'skin_walnut', category: 'skinTone', name: 'Солнечный орех', description: 'Насыщенный золотой каштан', price: 16, rarity: 'rare', previewColors: ['#b57745', '#875126']},
  {id: 'skin_sunbeam', category: 'skinTone', name: 'Золотой рассвет', description: 'Лучистый свет 99-й ночи', price: 32, rarity: 'legendary', previewColors: ['#fef3c7', '#fcd34d']},

  // ======================== 2. FACE EXPRESSIONS (20) ========================
  {id: 'face_smile', category: 'faceExpr', variant: 'smile', name: 'Милая улыбка', description: 'Приветливый взгляд искательницы', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#fde68a', '#f472b6']},
  {id: 'face_starry', category: 'faceExpr', variant: 'starry', name: 'Звёздные глаза', description: 'Искрятся от магии леса', price: 15, rarity: 'rare', previewColors: ['#60a5fa', '#fef08a']},
  {id: 'face_brave', category: 'faceExpr', variant: 'brave', name: 'Решительная воительница', description: 'Смелый взгляд перед боем с боссом', price: 20, rarity: 'rare', previewColors: ['#fb7185', '#f59e0b']},
  {id: 'face_wink', category: 'faceExpr', variant: 'wink', name: 'Подмигивание', description: 'Игривое настроение!', price: 18, rarity: 'rare', previewColors: ['#c084fc', '#f472b6']},
  {id: 'face_laugh', category: 'faceExpr', variant: 'laugh', name: 'Звонкий смех', description: 'Когда победила босса!', price: 16, rarity: 'common', previewColors: ['#fde047', '#fb7185']},
  {id: 'face_cat_mouth', category: 'faceExpr', variant: 'cat_mouth', name: 'Кошачья улыбка :3', description: 'Милая мордочка кисы', price: 22, rarity: 'rare', previewColors: ['#f472b6', '#fbcfe8']},
  {id: 'face_heart_eyes', category: 'faceExpr', variant: 'heart_eyes', name: 'Глаза-сердечки', description: 'Обожание милых питомцев!', price: 26, rarity: 'epic', previewColors: ['#fb7185', '#e11d48']},
  {id: 'face_dreamy', category: 'faceExpr', variant: 'dreamy', name: 'Мечтательница', description: 'Пушистые реснички и грёзы', price: 16, rarity: 'common', previewColors: ['#a78bfa', '#f9a8d4']},
  {id: 'face_genius', category: 'faceExpr', variant: 'genius', name: 'Умный прищур', description: 'Решает задачу за секунду!', price: 20, rarity: 'rare', previewColors: ['#38bdf8', '#818cf8']},
  {id: 'face_tongue', category: 'faceExpr', variant: 'tongue', name: 'Озорной язычок', description: 'Весёлая шалунья', price: 22, rarity: 'rare', previewColors: ['#f472b6', '#fb7185']},
  {id: 'face_shy', category: 'faceExpr', variant: 'shy', name: 'Нежный румянец', description: 'Тёплое смущение от комплимента', price: 14, rarity: 'common', previewColors: ['#fda4af', '#f43f5e']},
  {id: 'face_sparkle_big', category: 'faceExpr', variant: 'sparkle_big', name: 'Огромные искорки', description: 'Как в лучшем аниме!', price: 28, rarity: 'epic', previewColors: ['#22d3ee', '#fef08a']},
  {id: 'face_rainbow', category: 'faceExpr', variant: 'rainbow', name: 'Радужные зрачки', description: 'Сияние всех цветов неба', price: 36, rarity: 'legendary', previewColors: ['#f472b6', '#38bdf8']},
  {id: 'face_sleepy', category: 'faceExpr', variant: 'sleepy', name: 'Сонная совушка', description: 'Ночное дежурство у костра', price: 16, rarity: 'common', previewColors: ['#818cf8', '#c084fc']},
  {id: 'face_focus', category: 'faceExpr', variant: 'focus', name: 'Точный прицел', description: 'Ни одна цифра не скроется!', price: 22, rarity: 'rare', previewColors: ['#34d399', '#10b981']},
  {id: 'face_crystal', category: 'faceExpr', variant: 'crystal', name: 'Кристальный взгляд', description: 'Изумрудное сияние глаз', price: 32, rarity: 'epic', previewColors: ['#2dd4bf', '#34d399']},
  {id: 'face_smirk', category: 'faceExpr', variant: 'smirk', name: 'Хитрюга', description: 'Знает ответ заранее!', price: 20, rarity: 'rare', previewColors: ['#fbbf24', '#f59e0b']},
  {id: 'face_excited', category: 'faceExpr', variant: 'excited', name: 'Восторг!', description: 'Ура, выпала редкая вещь!', price: 24, rarity: 'epic', previewColors: ['#fde047', '#ec4899']},
  {id: 'face_calm', category: 'faceExpr', variant: 'calm', name: 'Спокойствие леса', description: 'Уверенная и мудрая улыбка', price: 15, rarity: 'common', previewColors: ['#4ade80', '#2dd4bf']},
  {id: 'face_legend_glow', category: 'faceExpr', variant: 'legend_glow', name: 'Золотые звёзды', description: 'Взгляд Хранительницы Рассвета', price: 42, rarity: 'legendary', previewColors: ['#fde047', '#f97316']},

  // ======================== 3. HAIR STYLES (20) ========================
  {id: 'hair_long', category: 'hairStyle', variant: 'long', name: 'Длинные локоны', description: 'Струящиеся волны до плеч', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#a855f7', '#ec4899']},
  {id: 'hair_twin', category: 'hairStyle', variant: 'twin', name: 'Два хвостика', description: 'Задорные хвостики на резинках', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#f472b6', '#fb7185']},
  {id: 'hair_bob', category: 'hairStyle', variant: 'bob', name: 'Стильное каре', description: 'Ровная чёлка и аккуратные края', price: 18, rarity: 'rare', previewColors: ['#38bdf8', '#818cf8']},
  {id: 'hair_buns', category: 'hairStyle', variant: 'buns', name: 'Пучки-ушки', description: 'Два пушистых космических пучка', price: 25, rarity: 'epic', previewColors: ['#c084fc', '#f472b6']},
  {id: 'hair_braid', category: 'hairStyle', variant: 'braid', name: 'Сказочная коса', description: 'Толстая длинная коса набок', price: 20, rarity: 'rare', previewColors: ['#f59e0b', '#fbbf24']},
  {id: 'hair_ponytail', category: 'hairStyle', variant: 'ponytail', name: 'Высокий хвост', description: 'Спортивный и динамичный стиль', price: 18, rarity: 'common', previewColors: ['#34d399', '#059669']},
  {id: 'hair_curly', category: 'hairStyle', variant: 'curly', name: 'Кудряшки-барашки', description: 'Пышные объёмные кудри', price: 22, rarity: 'rare', previewColors: ['#fb923c', '#ea580c']},
  {id: 'hair_pixie', category: 'hairStyle', variant: 'pixie', name: 'Стрижка пикси', description: 'Лёгкая короткая причёска феи', price: 16, rarity: 'common', previewColors: ['#2dd4bf', '#0d9488']},
  {id: 'hair_twin_braids', category: 'hairStyle', variant: 'twin_braids', name: 'Две косички', description: 'Милые косички с бантиками', price: 20, rarity: 'rare', previewColors: ['#f472b6', '#db2777']},
  {id: 'hair_mermaid', category: 'hairStyle', variant: 'mermaid', name: 'Волны русалки', description: 'Роскошные длинные пряди', price: 32, rarity: 'epic', previewColors: ['#22d3ee', '#3b82f6']},
  {id: 'hair_side_tail', category: 'hairStyle', variant: 'side_tail', name: 'Хвостик набок', description: 'Игривая асимметрия', price: 18, rarity: 'common', previewColors: ['#f9a8d4', '#ec4899']},
  {id: 'hair_princess_half', category: 'hairStyle', variant: 'princess_half', name: 'Причёска принцессы', description: 'Верхний пучок и локоны вниз', price: 28, rarity: 'epic', previewColors: ['#818cf8', '#6366f1']},
  {id: 'hair_drill_curls', category: 'hairStyle', variant: 'drill_curls', name: 'Спиральные хвосты', description: 'Праздничные локоны-пружинки', price: 34, rarity: 'epic', previewColors: ['#fbbf24', '#ec4899']},
  {id: 'hair_fluffy', category: 'hairStyle', variant: 'fluffy', name: 'Облачко', description: 'Супер-пышное мягкое каре', price: 22, rarity: 'rare', previewColors: ['#e0f2fe', '#a78bfa']},
  {id: 'hair_spiky', category: 'hairStyle', variant: 'spiky', name: 'Бунтарка-геймер', description: 'Стильные рваные прядки', price: 24, rarity: 'rare', previewColors: ['#a855f7', '#22d3ee']},
  {id: 'hair_crown_braid', category: 'hairStyle', variant: 'crown_braid', name: 'Коса-венок', description: 'Плетение вокруг головы', price: 26, rarity: 'epic', previewColors: ['#fde047', '#f59e0b']},
  {id: 'hair_ribbon_tails', category: 'hairStyle', variant: 'ribbon_tails', name: 'Хвосты с лентами', description: 'Длинные ленты на хвостиках', price: 30, rarity: 'epic', previewColors: ['#fb7185', '#f43f5e']},
  {id: 'hair_wavy_bob', category: 'hairStyle', variant: 'wavy_bob', name: 'Волнистый боб', description: 'Лёгкие завитки у щёчек', price: 18, rarity: 'common', previewColors: ['#c084fc', '#9333ea']},
  {id: 'hair_elf', category: 'hairStyle', variant: 'elf', name: 'Эльфийские пряди', description: 'Тонкие косички у лица', price: 35, rarity: 'legendary', previewColors: ['#34d399', '#fde047']},
  {id: 'hair_star_queen', category: 'hairStyle', variant: 'star_queen', name: 'Космическая королева', description: 'Пышные пучки со шлейфом', price: 42, rarity: 'legendary', previewColors: ['#a78bfa', '#f472b6']},

  // ======================== 4. HAIR COLORS (20) ========================
  {id: 'hcol_chestnut', category: 'hairColor', name: 'Каштановый', description: 'Тёплый лесной орех', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#7c3f23', '#4b2312']},
  {id: 'hcol_pink', category: 'hairColor', name: 'Розовый зефир', description: 'Нежный пастельно-розовый', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#f472b6', '#db2777']},
  {id: 'hcol_lavender', category: 'hairColor', name: 'Лавандовый', description: 'Сиреневый сумрак', price: 15, rarity: 'rare', previewColors: ['#c084fc', '#7e22ce']},
  {id: 'hcol_sky', category: 'hairColor', name: 'Небесно-голубой', description: 'Лёгкий как утренний туман', price: 15, rarity: 'rare', previewColors: ['#38bdf8', '#0284c7']},
  {id: 'hcol_gold', category: 'hairColor', name: 'Золотистый', description: 'Сияние солнечных зайчиков', price: 18, rarity: 'rare', previewColors: ['#fde047', '#eab308']},
  {id: 'hcol_neon', category: 'hairColor', name: 'Неоновый микс', description: 'Перелив бирюзы и фуксии', price: 30, rarity: 'epic', previewColors: ['#22d3ee', '#ec4899']},
  {id: 'hcol_black', category: 'hairColor', name: 'Вороново крыло', description: 'Глубокий бархатно-чёрный', price: 12, rarity: 'common', previewColors: ['#1e293b', '#0f172a']},
  {id: 'hcol_ginger', category: 'hairColor', name: 'Рыжая лисичка', description: 'Яркий огненно-медный цвет', price: 16, rarity: 'common', previewColors: ['#fb923c', '#c2410c']},
  {id: 'hcol_mint', category: 'hairColor', name: 'Мятное мороженое', description: 'Свежий бирюзовый оттенок', price: 18, rarity: 'rare', previewColors: ['#34d399', '#059669']},
  {id: 'hcol_cherry', category: 'hairColor', name: 'Вишнёвый сок', description: 'Сочный рубиново-бордовый', price: 20, rarity: 'rare', previewColors: ['#fb7185', '#9f1239']},
  {id: 'hcol_silver', category: 'hairColor', name: 'Лунное серебро', description: 'Снежный перламутр', price: 24, rarity: 'epic', previewColors: ['#e2e8f0', '#94a3b8']},
  {id: 'hcol_peach', category: 'hairColor', name: 'Персиковый неон', description: 'Тёплый коралловый блонд', price: 18, rarity: 'rare', previewColors: ['#fdba74', '#f472b6']},
  {id: 'hcol_indigo', category: 'hairColor', name: 'Глубокий космос', description: 'Тёмно-синий со звёздным блеском', price: 22, rarity: 'epic', previewColors: ['#6366f1', '#1e1b4b']},
  {id: 'hcol_lime', category: 'hairColor', name: 'Кислотный лайм', description: 'Смелый геймерский цвет', price: 24, rarity: 'epic', previewColors: ['#a3e635', '#4d7c0f']},
  {id: 'hcol_plum', category: 'hairColor', name: 'Спелая слива', description: 'Насыщенный ежевичный оттенок', price: 18, rarity: 'rare', previewColors: ['#9333ea', '#581c87']},
  {id: 'hcol_cotton_candy', category: 'hairColor', name: 'Сахарная вата', description: 'Дуэт нежно-розового и голубого', price: 28, rarity: 'epic', previewColors: ['#f9a8d4', '#38bdf8']},
  {id: 'hcol_honey', category: 'hairColor', name: 'Мёд и корица', description: 'Тёплый карамельный цвет', price: 14, rarity: 'common', previewColors: ['#d97706', '#78350f']},
  {id: 'hcol_aurora', category: 'hairColor', name: 'Северное сияние', description: 'Изумрудно-фиолетовый перелив', price: 36, rarity: 'legendary', previewColors: ['#2dd4bf', '#a855f7']},
  {id: 'hcol_fire', category: 'hairColor', name: 'Пламя феникса', description: 'Золотой переход в алый', price: 34, rarity: 'legendary', previewColors: ['#fde047', '#ef4444']},
  {id: 'hcol_rose_gold', category: 'hairColor', name: 'Розовое золото', description: 'Блестящий королевский тон', price: 32, rarity: 'legendary', previewColors: ['#fda4af', '#fbbf24']},

  // ======================== 5. OUTFITS (20) ========================
  {id: 'outfit_ranger', category: 'outfit', variant: 'ranger', name: 'Лесная следопытка', description: 'Удобная туника с золотым поясом', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#10b981', '#065f46']},
  {id: 'outfit_cat_hoodie', category: 'outfit', variant: 'cat_hoodie', name: 'Худи с кошачьими ушками', description: 'Уютная толстовка с лапками', price: 22, rarity: 'rare', previewColors: ['#f472b6', '#be185d']},
  {id: 'outfit_star_dress', category: 'outfit', variant: 'star_dress', name: 'Платье Звёздной Принцессы', description: 'Пышный подол со звёздной пылью', price: 35, rarity: 'epic', previewColors: ['#818cf8', '#4338ca']},
  {id: 'outfit_diamond_armor', category: 'outfit', variant: 'diamond_armor', name: 'Алмазная броня', description: 'Крепкая пиксельная защита из шахты', price: 45, rarity: 'legendary', previewColors: ['#22d3ee', '#0e7490']},
  {id: 'outfit_unicorn', category: 'outfit', variant: 'unicorn', name: 'Пижама-единорог', description: 'Мягкий радужный комбинезон', price: 28, rarity: 'rare', previewColors: ['#f9a8d4', '#a78bfa']},
  {id: 'outfit_gamer', category: 'outfit', variant: 'gamer', name: 'Неоновая куртка геймера', description: 'Для ночных рейдов в Roblox', price: 38, rarity: 'epic', previewColors: ['#a855f7', '#06b6d4']},
  {id: 'outfit_fairy_gown', category: 'outfit', variant: 'fairy_gown', name: 'Платье Лесной Феи', description: 'Воздушные лепестки и изумруд', price: 30, rarity: 'epic', previewColors: ['#34d399', '#a7f3d0']},
  {id: 'outfit_witch', category: 'outfit', variant: 'witch', name: 'Наряд Звёздной Чародейки', description: 'Волшебная мантия со звёздами', price: 32, rarity: 'epic', previewColors: ['#7e22ce', '#fde047']},
  {id: 'outfit_sailor', category: 'outfit', variant: 'sailor', name: 'Школьная форма с бантом', description: 'Стильная синяя матроска', price: 20, rarity: 'common', previewColors: ['#3b82f6', '#ffffff']},
  {id: 'outfit_strawberry', category: 'outfit', variant: 'strawberry', name: 'Клубничный сарафан', description: 'Летнее платьице с ягодкой', price: 24, rarity: 'rare', previewColors: ['#fb7185', '#fef3c7']},
  {id: 'outfit_kimono', category: 'outfit', variant: 'kimono', name: 'Цветочное кимоно', description: 'Наряд с цветущей сакурой', price: 34, rarity: 'epic', previewColors: ['#f472b6', '#fbbf24']},
  {id: 'outfit_sport', category: 'outfit', variant: 'sport', name: 'Спорт-костюм чемпиона', description: 'Удобная форма для быстрых побед', price: 18, rarity: 'common', previewColors: ['#38bdf8', '#0284c7']},
  {id: 'outfit_knight', category: 'outfit', variant: 'knight', name: 'Золотые латы рыцаря', description: 'Сверкающая защита от боссов', price: 48, rarity: 'legendary', previewColors: ['#fbbf24', '#92400e']},
  {id: 'outfit_cyber', category: 'outfit', variant: 'cyber', name: 'Кибер-костюм 2099', description: 'Неоновые полосы будущего', price: 40, rarity: 'epic', previewColors: ['#22d3ee', '#ec4899']},
  {id: 'outfit_bee_sweater', category: 'outfit', variant: 'bee_sweater', name: 'Медовый свитерок', description: 'Полосатый уютный джемпер', price: 20, rarity: 'rare', previewColors: ['#fde047', '#451a03']},
  {id: 'outfit_pirate', category: 'outfit', variant: 'pirate', name: 'Камзол искательницы', description: 'Для охоты за сундуками сокровищ', price: 26, rarity: 'rare', previewColors: ['#e11d48', '#1e293b']},
  {id: 'outfit_ice_queen', category: 'outfit', variant: 'ice_queen', name: 'Ледяное платье', description: 'Снежинки и северное сияние', price: 44, rarity: 'legendary', previewColors: ['#bae6fd', '#38bdf8']},
  {id: 'outfit_cherry', category: 'outfit', variant: 'cherry', name: 'Вишнёвый кардиган', description: 'Тёплая кофточка и юбка в клетку', price: 22, rarity: 'rare', previewColors: ['#f43f5e', '#fdf2f8']},
  {id: 'outfit_astro', category: 'outfit', variant: 'astro', name: 'Космический скафандр', description: 'Для полётов к далёким звёздам', price: 38, rarity: 'epic', previewColors: ['#f8fafc', '#6366f1']},
  {id: 'outfit_dawn', category: 'outfit', variant: 'dawn', name: 'Платье Великого Рассвета', description: 'Легендарный наряд 99-й ночи', price: 60, rarity: 'legendary', previewColors: ['#fbbf24', '#f472b6']},

  // ======================== 6. BACK ITEMS (20) ========================
  {id: 'back_none', category: 'backItem', variant: 'none', name: 'Без украшений', description: 'Свободная спина', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#475569', '#334155']},
  {id: 'back_fairy_wings', category: 'backItem', variant: 'fairy_wings', name: 'Крылья феи', description: 'Полупрозрачные переливающиеся крылышки', price: 24, rarity: 'rare', previewColors: ['#f0abfc', '#38bdf8']},
  {id: 'back_frog_bag', category: 'backItem', variant: 'frog_bag', name: 'Рюкзак-лягушка', description: 'Смешной зелёный рюкзачок с глазками', price: 20, rarity: 'rare', previewColors: ['#4ade80', '#16a34a']},
  {id: 'back_night_cape', category: 'backItem', variant: 'night_cape', name: 'Плащ ночи', description: 'Тёмно-звёздная мантия хранительницы', price: 32, rarity: 'epic', previewColors: ['#4338ca', '#1e1b4b']},
  {id: 'back_pixel_wings', category: 'backItem', variant: 'pixel_wings', name: 'Пиксельные крылья', description: 'Легендарные кристалльные элитры!', price: 48, rarity: 'legendary', previewColors: ['#22d3ee', '#c084fc']},
  {id: 'back_butterfly', category: 'backItem', variant: 'butterfly', name: 'Крылья бабочки Монарх', description: 'Яркие узоры как на летнем лугу', price: 26, rarity: 'rare', previewColors: ['#fb923c', '#fde047']},
  {id: 'back_angel', category: 'backItem', variant: 'angel', name: 'Белоснежные крылья', description: 'Мягкие перья хранителя света', price: 36, rarity: 'epic', previewColors: ['#f8fafc', '#bae6fd']},
  {id: 'back_dragon', category: 'backItem', variant: 'dragon', name: 'Крылья дракона', description: 'Могучие рубиновые крылья', price: 42, rarity: 'legendary', previewColors: ['#f43f5e', '#7c2d12']},
  {id: 'back_bat', category: 'backItem', variant: 'bat', name: 'Крылышки ночи', description: 'Стильные тёмно-фиолетовые крылья', price: 24, rarity: 'rare', previewColors: ['#7e22ce', '#1e1b4b']},
  {id: 'back_cat_pack', category: 'backItem', variant: 'cat_pack', name: 'Рюкзак-котик', description: 'Розовый портфельчик с ушками', price: 22, rarity: 'rare', previewColors: ['#f472b6', '#fbcfe8']},
  {id: 'back_panda_pack', category: 'backItem', variant: 'panda_pack', name: 'Рюкзак-панда', description: 'Милый мишка за плечами', price: 24, rarity: 'rare', previewColors: ['#f8fafc', '#1e293b']},
  {id: 'back_star_cape', category: 'backItem', variant: 'star_cape', name: 'Золотая мантия', description: 'Сияющий плащ победительницы', price: 38, rarity: 'epic', previewColors: ['#fbbf24', '#b45309']},
  {id: 'back_rainbow_ribbon', category: 'backItem', variant: 'rainbow_ribbon', name: 'Радужный бант', description: 'Огромный воздушный бант за спиной', price: 28, rarity: 'epic', previewColors: ['#f472b6', '#38bdf8']},
  {id: 'back_leaf_cloak', category: 'backItem', variant: 'leaf_cloak', name: 'Плащ из листвы', description: 'Маскировка лесной эльфийки', price: 20, rarity: 'common', previewColors: ['#22c55e', '#14532d']},
  {id: 'back_jetpack', category: 'backItem', variant: 'jetpack', name: 'Кристальный джетпак', description: 'Реактивный ранец из Roblox!', price: 46, rarity: 'legendary', previewColors: ['#38bdf8', '#fb923c']},
  {id: 'back_fox_tail', category: 'backItem', variant: 'fox_tail', name: 'Пушистый хвост лисы', description: 'Рыжий хвостик с белым кончиком', price: 26, rarity: 'rare', previewColors: ['#fb923c', '#ffedd5']},
  {id: 'back_bee_wings', category: 'backItem', variant: 'bee_wings', name: 'Пчелиные крылышки', description: 'Лёгкие прозрачные крылья-жужжалки', price: 18, rarity: 'common', previewColors: ['#e0f2fe', '#fde047']},
  {id: 'back_scarf', category: 'backItem', variant: 'scarf', name: 'Шарф северного сияния', description: 'Развевающийся волшебный шлейф', price: 34, rarity: 'epic', previewColors: ['#2dd4bf', '#a855f7']},
  {id: 'back_ice_wings', category: 'backItem', variant: 'ice_wings', name: 'Ледяные кристаллы', description: 'Сверкающие узоры из снежинок', price: 40, rarity: 'epic', previewColors: ['#bae6fd', '#0284c7']},
  {id: 'back_sun_halo', category: 'backItem', variant: 'sun_halo', name: 'Ореол Рассвета', description: 'Золотые лучи за спиной героини', price: 58, rarity: 'legendary', previewColors: ['#fde047', '#f97316']},

  // ======================== 7. HEAD ACCESSORIES (20) ========================
  {id: 'head_none', category: 'headAccessory', variant: 'none', name: 'Без аксессуара', description: 'Только любимая причёска', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#475569', '#334155']},
  {id: 'head_cat_ears', category: 'headAccessory', variant: 'cat_ears', name: 'Ободок-ушки', description: 'Милые кошачьи ушки с бантиком', price: 16, rarity: 'rare', previewColors: ['#fb7185', '#f43f5e']},
  {id: 'head_flower_wreath', category: 'headAccessory', variant: 'flower_wreath', name: 'Цветочный венок', description: 'Венок из ночных лесных цветов', price: 20, rarity: 'rare', previewColors: ['#f472b6', '#4ade80']},
  {id: 'head_pixel_glasses', category: 'headAccessory', variant: 'pixel_glasses', name: 'Пиксельные очки', description: 'Крутые тёмные очки для победы', price: 26, rarity: 'epic', previewColors: ['#0f172a', '#22d3ee']},
  {id: 'head_crystal_crown', category: 'headAccessory', variant: 'crystal_crown', name: 'Корона кристаллов', description: 'Сияющая диадема владычицы леса', price: 42, rarity: 'legendary', previewColors: ['#34d399', '#fde047']},
  {id: 'head_bunny_ears', category: 'headAccessory', variant: 'bunny_ears', name: 'Заячьи ушки', description: 'Длинные мягкие ушки с розовым бантиком', price: 18, rarity: 'common', previewColors: ['#fbcfe8', '#f472b6']},
  {id: 'head_wizard_hat', category: 'headAccessory', variant: 'wizard_hat', name: 'Шляпа волшебницы', description: 'Колпак со звёздочкой', price: 28, rarity: 'epic', previewColors: ['#6366f1', '#fde047']},
  {id: 'head_star_tiara', category: 'headAccessory', variant: 'star_tiara', name: 'Звёздная тиара', description: 'Золотой ободок с тремя звёздочками', price: 32, rarity: 'epic', previewColors: ['#fde047', '#f59e0b']},
  {id: 'head_frog_hat', category: 'headAccessory', variant: 'frog_hat', name: 'Шапочка-лягушонок', description: 'Очень милая панамка с глазками', price: 22, rarity: 'rare', previewColors: ['#4ade80', '#16a34a']},
  {id: 'head_headset', category: 'headAccessory', variant: 'headset', name: 'Геймерские наушники', description: 'Неоновые наушники с кошачьими ушками', price: 34, rarity: 'epic', previewColors: ['#a855f7', '#22d3ee']},
  {id: 'head_beret', category: 'headAccessory', variant: 'beret', name: 'Берет художницы', description: 'Уютный вишнёвый беретик', price: 16, rarity: 'common', previewColors: ['#fb7185', '#9f1239']},
  {id: 'head_halo', category: 'headAccessory', variant: 'halo', name: 'Сияющий нимб', description: 'Светящееся золотое колечко', price: 38, rarity: 'legendary', previewColors: ['#fef08a', '#fbbf24']},
  {id: 'head_unicorn_horn', category: 'headAccessory', variant: 'unicorn_horn', name: 'Рог единорога', description: 'Волшебный радужный рог и ушки', price: 30, rarity: 'epic', previewColors: ['#fde047', '#f472b6']},
  {id: 'head_big_bow', category: 'headAccessory', variant: 'big_bow', name: 'Большой бант', description: 'Пышный праздничный бантик', price: 15, rarity: 'common', previewColors: ['#f472b6', '#be185d']},
  {id: 'head_mushroom', category: 'headAccessory', variant: 'mushroom', name: 'Шляпка мухоморчика', description: 'Забавная лесная шляпка с пятнышками', price: 24, rarity: 'rare', previewColors: ['#ef4444', '#fef3c7']},
  {id: 'head_heart_glasses', category: 'headAccessory', variant: 'heart_glasses', name: 'Очки-сердечки', description: 'Стильные розовые очки', price: 22, rarity: 'rare', previewColors: ['#f472b6', '#fdf2f8']},
  {id: 'head_fox_ears', category: 'headAccessory', variant: 'fox_ears', name: 'Лисьи ушки', description: 'Пушистые рыжие ушки', price: 20, rarity: 'rare', previewColors: ['#fb923c', '#ffedd5']},
  {id: 'head_snow_crown', category: 'headAccessory', variant: 'snow_crown', name: 'Снежная диадема', description: 'Ледяная корона с сапфирами', price: 40, rarity: 'legendary', previewColors: ['#bae6fd', '#0284c7']},
  {id: 'head_sprout', category: 'headAccessory', variant: 'sprout', name: 'Лесной росток', description: 'Милый зелёный листик на макушке', price: 12, rarity: 'common', previewColors: ['#4ade80', '#15803d']},
  {id: 'head_pirate', category: 'headAccessory', variant: 'pirate', name: 'Шляпа капитана', description: 'Для морских и лесных приключений', price: 26, rarity: 'rare', previewColors: ['#1e293b', '#fbbf24']},

  // ======================== 8. WEAPONS / TOOLS (20) ========================
  {id: 'weapon_wand', category: 'weapon', variant: 'wand', name: 'Волшебная палочка', description: 'Выпускает звёздные лучи знаний', price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#f472b6', '#fde047']},
  {id: 'weapon_lantern', category: 'weapon', variant: 'lantern', name: 'Фонарь 99 ночей', description: 'Отпугивает тени тёплым светом', price: 22, rarity: 'rare', previewColors: ['#fb923c', '#fef08a']},
  {id: 'weapon_pickaxe', category: 'weapon', variant: 'pickaxe', name: 'Кристальная кирка', description: 'Добывает кристаллы одним взмахом', price: 30, rarity: 'epic', previewColors: ['#a78bfa', '#38bdf8']},
  {id: 'weapon_diamond_sword', category: 'weapon', variant: 'diamond_sword', name: 'Алмазный меч', description: 'Легендарный клинок из алмазной шахты', price: 44, rarity: 'legendary', previewColors: ['#22d3ee', '#0284c7']},
  {id: 'weapon_star_staff', category: 'weapon', variant: 'star_staff', name: 'Посох Звёзд', description: 'Сияющий жезл с полумесяцем', price: 32, rarity: 'epic', previewColors: ['#818cf8', '#fde047']},
  {id: 'weapon_emerald_axe', category: 'weapon', variant: 'emerald_axe', name: 'Изумрудный топор', description: 'Заготавливает дрова для костра', price: 26, rarity: 'rare', previewColors: ['#34d399', '#065f46']},
  {id: 'weapon_book', category: 'weapon', variant: 'book', name: 'Книга Заклинаний', description: 'Хранит все формулы математики', price: 24, rarity: 'rare', previewColors: ['#c084fc', '#fde047']},
  {id: 'weapon_lollipop', category: 'weapon', variant: 'lollipop', name: 'Леденец-скипетр', description: 'Сладкая магия радости', price: 20, rarity: 'rare', previewColors: ['#f472b6', '#38bdf8']},
  {id: 'weapon_ice_wand', category: 'weapon', variant: 'ice_wand', name: 'Жезл Снежинки', description: 'Замораживает ловушки монстров', price: 30, rarity: 'epic', previewColors: ['#bae6fd', '#0284c7']},
  {id: 'weapon_torch', category: 'weapon', variant: 'torch', name: 'Огненный факел', description: 'Яркое пламя из Minecraft', price: 18, rarity: 'common', previewColors: ['#fb923c', '#78350f']},
  {id: 'weapon_ruby_sword', category: 'weapon', variant: 'ruby_sword', name: 'Рубиновый клинок', description: 'Острый меч цвета рассвета', price: 42, rarity: 'legendary', previewColors: ['#fb7185', '#9f1239']},
  {id: 'weapon_bubble', category: 'weapon', variant: 'bubble', name: 'Пузырьковая палочка', description: 'Выдувает радужные пузыри', price: 18, rarity: 'common', previewColors: ['#38bdf8', '#f0abfc']},
  {id: 'weapon_umbrella', category: 'weapon', variant: 'umbrella', name: 'Цветочный зонтик', description: 'Укрывает от ночной росы', price: 24, rarity: 'rare', previewColors: ['#f472b6', '#fbcfe8']},
  {id: 'weapon_compass', category: 'weapon', variant: 'compass', name: 'Золотой компас', description: 'Указывает путь к боссу и кладу', price: 28, rarity: 'epic', previewColors: ['#fbbf24', '#78350f']},
  {id: 'weapon_brush', category: 'weapon', variant: 'brush', name: 'Радужная кисть', description: 'Рисует искры в воздухе', price: 22, rarity: 'rare', previewColors: ['#f472b6', '#34d399']},
  {id: 'weapon_bow', category: 'weapon', variant: 'bow', name: 'Кристальный лук', description: 'Стреляет точными ответами', price: 36, rarity: 'epic', previewColors: ['#22d3ee', '#a855f7']},
  {id: 'weapon_harp', category: 'weapon', variant: 'harp', name: 'Лесная арфа', description: 'Волшебные струны успокаивают теней', price: 34, rarity: 'epic', previewColors: ['#fde047', '#d97706']},
  {id: 'weapon_laser', category: 'weapon', variant: 'laser', name: 'Бластер знаний', description: 'Футуристичная пушка из космоса', price: 40, rarity: 'legendary', previewColors: ['#22d3ee', '#ec4899']},
  {id: 'weapon_feather', category: 'weapon', variant: 'feather', name: 'Перо Феникса', description: 'Золотое перо великой мудрости', price: 26, rarity: 'rare', previewColors: ['#fb923c', '#fde047']},
  {id: 'weapon_dawn_blade', category: 'weapon', variant: 'dawn_blade', name: 'Меч 99-й Ночи', description: 'Самое светлое оружие в лесу!', price: 58, rarity: 'legendary', previewColors: ['#fde047', '#34d399']},

  // ======================== 9. PETS (5 + 30 NEW = 35!) ========================
  {id: 'pet_fawn', category: 'pet', variant: 'fawn', name: 'Маленький Оленёнок', description: 'Пятнистый хранитель костра', petEffect: 'shield', petBonus: EFFECT_BONUS_LABELS.shield, price: 0, rarity: 'common', defaultOwned: true, previewColors: ['#f59e0b', '#fef3c7']},
  {id: 'pet_cube_cat', category: 'pet', variant: 'cat', name: 'Кубический Котик', description: 'Мурлычет и прыгает по пикселям', petEffect: 'combo', petBonus: EFFECT_BONUS_LABELS.combo, price: 25, rarity: 'rare', previewColors: ['#fbcfe8', '#f472b6']},
  {id: 'pet_bee', category: 'pet', variant: 'bee', name: 'Волшебная Пчёлка', description: 'Жужжит над поляной и приносит удачу', petEffect: 'firefly', petBonus: EFFECT_BONUS_LABELS.firefly, price: 22, rarity: 'rare', previewColors: ['#fde047', '#451a03']},
  {id: 'pet_fire_fox', category: 'pet', variant: 'fox', name: 'Лисичка-огонёк', description: 'Пушистый хвостик светится в темноте', petEffect: 'charge', petBonus: EFFECT_BONUS_LABELS.charge, price: 36, rarity: 'epic', previewColors: ['#fb923c', '#ffedd5']},
  {id: 'pet_dragon', category: 'pet', variant: 'dragon', name: 'Светлячок-дракончик', description: 'Редкий питомец из Кристального замка', petEffect: 'dragon', petBonus: EFFECT_BONUS_LABELS.dragon, price: 55, rarity: 'legendary', previewColors: ['#34d399', '#a78bfa']},

  // 30 brand new pets:
  {id: 'pet_bunny', category: 'pet', variant: 'bunny', name: 'Сахарный Зайка', description: 'Длинноухий любитель морковки', petEffect: 'firefly', petBonus: EFFECT_BONUS_LABELS.firefly, price: 18, rarity: 'common', previewColors: ['#fce7f3', '#f472b6']},
  {id: 'pet_owl', category: 'pet', variant: 'owl', name: 'Совёнок Умник', description: 'Знает всю таблицу умножения', petEffect: 'crit', petBonus: EFFECT_BONUS_LABELS.crit, price: 24, rarity: 'rare', previewColors: ['#d97706', '#fef3c7']},
  {id: 'pet_panda', category: 'pet', variant: 'panda', name: 'Бамбуковая Панда', description: 'Спокойный и сильный толстячок', petEffect: 'shield', petBonus: EFFECT_BONUS_LABELS.shield, price: 26, rarity: 'rare', previewColors: ['#f8fafc', '#1e293b']},
  {id: 'pet_unicorn', category: 'pet', variant: 'unicorn', name: 'Малыш Единорог', description: 'Освещает тропу радужным рогом', petEffect: 'charge', petBonus: EFFECT_BONUS_LABELS.charge, price: 42, rarity: 'epic', previewColors: ['#f9a8d4', '#fde047']},
  {id: 'pet_frog', category: 'pet', variant: 'frog', name: 'Квакша-Изумруд', description: 'Смешно прыгает и ловит искорки', petEffect: 'firefly', petBonus: EFFECT_BONUS_LABELS.firefly, price: 18, rarity: 'common', previewColors: ['#4ade80', '#bef264']},
  {id: 'pet_wolf', category: 'pet', variant: 'wolf', name: 'Серебряный Волчонок', description: 'Верный защитник на ночной тропе', petEffect: 'damage', petBonus: EFFECT_BONUS_LABELS.damage, price: 28, rarity: 'rare', previewColors: ['#cbd5e1', '#475569']},
  {id: 'pet_hedgehog', category: 'pet', variant: 'hedgehog', name: 'Ёжик-Ягодка', description: 'Носит на иголках лесные яблочки', petEffect: 'shield', petBonus: EFFECT_BONUS_LABELS.shield, price: 20, rarity: 'common', previewColors: ['#a8a29e', '#fde68a']},
  {id: 'pet_penguin', category: 'pet', variant: 'penguin', name: 'Пингвинчик Снежок', description: 'Скользит по льдинам быстрее ветра', petEffect: 'crit', petBonus: EFFECT_BONUS_LABELS.crit, price: 25, rarity: 'rare', previewColors: ['#38bdf8', '#f8fafc']},
  {id: 'pet_axolotl', category: 'pet', variant: 'axolotl', name: 'Розовый Аксолотль', description: 'Звезда пещерных озёр!', petEffect: 'diamonds', petBonus: EFFECT_BONUS_LABELS.diamonds, price: 34, rarity: 'epic', previewColors: ['#f9a8d4', '#fb7185']},
  {id: 'pet_butterfly', category: 'pet', variant: 'butterfly', name: 'Голубая Морфо', description: 'Порхает вокруг с волшебной пыльцой', petEffect: 'firefly', petBonus: EFFECT_BONUS_LABELS.firefly, price: 24, rarity: 'rare', previewColors: ['#38bdf8', '#818cf8']},
  {id: 'pet_capybara', category: 'pet', variant: 'capybara', name: 'Дзен-Капибара', description: 'Самое спокойное создание в лесу', petEffect: 'shield', petBonus: EFFECT_BONUS_LABELS.shield, price: 30, rarity: 'epic', previewColors: ['#c28550', '#fde68a']},
  {id: 'pet_slime', category: 'pet', variant: 'slime', name: 'Добрый Слаймик', description: 'Ручной кубик из изумрудной пещеры', petEffect: 'combo', petBonus: EFFECT_BONUS_LABELS.combo, price: 16, rarity: 'common', previewColors: ['#34d399', '#a7f3d0']},
  {id: 'pet_phoenix', category: 'pet', variant: 'phoenix', name: 'Птенец Феникса', description: 'Согревает ладошки тёплыми перьями', petEffect: 'dragon', petBonus: EFFECT_BONUS_LABELS.dragon, price: 52, rarity: 'legendary', previewColors: ['#fb923c', '#fde047']},
  {id: 'pet_mint_cat', category: 'pet', variant: 'cat', name: 'Мятный Котик', description: 'Любит зелёный чай и примеры на ×', petEffect: 'combo', petBonus: EFFECT_BONUS_LABELS.combo, price: 24, rarity: 'rare', previewColors: ['#6ee7b7', '#059669']},
  {id: 'pet_star_cat', category: 'pet', variant: 'cat', name: 'Космический Котик', description: 'На шубке сияют созвездия', petEffect: 'charge', petBonus: EFFECT_BONUS_LABELS.charge, price: 38, rarity: 'epic', previewColors: ['#818cf8', '#fde047']},
  {id: 'pet_polar_fox', category: 'pet', variant: 'fox', name: 'Белый Песец', description: 'Пушистый как снежное облачко', petEffect: 'shield', petBonus: EFFECT_BONUS_LABELS.shield, price: 30, rarity: 'epic', previewColors: ['#f8fafc', '#93c5fd']},
  {id: 'pet_ruby_dragon', category: 'pet', variant: 'dragon', name: 'Рубиновый Дракоша', description: 'Дышит тёплыми искорками у костра', petEffect: 'damage', petBonus: EFFECT_BONUS_LABELS.damage, price: 46, rarity: 'legendary', previewColors: ['#fb7185', '#fde047']},
  {id: 'pet_ice_dragon', category: 'pet', variant: 'dragon', name: 'Кристальный Дракончик', description: 'Сверкает как ледяная сосулька', petEffect: 'dragon', petBonus: EFFECT_BONUS_LABELS.dragon, price: 56, rarity: 'legendary', previewColors: ['#22d3ee', '#e0f2fe']},
  {id: 'pet_choc_bunny', category: 'pet', variant: 'bunny', name: 'Шоколадный Кролик', description: 'Очень милый и пушистый малыш', petEffect: 'diamonds', petBonus: EFFECT_BONUS_LABELS.diamonds, price: 20, rarity: 'common', previewColors: ['#b45309', '#fef3c7']},
  {id: 'pet_snow_owl', category: 'pet', variant: 'owl', name: 'Полярная Сова', description: 'Видит подсказки в темноте', petEffect: 'crit', petBonus: EFFECT_BONUS_LABELS.crit, price: 32, rarity: 'epic', previewColors: ['#f8fafc', '#38bdf8']},
  {id: 'pet_gold_bee', category: 'pet', variant: 'bee', name: 'Королева Пчёлок', description: 'С короной и запасом мёда', petEffect: 'firefly', petBonus: EFFECT_BONUS_LABELS.firefly, price: 30, rarity: 'epic', previewColors: ['#fbbf24', '#78350f']},
  {id: 'pet_lav_unicorn', category: 'pet', variant: 'unicorn', name: 'Лавандовый Пони', description: 'Оставляет за собой блестяшки', petEffect: 'charge', petBonus: EFFECT_BONUS_LABELS.charge, price: 38, rarity: 'epic', previewColors: ['#c084fc', '#f472b6']},
  {id: 'pet_neon_wolf', category: 'pet', variant: 'wolf', name: 'Кибер-Волчонок', description: 'Светящиеся неоновые ушки', petEffect: 'damage', petBonus: EFFECT_BONUS_LABELS.damage, price: 36, rarity: 'epic', previewColors: ['#312e81', '#22d3ee']},
  {id: 'pet_red_panda', category: 'pet', variant: 'fox', name: 'Красная Панда', description: 'Полосатый хвост и добрые глазки', petEffect: 'combo', petBonus: EFFECT_BONUS_LABELS.combo, price: 28, rarity: 'rare', previewColors: ['#ea580c', '#fef3c7']},
  {id: 'pet_berry_axolotl', category: 'pet', variant: 'axolotl', name: 'Голубой Аксолотль', description: 'Редчайший друг из Замка Кристаллов', petEffect: 'diamonds', petBonus: EFFECT_BONUS_LABELS.diamonds, price: 44, rarity: 'legendary', previewColors: ['#38bdf8', '#f472b6']},
  {id: 'pet_crown_frog', category: 'pet', variant: 'frog', name: 'Царевна-Лягушка', description: 'С золотой короной на макушке', petEffect: 'diamonds', petBonus: EFFECT_BONUS_LABELS.diamonds, price: 28, rarity: 'rare', previewColors: ['#22c55e', '#fde047']},
  {id: 'pet_star_fawn', category: 'pet', variant: 'fawn', name: 'Звёздный Оленёнок', description: 'Помощник Духа 99 Ночей', petEffect: 'shield', petBonus: EFFECT_BONUS_LABELS.shield, price: 36, rarity: 'epic', previewColors: ['#818cf8', '#fde047']},
  {id: 'pet_lavender_slime', category: 'pet', variant: 'slime', name: 'Сиреневый Желейка', description: 'Пружинит в такт музыке', petEffect: 'combo', petBonus: EFFECT_BONUS_LABELS.combo, price: 20, rarity: 'common', previewColors: ['#c084fc', '#f5d0fe']},
  {id: 'pet_royal_capybara', category: 'pet', variant: 'capybara', name: 'Капибара с апельсином', description: 'Невозмутимый талисман удачи', petEffect: 'crit', petBonus: EFFECT_BONUS_LABELS.crit, price: 35, rarity: 'epic', previewColors: ['#b45309', '#fb923c']},
  {id: 'pet_dawn_phoenix', category: 'pet', variant: 'phoenix', name: 'Хранитель Рассвета', description: 'Легендарный спутник 99-й ночи!', petEffect: 'dragon', petBonus: EFFECT_BONUS_LABELS.dragon, price: 65, rarity: 'legendary', previewColors: ['#fde047', '#f472b6']},
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skinTone: 'skin_fair',
  faceExpr: 'face_smile',
  hairStyle: 'hair_long',
  hairColor: 'hcol_pink',
  outfit: 'outfit_ranger',
  backItem: 'back_none',
  headAccessory: 'head_none',
  weapon: 'weapon_wand',
  pet: 'pet_fawn',
};

export function getDefaultOwnedIds(): string[] {
  return WARDROBE_CATALOG.filter((item) => item.defaultOwned).map((item) => item.id);
}

export function getItemById(id: string): CatalogItem | undefined {
  return WARDROBE_CATALOG.find((item) => item.id === id);
}

export const CHEST_COST = 20;
export const DAILY_CHEST_LIMIT = 2;

export function rollLuckyChest(ownedItems: string[], rng: () => number = Math.random): {
  type: 'item' | 'diamonds';
  item?: CatalogItem;
  bonusDiamonds: number;
} {
  const locked = WARDROBE_CATALOG.filter((item) => !ownedItems.includes(item.id) && item.price > 0);
  if (locked.length === 0) {
    return {type: 'diamonds', bonusDiamonds: 25};
  }
  const index = Math.floor(rng() * locked.length);
  return {type: 'item', item: locked[index], bonusDiamonds: 0};
}

export function isItemOfRarity(rarity: Rarity): boolean {
  return ['common', 'rare', 'epic', 'legendary'].includes(rarity);
}
