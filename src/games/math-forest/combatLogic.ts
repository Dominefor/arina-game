import type {PetEffectKind, WeaponEffectKind} from '../../types/game';
import {
  ENEMY_STATUS_GROUPS,
  MONSTER_TRAITS,
  type EnemyStatusGroup,
  type EnemyStatusMeta,
  type MonsterArchetype,
  type MonsterTraitId,
} from './content/monsterTypes';

export type BossDefenseZone = 0 | 1 | 2 | 3 | 4;

export const BOSS_ZONE_START: BossDefenseZone = 2;

export const BOSS_ZONE_META: Record<
  BossDefenseZone,
  {id: BossDefenseZone; emoji: string; label: string; shortLabel: string; danger: boolean}
> = {
  0: {id: 0, emoji: '🔥', label: 'У огня!', shortLabel: 'У огня!', danger: true},
  1: {id: 1, emoji: '⚠️', label: 'Близко', shortLabel: 'Близко', danger: true},
  2: {id: 2, emoji: '🪨', label: 'Середина', shortLabel: 'Середина', danger: false},
  3: {id: 3, emoji: '🌿', label: 'Далеко', shortLabel: 'Далеко', danger: false},
  4: {id: 4, emoji: '🌲', label: 'В чаще!', shortLabel: 'В чаще!', danger: false},
};

export const PET_SHORT_BADGE: Record<PetEffectKind, string> = {
  shield: '+1 🛡️',
  combo: '+5 комбо',
  firefly: '×2 ✨',
  charge: 'заряд 3',
  dragon: '+10 ⚔️',
  damage: '+5 ⚔️',
  diamonds: '+2 💎',
  crit: '+10 крит',
};

export const WEAPON_SHORT_BADGE: Record<WeaponEffectKind, string> = {
  wand: '+1 💎 / 5',
  diamond_sword: '+10 ⚔️ · +1с',
  pickaxe: '+20 броня/босс',
  lantern: '+1 🛡️ босс',
  bard: '+12 ⚔️ · +1 💎 / 4',
};

const PET_SHORT_NAME_BY_ID: Record<string, string> = {
  pet_fawn: 'Оленёнок',
  pet_slime: 'Слаймик',
  pet_bunny: 'Зайка',
  pet_frog: 'Квакша',
  pet_choc_bunny: 'Кролик',
  pet_hedgehog: 'Ёжик',
  pet_lavender_slime: 'Желейка',
  pet_bee: 'Пчёлка',
  pet_owl: 'Совёнок',
  pet_mint_cat: 'Котик',
  pet_butterfly: 'Морфо',
  pet_cube_cat: 'Котик',
  pet_penguin: 'Пингвинчик',
  pet_panda: 'Панда',
  pet_wolf: 'Волчонок',
  pet_red_panda: 'Панда',
  pet_crown_frog: 'Лягушка',
  pet_capybara: 'Капибара',
  pet_polar_fox: 'Песец',
  pet_gold_bee: 'Пчёлка',
  pet_snow_owl: 'Сова',
  pet_axolotl: 'Аксолотль',
  pet_royal_capybara: 'Капибара',
  pet_fire_fox: 'Лисичка',
  pet_neon_wolf: 'Волчонок',
  pet_star_fawn: 'Оленёнок',
  pet_star_cat: 'Котик',
  pet_lav_unicorn: 'Пони',
  pet_unicorn: 'Единорог',
  pet_berry_axolotl: 'Аксолотль',
  pet_ruby_dragon: 'Дракоша',
  pet_phoenix: 'Феникс',
  pet_dragon: 'Дракончик',
  pet_ice_dragon: 'Дракончик',
  pet_dawn_phoenix: 'Хранитель',
};

const WEAPON_SHORT_NAME_BY_ID: Record<string, string> = {
  weapon_wand: 'Палочка',
  weapon_torch: 'Факел',
  weapon_bubble: 'Пузыри',
  weapon_lollipop: 'Скипетр',
  weapon_lantern: 'Фонарь',
  weapon_brush: 'Кисть',
  weapon_book: 'Книга',
  weapon_umbrella: 'Зонтик',
  weapon_emerald_axe: 'Топор',
  weapon_feather: 'Перо',
  weapon_compass: 'Компас',
  weapon_pickaxe: 'Кирка',
  weapon_ice_wand: 'Жезл',
  weapon_star_staff: 'Посох',
  weapon_harp: 'Арфа',
  weapon_bow: 'Лук',
  weapon_laser: 'Бластер',
  weapon_ruby_sword: 'Клинок',
  weapon_diamond_sword: 'Меч',
  weapon_dawn_blade: 'Меч Зари',
  weapon_bard_guitar: 'Гитара',
};

const LEADING_ADJECTIVES = new Set([
  'маленький',
  'добрый',
  'сахарный',
  'шоколадный',
  'сиреневый',
  'волшебная',
  'мятный',
  'голубая',
  'кубический',
  'бамбуковая',
  'серебряный',
  'красная',
  'белый',
  'полярная',
  'розовый',
  'звёздный',
  'космический',
  'лавандовый',
  'малыш',
  'голубой',
  'рубиновый',
  'кристальный',
  'птенец',
]);

