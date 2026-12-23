import React, {useEffect, useState} from 'react';
import {Paintbrush} from 'lucide-react';
import {BG_WORD_TOWER, getBiomeBackground} from '../../../assets/backgrounds';
import {getFloorPalette, getFloorWindowScenes, getSkyBiomeForFloor} from '../wordTowerEngine';
import {WiseOwlSvg, renderRoomDecorSvg} from './TowerRoomSvgs';
import {getColoringPageById} from '../../../data/coloringPages';
import {ColoringCanvasSvg} from '../../../components/art/ColoringCanvasSvg';
import {audioEngine} from '../../../audio/AudioEngine';
import type {ArtStudioState} from '../../../types/game';

export type TowerBuildStage =
  | 'idle'
  | 'flying'
  | 'dropping'
  | 'landed'
  | 'floor-celebrate';

interface TowerVisualProps {
  floor: number;
  highestFloor: number;
  builtBricks: number;
  targetBricks: number;
  decorEnabled: string[];
  isWindGust: boolean;
  brickPulseKey: number;
  swingErrorKey: number;
  sparkKey: number;
  floorCompleteKey?: number;
  comboCount?: number;
  hangingLabel?: string | null;
  solvedLabel?: string | null;
  buildStage?: TowerBuildStage;
  earnedDiamondsPreview?: number | null;
  owlMessage?: string | null;
  owlTone?: 'calm' | 'rule' | 'cheer';
  fillHeight?: boolean;
  showHangingBrick?: boolean;
  onCatchBonus?: () => void;
  artStudio?: ArtStudioState;
  onOpenArtStudio?: () => void;
  onOpenFullTower?: () => void;
  ambientOverlay?: React.ReactNode;
}

/**
 * Rich multi-story animated SVG illustration of the Wise Owl's Word Tower
 * with parallax sky biomes, stacked distinct floors, handcrafted window rooms,
 * hanging construction brick with cloud, squash & stretch landings, dust puffs,
 * live Wise Owl, and tappable golden paper airplane bonuses.
 */
