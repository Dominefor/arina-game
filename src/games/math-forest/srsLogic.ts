import type {FactStat, SrsFactEntry, WeeklyDayEntry} from '../../types/game';

export const SRS_MASTERED_BOX = 3;
export const WEEKLY_LOG_MAX_DAYS = 14;
export const SRS_DUE_WAVE_CHANCE = 0.28; // 25–30% cap to keep battles fun

export function addDaysToDateKey(dateKey: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return dateKey;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  dt.setUTCDate(dt.getUTCDate() + days);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeFactKeyPair(factKey: string): string {
  const m = /^(\d+)x(\d+)$/.exec(factKey.trim());
  if (!m) return factKey.trim();
  const a = Number(m[1]);
  const b = Number(m[2]);
  return a <= b ? `${a}x${b}` : `${b}x${a}`;
}

export function parseFactKey(factKey: string): {a: number; b: number} | null {
  const m = /^(\d+)x(\d+)$/.exec(factKey.trim());
  if (!m) return null;
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a < 2 || b < 2 || a > 9 || b > 9) {
    return null;
  }
  return {a, b};
}

export function updateSrsFact(
  prev: SrsFactEntry | undefined,
  correct: boolean,
  todayKey: string
): SrsFactEntry {
  if (!correct) {
    return {
      box: 0,
      streak: 0,
      nextDueDate: addDaysToDateKey(todayKey, 1),
      wrongCount: (prev?.wrongCount ?? 0) + 1,
      lastSeenDate: todayKey,
    };
  }

  const prevBox = prev ? Math.max(0, Math.min(SRS_MASTERED_BOX, prev.box)) : 0;
  // On first correct answer (no prior entry or box 0 -> 1): +1 day
  // box 1 -> 2: +3 days
  // box 2 -> 3 (Mastered): +7 days
  const nextBox = Math.min(SRS_MASTERED_BOX, prevBox + 1);
  const intervalDays = nextBox === 1 ? 1 : nextBox === 2 ? 3 : 7;

  return {
    box: nextBox,
    streak: (prev?.streak ?? 0) + 1,
    nextDueDate: addDaysToDateKey(todayKey, intervalDays),
    wrongCount: prev?.wrongCount ?? 0,
    lastSeenDate: todayKey,
  };
}

export function isFactMasteredSrs(
  srsFacts: Record<string, SrsFactEntry> | undefined,
  a: number,
  b: number
): boolean {
  if (!srsFacts) return false;
  const canonical = a <= b ? `${a}x${b}` : `${b}x${a}`;
  const entry = srsFacts[canonical] ?? srsFacts[`${a}x${b}`] ?? srsFacts[`${b}x${a}`];
  return Boolean(entry && entry.box >= SRS_MASTERED_BOX);
}

export function getDueSrsFacts(
  srsFacts: Record<string, SrsFactEntry> | undefined,
  todayKey: string,
  allowedTables?: number[]
): Array<{key: string; a: number; b: number; entry: SrsFactEntry}> {
  if (!srsFacts) return [];
  const tableSet = allowedTables && allowedTables.length > 0 ? new Set(allowedTables) : null;
  const due: Array<{key: string; a: number; b: number; entry: SrsFactEntry}> = [];

  for (const [rawKey, entry] of Object.entries(srsFacts)) {
    if (!entry || entry.nextDueDate > todayKey) continue;
    const pair = parseFactKey(rawKey);
    if (!pair) continue;
    if (tableSet && !tableSet.has(pair.a) && !tableSet.has(pair.b)) continue;
    due.push({key: rawKey, a: pair.a, b: pair.b, entry});
  }

  due.sort(
    (x, y) =>
      y.entry.wrongCount - x.entry.wrongCount ||
      x.entry.box - y.entry.box ||
      x.entry.nextDueDate.localeCompare(y.entry.nextDueDate)
  );
  return due;
}

export interface TrickyFactItem {
  key: string;
  a: number;
  b: number;
  wrongCount: number;
  attempts: number;
  correct: number;
  box: number;
  label: string;
}