export function getPetShortLabel(petName?: string, petId?: string): string {
  if (petId && PET_SHORT_NAME_BY_ID[petId]) {
    return PET_SHORT_NAME_BY_ID[petId];
  }
  const clean = (petName || '').trim();
  if (!clean) return 'Питомец';

  // "Капибара с апельсином" -> "Капибара"
  const beforePrep = clean.split(/\s+с\s+/i)[0]?.trim() || clean;
  // "Лисичка-огонёк" / "Ёжик-Ягодка" / "Дзен-Капибара" / "Кибер-Волчонок"
  if (beforePrep.includes('-') && !beforePrep.includes(' ')) {
    const [left, right] = beforePrep.split('-');
    if (['дзен', 'кибер', 'царевна'].includes(left.toLowerCase())) {
      return right || left;
    }
    return left;
  }

  const words = beforePrep.split(/\s+/).filter(Boolean);
  if (words.length >= 2 && LEADING_ADJECTIVES.has(words[0].toLowerCase())) {
    const noun = words[words.length - 1];
    return noun.toLowerCase() === 'феникса' ? 'Феникс' : noun;
  }
  return words[0] || 'Питомец';
}

export function getWeaponShortLabel(weaponName?: string, weaponId?: string): string {
  if (weaponId && WEAPON_SHORT_NAME_BY_ID[weaponId]) {
    return WEAPON_SHORT_NAME_BY_ID[weaponId];
  }
  const clean = (weaponName || '').trim();
  if (!clean) return 'Оружие';
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words[words.length - 1];
  }
  return words[0] || 'Оружие';
}

export function getMonsterStatusMeta(trait: MonsterTraitId): EnemyStatusMeta {
  const group = MONSTER_TRAITS[trait]?.statusGroup ?? 'prize';
  return ENEMY_STATUS_GROUPS[group];
}

export function getInitialArmorPips(statusGroup: EnemyStatusGroup): number {
  return statusGroup === 'armored' ? 1 : 0;
}

export function getInitialShadowVeil(statusGroup: EnemyStatusGroup): boolean {
  return statusGroup === 'shadow';
}

export function getCritWindowMs(
  weaponEffect: WeaponEffectKind,
  statusGroup: EnemyStatusGroup
): number {
  let ms = 4200;
  if (weaponEffect === 'diamond_sword') ms += 1000;
  if (statusGroup === 'swift') ms -= 900;
  return Math.max(2400, ms);
}

export interface AttackCalcInput {
  isCrit: boolean;
  isSuper: boolean;
  isBoss: boolean;
  weaponEffect: WeaponEffectKind;
  petEffect: PetEffectKind;
  streak: number;
  statusGroup: EnemyStatusGroup;
  enemyArmorPips: number;
  enemyCurrentHp: number;
}

export interface AttackCalcResult {
  damage: number;
  armorBroken: boolean;
  armorPierced: boolean;
  frostBonusApplied: boolean;
  overkillRaw: number;
  carryoverDamage: number;
}

export function computeOverkillCarryover(overkillRaw: number): number {
  if (overkillRaw <= 0) return 0;
  return Math.min(30, Math.floor(overkillRaw / 2));
}

export function applyCarryoverToNextMonster(nextBaseHp: number, carryover: number): number {
  if (carryover <= 0) return nextBaseHp;
  return Math.max(5, nextBaseHp - carryover);
}

export function calculatePlayerAttack(input: AttackCalcInput): AttackCalcResult {
  const {
    isCrit,
    isSuper,
    isBoss,
    weaponEffect,
    petEffect,
    streak,
    statusGroup,
    enemyArmorPips,
    enemyCurrentHp,
  } = input;

  const hasArmor = enemyArmorPips > 0;
  const pickaxeApplies =
    weaponEffect === 'pickaxe' && (statusGroup === 'armored' || isBoss || hasArmor);

  let rawDmg = 0;
  let frostBonusApplied = false;

  if (isSuper) {
    const baseSuper = isBoss ? 75 : 60;
    const petSuperBonus = petEffect === 'dragon' ? 10 : petEffect === 'damage' ? 5 : 0;
    rawDmg = baseSuper + petSuperBonus;
    if (statusGroup === 'frost') {
      rawDmg = Math.round(rawDmg * 1.25);
      frostBonusApplied = true;
    }
  } else {
    const baseDmg = isCrit ? 45 : 30;
    const weaponDmg =
      (weaponEffect === 'diamond_sword' ? 10 : 0) +
      (weaponEffect === 'bard' ? 12 : 0) +
      (pickaxeApplies ? 20 : 0);
    const petDmg =
      (petEffect === 'dragon' ? 10 : 0) +
      (petEffect === 'damage' ? 5 : 0) +
      (petEffect === 'combo' && streak >= 2 ? 5 : 0) +
      (petEffect === 'crit' && isCrit ? 10 : 0);
    rawDmg = baseDmg + weaponDmg + petDmg;
  }

  let finalDmg = rawDmg;
  let armorBroken = false;
  let armorPierced = false;

  if (hasArmor) {
    armorBroken = true;
    if (isSuper || weaponEffect === 'pickaxe') {
      armorPierced = true;
    } else {
      finalDmg = Math.max(10, Math.round(rawDmg * 0.5));
    }
  }

  const overkillRaw = Math.max(0, finalDmg - enemyCurrentHp);
  const carryoverDamage =
    enemyCurrentHp > 0 && finalDmg > enemyCurrentHp ? computeOverkillCarryover(overkillRaw) : 0;

  return {
    damage: finalDmg,
    armorBroken,
    armorPierced,
    frostBonusApplied,
    overkillRaw,
    carryoverDamage,
  };
}

