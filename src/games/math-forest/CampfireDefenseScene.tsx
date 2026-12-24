import React, {useMemo, useState} from 'react';
import {HelpCircle} from 'lucide-react';
import {BG_BOSS_DEFENSE} from '../../assets/backgrounds';
import type {AvatarConfig, WeaponEffectKind} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../../components/avatar/ArinaAvatar';
import {MonsterSprite} from '../../components/monsters/MonsterSprite';
import {SAVED_ANIMALS_INFO, computeUnlockedFriends} from '../../data/campfireProgress';
import {BOSS_ZONE_META, type BossDefenseZone} from './combatLogic';
import {isMilestoneBossId} from './content/bossChronicles';
import type {MonsterDef} from './content/monsterTypes';

interface CampfireDefenseSceneProps {
  avatar: AvatarConfig;
  campfireLevel: number;
  nightsSurvived: number;
  savedAnimals: string[];
  boss: MonsterDef;
  bossHp: number;
  bossMaxHp: number;
  bossRageShieldHp?: number;
  bossDashWarning?: boolean;
  bossDashBanner?: 'none' | 'interrupted' | 'struck';
  bossZone: BossDefenseZone;
  bossEnraged: boolean;
  rageFlashActive: boolean;
  rageShieldFlashKey: number;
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
  bard: '#fbbf24',
};

const BOSS_LEFT_BY_ZONE: Record<BossDefenseZone, string> = {
  0: '52%',
  1: '60%',
  2: '66%',
  3: '72%',
  4: '78%',
};

