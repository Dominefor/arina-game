export type HubTimeOfDay = 'morning' | 'day' | 'evening' | 'midnight';

export interface HubTimeMeta {
  period: HubTimeOfDay;
  label: string;
  emoji: string;
}

/**
 * Computes living lighting period for CampHub based on local device time:
 * - morning: 07:30 – 11:59 (soft warm golden morning glow)
 * - day:     12:00 – 17:29 (clear bright daylight with dust motes)
 * - evening: 17:30 – 19:59 (cozy twilight with glowing fireflies & campfire)
 * - midnight: 20:00 – 07:29 (deep sleepy midnight, compatible with Сонный Костёр)
 */
export function getHubTimeOfDay(date: Date = new Date()): HubTimeOfDay {
  const mins = date.getHours() * 60 + date.getMinutes();
  if (mins >= 450 && mins < 720) return 'morning'; // 07:30..11:59
  if (mins >= 720 && mins < 1050) return 'day'; // 12:00..17:29
  if (mins >= 1050 && mins < 1200) return 'evening'; // 17:30..19:59
  return 'midnight';
}

export function getHubTimeMeta(period: HubTimeOfDay): HubTimeMeta {
  switch (period) {
    case 'morning':
      return {period, label: 'Золотое утро', emoji: '🌅'};
    case 'day':
      return {period, label: 'Ясный день', emoji: '☀️'};
    case 'evening':
      return {period, label: 'Уютные сумерки', emoji: '🌆'};
    case 'midnight':
      return {period, label: 'Сонная полночь', emoji: '🌙'};
  }
}
