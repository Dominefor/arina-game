import type {PlayerState} from '../types/game';

export const BIRTHDAY_GIFT_DIAMONDS = 100;
export const BIRTHDAY_GIFT_WOOD = 5;

export const MONTHS_RU = [
  {value: '01', label: 'Январь', days: 31},
  {value: '02', label: 'Февраль', days: 29},
  {value: '03', label: 'Март', days: 31},
  {value: '04', label: 'Апрель', days: 30},
  {value: '05', label: 'Май', days: 31},
  {value: '06', label: 'Июнь', days: 30},
  {value: '07', label: 'Июль', days: 31},
  {value: '08', label: 'Август', days: 31},
  {value: '09', label: 'Сентябрь', days: 30},
  {value: '10', label: 'Октябрь', days: 31},
  {value: '11', label: 'Ноябрь', days: 30},
  {value: '12', label: 'Декабрь', days: 31},
] as const;

export function normalizeBirthdayDate(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  const match = /^(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return undefined;
  const month = Number(match[1]);
  const day = Number(match[2]);
  if (month < 1 || month > 12) return undefined;
  const maxDay = MONTHS_RU[month - 1]?.days ?? 31;
  if (day < 1 || day > maxDay) return undefined;
  return `${match[1]}-${match[2]}`;
}

export function getLocalMonthDay(now: Date = new Date()): string {
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${mm}-${dd}`;
}

export function isBirthdayToday(
  birthdayDate: string | undefined,
  now: Date = new Date()
): boolean {
  const normalized = normalizeBirthdayDate(birthdayDate);
  if (!normalized) return false;
  return normalized === getLocalMonthDay(now);
}

export function canShowBirthdayGift(
  state: Pick<PlayerState, 'birthdayDate' | 'lastBirthdayClaimedYear'>,
  now: Date = new Date()
): boolean {
  if (!isBirthdayToday(state.birthdayDate, now)) return false;
  return state.lastBirthdayClaimedYear !== now.getFullYear();
}

export function formatBirthdayRu(birthdayDate: string | undefined): string {
  const normalized = normalizeBirthdayDate(birthdayDate);
  if (!normalized) return 'Не указан';
  const [mm, dd] = normalized.split('-');
  const monthNames = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ];
  const mIdx = Number(mm) - 1;
  return `${Number(dd)} ${monthNames[mIdx] ?? mm}`;
}