export function getTopTrickyFacts(
  srsFacts: Record<string, SrsFactEntry> | undefined,
  factStats: Record<string, FactStat> | undefined,
  limit = 3
): TrickyFactItem[] {
  const merged = new Map<string, TrickyFactItem>();

  if (srsFacts) {
    for (const [rawKey, entry] of Object.entries(srsFacts)) {
      const pair = parseFactKey(rawKey);
      if (!pair || entry.wrongCount <= 0) continue;
      const canon = normalizeFactKeyPair(rawKey);
      const prev = merged.get(canon);
      if (prev) {
        prev.wrongCount += entry.wrongCount;
        prev.box = Math.min(prev.box, entry.box);
      } else {
        const [a, b] = [Math.min(pair.a, pair.b), Math.max(pair.a, pair.b)];
        merged.set(canon, {
          key: canon,
          a,
          b,
          wrongCount: entry.wrongCount,
          attempts: 0,
          correct: 0,
          box: entry.box,
          label: `${a} × ${b}`,
        });
      }
    }
  }

  if (factStats) {
    for (const [rawKey, st] of Object.entries(factStats)) {
      const pair = parseFactKey(rawKey);
      if (!pair || st.attempts <= 0) continue;
      const misses = Math.max(0, st.attempts - st.correct);
      if (misses <= 0) continue;
      const canon = normalizeFactKeyPair(rawKey);
      const prev = merged.get(canon);
      if (prev) {
        prev.attempts += st.attempts;
        prev.correct += st.correct;
        if (prev.wrongCount === 0) prev.wrongCount = misses;
      } else {
        const [a, b] = [Math.min(pair.a, pair.b), Math.max(pair.a, pair.b)];
        merged.set(canon, {
          key: canon,
          a,
          b,
          wrongCount: misses,
          attempts: st.attempts,
          correct: st.correct,
          box: srsFacts?.[canon]?.box ?? 0,
          label: `${a} × ${b}`,
        });
      }
    }
  }

  return Array.from(merged.values())
    .filter((item) => item.box < SRS_MASTERED_BOX)
    .sort((x, y) => y.wrongCount - x.wrongCount || x.box - y.box)
    .slice(0, limit);
}

export function normalizeSrsFacts(
  raw?: Record<string, SrsFactEntry> | null
): Record<string, SrsFactEntry> {
  const out: Record<string, SrsFactEntry> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!v || typeof v !== 'object') continue;
    if (typeof v.nextDueDate !== 'string' || typeof v.lastSeenDate !== 'string') continue;
    const canon = normalizeFactKeyPair(k);
    out[canon] = {
      box: typeof v.box === 'number' && Number.isFinite(v.box) ? Math.max(0, Math.min(3, Math.floor(v.box))) : 0,
      nextDueDate: v.nextDueDate,
      streak: typeof v.streak === 'number' && Number.isFinite(v.streak) ? Math.max(0, Math.floor(v.streak)) : 0,
      wrongCount:
        typeof v.wrongCount === 'number' && Number.isFinite(v.wrongCount)
          ? Math.max(0, Math.floor(v.wrongCount))
          : 0,
      lastSeenDate: v.lastSeenDate,
    };
  }
  return out;
}

export function normalizeWeeklyLog(
  raw: Record<string, WeeklyDayEntry> | null | undefined,
  todayKey: string
): Record<string, WeeklyDayEntry> {
  const out: Record<string, WeeklyDayEntry> = {};
  if (!raw || typeof raw !== 'object') return out;
  const cutoff = addDaysToDateKey(todayKey, -(WEEKLY_LOG_MAX_DAYS - 1));
  for (const [dateKey, entry] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || dateKey < cutoff) continue;
    if (!entry || typeof entry !== 'object') continue;
    out[dateKey] = {
      mathSolved: Math.max(0, Math.floor(Number(entry.mathSolved) || 0)),
      mathCorrect: Math.max(0, Math.floor(Number(entry.mathCorrect) || 0)),
      wordSolved: Math.max(0, Math.floor(Number(entry.wordSolved) || 0)),
      wordCorrect: Math.max(0, Math.floor(Number(entry.wordCorrect) || 0)),
      focusSolved: Math.max(0, Math.floor(Number(entry.focusSolved) || 0)),
      focusCorrect: Math.max(0, Math.floor(Number(entry.focusCorrect) || 0)),
    };
  }
  return out;
}