export const MAX_SHIELDS = 3;
export const BOSS_RAGE_SHIELD_HP = 50;
export const BOSS_DASH_TIMELIMIT_MS = 10000;

export function applyShieldGain(
  currentShields: number,
  gain: number
): {nextShields: number; bonusDiamonds: number} {
  const safeCur = Math.max(0, Math.min(MAX_SHIELDS, Math.floor(currentShields)));
  const safeGain = Math.max(0, Math.floor(gain));
  const raw = safeCur + safeGain;
  const nextShields = Math.min(MAX_SHIELDS, raw);
  const bonusDiamonds = Math.max(0, raw - MAX_SHIELDS);
  return {nextShields, bonusDiamonds};
}

export function resolveBossRageShieldHit(
  rageShieldHp: number,
  bossHp: number,
  damage: number
): {
  nextRageShieldHp: number;
  nextBossHp: number;
  shieldAbsorbed: number;
  shieldBroken: boolean;
  overflowDamage: number;
} {
  const safeShield = Math.max(0, rageShieldHp);
  const safeBoss = Math.max(0, bossHp);
  const safeDamage = Math.max(0, damage);
  if (safeShield <= 0) {
    return {
      nextRageShieldHp: 0,
      nextBossHp: Math.max(0, safeBoss - safeDamage),
      shieldAbsorbed: 0,
      shieldBroken: false,
      overflowDamage: safeDamage,
    };
  }
  const shieldAbsorbed = Math.min(safeShield, safeDamage);
  const nextRageShieldHp = Math.max(0, safeShield - safeDamage);
  const overflowDamage = Math.max(0, safeDamage - safeShield);
  const shieldBroken = nextRageShieldHp === 0;
  const nextBossHp = Math.max(0, safeBoss - overflowDamage);
  return {
    nextRageShieldHp,
    nextBossHp,
    shieldAbsorbed,
    shieldBroken,
    overflowDamage,
  };
}

export function resolveBossDashOutcome(params: {
  dashArmed: boolean;
  isCorrect: boolean;
  elapsedMs: number;
  timeLimitMs?: number;
}): 'interrupted' | 'struck' | 'none' {
  if (!params.dashArmed) return 'none';
  const limit = params.timeLimitMs ?? BOSS_DASH_TIMELIMIT_MS;
  if (params.isCorrect && params.elapsedMs <= limit) {
    return 'interrupted';
  }
  return 'struck';
}

export function advanceBossDefenseZone(
  current: BossDefenseZone,
  action: 'hit' | 'miss' | 'super'
): BossDefenseZone {
  if (action === 'super') return Math.min(4, current + 2) as BossDefenseZone;
  if (action === 'hit') return Math.min(4, current + 1) as BossDefenseZone;
  return Math.max(0, current - 1) as BossDefenseZone;
}

export type EnemyExitAnimKind = 'slime' | 'shatter' | 'spirit' | 'hop';
export type EnemyEnterAnimKind = 'drop' | 'bush' | 'portal' | 'fly';

export function getEnemyExitAnimKind(kind: MonsterArchetype): EnemyExitAnimKind {
  switch (kind) {
    case 'slime':
    case 'mushroom':
    case 'slime_boss':
      return 'slime';
    case 'golem':
    case 'cactus':
    case 'beetle':
    case 'crab':
    case 'golem_king':
    case 'titan_boss':
    case 'mammoth_boss':
      return 'shatter';
    case 'ghost':
    case 'fox_spirit':
    case 'bat':
    case 'crystal_orb':
    case 'lantern_imp':
    case 'moth_boss':
    case 'shadow_lord':
    case 'comet_boss':
      return 'spirit';
    default:
      return 'hop';
  }
}

export function getEnemyEnterAnimKind(kind: MonsterArchetype): EnemyEnterAnimKind {
  switch (kind) {
    case 'slime':
    case 'golem':
    case 'mushroom':
    case 'mimic':
    case 'cactus':
    case 'slime_boss':
    case 'golem_king':
    case 'titan_boss':
      return 'drop';
    case 'ghost':
    case 'crystal_orb':
    case 'lantern_imp':
    case 'fox_spirit':
    case 'shadow_lord':
    case 'sphinx_boss':
      return 'portal';
    case 'owl':
    case 'bat':
    case 'dragon_boss':
    case 'phoenix_boss':
    case 'moth_boss':
    case 'comet_boss':
      return 'fly';
    default:
      return 'bush';
  }
}