export const TowerVisual: React.FC<TowerVisualProps> = ({
  floor,
  highestFloor,
  builtBricks,
  targetBricks,
  decorEnabled,
  isWindGust,
  brickPulseKey,
  swingErrorKey,
  sparkKey,
  floorCompleteKey = 0,
  comboCount = 0,
  hangingLabel,
  solvedLabel,
  buildStage = 'idle',
  earnedDiamondsPreview = null,
  owlTone = 'calm',
  fillHeight = false,
  showHangingBrick = true,
  onCatchBonus,
  artStudio,
  onOpenArtStudio,
  onOpenFullTower,
  ambientOverlay,
}) => {
  const sky = getSkyBiomeForFloor(floor);
  const framedPage = getColoringPageById(artStudio?.framedPageId);
  const framedArtwork = framedPage ? artStudio?.artworks[framedPage.id] : undefined;
  const hasDecor = (id: string) => decorEnabled.includes(id);
  const showGarland = hasDecor('star_garland') || hasDecor('lantern_glow');
  const showMoonVane = hasDecor('moon_weathervane') || hasDecor('weathervane_gold');
  const showIvyLedge = hasDecor('hanging_ivy') || hasDecor('flower_boxes');

  // Determine up to 3 lower completed floors to stack visibly underneath the active floor
  const maxBuiltVisible = fillHeight ? 3 : 2;
  const builtFloorsToShow: number[] = [];
  for (let f = Math.max(1, floor - 1); f >= 1 && builtFloorsToShow.length < maxBuiltVisible; f--) {
    if (f <= highestFloor || f < floor) {
      builtFloorsToShow.push(f);
    }
  }
  const activePalette = getFloorPalette(floor);

  // Occasional golden paper airplane flyby (tappable bonus +2 diamonds!)
  const [planeKey, setPlaneKey] = useState(0);
  const [planeVisible, setPlaneVisible] = useState(false);

  useEffect(() => {
    if (!onCatchBonus) return;
    const spawnTimer = window.setInterval(() => {
      setPlaneKey((k) => k + 1);
      setPlaneVisible(true);
    }, 17000);
    const firstTimer = window.setTimeout(() => {
      setPlaneKey((k) => k + 1);
      setPlaneVisible(true);
    }, 6500);
    return () => {
      window.clearInterval(spawnTimer);
      window.clearTimeout(firstTimer);
    };
  }, [onCatchBonus]);

  const brickSlots = Array.from({length: targetBricks}, (_, i) => i < builtBricks);

  // Non-repeating 32+ window scenes for active floor
  const activeScenes = getFloorWindowScenes(floor);
  const activeLeftId = activeScenes.left;
  const activeRightId = activeScenes.right;
  const activeCenterId = hasDecor('fireplace_window') ? 'fireplace_window' : 'aquarium';

  const stageBgSrc = sky.showAurora
    ? getBiomeBackground('aurora_peak') ?? BG_WORD_TOWER
    : BG_WORD_TOWER;

  return (
    <div
      data-testid="wt-tower-visual"
      data-sky-biome={sky.id}
      className={`relative w-full overflow-hidden rounded-3xl border border-amber-200/35 shadow-[0_14px_34px_rgba(32,12,56,0.52)] transition-all duration-700 ${
        fillHeight ? 'flex-1 min-h-[168px]' : 'h-[236px]'
      }`}
      style={{background: sky.gradient}}
    >
      {/* Illustrated Sky & Forest Backdrop with subtle sky-tier color mood */}
      {stageBgSrc && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={stageBgSrc}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 opacity-35 mix-blend-multiply"
            style={{background: sky.gradient}}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#170c2b]/22 via-transparent to-[#120922]/34" />
        </div>
      )}

      {/* Parallax Sky Layer: Stars, Constellations, Moon, Aurora, Planets */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Stars */}
        <div style={{opacity: sky.starsOpacity}} className="absolute inset-0">
          {[
            {l: '8%', t: '12%', s: 4, d: '0s'},
            {l: '22%', t: '8%', s: 3, d: '0.7s'},
            {l: '35%', t: '18%', s: 2.5, d: '1.3s'},
            {l: '68%', t: '10%', s: 3.5, d: '0.5s'},
            {l: '81%', t: '20%', s: 3, d: '1.6s'},
            {l: '91%', t: '11%', s: 4, d: '0.9s'},
            {l: '14%', t: '32%', s: 2.5, d: '1.9s'},
            {l: '76%', t: '38%', s: 2.5, d: '0.3s'},
          ].map((st, i) => (
            <span
              key={i}
              style={{left: st.l, top: st.t, width: st.s, height: st.s, animationDelay: st.d}}
              className="animate-twinkle absolute rounded-full bg-amber-100 shadow-[0_0_8px_#fef3c7]"
            />
          ))}
          {sky.starsOpacity >= 0.9 && (
            <svg viewBox="0 0 360 120" className="absolute inset-x-0 top-0 w-full h-28 opacity-40">
              <g stroke="#bae6fd" strokeWidth="0.9" strokeDasharray="2 3">
                <line x1="28" y1="30" x2="64" y2="18" />
                <line x1="64" y1="18" x2="94" y2="42" />
                <line x1="270" y1="26" x2="306" y2="16" />
                <line x1="306" y1="16" x2="332" y2="44" />
              </g>
            </svg>
          )}
        </div>

        {/* Polar Aurora ribbons on floors 20+ */}
        {sky.showAurora && (
          <div className="animate-wt-aurora-wave absolute top-2 -left-12 right-0 h-36 opacity-80">
            <div
              className="h-full w-full rounded-full blur-2xl"
              style={{
                background:
                  'linear-gradient(90deg, rgba(52,211,153,0) 0%, rgba(52,211,153,0.58) 28%, rgba(167,139,250,0.6) 58%, rgba(56,189,248,0.5) 82%, rgba(56,189,248,0) 100%)',
              }}
            />
          </div>
        )}

        {/* Cosmic Planets on floors 35+ */}
        {sky.showPlanets && (
          <>
            <div className="absolute left-6 top-8 h-9 w-9 rounded-full bg-gradient-to-br from-pink-300 via-purple-400 to-indigo-700 shadow-[0_0_20px_rgba(244,114,182,0.5)]">
              <div className="absolute left-1/2 top-1/2 h-2 w-14 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border-2 border-amber-200/70" />
            </div>
            <div className="absolute right-8 top-12 h-5 w-5 rounded-full bg-gradient-to-br from-cyan-200 to-blue-600 opacity-85" />
          </>
        )}

        {/* Crescent Moon & Warm Halo (hidden on bg-word-tower.webp which already paints a moon) */}
        {sky.showMoon && (!stageBgSrc || sky.showAurora) && (
          <>
            <div
              className="absolute right-5 top-3 h-16 w-16 rounded-full opacity-55 blur-md"
              style={{
                background: 'radial-gradient(circle, #fef3c7 0%, rgba(254,243,199,0) 70%)',
              }}
            />
            <svg
              viewBox="0 0 40 40"
              className="absolute right-7 top-5 h-8 w-8 drop-shadow-[0_0_12px_rgba(253,224,71,0.75)]"
            >
              <path d="M23 5 A14 14 0 1 0 34 27 A11 11 0 1 1 23 5 Z" fill="#fef08a" />
            </svg>
          </>
        )}

        {/* Soft Drifting Clouds */}
        <div
          className="animate-float-slow absolute -left-4 top-14 h-6 w-24 rounded-full blur-[1px]"
          style={{backgroundColor: sky.cloudColor}}
        />
        <div
          className="animate-float-slow absolute -right-5 top-24 h-7 w-28 rounded-full blur-[1px]"
          style={{backgroundColor: sky.cloudColor, animationDelay: '1.2s'}}
        />
      </div>

      {/* Wind Gust ribbons on every 5th floor */}
      {isWindGust && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="animate-wt-wind-drift absolute top-[20%] h-1.5 w-28 rounded-full bg-white/55" />
          <div
            className="animate-wt-wind-drift absolute top-[45%] h-1 w-24 rounded-full bg-amber-100/50"
            style={{animationDelay: '0.9s'}}
          />
          <div
            className="animate-wt-wind-drift absolute top-[68%] h-1.5 w-32 rounded-full bg-violet-100/45"
            style={{animationDelay: '1.5s'}}
          />
        </div>
      )}

      {/* Tappable Golden Paper Airplane bonus (+2 diamonds!) */}
      {planeVisible && onCatchBonus && (
        <button
          key={`plane-${planeKey}`}
          type="button"
          data-testid="wt-bonus-plane"
          aria-label="Поймай золотой самолётик +2 алмаза"
          onClick={() => {
            setPlaneVisible(false);
            onCatchBonus();
          }}
          onAnimationEnd={() => setPlaneVisible(false)}
          className="animate-wt-paper-plane game-btn absolute left-0 top-[24%] z-30 flex h-10 w-12 items-center justify-center rounded-full focus:outline-none"
        >
          <span className="text-xl drop-shadow-[0_0_10px_rgba(253,224,71,0.95)]" aria-hidden="true">
            ✈️
          </span>
        </button>
      )}

      {/* Fallback Horizon Hills & Pine Trees only when illustrated image is absent */}
      {!stageBgSrc && (
        <svg
          viewBox="0 0 380 86"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 w-full"
          aria-hidden="true"
        >
          <path d="M0 44 Q88 12 185 40 T380 28 L380 86 L0 86 Z" fill={sky.hillFar} opacity="0.72" />
          {sky.showPines && (
            <g fill="#1d1834" opacity="0.88">
              <polygon points="18,74 34,26 50,74" />
              <polygon points="48,78 62,38 76,78" />
              <polygon points="304,78 320,34 336,78" />
              <polygon points="334,74 352,22 370,74" />
            </g>
          )}
          <path d="M0 58 Q110 34 220 56 T380 44 L380 86 L0 86 Z" fill={sky.hillNear} />
        </svg>
      )}

      {/* Live interactive background easter-egg events */}
      {ambientOverlay}

      {/* Top-left compact sky & floor badge */}
      <div className="pointer-events-none absolute left-2.5 top-2.5 z-20 flex flex-col rounded-2xl border border-amber-200/35 bg-[#1e1233]/78 px-2.5 py-1 backdrop-blur-sm shadow-md">
        <span className="text-[9.5px] font-bold text-amber-200/90 leading-tight">
          {isWindGust ? '🌬️ Порыв Ветра' : sky.label}
        </span>
        <span
          data-testid="wt-floor-label"
          className="font-display text-xs font-black text-white tabular-nums leading-tight"
        >
          Этаж {floor}
        </span>
      </div>

      {/* Optional Full-Tower tap hint pill in lobby */}
      {onOpenFullTower && (
        <button
          type="button"
          data-testid="wt-open-full-tower-btn"
          onClick={() => {
            audioEngine.playSfx('tap');
            onOpenFullTower();
          }}
          className="game-btn absolute right-2.5 top-2.5 z-30 inline-flex items-center gap-1 rounded-2xl border border-amber-300/60 bg-[#231342]/88 px-2.5 py-1.5 text-[11px] font-black text-amber-100 shadow-lg backdrop-blur-sm hover:bg-[#331c5e]"
        >
          <span>↕️ Вся башня</span>
        </button>
      )}

      {/* Center Multi-Story Live Tower (smoothly pans downward on floor completion!) */}
      <div
        className={`relative z-10 mx-auto flex h-full w-full max-w-[260px] flex-col items-center justify-end px-2 transition-transform duration-700 ease-out ${
          buildStage === 'floor-celebrate' ? 'translate-y-7' : 'translate-y-0'
        }`}
      >
        {onOpenFullTower && (
          <button
            type="button"
            aria-label="Открыть всю башню целиком"
            onClick={() => {
              audioEngine.playSfx('tap');
              onOpenFullTower();
            }}
            className="absolute inset-0 z-0 cursor-pointer focus:outline-none"
          />
        )}
        {/* Hanging Cloud & Real Construction Brick on Golden Rope (only shown during active play) */}
        {showHangingBrick && (builtBricks < targetBricks || buildStage === 'flying' || buildStage === 'dropping') && (
          <div
            key={`rope-${swingErrorKey}-${buildStage === 'idle' ? builtBricks : 'act'}`}
            className={`pointer-events-none relative z-30 flex flex-col items-center -mb-1 ${
              swingErrorKey > 0 && buildStage === 'idle'
                ? 'animate-wt-wobble'
                : buildStage === 'idle'
                  ? 'animate-float-slow'
                  : ''
            }`}
            aria-hidden="true"
          >
            {/* Swaying Cloud Carrier */}
            <div className="relative flex items-center justify-center rounded-full border border-white/80 bg-gradient-to-b from-white to-sky-100 px-3 py-0.5 text-[10px] font-black text-indigo-950 shadow-md">
              <span>☁️</span>
              {buildStage === 'idle' && (
                <span className="ml-1 text-[9.5px] font-extrabold text-violet-900">
                  Следующий
                </span>
              )}
              {buildStage === 'flying' && (
                <span className="ml-1 text-[9.5px] font-black text-amber-600">
                  ✨ Готово!
                </span>
              )}
            </div>

            {/* Golden Rope */}
            <div
              className={`w-[2.5px] rounded-full bg-gradient-to-b from-amber-200 to-amber-400 shadow transition-all duration-200 ${
                buildStage === 'dropping' ? 'h-1 opacity-25' : 'h-3.5 opacity-95'
              }`}
            />

            {/* Hanging Brick (switches to calm warm emerald-gold solved brick & drops downward on release) */}
            <div
              data-testid="wt-hanging-brick"
              className={`relative flex min-w-[92px] items-center justify-center rounded-lg border-2 px-2.5 py-1 text-[11px] font-black tracking-wide shadow-lg ${
                buildStage === 'dropping'
                  ? 'animate-wt-hanging-drop border-emerald-300 bg-gradient-to-b from-emerald-200 via-amber-200 to-amber-300 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.55)]'
                  : buildStage === 'flying'
                    ? 'animate-wt-answer-arc border-emerald-300 bg-gradient-to-b from-emerald-200 via-amber-200 to-amber-300 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.5)]'
                    : 'border-amber-700/80 bg-gradient-to-b from-[#fcd34d] to-[#d97706] text-slate-950'
              }`}
            >
              {/* Brick mortar highlight ridge */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1 top-0.5 h-[2px] rounded-full bg-white/55"
              />
              <span>
                {buildStage === 'flying' || buildStage === 'dropping'
                  ? solvedLabel || hangingLabel || 'ВЕРНО!'
                  : hangingLabel || 'Кирпичик'}
              </span>
            </div>
          </div>
        )}

        {/* Single calm +💎 pill rising to the right of the brick toward the diamond counter */}
        {earnedDiamondsPreview !== null && earnedDiamondsPreview > 0 && (
          <div
            key={`reward-${sparkKey}`}
            data-testid="wt-floating-reward"
            className="animate-wt-diamond-rise pointer-events-none absolute left-[62%] top-[34%] z-40 whitespace-nowrap rounded-full border border-amber-200 bg-amber-300 px-2.5 py-0.5 font-mono-nums text-xs font-black text-slate-950 shadow-[0_4px_14px_rgba(251,191,36,0.55)]"
            aria-hidden="true"
          >
            +{earnedDiamondsPreview} 💎
          </div>
        )}

        {/* Soft Dust Puffs & Floor Fireworks on landing / floor completion (no overlapping text popups) */}
        {(sparkKey > 0 || buildStage === 'landed' || buildStage === 'floor-celebrate') && (
          <div
            key={`burst-${sparkKey}-${buildStage}`}
            className="pointer-events-none absolute left-1/2 top-[38%] z-30 -translate-x-1/2 flex flex-col items-center"
            aria-hidden="true"
          >
            <div className="relative flex items-center gap-2">
              <span
                style={{'--dx': '-28px'} as React.CSSProperties}
                className="animate-wt-dust-puff h-4 w-4 rounded-full bg-white/85 blur-[1px]"
              />
              <span className="animate-wt-spark-pop text-base">✨</span>
              <span
                style={{'--dx': '28px'} as React.CSSProperties}
                className="animate-wt-dust-puff h-4 w-4 rounded-full bg-amber-100/85 blur-[1px]"
              />
            </div>

            {buildStage === 'floor-celebrate' && (
              <div className="relative mt-1">
                {[
                  {fx: '-46px', fy: '-32px', c: 'bg-amber-300', d: '0s'},
                  {fx: '46px', fy: '-30px', c: 'bg-pink-400', d: '0.08s'},
                  {fx: '-28px', fy: '-52px', c: 'bg-emerald-300', d: '0.14s'},
                  {fx: '30px', fy: '-50px', c: 'bg-sky-300', d: '0.2s'},
                  {fx: '0px', fy: '-58px', c: 'bg-yellow-200', d: '0.12s'},
                ].map((fw, idx) => (
                  <span
                    key={idx}
                    style={
                      {
                        '--fx': fw.fx,
                        '--fy': fw.fy,
                        animationDelay: fw.d,
                      } as React.CSSProperties
                    }
                    className={`animate-wt-firework-pop absolute h-3 w-3 rounded-full ${fw.c} shadow-md`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tower Roof with Pointed Tiles, Spire, Weathervane & Live Wise Owl Turret */}
        <div
          key={`roof-${floorCompleteKey}`}
          className={`relative z-20 flex flex-col items-center -mb-1 ${
            floorCompleteKey > 0 ? 'animate-wt-roof-lift' : ''
          }`}
        >
          {/* Weathervane spire */}
          <div className="flex flex-col items-center -mb-1">
            <span className="text-sm leading-none drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]" aria-hidden="true">
              {showMoonVane ? '🌙' : '⭐'}
            </span>
            <div className="h-2.5 w-0.5 bg-amber-300" />
          </div>

          <svg viewBox="0 0 156 54" className="w-[150px] h-[50px] drop-shadow-xl" aria-hidden="true">
            {/* Roof cone */}
            <polygon
              points="78,2 8,50 148,50"
              fill={activePalette.roofMain}
              stroke="#2a0a4a"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon points="78,6 26,48 78,48" fill="#ffffff" opacity="0.14" />
            {/* Scalloped shingle tile bands */}
            <path
              d="M46 26 Q78 20 110 26 M28 38 Q78 31 128 38 M14 48 Q78 42 142 48"
              fill="none"
              stroke="#fde68a"
              strokeWidth="1.5"
              opacity="0.52"
            />
            {/* Warm dormer turret window */}
            <circle cx="78" cy="34" r="14" fill="#fef3c7" stroke="#78350f" strokeWidth="2.4" />
          </svg>

          {/* Live Expressive Wise Owl perched snugly inside the round dormer window */}
          <div className="pointer-events-none absolute top-[28px] left-1/2 -translate-x-1/2">
            <WiseOwlSvg mood={owlTone} className="w-6 h-6" />
          </div>
        </div>

        {/* Active Construction Floor (with 5 masonry brick slots + handcrafted rooms) */}
        <div
          key={`active-floor-${brickPulseKey}`}
          className={`relative z-10 w-[136px] rounded-t-sm border-2 px-1.5 pt-1.5 pb-1.5 shadow-xl ${
            brickPulseKey > 0 ? 'animate-wt-tower-grow' : ''
          }`}
          style={{
            background: `linear-gradient(180deg, ${activePalette.wallTop} 0%, ${activePalette.wallBottom} 100%)`,
            borderColor: activePalette.stroke,
          }}
        >
          {/* Decorative cornice strip */}
          <div
            className="absolute -top-1 -left-1.5 -right-1.5 h-2 rounded-sm border"
            style={{backgroundColor: activePalette.trim, borderColor: activePalette.stroke}}
          />

          {/* Optional Hanging Star Garland / Lanterns */}
          {showGarland && (
            <div
              className="pointer-events-none absolute -top-2 inset-x-0 flex justify-around text-[10px] leading-none"
              aria-hidden="true"
            >
              <span className="animate-twinkle">{hasDecor('lantern_glow') ? '🏮' : '✨'}</span>
              <span className="animate-twinkle" style={{animationDelay: '0.4s'}}>
                {hasDecor('star_garland') ? '⭐' : '🏮'}
              </span>
              <span className="animate-twinkle" style={{animationDelay: '0.8s'}}>
                {hasDecor('lantern_glow') ? '🏮' : '✨'}
              </span>
            </div>
          )}

          {/* Masonry Brick Slots — supports 5 (1x5), 7 (1x7), or 10 (2x5 brick masonry) */}
          <div
            data-testid="wt-brick-slots"
            className={`mb-1.5 mt-0.5 grid gap-1 ${
              targetBricks >= 10
                ? 'grid-cols-5'
                : targetBricks === 7
                  ? 'grid-cols-7'
                  : 'grid-cols-5'
            }`}
            aria-label={`Построено ${builtBricks} из ${targetBricks}`}
          >
            {brickSlots.map((filled, idx) => {
              const isTargetNext = !filled && idx === builtBricks;
              const isJustLanded = filled && idx === builtBricks - 1 && brickPulseKey > 0;
              const isCelebrating = filled && buildStage === 'floor-celebrate';
              return (
                <div
                  key={`${idx}-${filled ? 'on' : 'off'}`}
                  style={isCelebrating ? {animationDelay: `${idx * 90}ms`} : undefined}
                  className={`${targetBricks >= 10 ? 'h-2.5' : 'h-3'} rounded-[3px] border transition-all ${
                    isCelebrating
                      ? 'animate-wt-wave-glow border-yellow-200 bg-gradient-to-b from-amber-100 via-yellow-300 to-amber-500'
                      : isJustLanded
                        ? 'animate-wt-squash-land border-amber-700 bg-gradient-to-b from-amber-200 via-yellow-300 to-amber-500 shadow-[0_0_10px_rgba(253,224,71,0.85)]'
                        : filled
                          ? 'border-amber-700/85 bg-gradient-to-b from-amber-200 to-amber-400 shadow-[0_0_6px_rgba(253,224,71,0.55)]'
                          : isTargetNext
                            ? 'animate-pulse border-dashed border-amber-200 bg-amber-300/28 shadow-[0_0_8px_rgba(253,224,71,0.45)]'
                            : 'border-dashed border-amber-950/35 bg-amber-950/15'
                  }`}
                />
              );
            })}
          </div>

          {/* Arched Windows with Handcrafted SVG Room Mini-Scenes — light up golden when floor finishes! */}
          <div className="grid grid-cols-3 gap-1 items-end">
            <div
              className={`overflow-hidden rounded-t-full border-[1.5px] border-amber-900/75 h-9 transition-all duration-500 ${
                buildStage === 'floor-celebrate'
                  ? 'bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#f59e0b] shadow-[0_0_14px_rgba(253,224,71,0.85)] brightness-110'
                  : 'bg-gradient-to-b from-amber-100 to-amber-300 shadow-inner'
              }`}
            >
              {renderRoomDecorSvg(activeLeftId)}
            </div>
            {onOpenArtStudio ? (
              <button
                type="button"
                data-testid="wt-tower-framed-art"
                onClick={() => {
                  audioEngine.playSfx('pageFlip');
                  onOpenArtStudio();
                }}
                title={framedPage ? `Картина: ${framedPage.title}` : 'Повесить картину из Мастерской'}
                aria-label={
                  framedPage
                    ? `Картина на стене Башни: ${framedPage.title}. Нажми, чтобы изменить.`
                    : 'Пустая рамка в Башне Слов. Нажми, чтобы выбрать картину.'
                }
                className={`game-btn relative flex items-center justify-center overflow-hidden rounded-t-full border-2 border-amber-300 h-11 p-0.5 transition-all duration-500 ${
                  buildStage === 'floor-celebrate'
                    ? 'bg-gradient-to-b from-[#ffffff] via-[#fde047] to-[#f59e0b] shadow-[0_0_18px_rgba(253,224,71,0.95)] brightness-110'
                    : 'bg-gradient-to-b from-[#fff7dc] via-[#fde68a] to-[#f59e0b] shadow-[0_0_12px_rgba(251,191,36,0.65)] hover:brightness-105'
                }`}
              >
                {framedPage ? (
                  <div className="h-full w-full overflow-hidden rounded-t-full rounded-b-[2px] border border-amber-700/70 bg-[#fffdf7]">
                    <ColoringCanvasSvg
                      page={framedPage}
                      artwork={framedArtwork}
                      gradPrefix="wt-tower-frame"
                      className="h-full w-full block object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-t-full rounded-b-[2px] border border-dashed border-amber-700/60 bg-amber-50/90 text-amber-800/75">
                    <Paintbrush className="h-3.5 w-3.5" />
                  </div>
                )}
              </button>
            ) : (
              <div
                data-testid="wt-tower-framed-art"
                className={`overflow-hidden rounded-t-full border-[1.5px] border-amber-900/85 h-11 transition-all duration-500 ${
                  buildStage === 'floor-celebrate'
                    ? 'bg-gradient-to-b from-[#ffffff] via-[#fde047] to-[#f59e0b] shadow-[0_0_18px_rgba(253,224,71,0.95)] brightness-115'
                    : 'bg-gradient-to-b from-[#fff7dc] via-[#fde68a] to-[#f59e0b] shadow-[0_0_10px_rgba(251,191,36,0.5)]'
                }`}
              >
                {framedPage ? (
                  <ColoringCanvasSvg
                    page={framedPage}
                    artwork={framedArtwork}
                    gradPrefix="wt-tower-frame"
                    className="h-full w-full block object-cover"
                  />
                ) : (
                  renderRoomDecorSvg(activeCenterId)
                )}
              </div>
            )}
            <div
              className={`overflow-hidden rounded-t-full border-[1.5px] border-amber-900/75 h-9 transition-all duration-500 ${
                buildStage === 'floor-celebrate'
                  ? 'bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#f59e0b] shadow-[0_0_14px_rgba(253,224,71,0.85)] brightness-110'
                  : 'bg-gradient-to-b from-amber-100 to-amber-300 shadow-inner'
              }`}
            >
              {renderRoomDecorSvg(activeRightId)}
            </div>
          </div>

          {/* Optional Flower Balcony / Ivy */}
          {(showIvyLedge || activePalette.hasIvy) && (
            <div className="pointer-events-none absolute -bottom-1 left-1 flex gap-0.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full" style={{backgroundColor: activePalette.flowerColor}} />
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="h-2 w-2 rounded-full" style={{backgroundColor: activePalette.flowerColor}} />
            </div>
          )}
        </div>

        {/* Stacked Already-Built Lower Floors (creates real upward growth!) */}
        {builtFloorsToShow.map((fNum, stackIdx) => {
          const pal = getFloorPalette(fNum);
          const scenes = getFloorWindowScenes(fNum);
          const floorWidth = 140 + stackIdx * 6;
          return (
            <div
              key={`built-floor-${fNum}`}
              className="relative -mt-[2px] border-x-2 border-b-2 px-2 py-1 shadow-md flex items-center justify-between gap-1.5 overflow-hidden"
              style={{
                width: `${floorWidth}px`,
                background: `linear-gradient(180deg, ${pal.wallTop} 0%, ${pal.wallBottom} 100%)`,
                borderColor: pal.stroke,
              }}
            >
              {/* Subtle stone masonry dots */}
              <div
                className="pointer-events-none absolute inset-y-0 left-1 right-1 opacity-20"
                style={{
                  backgroundImage: `repeating-linear-gradient(90deg, ${pal.brickAlt} 0px, ${pal.brickAlt} 14px, transparent 14px, transparent 16px)`,
                }}
              />
              {/* Wooden ledge stripe */}
              <div
                className="absolute -top-[2px] -left-[3px] -right-[3px] h-[3px]"
                style={{backgroundColor: pal.trim}}
              />
              <div className="relative z-10 h-6 w-8 overflow-hidden rounded-t-full border border-amber-900/75 bg-amber-200/90">
                {renderRoomDecorSvg(scenes.left)}
              </div>
              <span
                className="relative z-10 rounded-md bg-black/25 px-1.5 py-0.5 text-[9px] font-black text-amber-50 tabular-nums"
                style={{textShadow: '0 1px 2px rgba(0,0,0,0.65)'}}
              >
                Эт.{fNum}
              </span>
              <div className="relative z-10 h-6 w-8 overflow-hidden rounded-t-full border border-amber-900/75 bg-amber-200/90">
                {renderRoomDecorSvg(scenes.right)}
              </div>
              {pal.hasIvy && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1.5 bottom-0.5 flex gap-0.5"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/85" />
                  <span className="h-1.5 w-1.5 rounded-full" style={{backgroundColor: pal.flowerColor}} />
                </div>
              )}
            </div>
          );
        })}

        {/* Stone foundation base when near ground */}
        {floor <= 3 && (
          <div className="h-2.5 w-[162px] rounded-t-sm border-x-2 border-t border-[#292524] bg-gradient-to-b from-[#78716c] to-[#44403c]" />
        )}
      </div>
    </div>
  );
};
