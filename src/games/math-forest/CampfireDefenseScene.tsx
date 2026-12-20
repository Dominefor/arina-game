import React, {useMemo} from 'react';
import {BG_BOSS_DEFENSE} from '../../assets/backgrounds';
import type {AvatarConfig, WeaponEffectKind} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../../components/avatar/ArinaAvatar';
import {MonsterSprite} from '../../components/monsters/MonsterSprite';
import {SAVED_ANIMALS_INFO, computeUnlockedFriends} from '../../data/campfireProgress';
import {BOSS_ZONE_META, type BossDefenseZone} from './combatLogic';
import type {MonsterDef} from './content/monsterTypes';

interface CampfireDefenseSceneProps {
  avatar: AvatarConfig;
  campfireLevel: number;
  nightsSurvived: number;
  savedAnimals: string[];
  boss: MonsterDef;
  bossHp: number;
  bossMaxHp: number;
  bossZone: BossDefenseZone;
  bossEnraged: boolean;
  bossArmorPips: number;
  bossShadowVeil: boolean;
  monsterShielded: boolean;
  playerHp: number;
  shieldCount: number;
  weaponEffect: WeaponEffectKind;
  playerAnim: 'idle' | 'lunge' | 'hurt';
  monsterAnim: 'idle' | 'recoil';
  beamKey: number;
  campfireWaveKey: number;
  cheerKey: number;
  domeFlickerKey: number;
  secondWindActive: boolean;
  dawnActive: boolean;
  useExternalBackdrop?: boolean;
  statusPill: React.ReactNode;
}

const WEAPON_BEAM_COLORS: Record<WeaponEffectKind, string> = {
  wand: '#f472b6',
  diamond_sword: '#38bdf8',
  pickaxe: '#34d399',
  lantern: '#fbbf24',
};

