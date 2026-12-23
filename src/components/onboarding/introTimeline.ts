export interface IntroActMeta {
  index: number;
  id: string;
  startMs: number;
  endMs: number;
  subtitle: string;
}

export const INTRO_1_DURATION_MS = 19000;

export const INTRO_1_ACTS: readonly IntroActMeta[] = [
  {
    index: 0,
    id: 'golden-forest',
    startMs: 0,
    endMs: 4000,
    subtitle: 'Когда-то Звёздный Лес сиял от рассвета до рассвета…',
  },
  {
    index: 1,
    id: 'twilight-falls',
    startMs: 4000,
    endMs: 8000,
    subtitle: 'Но пришли Долгие Сумерки — и друзья спрятались в темноте…',
  },
  {
    index: 2,
    id: 'spark-flight',
    startMs: 8000,
    endMs: 12000,
    subtitle: 'И старый лес послал самую яркую Искру искать смелое сердце…',
  },
  {
    index: 3,
    id: 'keeper-chosen',
    startMs: 12000,
    endMs: 16000,
    subtitle: 'Эта Искра выбрала именно тебя, Арина!',
  },
  {
    index: 4,
    id: 'logo-reveal',
    startMs: 16000,
    endMs: 19000,
    subtitle: 'Стань Хранительницей 99 Ночей!',
  },
] as const;

export const INTRO_2_DURATION_MS = 13000;

export const INTRO_2_ACTS: readonly IntroActMeta[] = [
  {
    index: 0,
    id: 'riddle-to-loot',
    startMs: 0,
    endMs: 3000,
    subtitle: 'Решай загадки — добывай алмазы и дрова!',
  },
  {
    index: 1,
    id: 'wood-to-friends',
    startMs: 3000,
    endMs: 6500,
    subtitle: 'Корми Костёр — и возвращай лесных друзей!',
  },
  {
    index: 2,
    id: 'diamonds-to-style',
    startMs: 6500,
    endMs: 10000,
    subtitle: 'Меняй наряды, крылья, питомцев и рисуй!',
  },
  {
    index: 3,
    id: 'three-worlds',
    startMs: 10000,
    endMs: 13000,
    subtitle: 'Три мира ждут тебя — начни с Кристальной Шахты!',
  },
] as const;

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function getActAtTime(
  acts: readonly IntroActMeta[],
  elapsedMs: number
): {act: IntroActMeta; localT: number} {
  const last = acts[acts.length - 1];
  const clamped = Math.max(0, Math.min(last.endMs, elapsedMs));
  for (const act of acts) {
    if (clamped < act.endMs || act.index === last.index) {
      const dur = Math.max(1, act.endMs - act.startMs);
      return {
        act,
        localT: clamp01((clamped - act.startMs) / dur),
      };
    }
  }
  return {act: last, localT: 1};
}

export interface Point2D {
  x: number;
  y: number;
}

export function sampleQuadBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  t: number
): Point2D {
  const u = clamp01(t);
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
  };
}

/**
 * Multi-segment smooth spline path for the Golden Spark in Animation #1 Act 3:
 * Start high sky -> over mountains -> past Owl Tower (x~0.24, y~0.34) ->
 * through Crystal Mine emerald portal (x~0.52, y~0.44) ->
 * over Aqua-slide (x~0.79, y~0.36) -> swoop down to clearing (x~0.5, y~0.58).
 */
export function sampleSparkFlightPath(t: number): Point2D {
  const u = easeInOutCubic(t);
  const segs: readonly [Point2D, Point2D, Point2D][] = [
    [
      {x: 0.12, y: 0.14},
      {x: 0.14, y: 0.36},
      {x: 0.25, y: 0.34}, // Owl Tower window flare
    ],
    [
      {x: 0.25, y: 0.34},
      {x: 0.39, y: 0.18},
      {x: 0.52, y: 0.43}, // Crystal Mine portal
    ],
    [
      {x: 0.52, y: 0.43},
      {x: 0.68, y: 0.52},
      {x: 0.81, y: 0.34}, // Aqua-slide splash
    ],
    [
      {x: 0.81, y: 0.34},
      {x: 0.74, y: 0.64},
      {x: 0.5, y: 0.56}, // Center clearing / Arina's hands
    ],
  ];
  const scaled = u * segs.length;
  const idx = Math.min(segs.length - 1, Math.floor(scaled));
  const local = scaled - idx;
  const [p0, p1, p2] = segs[idx];
  return sampleQuadBezier(p0, p1, p2, local);
}

export function getDressUpLookIndex(localT: number): 0 | 1 | 2 {
  const u = clamp01(localT);
  if (u < 0.38) return 0;
  if (u < 0.72) return 1;
  return 2;
}
