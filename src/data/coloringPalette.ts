import type {ArtStickerKind, PlayerState, SavedArtwork} from '../types/game';
import {COLORING_PAGES} from './coloringPages';

export interface ArtColorDef {
  id: string;
  name: string;
  hex: string;
  isGradient?: boolean;
  stops?: Array<{offset: string; color: string}>;
  unlockArtSparks?: number;
  unlockCampfireLevel?: number;
  unlockHint?: string;
}

export const ART_COMPLETION_REWARD_DIAMONDS = 35;

export const SOLID_ART_COLORS: ArtColorDef[] = [
  {id: 'c_coral', name: 'Коралл', hex: '#fb7185'},
  {id: 'c_crimson', name: 'Ягодный', hex: '#e11d48'},
  {id: 'c_peach', name: 'Персик', hex: '#fdba74'},
  {id: 'c_amber', name: 'Янтарный', hex: '#f59e0b'},
  {id: 'c_sun', name: 'Солнечный', hex: '#fde047'},
  {id: 'c_lime', name: 'Мятный лист', hex: '#86efac'},
  {id: 'c_emerald', name: 'Изумруд', hex: '#10b981'},
  {id: 'c_pine', name: 'Хвойный', hex: '#047857'},
  {id: 'c_aqua', name: 'Морская волна', hex: '#22d3ee'},
  {id: 'c_sky', name: 'Небесный', hex: '#38bdf8'},
  {id: 'c_indigo', name: 'Ночное небо', hex: '#4338ca'},
  {id: 'c_lavender', name: 'Лаванда', hex: '#c084fc'},
  {id: 'c_violet', name: 'Фиалка', hex: '#7c3aed'},
  {id: 'c_pink', name: 'Сакура', hex: '#f472b6'},
  {id: 'c_cocoa', name: 'Карамель', hex: '#b45309'},
  {id: 'c_cream', name: 'Сливочный', hex: '#fef3c7'},
];

export const GRADIENT_ART_COLORS: ArtColorDef[] = [
  {
    id: 'grad_aurora',
    name: 'Северное сияние',
    hex: 'linear-gradient(135deg, #2dd4bf, #818cf8, #f472b6)',
    isGradient: true,
    stops: [
      {offset: '0%', color: '#2dd4bf'},
      {offset: '50%', color: '#818cf8'},
      {offset: '100%', color: '#f472b6'},
    ],
    unlockArtSparks: 1,
    unlockCampfireLevel: 2,
    unlockHint: 'Костёр Ур. 2 или 1 готовая картина',
  },
  {
    id: 'grad_gold',
    name: 'Золотая пыль',
    hex: 'linear-gradient(135deg, #fef08a, #f59e0b, #fbbf24)',
    isGradient: true,
    stops: [
      {offset: '0%', color: '#fef9c3'},
      {offset: '48%', color: '#fbbf24'},
      {offset: '100%', color: '#d97706'},
    ],
    unlockArtSparks: 2,
    unlockCampfireLevel: 3,
    unlockHint: 'Костёр Ур. 3 или 2 готовые картины',
  },
  {
    id: 'grad_sunset',
    name: 'Радужный закат',
    hex: 'linear-gradient(135deg, #fb7185, #fbbf24, #c084fc)',
    isGradient: true,
    stops: [
      {offset: '0%', color: '#fb7185'},
      {offset: '45%', color: '#fbbf24'},
      {offset: '100%', color: '#a855f7'},
    ],
    unlockArtSparks: 3,
    unlockCampfireLevel: 4,
    unlockHint: 'Костёр Ур. 4 или 3 готовые картины',
  },
  {
    id: 'grad_malachite',
    name: 'Малахит',
    hex: 'linear-gradient(135deg, #6ee7b7, #059669, #064e3b)',
    isGradient: true,
    stops: [
      {offset: '0%', color: '#a7f3d0'},
      {offset: '42%', color: '#10b981'},
      {offset: '78%', color: '#047857'},
      {offset: '100%', color: '#064e3b'},
    ],
    unlockArtSparks: 4,
    unlockCampfireLevel: 5,
    unlockHint: 'Костёр Ур. 5 или 4 готовые картины',
  },
];

export const ALL_ART_COLORS: ArtColorDef[] = [...SOLID_ART_COLORS, ...GRADIENT_ART_COLORS];

export function getColorById(id: string | undefined): ArtColorDef | undefined {
  if (!id) return undefined;
  return ALL_ART_COLORS.find((c) => c.id === id);
}

export function getSvgFillValue(colorId: string | undefined, gradPrefix = 'art'): string {
  if (!colorId) return '#fffdf7';
  const def = getColorById(colorId);
  if (!def) return '#fffdf7';
  if (def.isGradient) return `url(#${gradPrefix}-${def.id})`;
  return def.hex;
}

export function getTotalArtSparks(state: Pick<PlayerState, 'artStudio' | 'realLifeQuests'>): number {
  return state.artStudio?.artSparks ?? 0;
}