export const CampfireDefenseScene: React.FC<CampfireDefenseSceneProps> = ({
  avatar,
  campfireLevel,
  nightsSurvived,
  savedAnimals,
  boss,
  bossHp,
  bossMaxHp,
  bossZone,
  bossEnraged,
  bossArmorPips,
  bossShadowVeil,
  monsterShielded,
  playerHp,
  shieldCount,
  weaponEffect,
  playerAnim,
  monsterAnim,
  beamKey,
  campfireWaveKey,
  cheerKey,
  domeFlickerKey,
  secondWindActive,
  dawnActive,
  useExternalBackdrop = false,
  statusPill,
}) => {
  const cheeringFriends = useMemo(() => {
    const unlockedIds = computeUnlockedFriends(campfireLevel, nightsSurvived, savedAnimals);
    const matched = SAVED_ANIMALS_INFO.filter((a) => unlockedIds.includes(a.id));
    // Show 2-3 latest rescued friends cheering near the campfire
    return matched.slice(-3);
  }, [campfireLevel, nightsSurvived, savedAnimals]);

  const bossHpPct = Math.max(0, Math.min(100, Math.round((bossHp / Math.max(1, bossMaxHp)) * 100)));
  const zoneMeta = BOSS_ZONE_META[bossZone];

  // Horizontal offset of Boss based on 3-zone distance track
  const bossTranslateClass =
    bossZone === 2
      ? 'translate-x-1 sm:translate-x-2'
      : bossZone === 1
      ? '-translate-x-4 sm:-translate-x-8'
      : '-translate-x-11 sm:-translate-x-16';

  const domeBorderClass = secondWindActive
    ? 'border-amber-300/90 shadow-[0_0_24px_rgba(253,224,71,0.7)]'
    : bossZone === 0
    ? 'border-rose-400/75 shadow-[0_0_20px_rgba(251,113,133,0.45)]'
    : shieldCount > 0
    ? 'border-sky-300/75 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
    : playerHp <= 1
    ? 'border-amber-400/55 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
    : 'border-amber-300/45 shadow-[0_0_18px_rgba(251,146,60,0.32)]';

  const hasIllustratedBg = Boolean(BG_BOSS_DEFENSE);

  return (
    <div
      data-testid="campfire-defense-stage"
      className="relative flex flex-col justify-between overflow-hidden min-h-[168px] sm:min-h-[192px] pt-1 pb-1.5"
    >
      {/* Illustrated Boss Defense Backdrop (unless provided edge-to-edge by parent card) + Dawn Glow */}
      {!useExternalBackdrop && hasIllustratedBg && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden="true">
          <img
            src={BG_BOSS_DEFENSE}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#09071a]/32 via-indigo-950/18 to-black/38" />
        </div>
      )}

      {/* Dawn golden sunrise wash on boss victory */}
      {dawnActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-amber-300/55 via-orange-500/32 to-indigo-950/20 transition-opacity duration-500"
        />
      )}

      {/* Live warm campfire glow pool & contact shadow (fallback SVG scenery only if image missing) */}
      <svg
        viewBox="0 0 420 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full rounded-2xl"
        aria-hidden="true"
      >
        <defs>
          {!hasIllustratedBg && (
            <linearGradient id="cdNightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={dawnActive ? '#1e1b4b' : '#09071a'} />
              <stop offset="65%" stopColor={dawnActive ? '#7c2d12' : '#1b1442'} />
              <stop offset="100%" stopColor={dawnActive ? '#f59e0b' : '#2d1638'} />
            </linearGradient>
          )}
          <radialGradient id="cdCampGlow" cx="22%" cy="76%" r="48%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#f97316" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
        </defs>

        {!hasIllustratedBg && (
          <>
            <rect x="0" y="0" width="420" height="145" fill="url(#cdNightSky)" />
            <g opacity={dawnActive ? 0.35 : 0.85}>
              <circle cx="44" cy="20" r="1.3" fill="#fef9c3" />
              <circle cx="115" cy="14" r="1.6" fill="#fde68a" />
              <circle cx="182" cy="26" r="1.1" fill="#e0f2fe" />
              <circle cx="255" cy="18" r="1.5" fill="#f5d0fe" />
              <circle cx="326" cy="24" r="1.3" fill="#fef08a" />
              <circle cx="386" cy="15" r="1.4" fill="#fde68a" />
            </g>
            <g fill="#0c0920" opacity="0.88">
              <polygon points="18,136 4,94 32,94" />
              <polygon points="56,136 40,86 72,86" />
              <polygon points="354,136 336,84 372,84" />
              <polygon points="392,136 376,92 408,92" />
            </g>
            <rect x="0" y="132" width="420" height="68" fill="#172336" />
          </>
        )}

        <rect x="0" y="132" width="420" height="68" fill="url(#cdCampGlow)" />
        <ellipse cx="88" cy="176" rx="74" ry="13" fill="#fb923c" opacity="0.16" />
        <ellipse cx="320" cy="176" rx="70" ry="12" fill="#000000" opacity="0.30" />
      </svg>

      {/* Main Arena Row: Campfire + Rescued Friends + Arina (Left) vs Boss (Right) */}
      <div className="relative z-10 flex items-end justify-between px-1.5 sm:px-4 pt-1 flex-1">
        {/* LEFT: Campfire Dome + Cheering Friends + Arina */}
        <div className="relative flex items-end gap-1.5">
          {/* Soft Translucent Campfire Sanctuary Dome & Flame */}
          <div
            key={domeFlickerKey}
            className={`relative flex flex-col items-center justify-end rounded-t-[999px] rounded-b-2xl border border-b-0 bg-gradient-to-b from-amber-400/18 via-orange-500/8 to-transparent px-2 pt-3 pb-1 backdrop-blur-[1px] transition-all duration-300 ${domeBorderClass} ${
              domeFlickerKey > 0 ? 'animate-dome-flicker' : ''
            }`}
          >
            {/* Rescued Pets cheering inside the clearing */}
            <div className="relative flex items-end gap-0.5 mb-0.5">
              {cheeringFriends.map((friend, i) => (
                <div
                  key={friend.id}
                  className="relative animate-pet-hop"
                  style={{animationDelay: `${i * 0.18}s`}}
                >
                  <PetSprite petId={friend.petId} className="w-5 h-5 sm:w-6 sm:h-6" />
                  {cheerKey > 0 && i === cheeringFriends.length - 1 && (
                    <span
                      key={cheerKey}
                      className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] animate-heart-float"
                    >
                      ❤️
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Glowing Campfire Flame */}
            <svg viewBox="0 0 48 36" className="w-10 h-8 sm:w-11 sm:h-9" aria-hidden="true">
              <ellipse cx="24" cy="31" rx="16" ry="3.5" fill="#451a03" opacity="0.8" />
              <rect x="11" y="27" width="26" height="4" rx="2" fill="#78350f" transform="rotate(-7 24 29)" />
              <rect x="11" y="27" width="26" height="4" rx="2" fill="#92400e" transform="rotate(8 24 29)" />
              <path
                d="M24 4 C31 12 34 19 30 27 C27 30 21 30 18 27 C14 20 17 12 24 4 Z"
                fill="#f97316"
                className="animate-flame"
              />
              <path
                d="M24 10 C28 16 29 21 27 26 C25 28 23 28 21 26 C19 21 20 16 24 10 Z"
                fill="#fde047"
              />
            </svg>
          </div>

          {/* Arina + Active Pet defending in front */}
          <div className={`transition-transform ${playerAnim === 'lunge' ? 'animate-lunge' : ''}`}>
            <ArinaAvatar avatar={avatar} className="w-20 h-24 sm:w-28 sm:h-32" showPet />
          </div>
        </div>

        {/* Energy Beam VFX from Arina to Boss */}
        {beamKey > 0 && (
          <div
            key={beamKey}
            className="pointer-events-none absolute left-[34%] right-[24%] top-[52%] z-20 h-2.5 rounded-full animate-beam-shoot"
            style={{
              background: `linear-gradient(90deg, #ffffff, ${WEAPON_BEAM_COLORS[weaponEffect]})`,
              boxShadow: `0 0 14px ${WEAPON_BEAM_COLORS[weaponEffect]}`,
            }}
          />
        )}

        {/* Campfire Golden Super-Wave («Вспышка Костра!») */}
        {campfireWaveKey > 0 && (
          <div
            key={campfireWaveKey}
            className="pointer-events-none absolute inset-y-2 left-[14%] w-24 z-20 rounded-full bg-gradient-to-r from-amber-300/75 via-yellow-200/80 to-transparent blur-[2px] animate-campfire-wave"
          />
        )}

        {/* Second Wind Golden Pop Banner */}
        {secondWindActive && (
          <div className="pointer-events-none absolute left-3 top-1 z-30 rounded-xl border border-amber-300/80 bg-amber-500/90 px-2 py-0.5 text-[10px] font-black text-slate-950 shadow-lg animate-bounce">
            🛡️ Второе дыхание!
          </div>
        )}

        {/* RIGHT: Towering Boss positioned by bossZone */}
        <div
          className={`relative flex flex-col items-center transition-all duration-500 ease-out ${bossTranslateClass} ${
            monsterAnim === 'recoil' ? 'animate-recoil' : ''
          } ${dawnActive ? 'opacity-0 scale-125' : 'opacity-100'}`}
        >
          {/* Boss Header + Status Pill + Armor + HP Bar */}
          <div className="mb-0.5 flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1 rounded-lg bg-black/65 border border-rose-400/35 px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-white shadow">
              <span className="text-rose-400 font-black">БОСС</span>
              <span className="truncate max-w-[130px] sm:max-w-[180px]">{boss.name}</span>
            </div>
            <div className="flex items-center gap-1">
              {statusPill}
              {bossArmorPips > 0 && (
                <span
                  data-testid="enemy-armor-pip"
                  className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200/60 bg-slate-700/90 px-1.5 py-0.5 text-[9.5px] font-black text-white shadow"
                >
                  🛡️ ×{bossArmorPips}
                </span>
              )}
            </div>
            <div className="w-32 sm:w-40 rounded-lg bg-black/70 border border-white/15 p-0.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className={`h-full transition-all duration-300 ${
                    bossEnraged
                      ? 'bg-gradient-to-r from-rose-600 to-orange-400'
                      : 'bg-gradient-to-r from-fuchsia-500 to-rose-400'
                  }`}
                  style={{width: `${bossHpPct}%`}}
                />
              </div>
              <div
                data-testid="enemy-hp-text"
                className="mt-0.5 flex items-center justify-between text-[9.5px] font-black text-slate-100 font-mono-nums px-0.5"
              >
                <span>
                  HP: {bossHp}/{bossMaxHp}
                </span>
                {bossEnraged && <span className="text-rose-300 animate-pulse">ЯРОСТЬ!</span>}
              </div>
            </div>
          </div>

          <div className="relative">
            {bossShadowVeil && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 z-10 rounded-full bg-purple-950/55 border border-purple-400/35 blur-[1px]"
              />
            )}
            <MonsterSprite
              monster={boss}
              shielded={monsterShielded || bossArmorPips > 0}
              enraged={bossEnraged}
              className="w-26 h-26 sm:w-34 sm:h-34"
            />
          </div>
        </div>
      </div>

      {/* Clear 3-Zone Distance Track (0: У огня ← 1: У камней ← 2: В чаще) */}
      <div
        data-testid="boss-zone-track"
        className="relative z-10 mt-1 mx-1 grid grid-cols-3 gap-1 rounded-xl border border-white/15 bg-black/55 p-1 text-[9.5px] sm:text-[10px] font-extrabold"
      >
        {([0, 1, 2] as BossDefenseZone[]).map((z) => {
          const active = bossZone === z;
          const m = BOSS_ZONE_META[z];
          return (
            <div
              key={z}
              data-zone={z}
              data-active={active ? 'true' : 'false'}
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-0.5 transition-all ${
                active
                  ? z === 0
                    ? 'bg-rose-500/85 text-white shadow-[0_0_10px_rgba(244,63,94,0.65)] animate-pulse'
                    : z === 1
                    ? 'bg-amber-400/85 text-slate-950 shadow'
                    : 'bg-emerald-400/85 text-slate-950 shadow'
                  : 'text-indigo-200/65'
              }`}
            >
              <span>{z === 0 ? '🔥' : z === 1 ? '🪨' : '🌲'}</span>
              <span className="truncate">{m.shortLabel}</span>
            </div>
          );
        })}
      </div>
      <div className="sr-only">{zoneMeta.label}</div>
    </div>
  );
};
