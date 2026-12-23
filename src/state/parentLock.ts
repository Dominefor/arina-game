import type {PlayerState} from '../types/game';

export const PARENT_LOCK_REASON_MAX_LENGTH = 200;

export type ParentLockDurationPreset = 'manual' | '1h' | '3h' | 'tomorrow_0730';

export const PARENT_LOCK_DURATION_OPTIONS: ReadonlyArray<{
  id: ParentLockDurationPreset;
  label: string;
}> = [
  {id: 'manual', label: 'До снятия вручную'},
  {id: '1h', label: '1 час'},
  {id: '3h', label: '3 часа'},
  {id: 'tomorrow_0730', label: 'До завтра (07:30)'},
];

export const PARENT_LOCK_REASON_PRESETS: readonly string[] = [
  'Сначала сделай уроки и дела',
  'Сегодня делаем перерыв от экрана',
  'Нам нужно спокойно поговорить и помириться',
  'Вернёмся к игре, когда договоримся',
];

export interface ParentLockFields {
  parentLockEnabled: boolean;
  parentLockReason: string;
  parentLockUntil: number | null;
}

export function sanitizeParentLockReasonInput(raw?: string | null): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\r\n/g, '\n').slice(0, PARENT_LOCK_REASON_MAX_LENGTH);
}

export function sanitizeParentLockReasonForSave(raw?: string | null): string {
  return sanitizeParentLockReasonInput(raw).trim();
}

export function computeParentLockUntil(
  preset: ParentLockDurationPreset,
  nowMs: number = Date.now()
): number | null {
  if (preset === 'manual') return null;
  if (preset === '1h') return nowMs + 60 * 60 * 1000;
  if (preset === '3h') return nowMs + 3 * 60 * 60 * 1000;

  const target = new Date(nowMs);
  target.setHours(7, 30, 0, 0);
  if (target.getTime() <= nowMs) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

export function isParentLockExpired(
  state: Pick<PlayerState, 'parentLockEnabled' | 'parentLockUntil'>,
  nowMs: number = Date.now()
): boolean {
  if (!state.parentLockEnabled) return false;
  if (typeof state.parentLockUntil !== 'number' || !Number.isFinite(state.parentLockUntil)) {
    return false;
  }
  return nowMs >= state.parentLockUntil;
}

export function isParentLockActive(
  state: Pick<PlayerState, 'parentLockEnabled' | 'parentLockUntil'>,
  nowMs: number = Date.now()
): boolean {
  if (!state.parentLockEnabled) return false;
  return !isParentLockExpired(state, nowMs);
}

export function normalizeParentLockFields(
  raw?: Partial<Pick<PlayerState, 'parentLockEnabled' | 'parentLockReason' | 'parentLockUntil'>> | null,
  nowMs: number = Date.now()
): ParentLockFields {
  const enabled = Boolean(raw?.parentLockEnabled);
  const reason = sanitizeParentLockReasonForSave(raw?.parentLockReason);
  const rawUntil = raw?.parentLockUntil;
  const until =
    typeof rawUntil === 'number' && Number.isFinite(rawUntil) && rawUntil > 0
      ? Math.floor(rawUntil)
      : null;

  if (!enabled) {
    return {
      parentLockEnabled: false,
      parentLockReason: reason,
      parentLockUntil: null,
    };
  }

  if (until !== null && nowMs >= until) {
    return {
      parentLockEnabled: false,
      parentLockReason: '',
      parentLockUntil: null,
    };
  }

  return {
    parentLockEnabled: true,
    parentLockReason: reason,
    parentLockUntil: until,
  };
}

export function formatParentLockUntilRu(
  untilMs: number | null | undefined,
  nowMs: number = Date.now()
): string | null {
  if (typeof untilMs !== 'number' || !Number.isFinite(untilMs) || untilMs <= 0) {
    return null;
  }
  const target = new Date(untilMs);
  const now = new Date(nowMs);
  const hh = String(target.getHours()).padStart(2, '0');
  const mm = String(target.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;

  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOfDay(target) - startOfDay(now)) / 86_400_000);

  if (dayDiff === 0) {
    return `сегодня в ${timeStr}`;
  }
  if (dayDiff === 1) {
    return `завтра в ${timeStr}`;
  }
  const dd = String(target.getDate()).padStart(2, '0');
  const mo = String(target.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mo} в ${timeStr}`;
}

export function applyEnableParentLock<
  T extends Pick<PlayerState, 'parentLockEnabled' | 'parentLockReason' | 'parentLockUntil'>
>(
  state: T,
  options: {
    duration: ParentLockDurationPreset;
    reason?: string;
    nowMs?: number;
  }
): T {
  const nowMs = options.nowMs ?? Date.now();
  return {
    ...state,
    parentLockEnabled: true,
    parentLockReason: sanitizeParentLockReasonForSave(options.reason),
    parentLockUntil: computeParentLockUntil(options.duration, nowMs),
  };
}

export function applyDisableParentLock<
  T extends Pick<PlayerState, 'parentLockEnabled' | 'parentLockReason' | 'parentLockUntil'>
>(state: T): T {
  return {
    ...state,
    parentLockEnabled: false,
    parentLockUntil: null,
  };
}
