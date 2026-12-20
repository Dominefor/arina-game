import bgAquaTrack from './bg/bg-aqua-track.webp';
import bgAquaTwilight from './bg/bg-aqua-twilight.webp';
import bgBossDefense from './bg/bg-boss-defense.webp';
import bgHub from './bg/bg-hub.webp';
import bgRopePark from './bg/bg-rope-park.webp';
import bgSplash from './bg/bg-splash.webp';
import bgWardrobe from './bg/bg-wardrobe.webp';
import bgWordTower from './bg/bg-word-tower.webp';
import biomeAurora from './bg/biome-aurora.webp';
import biomeCastle from './bg/biome-castle.webp';
import biomeCave from './bg/biome-cave.webp';
import biomeFire from './bg/biome-fire.webp';
import biomeSunny from './bg/biome-sunny.webp';
import biomeTwilight from './bg/biome-twilight.webp';

export const BG_HUB: string | undefined = bgHub;
export const BG_SPLASH: string | undefined = bgSplash;
export const BG_WORD_TOWER: string | undefined = bgWordTower;
export const BG_WARDROBE: string | undefined = bgWardrobe;
export const BG_BOSS_DEFENSE: string | undefined = bgBossDefense;
export const BG_AQUA_TRACK: string | undefined = bgAquaTrack;
export const BG_AQUA_TWILIGHT: string | undefined = bgAquaTwilight;
export const BG_ROPE_PARK: string | undefined = bgRopePark;

export const BIOME_BACKGROUNDS: Record<string, string | undefined> = {
  day_forest: biomeSunny,
  sunny: biomeSunny,
  meadow: biomeSunny,
  emerald_cave: biomeCave,
  cave: biomeCave,
  crystals: biomeCave,
  night_forest: biomeTwilight,
  twilight: biomeTwilight,
  crystal_castle: biomeCastle,
  castle: biomeCastle,
  aurora_peak: biomeAurora,
  aurora: biomeAurora,
  lava_depths: biomeFire,
  fire: biomeFire,
  lava: biomeFire,
};

export function getBiomeBackground(biomeId: string, scenery?: string): string | undefined {
  return BIOME_BACKGROUNDS[biomeId] ?? (scenery ? BIOME_BACKGROUNDS[scenery] : undefined);
}