export const BossDistanceBar: React.FC<{
  bossZone: BossDefenseZone;
  onOpenBossHelp?: () => void;
}> = ({bossZone, onOpenBossHelp}) => {
  const zoneMeta = BOSS_ZONE_META[bossZone];
  const markerLeftPct = `${10 + bossZone * 20}%`;
  const pillColor =
    bossZone === 0
      ? 'bg-rose-500/35 text-rose-100 border-rose-400/50'
      : bossZone === 1
      ? 'bg-orange-500/30 text-orange-100 border-orange-400/45'
      : bossZone === 2
      ? 'bg-amber-400/30 text-amber-100 border-amber-300/50'
      : bossZone === 3
      ? 'bg-lime-500/25 text-lime-100 border-lime-400/45'
      : 'bg-emerald-500/30 text-emerald-100 border-emerald-400/55';

  return (
    <div
      data-testid="boss-zone-track"
      className="shrink-0 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#120e2e]/95 px-2.5 py-1.5 shadow-lg"
    >
      <div className="shrink-0 flex items-center gap-1">
        <span className="text-[9.5px] sm:text-[10px] font-black text-amber-200 whitespace-nowrap">
          Дистанция босса:
        </span>
      </div>

      {/* Slim 5-step track with animated sliding boss marker */}
      <div className="relative flex-1 min-w-[116px] flex flex-col justify-center">
        <div className="relative h-4 flex items-center">
          <div className="absolute inset-x-0 h-1.5 rounded-full bg-gradient-to-r from-rose-500/80 via-amber-400/75 to-emerald-400/80" />
          {([0, 1, 2, 3, 4] as BossDefenseZone[]).map((z) => {
            const leftPct = `${10 + z * 20}%`;
            const active = bossZone === z;
            return (
              <span
                key={z}
                data-zone={z}
                data-active={active ? 'true' : 'false'}
                style={{left: leftPct}}
                className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full border transition-all ${
                  active
                    ? 'scale-0 opacity-0'
                    : z <= 1
                    ? 'border-rose-200/85 bg-rose-950'
                    : z === 2
                    ? 'border-amber-200/85 bg-amber-950'
                    : 'border-emerald-200/85 bg-emerald-950'
                }`}
              />
            );
          })}
          <div
            data-testid="boss-zone-marker"
            style={{left: markerLeftPct}}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-lg transition-all duration-500 ease-out ${
              bossZone === 0
                ? 'border-rose-200 bg-rose-600 shadow-[0_0_12px_rgba(244,63,94,0.9)] animate-pulse'
                : bossZone === 1
                ? 'border-orange-100 bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.75)]'
                : bossZone === 2
                ? 'border-amber-100 bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)]'
                : bossZone === 3
                ? 'border-lime-100 bg-lime-500 shadow-[0_0_10px_rgba(132,204,22,0.7)]'
                : 'border-emerald-100 bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.85)]'
            }`}
          >
            <span className="text-[10px] leading-none" aria-hidden="true">
              👑
            </span>
          </div>
        </div>
        <div className="mt-0.5 grid grid-cols-5 text-center text-[8.5px] leading-none">
          {([0, 1, 2, 3, 4] as BossDefenseZone[]).map((z) => {
            const m = BOSS_ZONE_META[z];
            const active = bossZone === z;
            return (
              <span
                key={z}
                className={active ? 'font-black text-white' : 'opacity-65'}
                title={m.label}
              >
                {m.emoji}
              </span>
            );
          })}
        </div>
      </div>

      <span
        data-testid="boss-zone-label"
        className={`shrink-0 rounded-lg border px-1.5 py-0.5 text-[9.5px] font-black whitespace-nowrap ${pillColor}`}
      >
        {zoneMeta.shortLabel}
      </span>

      {onOpenBossHelp && (
        <button
          type="button"
          data-testid="boss-defense-help-btn"
          onClick={onOpenBossHelp}
          aria-label="Как работает Оборона Костра"
          className="game-btn shrink-0 flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-white/10 text-amber-200 hover:bg-white/20"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export const CampfireDefenseScene: React.FC<CampfireDefenseSceneProps> = ({
  avatar,
  campfireLevel,
  nightsSurvived,
  savedAnimals,
  boss,
  bossHp,
  bossMaxHp,
  bossRageShieldHp = 0,
  bossDashWarning = false,
  bossDashBanner = 'none',
  bossZone,
  bossEnraged,
  rageFlashActive,
  rageShieldFlashKey,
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
  const [rageTooltipOpen, setRageTooltipOpen] = useState(false);

  const cheeringFriends = useMemo(() => {
    const unlockedIds = computeUnlockedFriends(campfireLevel, nightsSurvived, savedAnimals);
    const matched = SAVED_ANIMALS_INFO.filter((a) => unlockedIds.includes(a.id));
    return matched.slice(-3);
  }, [campfireLevel, nightsSurvived, savedAnimals]);

  const bossHpPct = Math.max(0, Math.min(100, Math.round((bossHp / Math.max(1, bossMaxHp)) * 100)));
  const bossLeftPct = BOSS_LEFT_BY_ZONE[bossZone];
  const isMilestoneBoss = isMilestoneBossId(boss.id);

  const domeBorderClass = secondWindActive
    ? 'border-amber-300/90 shadow-[0_0_24px_rgba(253,224,71,0.7)]'
    : bossZone === 0
    ? 'border-rose-400/80 shadow-[0_0_22px_rgba(251,113,133,0.55)]'
    : shieldCount > 0
    ? 'border-sky-300/75 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
    : playerHp <= 1
    ? 'border-amber-400/55 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
    : 'border-amber-300/45 shadow-[0_0_18px_rgba(251,146,60,0.32)]';

  const hasIllustratedBg = Boolean(BG_BOSS_DEFENSE);

  return (
    <div
      data-testid="campfire-defense-stage"
      data-milestone-boss={isMilestoneBoss ? 'true' : 'false'}
      className={`relative flex-1 flex flex-col justify-end overflow-hidden rounded-2xl pt-2 pb-1 ${
        isMilestoneBoss
          ? 'min-h-[222px] sm:min-h-[268px]'
          : 'min-h-[204px] sm:min-h-[244px]'
      }`}
    >
      {/* Illustrated Boss Defense Backdrop (unless provided edge-to-edge by parent card) */}
      {!useExternalBackdrop && hasIllustratedBg && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden="true">
          <img
            src={BG_BOSS_DEFENSE}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#09071a]/30 via-indigo-950/15 to-black/34" />
        </div>
      )}

      {/* Subtle red warning shield flash when missing during Rage phase */}
      {rageShieldFlashKey > 0 && (
        <div
          key={`rage-flash-${rageShieldFlashKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl border-2 border-rose-400/80 bg-rose-500/20 animate-boss-alarm-flash"
        />
      )}

      {/* Dawn golden sunrise wash on boss victory */}
      {dawnActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-amber-300/55 via-orange-500/32 to-indigo-950/20 transition-opacity duration-500"
        />
      )}

      {/* Warm campfire light pool & contact shadows */}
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
          <radialGradient id="cdCampGlow" cx="14%" cy="78%" r="42%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.44" />
            <stop offset="55%" stopColor="#f97316" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
        </defs>

        {!hasIllustratedBg && (
          <>
            <rect x="0" y="0" width="420" height="145" fill="url(#cdNightSky)" />
            <rect x="0" y="132" width="420" height="68" fill="#172336" />
          </>
        )}

        <rect x="0" y="132" width="420" height="68" fill="url(#cdCampGlow)" />
        <ellipse cx="64" cy="184" rx="64" ry="11" fill="#fb923c" opacity="0.2" />
      </svg>

      {/* Pinned Top-Right Boss Name (full wrap, NO truncation!), Status Pill & HP Bar */}
      <div className="pointer-events-auto absolute right-1 sm:right-2 top-0.5 z-30 flex flex-col items-end gap-1 max-w-[205px] sm:max-w-[265px]">
        <div className="flex items-start justify-end gap-1 max-w-full">
          <div className="flex items-center gap-1 rounded-xl bg-black/72 border border-rose-400/40 px-2 py-0.5 shadow max-w-full">
            <span className="text-rose-400 text-[9.5px] font-black shrink-0 self-start mt-0.5">
              БОСС
            </span>
            <span
              data-testid="boss-full-name"
              className="text-[11.5px] sm:text-[13px] font-extrabold text-white leading-tight text-right max-w-[175px] sm:max-w-[225px]"
            >
              {boss.name}
            </span>
          </div>
          <div className="shrink-0 mt-0.5">{statusPill}</div>
        </div>

        {/* Brief Rage Activation Flash above HP bar */}
        {rageFlashActive && (
          <div
            data-testid="boss-rage-flash"
            className="pointer-events-none rounded-lg border border-rose-300/80 bg-gradient-to-r from-rose-600/95 to-orange-500/95 px-2 py-0.5 text-[10px] font-black text-white shadow-[0_0_16px_rgba(244,63,94,0.75)] animate-bounce whitespace-nowrap"
          >
            🔥 ЯРОСТЬ! Босс ускорился!
          </div>
        )}

        {bossRageShieldHp > 0 && (
          <div
            data-testid="boss-rage-shield-bar"
            className="w-36 sm:w-44 rounded-lg border border-sky-300/60 bg-sky-950/85 px-1.5 py-0.5 shadow-[0_0_12px_rgba(56,189,248,0.45)]"
          >
            <div className="flex items-center justify-between text-[9px] font-black text-sky-200 font-mono-nums mb-0.5">
              <span>🛡️ Щит Ярости</span>
              <span>{bossRageShieldHp}/50</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-cyan-200 transition-all duration-300"
                style={{width: `${Math.max(0, Math.min(100, Math.round((bossRageShieldHp / 50) * 100)))}%`}}
              />
            </div>
          </div>
        )}

        <div className="w-36 sm:w-44 rounded-lg bg-black/75 border border-white/15 p-0.5">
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
            className="mt-0.5 flex items-center justify-between text-[9.5px] font-black text-slate-100 font-mono-nums px-0.5 gap-1"
          >
            <span>
              HP: {bossHp}/{bossMaxHp}
            </span>
            {bossEnraged && (
              <button
                type="button"
                data-testid="boss-rage-badge"
                onClick={() => setRageTooltipOpen((o) => !o)}
                className="game-btn rounded bg-rose-500/35 border border-rose-300/60 px-1 py-0 text-[8.5px] font-black text-rose-200 animate-pulse"
              >
                🔥 ЯРОСТЬ!
              </button>
            )}
          </div>
        </div>

        {/* Clickable 1-line Rage tooltip */}
        {bossEnraged && rageTooltipOpen && (
          <div
            data-testid="boss-rage-tooltip"
            className="relative z-40 max-w-[235px] sm:max-w-[280px] rounded-xl border border-rose-300/55 bg-[#1a0d24]/95 px-2.5 py-1 text-[9.5px] font-bold leading-snug text-rose-100 text-right shadow-xl"
          >
            На половине HP босс быстрее подходит к костру при ошибке — бей точно, а за победу получишь +2 💎 бонуса!
          </div>
        )}
      </div>

      {/* Left Cluster pinned near palisade: Campfire (~8%), Cheering Friends & Arina (~20-28%) */}
      <div className="pointer-events-none absolute bottom-0.5 left-1 sm:left-2.5 z-10 flex items-end gap-0.5">
        {/* Compact Sanctuary Campfire Dome (~8%) */}
        <div
          key={`dome-${domeFlickerKey}`}
          className={`relative flex flex-col items-center justify-end rounded-t-[999px] rounded-b-xl border border-b-0 bg-gradient-to-b from-amber-400/18 via-orange-500/10 to-transparent px-1 pt-2 pb-0.5 backdrop-blur-[1px] transition-all duration-300 ${domeBorderClass} ${
            domeFlickerKey > 0 ? 'animate-dome-flicker' : ''
          }`}
        >
          <svg viewBox="0 0 48 36" className="w-8 h-6 sm:w-10 sm:h-8" aria-hidden="true">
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

        {/* Tiny Cheering Rescued Friends tucked right behind Arina */}
        {cheeringFriends.length > 0 && (
          <div
            data-testid="boss-cheering-friends"
            className="relative z-0 flex items-end -space-x-2 pb-0.5 -ml-1"
          >
            {cheeringFriends.map((friend, i) => (
              <div
                key={friend.id}
                className="relative animate-pet-hop"
                style={{animationDelay: `${i * 0.18}s`}}
              >
                <PetSprite
                  petId={friend.petId}
                  className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]"
                />
                {cheerKey > 0 && i === cheeringFriends.length - 1 && (
                  <span
                    key={`cheer-${cheerKey}`}
                    className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 text-[9.5px] animate-heart-float"
                  >
                    ❤️
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Arina + Active Pet defending immediately beside campfire */}
        <div
          className={`relative z-10 -ml-1 transition-transform ${
            playerAnim === 'lunge' ? 'animate-lunge' : ''
          }`}
        >
          <ArinaAvatar avatar={avatar} className="w-[74px] h-[88px] sm:w-24 sm:h-28" showPet />
        </div>
      </div>

      {/* Energy Beam VFX from Arina to Boss */}
      {beamKey > 0 && (
        <div
          key={`beam-${beamKey}`}
          className="pointer-events-none absolute left-[28%] top-[62%] z-20 h-2.5 rounded-full animate-beam-shoot"
          style={{
            right: `calc(100% - ${bossLeftPct} + 10px)`,
            background: `linear-gradient(90deg, #ffffff, ${WEAPON_BEAM_COLORS[weaponEffect]})`,
            boxShadow: `0 0 14px ${WEAPON_BEAM_COLORS[weaponEffect]}`,
          }}
        />
      )}

      {/* Campfire Golden Super-Wave («Вспышка Костра!») */}
      {campfireWaveKey > 0 && (
        <div
          key={`wave-${campfireWaveKey}`}
          className="pointer-events-none absolute inset-y-2 left-[10%] w-24 z-20 rounded-full bg-gradient-to-r from-amber-300/75 via-yellow-200/80 to-transparent blur-[2px] animate-campfire-wave"
        />
      )}

      {/* Top-Left Telegraph Warning for Boss Dash or Dash Outcome */}
      {bossDashWarning && !secondWindActive && (
        <div
          data-testid="boss-dash-warning"
          className="pointer-events-none absolute left-2 top-1 z-30 rounded-xl border border-rose-300/90 bg-gradient-to-r from-amber-400/95 to-orange-500/95 px-2 py-0.5 text-[10px] font-black text-slate-950 shadow-[0_0_14px_rgba(251,146,60,0.8)] animate-pulse whitespace-nowrap"
        >
          ⚠️ БОСС ГОТОВИТ РЫВОК!
        </div>
      )}
      {bossDashBanner !== 'none' && !secondWindActive && (
        <div
          data-testid="boss-dash-outcome"
          className={`pointer-events-none absolute left-2 top-1 z-30 rounded-xl border px-2 py-0.5 text-[10px] font-black shadow-lg whitespace-nowrap ${
            bossDashBanner === 'interrupted'
              ? 'border-emerald-200 bg-emerald-500/95 text-slate-950'
              : 'border-rose-200 bg-rose-600/95 text-white'
          }`}
        >
          {bossDashBanner === 'interrupted' ? '⚡ СБИТО!' : '💥 УДАР РЫВКОМ!'}
        </div>
      )}

      {/* Second Wind Golden Pop Banner */}
      {secondWindActive && (
        <div className="pointer-events-none absolute left-2 top-1 z-30 rounded-xl border border-amber-300/80 bg-amber-500/90 px-2 py-0.5 text-[10px] font-black text-slate-950 shadow-lg animate-bounce">
          🛡️ Второе дыхание!
        </div>
      )}

      {/* Sliding Boss Sprite mapped directly to 5-step distance zone (0..4) */}
      <div
        data-testid="boss-sprite-positioner"
        data-zone={bossZone}
        style={{left: bossLeftPct}}
        className={`pointer-events-none absolute bottom-1 z-10 -translate-x-1/2 transition-[left,transform,opacity] duration-500 ease-out ${
          monsterAnim === 'recoil' ? 'animate-recoil' : ''
        } ${dawnActive ? 'opacity-0 scale-125' : 'opacity-100'}`}
      >
        {/* Wide soft ground shadow */}
        <div
          aria-hidden="true"
          className={`mx-auto -mb-3 rounded-full bg-black/45 blur-[3px] ${
            isMilestoneBoss ? 'h-4.5 w-36 sm:w-44' : 'h-4 w-28 sm:w-36'
          }`}
        />
        <div className="relative flex items-end justify-center">
          {/* Extra ambient radial glow behind milestone bosses */}
          {isMilestoneBoss && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-t from-amber-400/20 via-violet-500/22 to-transparent blur-xl animate-pulse"
            />
          )}
          {bossShadowVeil && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 z-10 rounded-full bg-purple-950/55 border border-purple-400/35 blur-[1px]"
            />
          )}
          <MonsterSprite
            monster={boss}
            shielded={monsterShielded || bossArmorPips > 0 || bossRageShieldHp > 0}
            enraged={bossEnraged}
            milestone={isMilestoneBoss}
            className={
              isMilestoneBoss
                ? 'w-[158px] h-[158px] sm:w-[208px] sm:h-[208px]'
                : 'w-[140px] h-[140px] sm:w-[184px] sm:h-[184px]'
            }
          />
        </div>
      </div>
    </div>
  );
};