export function getCompletedArtworksCountForPalette(
  state: Pick<PlayerState, 'artStudio'>
): number {
  const artworks = state.artStudio?.artworks;
  if (!artworks) return 0;
  let count = 0;
  for (const page of COLORING_PAGES) {
    const entry = artworks[page.id];
    if (!entry) continue;
    if (entry.rewardClaimed || isArtworkComplete(page.regions.map((r) => r.id), entry)) {
      count += 1;
    }
  }
  return count;
}

export function isArtColorUnlocked(
  color: ArtColorDef,
  state: Pick<PlayerState, 'campfireLevel' | 'artStudio' | 'realLifeQuests'>
): boolean {
  if (!color.isGradient) return true;
  const sparks = getTotalArtSparks(state);
  const completedArtworks = getCompletedArtworksCountForPalette(state);
  const campfireLevel = Math.max(1, state.campfireLevel ?? 1);
  if (color.unlockArtSparks !== undefined && (sparks >= color.unlockArtSparks || completedArtworks >= color.unlockArtSparks)) {
    return true;
  }
  if (color.unlockCampfireLevel !== undefined && campfireLevel >= color.unlockCampfireLevel) return true;
  return false;
}

export type StickerCategory = 'sky' | 'nature' | 'magic';

export interface StickerCategoryDef {
  id: StickerCategory;
  label: string;
  emoji: string;
}

export const STICKER_CATEGORIES: StickerCategoryDef[] = [
  {id: 'sky', label: 'Небо', emoji: '✨'},
  {id: 'nature', label: 'Природа', emoji: '🌸'},
  {id: 'magic', label: 'Магия', emoji: '💎'},
];

export interface StickerDef {
  kind: ArtStickerKind;
  label: string;
  emoji: string;
  color: string;
  category: StickerCategory;
}

export const ART_STICKERS: StickerDef[] = [
  // Волшебство и небо (8)
  {kind: 'star', label: 'Звезда', emoji: '⭐', color: '#fde047', category: 'sky'},
  {kind: 'crescent', label: 'Полумесяц', emoji: '🌙', color: '#fef08a', category: 'sky'},
  {kind: 'rainbow', label: 'Радуга', emoji: '🌈', color: '#f472b6', category: 'sky'},
  {kind: 'cloud', label: 'Облачко', emoji: '☁️', color: '#e0f2fe', category: 'sky'},
  {kind: 'snowflake', label: 'Снежинка', emoji: '❄️', color: '#7dd3fc', category: 'sky'},
  {kind: 'lightning', label: 'Молния', emoji: '⚡', color: '#facc15', category: 'sky'},
  {kind: 'firefly', label: 'Блёстки', emoji: '✨', color: '#fef08a', category: 'sky'},
  {kind: 'flame', label: 'Огонёк', emoji: '🔥', color: '#fb923c', category: 'sky'},
  // Милота и природа (8)
  {kind: 'heart', label: 'Сердечко', emoji: '💖', color: '#f472b6', category: 'nature'},
  {kind: 'butterfly', label: 'Бабочка', emoji: '🦋', color: '#38bdf8', category: 'nature'},
  {kind: 'flower', label: 'Цветок', emoji: '🌺', color: '#fb7185', category: 'nature'},
  {kind: 'daisy', label: 'Ромашка', emoji: '🌼', color: '#fef08a', category: 'nature'},
  {kind: 'leaf', label: 'Листик', emoji: '🍃', color: '#4ade80', category: 'nature'},
  {kind: 'mushroom', label: 'Грибочек', emoji: '🍄', color: '#f87171', category: 'nature'},
  {kind: 'paw', label: 'Лапка', emoji: '🐾', color: '#c084fc', category: 'nature'},
  {kind: 'strawberry', label: 'Клубничка', emoji: '🍓', color: '#fb7185', category: 'nature'},
  // Сокровища и музыка (4)
  {kind: 'note', label: 'Нотка ♪', emoji: '♪', color: '#c084fc', category: 'magic'},
  {kind: 'guitar', label: 'Гитара', emoji: '🎸', color: '#fb923c', category: 'magic'},
  {kind: 'crystal', label: 'Кристалл', emoji: '💎', color: '#22d3ee', category: 'magic'},
  {kind: 'crown', label: 'Корона', emoji: '👑', color: '#fbbf24', category: 'magic'},
];

export function isArtworkComplete(
  regionIds: string[],
  artwork: SavedArtwork | undefined
): boolean {
  if (!artwork || regionIds.length === 0) return false;
  return regionIds.every((id) => Boolean(artwork.regionColors[id]));
}

export function countFilledRegions(
  regionIds: string[],
  artwork: SavedArtwork | undefined
): number {
  if (!artwork) return 0;
  return regionIds.filter((id) => Boolean(artwork.regionColors[id])).length;
}
