import type {PlayerState} from '../types/game';

export interface ColoringRegion {
  id: string;
  label: string;
  d: string;
}

export interface ColoringPageDef {
  id: string;
  title: string;
  subtitle: string;
  unlockHint: string;
  isUnlocked: (state: PlayerState) => boolean;
  regions: ColoringRegion[];
  /** Crisp non-clickable ink details rendered on top (eyes, smiles, strings, sparkle strokes) */
  overlayPaths: string[];
  /** Optional tiny dot details (eye pupils, highlights) */
  overlayCircles?: Array<{cx: number; cy: number; r: number; fill: string}>;
  frameAccent: string;
}

export const COLORING_VIEWBOX = '0 0 360 440';

export const COLORING_PAGES: ColoringPageDef[] = [
  // 1. Оленёнок у Костра (15 regions, unlocked immediately)
  {
    id: 'fawn_campfire',
    title: 'Оленёнок у Костра',
    subtitle: 'Тёплая поляна под звёздами',
    unlockHint: 'Открыта сразу',
    isUnlocked: () => true,
    frameAccent: '#f59e0b',
    regions: [
      {id: 'sky', label: 'Небо', d: 'M0 0 H360 V270 Q270 250 180 264 T0 270 Z'},
      {id: 'moon', label: 'Луна', d: 'M292 42 A32 32 0 1 0 318 92 A25 25 0 1 1 292 42 Z'},
      {id: 'hill_l', label: 'Дальний холм', d: 'M0 245 Q85 190 190 245 L190 300 L0 300 Z'},
      {id: 'hill_r', label: 'Правый холм', d: 'M150 250 Q260 188 360 238 L360 305 L150 305 Z'},
      {id: 'tree_l', label: 'Ёлочка слева', d: 'M52 128 L86 226 L18 226 Z'},
      {id: 'tree_r', label: 'Ёлочка справа', d: 'M312 136 L344 232 L280 232 Z'},
      {id: 'ground', label: 'Поляна', d: 'M0 266 Q180 246 360 266 V440 H0 Z'},
      {id: 'fire_outer', label: 'Огонь', d: 'M242 260 C278 296 278 340 242 350 C206 340 206 296 242 260 Z'},
      {id: 'fire_inner', label: 'Ядро костра', d: 'M242 292 C261 312 260 338 242 346 C224 338 223 312 242 292 Z'},
      {id: 'logs', label: 'Поленья', d: 'M198 342 H286 A8 8 0 0 1 294 350 V356 A8 8 0 0 1 286 364 H198 A8 8 0 0 1 190 356 V350 A8 8 0 0 1 198 342 Z'},
      {id: 'fawn_body', label: 'Спинка оленёнка', d: 'M78 310 C78 278 134 274 156 298 C168 312 170 352 152 368 H86 C70 352 72 328 78 310 Z'},
      {id: 'fawn_head', label: 'Голова оленёнка', d: 'M98 244 C98 216 146 210 162 238 C170 252 162 276 134 278 C108 278 96 262 98 244 Z'},
      {id: 'fawn_ear_l', label: 'Левое ушко', d: 'M108 226 C88 198 76 196 74 214 C72 228 88 238 106 238 Z'},
      {id: 'fawn_ear_r', label: 'Правое ушко', d: 'M144 218 C162 190 176 190 178 208 C178 222 164 234 148 232 Z'},
      {id: 'scarf', label: 'Шарфик', d: 'M104 272 Q132 290 160 272 L166 292 Q132 308 100 292 Z'},
    ],
    overlayPaths: [
      'M126 254 Q130 258 134 254',
      'M138 250 Q144 256 150 250',
      'M108 320 A5 5 0 1 0 118 320 A5 5 0 1 0 108 320',
      'M126 332 A4 4 0 1 0 134 332 A4 4 0 1 0 126 332',
      'M142 316 A4 4 0 1 0 150 316 A4 4 0 1 0 142 316',
      'M62 72 L65 80 L73 82 L65 85 L62 93 L59 85 L51 82 L59 80 Z',
      'M192 54 L195 62 L203 64 L195 67 L192 75 L189 67 L181 64 L189 62 Z',
    ],
    overlayCircles: [
      {cx: 120, cy: 244, r: 3.8, fill: '#1e1b4b'},
      {cx: 146, cy: 242, r: 3.8, fill: '#1e1b4b'},
      {cx: 136, cy: 258, r: 3.6, fill: '#7c2d12'},
      {cx: 119, cy: 243, r: 1.3, fill: '#ffffff'},
      {cx: 145, cy: 241, r: 1.3, fill: '#ffffff'},
    ],
  },

  // 2. Звёздная Сова на книге (16 regions, unlocked immediately)
  {
    id: 'owl_book',
    title: 'Звёздная Сова на книге',
    subtitle: 'Хранительница Башни Слов',
    unlockHint: 'Открыта сразу',
    isUnlocked: () => true,
    frameAccent: '#c084fc',
    regions: [
      {id: 'bg', label: 'Ночной фон', d: 'M0 0 H360 V440 H0 Z'},
      {id: 'halo', label: 'Сияние', d: 'M180 62 A120 120 0 1 0 180 302 A120 120 0 1 0 180 62 Z'},
      {id: 'star_l', label: 'Звезда слева', d: 'M58 76 L67 96 L88 99 L72 114 L76 135 L58 124 L40 135 L44 114 L28 99 L49 96 Z'},
      {id: 'star_r', label: 'Звезда справа', d: 'M302 88 L310 105 L329 107 L315 120 L319 138 L302 128 L285 138 L289 120 L275 107 L294 105 Z'},
      {id: 'book_cover', label: 'Обложка книги', d: 'M46 318 L180 356 L314 318 L302 384 L180 416 L58 384 Z'},
      {id: 'page_l', label: 'Левая страница', d: 'M58 308 Q118 286 180 318 V392 Q118 362 66 376 Z'},
      {id: 'page_r', label: 'Правая страница', d: 'M180 318 Q242 286 302 308 L294 376 Q242 362 180 392 Z'},
      {id: 'owl_body', label: 'Туловище совы', d: 'M116 176 C116 122 244 122 244 176 C248 256 226 308 180 314 C134 308 112 256 116 176 Z'},
      {id: 'owl_belly', label: 'Брюшко', d: 'M140 218 C140 184 220 184 220 218 C222 268 206 298 180 302 C154 298 138 268 140 218 Z'},
      {id: 'wing_l', label: 'Левое крыло', d: 'M118 192 C78 216 74 274 104 298 C122 284 134 252 130 214 Z'},
      {id: 'wing_r', label: 'Правое крыло', d: 'M242 192 C282 216 286 274 256 298 C238 284 226 252 230 214 Z'},
      {id: 'eye_disc_l', label: 'Левый диск', d: 'M128 164 A28 28 0 1 0 184 164 A28 28 0 1 0 128 164 Z'},
      {id: 'eye_disc_r', label: 'Правый диск', d: 'M176 164 A28 28 0 1 0 232 164 A28 28 0 1 0 176 164 Z'},
      {id: 'beak', label: 'Клювик', d: 'M169 178 L191 178 L180 202 Z'},
      {id: 'hat', label: 'Колпак звёздочета', d: 'M118 122 Q180 100 242 122 L192 22 L118 122 Z'},
      {id: 'hat_band', label: 'Лента на колпаке', d: 'M112 114 Q180 94 248 114 L244 132 Q180 112 116 132 Z'},
    ],
    overlayPaths: [
      'M84 334 Q124 322 158 338',
      'M86 352 Q124 340 158 356',
      'M202 338 Q236 322 276 334',
      'M202 356 Q236 340 274 352',
      'M162 240 Q180 250 198 240',
      'M160 264 Q180 274 200 264',
    ],
    overlayCircles: [
      {cx: 156, cy: 164, r: 9.5, fill: '#1e1b4b'},
      {cx: 204, cy: 164, r: 9.5, fill: '#1e1b4b'},
      {cx: 153, cy: 160, r: 3.2, fill: '#ffffff'},
      {cx: 201, cy: 160, r: 3.2, fill: '#ffffff'},
      {cx: 192, cy: 24, r: 7, fill: '#fde047'},
    ],
  },

  // 3. Кристальный Дракон (16 regions, Night 5)
  {
    id: 'crystal_dragon',
    title: 'Кристальный Дракон',
    subtitle: 'Страж блестящих пещер',
    unlockHint: 'Откроется на Ночи 5',
    isUnlocked: (state) => state.nightsSurvived >= 5,
    frameAccent: '#22d3ee',
    regions: [
      {id: 'sky', label: 'Фон пещеры', d: 'M0 0 H360 V330 H0 Z'},
      {id: 'floor', label: 'Каменный пол', d: 'M0 326 Q180 296 360 326 V440 H0 Z'},
      {id: 'crystal_l1', label: 'Кристалл слева', d: 'M18 334 L40 220 L68 250 L64 342 Z'},
      {id: 'crystal_r1', label: 'Кристалл справа', d: 'M294 342 L318 202 L346 254 L336 340 Z'},
      {id: 'wing_l', label: 'Левое крыло', d: 'M148 214 L46 112 L68 202 L126 248 Z'},
      {id: 'wing_r', label: 'Правое крыло', d: 'M208 214 L314 118 L286 208 L226 248 Z'},
      {id: 'tail', label: 'Хвостик', d: 'M218 312 C282 326 312 368 268 386 C236 398 204 374 202 352 Z'},
      {id: 'tail_gem', label: 'Шип на хвосте', d: 'M278 364 L312 354 L298 394 Z'},
      {id: 'body', label: 'Туловище', d: 'M118 228 C118 186 232 186 232 238 C236 318 220 356 174 360 C128 356 114 304 118 228 Z'},
      {id: 'belly', label: 'Брюшко', d: 'M142 252 C144 232 206 232 208 258 C210 314 198 344 174 348 C150 344 138 308 142 252 Z'},
      {id: 'head', label: 'Голова', d: 'M120 132 C120 82 224 80 232 132 C238 172 212 198 172 198 C134 198 114 168 120 132 Z'},
      {id: 'horn_l', label: 'Левый рог', d: 'M134 102 L114 48 L158 88 Z'},
      {id: 'horn_r', label: 'Правый рог', d: 'M212 100 L238 46 L232 108 Z'},
      {id: 'crest', label: 'Корона на лбу', d: 'M162 88 L180 56 L198 88 L180 108 Z'},
      {id: 'snout', label: 'Мордочка', d: 'M144 150 Q176 138 206 150 Q212 182 175 186 Q140 182 144 150 Z'},
      {id: 'gem_heart', label: 'Сердце-кристалл', d: 'M174 268 L194 288 L174 316 L154 288 Z'},
    ],
    overlayPaths: [
      'M162 170 Q175 180 188 170',
      'M146 276 H204',
      'M148 300 H200',
      'M154 324 H194',
    ],
    overlayCircles: [
      {cx: 152, cy: 132, r: 7.5, fill: '#1e1b4b'},
      {cx: 198, cy: 132, r: 7.5, fill: '#1e1b4b'},
      {cx: 150, cy: 129, r: 2.5, fill: '#ffffff'},
      {cx: 196, cy: 129, r: 2.5, fill: '#ffffff'},
      {cx: 168, cy: 158, r: 2.4, fill: '#334155'},
      {cx: 184, cy: 158, r: 2.4, fill: '#334155'},
    ],
  },

  // 4. Волшебная Гитара в цветах (16 regions, 1 guitar quest OR Night 3)
  {
    id: 'magic_guitar',
    title: 'Волшебная Гитара в цветах',
    subtitle: 'Мелодия звёздного костра',
    unlockHint: 'За 1 занятие гитарой или Ночь 3',
    isUnlocked: (state) => state.nightsSurvived >= 3 || (state.realLifeQuests?.guitarCount ?? 0) >= 1,
    frameAccent: '#f472b6',
    regions: [
      {id: 'bg', label: 'Фон', d: 'M0 0 H360 V440 H0 Z'},
      {id: 'ring', label: 'Круглый медальон', d: 'M180 54 A156 156 0 1 0 180 366 A156 156 0 1 0 180 54 Z'},
      {id: 'neck', label: 'Гриф гитары', d: 'M198 66 L222 76 L176 206 L152 196 Z'},
      {id: 'headstock', label: 'Головка грифа', d: 'M208 26 L248 42 L228 84 L188 68 Z'},
      {id: 'body_top', label: 'Верх корпуса', d: 'M130 198 C154 166 218 190 212 232 C206 260 156 268 122 252 C108 236 112 214 130 198 Z'},
      {id: 'body_bot', label: 'Низ корпуса', d: 'M100 264 C132 242 204 268 202 316 C200 374 128 398 84 364 C52 338 66 286 100 264 Z'},
      {id: 'rosette', label: 'Розетка', d: 'M158 242 A28 28 0 1 0 158 298 A28 28 0 1 0 158 242 Z'},
      {id: 'hole', label: 'Звуковое отверстие', d: 'M158 252 A18 18 0 1 0 158 288 A18 18 0 1 0 158 252 Z'},
      {id: 'bridge', label: 'Подставка струн', d: 'M104 328 L158 348 L152 364 L98 344 Z'},
      {id: 'flower1_p', label: 'Цветок слева', d: 'M62 200 A24 24 0 1 0 108 200 A24 24 0 1 0 62 200 Z'},
      {id: 'flower1_c', label: 'Сердцевинка 1', d: 'M85 189 A11 11 0 1 0 85 211 A11 11 0 1 0 85 189 Z'},
      {id: 'flower2_p', label: 'Цветок справа', d: 'M228 272 A28 28 0 1 0 284 272 A28 28 0 1 0 228 272 Z'},
      {id: 'flower2_c', label: 'Сердцевинка 2', d: 'M256 260 A12 12 0 1 0 256 284 A12 12 0 1 0 256 260 Z'},
      {id: 'leaf_l', label: 'Листик слева', d: 'M46 270 Q76 232 104 252 Q84 286 46 270 Z'},
      {id: 'leaf_r', label: 'Листик справа', d: 'M224 338 Q264 316 294 342 Q264 368 224 338 Z'},
      {id: 'note_big', label: 'Волшебная нотка', d: 'M262 110 L298 100 V158 A16 14 0 1 1 286 144 V118 L274 122 V168 A16 14 0 1 1 262 154 Z'},
    ],
    overlayPaths: [
      'M205 68 L120 338',
      'M212 71 L130 342',
      'M218 74 L140 346',
      'M224 77 L150 350',
      'M64 118 L68 128 L78 131 L68 135 L64 145 L60 135 L50 131 L60 128 Z',
    ],
  },

  // 5. Замок в Кристальной Шахте (16 regions, Night 10)
  {
    id: 'crystal_castle',
    title: 'Замок в Кристальной Шахте',
    subtitle: 'Дворец сверкающих самоцветов',
    unlockHint: 'Откроется на Ночи 10',
    isUnlocked: (state) => state.nightsSurvived >= 10,
    frameAccent: '#818cf8',
    regions: [
      {id: 'sky', label: 'Небо подземелья', d: 'M0 0 H360 V340 H0 Z'},
      {id: 'ground', label: 'Скала и мост', d: 'M0 332 Q180 304 360 332 V440 H0 Z'},
      {id: 'road', label: 'Дорожка к воротам', d: 'M146 334 L214 334 L256 440 L104 440 Z'},
      {id: 'tower_l', label: 'Левая башня', d: 'M46 168 H108 V334 H46 Z'},
      {id: 'roof_l', label: 'Левая крыша', d: 'M77 88 L36 172 H118 Z'},
      {id: 'tower_r', label: 'Правая башня', d: 'M252 168 H314 V334 H252 Z'},
      {id: 'roof_r', label: 'Правая крыша', d: 'M283 88 L242 172 H324 Z'},
      {id: 'main_wall', label: 'Главная стена', d: 'M104 198 H256 V334 H104 Z'},
      {id: 'tower_c', label: 'Центральная башня', d: 'M140 126 H220 V206 H140 Z'},
      {id: 'roof_c', label: 'Главный шпиль', d: 'M180 32 L126 130 H234 Z'},
      {id: 'gate', label: 'Ворота замка', d: 'M152 334 V276 A28 28 0 0 1 208 276 V334 Z'},
      {id: 'win_c', label: 'Окно башни', d: 'M168 184 V156 A12 12 0 0 1 192 156 V184 Z'},
      {id: 'win_l', label: 'Левое окно', d: 'M66 232 V208 A11 11 0 0 1 88 208 V232 Z'},
      {id: 'win_r', label: 'Правое окно', d: 'M272 232 V208 A11 11 0 0 1 294 208 V232 Z'},
      {id: 'flag', label: 'Флаг рассвета', d: 'M180 32 L226 46 L180 60 Z'},
      {id: 'gem_top', label: 'Главный самоцвет', d: 'M180 214 L198 232 L180 250 L162 232 Z'},
    ],
    overlayPaths: [
      'M104 198 H122 V214 H140 V198 H158 V214 H202 V198 H220 V214 H238 V198 H256',
      'M46 168 H62 V182 H78 V168 H94 V182 H108',
      'M252 168 H268 V182 H284 V168 H300 V182 H314',
      'M180 276 V334',
    ],
  },

  // 6. Башня Слов на закате (15 regions, Word Tower Floor 3)
  {
    id: 'word_tower_sunset',
    title: 'Башня Слов на закате',
    subtitle: 'Уютная обитель букв и сказок',
    unlockHint: 'Этаж 3 в Башне Слов',
    isUnlocked: (state) => (state.wordTower?.highestFloor ?? 0) >= 3,
    frameAccent: '#fb923c',
    regions: [
      {id: 'sky_top', label: 'Верх заката', d: 'M0 0 H360 V140 Q180 120 0 140 Z'},
      {id: 'sky_mid', label: 'Середина заката', d: 'M0 138 Q180 118 360 138 V260 Q180 238 0 260 Z'},
      {id: 'sun', label: 'Закатное солнце', d: 'M122 252 A58 58 0 0 1 238 252 Z'},
      {id: 'hills', label: 'Дальние холмы', d: 'M0 252 Q95 210 180 248 T360 242 V336 H0 Z'},
      {id: 'meadow', label: 'Луг', d: 'M0 326 Q180 304 360 326 V440 H0 Z'},
      {id: 'tower_f1', label: '1 этаж башни', d: 'M118 286 H242 V372 H118 Z'},
      {id: 'tower_f2', label: '2 этаж башни', d: 'M126 210 H234 V288 H126 Z'},
      {id: 'tower_f3', label: '3 этаж башни', d: 'M134 140 H226 V212 H134 Z'},
      {id: 'roof', label: 'Остроконечная крыша', d: 'M180 34 L106 144 H254 Z'},
      {id: 'door', label: 'Тёплая дверь', d: 'M160 372 V328 A20 20 0 0 1 200 328 V372 Z'},
      {id: 'win_f2_l', label: 'Окно 2 слева', d: 'M146 266 V236 A12 12 0 0 1 170 236 V266 Z'},
      {id: 'win_f2_r', label: 'Окно 2 справа', d: 'M190 266 V236 A12 12 0 0 1 214 236 V266 Z'},
      {id: 'win_f3', label: 'Верхнее окно', d: 'M162 194 V162 A18 18 0 0 1 198 162 V194 Z'},
      {id: 'cloud_l', label: 'Облако слева', d: 'M24 96 C24 72 62 66 76 80 C94 72 118 88 112 108 H30 C20 108 18 100 24 96 Z'},
      {id: 'cloud_r', label: 'Облако справа', d: 'M246 86 C246 66 280 58 298 72 C314 66 340 80 336 100 H252 C242 100 240 90 246 86 Z'},
    ],
    overlayPaths: [
      'M118 286 H242',
      'M126 210 H234',
      'M142 98 Q180 86 218 98',
      'M122 126 Q180 112 238 126',
    ],
    overlayCircles: [
      {cx: 180, cy: 30, r: 6.5, fill: '#fde047'},
      {cx: 189, cy: 348, r: 2.5, fill: '#78350f'},
    ],
  },

  // 7. Уютный Котик на подушке (15 regions, Word Tower Floor 6)
  {
    id: 'cozy_cat',
    title: 'Уютный Котик на подушке',
    subtitle: 'Мурчащий вечер с книгами',
    unlockHint: 'Этаж 6 в Башне Слов',
    isUnlocked: (state) => (state.wordTower?.highestFloor ?? 0) >= 6,
    frameAccent: '#f9a8d4',
    regions: [
      {id: 'wall', label: 'Уютная стена', d: 'M0 0 H360 V330 H0 Z'},
      {id: 'floor', label: 'Деревянный пол', d: 'M0 326 H360 V440 H0 Z'},
      {id: 'window', label: 'Окно в ночь', d: 'M222 36 H328 V178 H222 Z'},
      {id: 'moon', label: 'Месяц за окном', d: 'M278 62 A24 24 0 1 0 302 104 A18 18 0 1 1 278 62 Z'},
      {id: 'pillow', label: 'Мягкая подушка', d: 'M46 276 C46 232 314 232 314 276 C318 338 286 382 180 386 C74 382 42 338 46 276 Z'},
      {id: 'pillow_rim', label: 'Узор на подушке', d: 'M74 304 Q180 342 286 304 L280 326 Q180 364 80 326 Z'},
      {id: 'cat_body', label: 'Спинка котика', d: 'M102 252 C102 206 254 206 256 266 C258 310 222 326 178 326 C132 326 100 302 102 252 Z'},
      {id: 'cat_tail', label: 'Пушистый хвостик', d: 'M234 282 C282 264 294 218 266 206 C248 198 242 222 254 234 C264 244 250 264 226 270 Z'},
      {id: 'cat_head', label: 'Голова котика', d: 'M116 172 C116 130 226 130 226 174 C226 216 202 234 170 234 C138 234 116 212 116 172 Z'},
      {id: 'ear_l', label: 'Левое ушко', d: 'M122 152 L116 106 L154 134 Z'},
      {id: 'ear_r', label: 'Правое ушко', d: 'M218 152 L226 106 L186 134 Z'},
      {id: 'bow', label: 'Бантик', d: 'M152 224 L180 236 L208 224 L208 252 L180 240 L152 252 Z'},
      {id: 'mug', label: 'Кружка какао', d: 'M48 168 H102 V214 A14 14 0 0 1 88 228 H62 A14 14 0 0 1 48 214 Z'},
      {id: 'book1', label: 'Книга сказок', d: 'M36 374 H174 V408 H36 Z'},
      {id: 'yarn', label: 'Клубочек ниток', d: 'M246 374 A26 26 0 1 0 298 374 A26 26 0 1 0 246 374 Z'},
    ],
    overlayPaths: [
      'M142 178 Q150 170 158 178',
      'M184 178 Q192 170 200 178',
      'M162 198 Q171 206 180 198',
      'M126 188 L104 184 M126 196 L104 200',
      'M216 188 L238 184 M216 196 L238 200',
      'M254 366 Q272 356 290 374 M252 384 Q276 378 294 364',
    ],
    overlayCircles: [
      {cx: 171, cy: 192, r: 4, fill: '#f472b6'},
    ],
  },

  // 8. Летняя Аква-горка с брызгами (15 regions, 5 bosses defeated)
  {
    id: 'aqua_slide',
    title: 'Летняя Аква-горка с брызгами',
    subtitle: 'Солнечный день и весёлые волны',
    unlockHint: 'Победи 5 боссов',
    isUnlocked: (state) => (state.bossesDefeatedCount ?? 0) >= 5,
    frameAccent: '#38bdf8',
    regions: [
      {id: 'sky', label: 'Летнее небо', d: 'M0 0 H360 V270 H0 Z'},
      {id: 'sun', label: 'Яркое солнце', d: 'M296 28 A42 42 0 1 0 296 112 A42 42 0 1 0 296 28 Z'},
      {id: 'cloud', label: 'Облачко', d: 'M34 84 C34 58 76 52 94 68 C114 60 144 74 138 98 H42 C28 98 28 88 34 84 Z'},
      {id: 'pool', label: 'Бассейн', d: 'M0 294 Q90 274 180 296 T360 294 V440 H0 Z'},
      {id: 'deck', label: 'Бортик', d: 'M0 256 H360 V300 Q180 276 0 300 Z'},
      {id: 'slide_tower', label: 'Лесенка горки', d: 'M28 118 H92 V264 H28 Z'},
      {id: 'roof_umbrella', label: 'Зонтик наверху', d: 'M60 66 L10 120 H110 Z'},
      {id: 'slide_curve', label: 'Жёлоб горки', d: 'M76 130 C166 130 198 184 236 248 C252 276 282 288 314 294 L274 316 C228 308 192 278 164 226 C138 180 112 162 76 162 Z'},
      {id: 'slide_stripe', label: 'Полоска на горке', d: 'M84 142 C156 142 184 188 220 248 L244 274 L268 296 L252 304 C216 286 184 248 158 198 C136 164 112 152 84 152 Z'},
      {id: 'splash_l', label: 'Большая брызга', d: 'M242 296 C236 250 264 232 276 266 C288 228 320 236 312 278 C334 252 356 276 340 306 Z'},
      {id: 'wave_front', label: 'Волна впереди', d: 'M0 364 Q60 338 120 366 T240 362 T360 364 V440 H0 Z'},
      {id: 'ring_outer', label: 'Надувной круг', d: 'M56 350 A46 28 0 1 0 148 350 A46 28 0 1 0 56 350 Z'},
      {id: 'ring_inner', label: 'Центр круга', d: 'M82 350 A20 11 0 1 0 122 350 A20 11 0 1 0 82 350 Z'},
      {id: 'ball_top', label: 'Пляжный мяч', d: 'M186 336 A26 26 0 1 0 238 336 A26 26 0 1 0 186 336 Z'},
      {id: 'palm_leaf', label: 'Пальма справа', d: 'M228 198 Q272 158 326 174 Q292 204 252 212 Z'},
    ],
    overlayPaths: [
      'M38 150 H82 M38 182 H82 M38 214 H82',
      'M192 324 Q212 336 232 324',
      'M212 310 V362',
    ],
    overlayCircles: [
      {cx: 266, cy: 222, r: 5, fill: '#bae6fd'},
      {cx: 326, cy: 218, r: 4, fill: '#bae6fd'},
    ],
  },

  // 9. Теневой Олень Рассвета (16 regions, Night 20)
  {
    id: 'dawn_deer',
    title: 'Теневой Олень Рассвета',
    subtitle: 'Древний хранитель 99 ночей',
    unlockHint: 'Откроется на Ночи 20',
    isUnlocked: (state) => state.nightsSurvived >= 20,
    frameAccent: '#fbbf24',
    regions: [
      {id: 'sky_1', label: 'Верх рассвета', d: 'M0 0 H360 V130 H0 Z'},
      {id: 'sky_2', label: 'Золотой горизонт', d: 'M0 126 H360 V284 H0 Z'},
      {id: 'sun_rays', label: 'Сияние рассвета', d: 'M72 286 A108 108 0 0 1 288 286 Z'},
      {id: 'hill', label: 'Холм рассвета', d: 'M0 280 Q180 238 360 280 V440 H0 Z'},
      {id: 'antler_l', label: 'Левый рог', d: 'M144 128 C96 102 68 58 92 34 C104 64 126 78 138 66 C148 92 152 108 158 122 Z'},
      {id: 'antler_r', label: 'Правый рог', d: 'M216 128 C264 102 292 58 268 34 C256 64 234 78 222 66 C212 92 208 108 202 122 Z'},
      {id: 'sun_gem', label: 'Солнце меж рогов', d: 'M158 64 A22 22 0 1 0 202 64 A22 22 0 1 0 158 64 Z'},
      {id: 'ear_l', label: 'Левое ушко', d: 'M138 148 C108 134 90 144 96 164 C106 174 126 174 140 166 Z'},
      {id: 'ear_r', label: 'Правое ушко', d: 'M222 148 C252 134 270 144 264 164 C254 174 234 174 220 166 Z'},
      {id: 'head', label: 'Голова оленя', d: 'M142 134 C146 112 214 112 218 134 L214 198 C206 232 192 246 180 246 C168 246 154 232 146 198 Z'},
      {id: 'forehead', label: 'Звезда на лбу', d: 'M180 132 L192 158 L180 182 L168 158 Z'},
      {id: 'neck', label: 'Шея и грива', d: 'M138 222 L222 222 L248 346 L112 346 Z'},
      {id: 'chest_fur', label: 'Светлая грудка', d: 'M152 246 H208 L194 342 L180 364 L166 342 Z'},
      {id: 'cape_l', label: 'Пламя леса слева', d: 'M116 286 Q84 328 110 380 Q138 358 148 318 Z'},
      {id: 'cape_r', label: 'Пламя леса справа', d: 'M244 286 Q276 328 250 380 Q222 358 212 318 Z'},
      {id: 'medallion', label: 'Медальон света', d: 'M162 292 L180 272 L198 292 L180 318 Z'},
    ],
    overlayPaths: [
      'M158 192 L168 196',
      'M202 192 L192 196',
      'M172 232 Q180 238 188 232',
    ],
    overlayCircles: [
      {cx: 180, cy: 230, r: 4.5, fill: '#1e1b4b'},
      {cx: 164, cy: 194, r: 3.5, fill: '#fef08a'},
      {cx: 196, cy: 194, r: 3.5, fill: '#fef08a'},
    ],
  },

  // 10. Портрет Хранительницы (Символ 99 Ночей) (18 regions, Night 30)
  {
    id: 'guardian_portrait',
    title: 'Портрет Хранительницы',
    subtitle: 'Символ 99 Ночей · Арина',
    unlockHint: 'Откроется на Ночи 30',
    isUnlocked: (state) => state.nightsSurvived >= 30,
    frameAccent: '#fde047',
    regions: [
      {id: 'bg', label: 'Звёздный фон', d: 'M0 0 H360 V440 H0 Z'},
      {id: 'wreath_outer', label: 'Ореол Хранительницы', d: 'M180 38 A148 148 0 1 0 180 334 A148 148 0 1 0 180 38 Z'},
      {id: 'hair_back', label: 'Волосы за плечами', d: 'M102 162 C92 98 268 98 258 162 C272 246 254 316 218 332 H142 C106 316 88 246 102 162 Z'},
      {id: 'cloak', label: 'Плащ рассвета', d: 'M62 440 C68 338 118 292 180 292 C242 292 292 338 298 440 Z'},
      {id: 'dress', label: 'Платье', d: 'M116 440 L132 308 H228 L244 440 Z'},
      {id: 'collar', label: 'Воротничок', d: 'M132 292 Q180 334 228 292 L222 324 Q180 356 138 324 Z'},
      {id: 'neck', label: 'Шея', d: 'M162 252 H198 V304 H162 Z'},
      {id: 'face', label: 'Лицо', d: 'M128 182 C128 124 232 124 232 182 C232 240 208 270 180 270 C152 270 128 240 128 182 Z'},
      {id: 'bangs', label: 'Чёлка', d: 'M124 166 C132 114 228 114 236 166 Q204 148 180 166 Q152 146 124 166 Z'},
      {id: 'crown_base', label: 'Корона Хранительницы', d: 'M120 126 L132 76 L160 108 L180 56 L200 108 L228 76 L240 126 Z'},
      {id: 'crown_gem', label: 'Самоцвет короны', d: 'M180 84 L192 104 L180 122 L168 104 Z'},
      {id: 'brooch', label: 'Брошь-костёр', d: 'M180 332 L198 354 L180 382 L162 354 Z'},
      {id: 'sash', label: 'Золотой пояс', d: 'M126 392 Q180 376 234 392 L238 416 Q180 400 122 416 Z'},
      {id: 'star_l', label: 'Звезда слева', d: 'M52 114 L60 132 L79 135 L65 148 L68 167 L52 157 L36 167 L39 148 L25 135 L44 132 Z'},
      {id: 'star_r', label: 'Звезда справа', d: 'M308 114 L316 132 L335 135 L321 148 L324 167 L308 157 L292 167 L295 148 L281 135 L300 132 Z'},
      {id: 'ribbon_l', label: 'Лента слева', d: 'M98 206 C76 206 72 246 98 258 C108 242 108 220 98 206 Z'},
      {id: 'ribbon_r', label: 'Лента справа', d: 'M262 206 C284 206 288 246 262 258 C252 242 252 220 262 206 Z'},
      {id: 'number_banner', label: 'Знамя 99 Ночей', d: 'M118 28 H242 L234 48 L180 56 L126 48 Z'},
    ],
    overlayPaths: [
      'M162 232 Q180 248 198 232',
      'M146 184 Q158 176 170 184',
      'M190 184 Q202 176 214 184',
    ],
    overlayCircles: [
      {cx: 158, cy: 198, r: 6.5, fill: '#1e1b4b'},
      {cx: 202, cy: 198, r: 6.5, fill: '#1e1b4b'},
      {cx: 155, cy: 195, r: 2.3, fill: '#ffffff'},
      {cx: 199, cy: 195, r: 2.3, fill: '#ffffff'},
      {cx: 146, cy: 218, r: 6, fill: '#fda4af'},
      {cx: 214, cy: 218, r: 6, fill: '#fda4af'},
    ],
  },
];

export function getColoringPageById(id: string | null | undefined): ColoringPageDef | undefined {
  if (!id) return undefined;
  return COLORING_PAGES.find((p) => p.id === id);
}