export function recordWeeklyActivity(
  weeklyLog: Record<string, WeeklyDayEntry> | undefined,
  todayKey: string,
  delta: Partial<WeeklyDayEntry>
): Record<string, WeeklyDayEntry> {
  const next = normalizeWeeklyLog(weeklyLog, todayKey);
  const cur: WeeklyDayEntry = next[todayKey] ?? {
    mathSolved: 0,
    mathCorrect: 0,
    wordSolved: 0,
    wordCorrect: 0,
    focusSolved: 0,
    focusCorrect: 0,
  };
  next[todayKey] = {
    mathSolved: cur.mathSolved + Math.max(0, Math.floor(delta.mathSolved ?? 0)),
    mathCorrect: cur.mathCorrect + Math.max(0, Math.floor(delta.mathCorrect ?? 0)),
    wordSolved: cur.wordSolved + Math.max(0, Math.floor(delta.wordSolved ?? 0)),
    wordCorrect: cur.wordCorrect + Math.max(0, Math.floor(delta.wordCorrect ?? 0)),
    focusSolved: cur.focusSolved + Math.max(0, Math.floor(delta.focusSolved ?? 0)),
    focusCorrect: cur.focusCorrect + Math.max(0, Math.floor(delta.focusCorrect ?? 0)),
  };
  return next;
}

const WEEKDAY_SHORT_RU = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export interface WeeklySummary {
  days: Array<{dateKey: string; label: string; active: boolean; totalSolved: number}>;
  activeDays: number;
  mathSolved: number;
  wordSolved: number;
  focusSolved: number;
  totalSolved: number;
  avgAccuracyPct: number | null;
}

export function getWeeklySummary(
  weeklyLog: Record<string, WeeklyDayEntry> | undefined,
  todayKey: string
): WeeklySummary {
  const days: WeeklySummary['days'] = [];
  let activeDays = 0;
  let mathSolved = 0;
  let mathCorrect = 0;
  let wordSolved = 0;
  let wordCorrect = 0;
  let focusSolved = 0;
  let focusCorrect = 0;

  for (let i = 6; i >= 0; i--) {
    const dk = addDaysToDateKey(todayKey, -i);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dk);
    const dayOfWeek = m
      ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay()
      : 0;
    const entry = weeklyLog?.[dk];
    const mS = entry?.mathSolved ?? 0;
    const wS = entry?.wordSolved ?? 0;
    const fS = entry?.focusSolved ?? 0;
    const dayTotal = mS + wS + fS;
    const active = dayTotal > 0;
    if (active) activeDays++;

    mathSolved += mS;
    mathCorrect += entry?.mathCorrect ?? 0;
    wordSolved += wS;
    wordCorrect += entry?.wordCorrect ?? 0;
    focusSolved += fS;
    focusCorrect += entry?.focusCorrect ?? 0;

    days.push({
      dateKey: dk,
      label: WEEKDAY_SHORT_RU[dayOfWeek],
      active,
      totalSolved: dayTotal,
    });
  }

  const totalSolved = mathSolved + wordSolved + focusSolved;
  const totalCorrect = mathCorrect + wordCorrect + focusCorrect;
  const avgAccuracyPct =
    totalSolved > 0 ? Math.min(100, Math.round((totalCorrect / totalSolved) * 100)) : null;

  return {
    days,
    activeDays,
    mathSolved,
    wordSolved,
    focusSolved,
    totalSolved,
    avgAccuracyPct,
  };
}
