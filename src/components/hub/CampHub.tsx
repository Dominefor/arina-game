import React, {useEffect, useRef, useState} from 'react';
import {Check, Flame} from 'lucide-react';
import {BG_HUB} from '../../assets/backgrounds';
import {audioEngine} from '../../audio/AudioEngine';
import {
  type SavedAnimalInfo,
  computeUnlockedFriends,
  getCampfireSeatedFriends,
} from '../../data/campfireProgress';
import {pickNextCompliment} from '../../data/compliments';
import {
  DAILY_SYNERGY_REWARD,
  getPortalChargesStatus,
  normalizeDailySynergy,
} from '../../data/dailyLimits';
import {getItemById} from '../../data/wardrobeCatalog';
import {GAME_MODULES} from '../../games/registry';
import {getLocalDateKey} from '../../quests/questGenerator';
import type {PlayerState, ScreenId} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../avatar/ArinaAvatar';
import {FriendStoryModal} from '../camp/FriendStoryModal';
import {HubAquaParkPortalSvg} from '../../games/focus-labyrinth/FocusVisuals';
import {MiniChristmasTree, MiniSantaHat, SnowfallOverlay, WarmGarland} from '../../theme/SeasonalDecor';
import type {ActiveSeasonalTheme} from '../../theme/seasons';
import {getHubTimeOfDay, type HubTimeOfDay} from './timeOfDay';
import {
  getArtStudioLockedMessage,
  getArtStudioProgress,
  getEffectiveFtueStage,
} from '../../state/ftue';

const HUB_SPRITE_MODULES = import.meta.glob('../../assets/hub/*.{webp,png}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function getHubSprite(name: string): string | undefined {
  for (const [path, url] of Object.entries(HUB_SPRITE_MODULES)) {
    const file = path.split('/').pop() ?? '';
    if (file.replace(/\.(webp|png)$/i, '') === name) {
      return url;
    }
  }
  return undefined;
}

const SPRITE_QUESTS = getHubSprite('hub-quests');
const SPRITE_BOUTIQUE = getHubSprite('hub-boutique');
const SPRITE_MINE = getHubSprite('hub-mine');
const SPRITE_TOWER = getHubSprite('hub-tower');
const SPRITE_AQUA = getHubSprite('hub-aqua');

interface CampHubProps {
  state: PlayerState;
  hasUnclaimedQuests: boolean;
  hasCampfireBadge?: boolean;
  seasonalTheme?: ActiveSeasonalTheme;
  showNewYearGift?: boolean;
  showBirthdayGift?: boolean;
  warnBannerText?: string | null;
  onNavigate: (screen: ScreenId) => void;
  onOpenCampfireModal: () => void;
  onOpenNewYearGift?: () => void;
  onOpenBirthdayGift?: () => void;
  onOpenPetCare?: () => void;
}

interface Vec2 {
  x: number; // 0..100 %
  y: number; // 0..100 %
}

interface DustPuff {
  id: number;
  x: number;
  y: number;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
  text: string;
}

const HUB_TREES = [
  {x: 6, y: 16, scale: 1.12, dark: false},
  {x: 94, y: 15, scale: 1.08, dark: true},
  {x: 5, y: 47, scale: 1.22, dark: true},
  {x: 95, y: 49, scale: 1.18, dark: false},
  {x: 32, y: 11, scale: 0.85, dark: true},
  {x: 68, y: 11, scale: 0.88, dark: false},
  {x: 8, y: 84, scale: 1.12, dark: false},
  {x: 92, y: 84, scale: 1.12, dark: true},
];

const FIREFLIES = [
  {l: '18%', t: '38%', d: '0s'},
  {l: '82%', t: '36%', d: '0.8s'},
  {l: '40%', t: '58%', d: '1.5s'},
  {l: '61%', t: '62%', d: '0.4s'},
  {l: '24%', t: '72%', d: '1.9s'},
  {l: '76%', t: '71%', d: '1.1s'},
];

export const CampHub: React.FC<CampHubProps> = ({
  state,
  hasUnclaimedQuests,
  hasCampfireBadge = false,
  seasonalTheme = 'default',
  showNewYearGift = false,
  showBirthdayGift = false,
  warnBannerText = null,
  onNavigate,
  onOpenCampfireModal,
  onOpenNewYearGift,
  onOpenBirthdayGift,
  onOpenPetCare,
}) => {
  const isNewYear = seasonalTheme === 'new_year';
  const [timeOfDay, setTimeOfDay] = useState<HubTimeOfDay>(() => getHubTimeOfDay());
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeOfDay(getHubTimeOfDay());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);
  const playerDomRef = useRef<HTMLDivElement | null>(null);
  const petDomRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Mutable 60Hz simulation state (never forces 60Hz React re-renders)
  const simRef = useRef({
    pos: {x: 50, y: 77} as Vec2,
    petPos: {x: 40, y: 80} as Vec2,
    target: null as Vec2 | null,
    pendingAction: null as (() => void) | null,
    facingLeft: false,
    isMoving: false,
    joyOrigin: null as {cx: number; cy: number} | null,
    joyVec: {dx: 0, dy: 0},
    keys: new Set<string>(),
    stepSoundCooldown: 0,
    walkPhase: 0,
  });

  const [tapRing, setTapRing] = useState<{x: number; y: number; key: number} | null>(null);
  const [joystickVisual, setJoystickVisual] = useState<{
    ox: number;
    oy: number;
    kx: number;
    ky: number;
  } | null>(null);
  const [dusts, setDusts] = useState<DustPuff[]>([]);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastFriend, setToastFriend] = useState<SavedAnimalInfo | null>(null);
  const [storyFriend, setStoryFriend] = useState<SavedAnimalInfo | null>(null);
  const [facingLeft, setFacingLeft] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [showHubHint, setShowHubHint] = useState(true);
  const [moonSwayKey, setMoonSwayKey] = useState(0);
  const [treeShakeKey, setTreeShakeKey] = useState(0);
  const dragPointerId = useRef<number | null>(null);
  const pointerDownScreen = useRef<{x: number; y: number; time: number} | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowHubHint(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, []);

  const showToast = (msg: string, durationMs = 3400, friend?: SavedAnimalInfo) => {
    setToastMsg(msg);
    setToastFriend(friend ?? null);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
      setToastFriend((cur) => (cur === (friend ?? null) ? null : cur));
    }, durationMs);
  };

  const spawnHeart = (x: number, y: number, text = '❤️') => {
    const id = ++seqRef.current;
    setHearts((prev) => [...prev.slice(-5), {id, x, y, text}]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1050);
  };

  // Keyboard support + 60fps simulation loop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        simRef.current.keys.add(e.code);
        simRef.current.target = null;
        simRef.current.pendingAction = null;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
    };
    const onBlur = () => {
      simRef.current.keys.clear();
      simRef.current.joyOrigin = null;
      simRef.current.joyVec = {dx: 0, dy: 0};
      setJoystickVisual(null);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const sim = simRef.current;

      let vx = 0;
      let vy = 0;

      if (sim.keys.has('ArrowLeft') || sim.keys.has('KeyA')) vx -= 1;
      if (sim.keys.has('ArrowRight') || sim.keys.has('KeyD')) vx += 1;
      if (sim.keys.has('ArrowUp') || sim.keys.has('KeyW')) vy -= 1;
      if (sim.keys.has('ArrowDown') || sim.keys.has('KeyS')) vy += 1;

      if (Math.hypot(sim.joyVec.dx, sim.joyVec.dy) > 0.12) {
        vx = sim.joyVec.dx;
        vy = sim.joyVec.dy;
      }

      const speed = 28;
      let movingNow = false;

      if (Math.hypot(vx, vy) > 0.05) {
        const len = Math.hypot(vx, vy);
        const nx = vx / Math.max(1, len);
        const ny = vy / Math.max(1, len);
        sim.pos.x = Math.max(8, Math.min(92, sim.pos.x + nx * speed * dt));
        sim.pos.y = Math.max(18, Math.min(88, sim.pos.y + ny * speed * dt));
        movingNow = true;
        if (Math.abs(nx) > 0.1) {
          const nextFlip = nx < 0;
          if (nextFlip !== sim.facingLeft) {
            sim.facingLeft = nextFlip;
            setFacingLeft(nextFlip);
          }
        }
      } else if (sim.target) {
        const dx = sim.target.x - sim.pos.x;
        const dy = sim.target.y - sim.pos.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 2.2) {
          sim.pos.x = sim.target.x;
          sim.pos.y = sim.target.y;
          sim.target = null;
          setTapRing(null);
          if (sim.pendingAction) {
            const act = sim.pendingAction;
            sim.pendingAction = null;
            act();
          }
        } else {
          const nx = dx / dist;
          const ny = dy / dist;
          sim.pos.x = Math.max(8, Math.min(92, sim.pos.x + nx * speed * dt));
          sim.pos.y = Math.max(18, Math.min(88, sim.pos.y + ny * speed * dt));
          movingNow = true;
          const nextFlip = nx < 0;
          if (nextFlip !== sim.facingLeft) {
            sim.facingLeft = nextFlip;
            setFacingLeft(nextFlip);
          }
        }
      }

      if (movingNow !== sim.isMoving) {
        sim.isMoving = movingNow;
        setIsMoving(movingNow);
      }

      if (movingNow) {
        sim.walkPhase += dt * 14;
        sim.stepSoundCooldown -= dt;
        if (sim.stepSoundCooldown <= 0) {
          sim.stepSoundCooldown = 0.28;
          audioEngine.playSfx('step');
          const dId = ++seqRef.current;
          setDusts((prev) => [...prev.slice(-4), {id: dId, x: sim.pos.x, y: sim.pos.y + 2}]);
          window.setTimeout(() => {
            setDusts((prev) => prev.filter((d) => d.id !== dId));
          }, 420);
        }
      } else {
        sim.walkPhase = 0;
      }

      const desiredPetX = sim.pos.x + (sim.facingLeft ? 7 : -7);
      const desiredPetY = sim.pos.y + 3;
      sim.petPos.x += (desiredPetX - sim.petPos.x) * Math.min(1, dt * 6.5);
      sim.petPos.y += (desiredPetY - sim.petPos.y) * Math.min(1, dt * 6.5);

      if (playerDomRef.current) {
        const bobY = movingNow ? Math.abs(Math.sin(sim.walkPhase)) * -5 : 0;
        const tilt = movingNow ? Math.sin(sim.walkPhase) * 4 : 0;
        playerDomRef.current.style.left = `${sim.pos.x}%`;
        playerDomRef.current.style.top = `${sim.pos.y}%`;
        playerDomRef.current.style.transform = `translate(-50%, -82%) translateY(${bobY.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      }
      if (petDomRef.current) {
        const petBob = Math.abs(Math.sin(sim.walkPhase * 0.9 + 1)) * (movingNow ? -4 : -1.5);
        petDomRef.current.style.left = `${sim.petPos.x}%`;
        petDomRef.current.style.top = `${sim.petPos.y}%`;
        petDomRef.current.style.transform = `translate(-50%, -70%) translateY(${petBob.toFixed(1)}px)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const walkToAndRun = (x: number, y: number, action?: () => void) => {
    const sim = simRef.current;
    const dist = Math.hypot(x - sim.pos.x, y - sim.pos.y);
    if (dist < 10 && action) {
      action();
      return;
    }
    sim.target = {x, y};
    sim.pendingAction = action || null;
    setTapRing({x, y, key: Date.now()});
  };

  const handleMapPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (showHubHint) setShowHubHint(false);
    if ((e.target as HTMLElement).closest('button')) return;
    dragPointerId.current = e.pointerId;
    pointerDownScreen.current = {x: e.clientX, y: e.clientY, time: performance.now()};
    simRef.current.joyOrigin = {cx: e.clientX, cy: e.clientY};
    simRef.current.joyVec = {dx: 0, dy: 0};
  };

  const handleMapPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerId.current !== e.pointerId || !simRef.current.joyOrigin) return;
    const dx = e.clientX - simRef.current.joyOrigin.cx;
    const dy = e.clientY - simRef.current.joyOrigin.cy;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      simRef.current.target = null;
      simRef.current.pendingAction = null;
      setTapRing(null);
      const maxR = 44;
      const clampedDist = Math.min(dist, maxR);
      const angle = Math.atan2(dy, dx);
      const kx = Math.cos(angle) * clampedDist;
      const ky = Math.sin(angle) * clampedDist;
      simRef.current.joyVec = {dx: kx / maxR, dy: ky / maxR};
      setJoystickVisual({
        ox: simRef.current.joyOrigin.cx,
        oy: simRef.current.joyOrigin.cy,
        kx,
        ky,
      });
    }
  };

  const handleMapPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerId.current !== e.pointerId) return;
    const start = pointerDownScreen.current;
    dragPointerId.current = null;
    pointerDownScreen.current = null;
    simRef.current.joyOrigin = null;
    simRef.current.joyVec = {dx: 0, dy: 0};
    setJoystickVisual(null);

    if (start && mapRef.current) {
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (moved < 12) {
        const rect = mapRef.current.getBoundingClientRect();
        const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
        const yPct = Math.max(18, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
        walkToAndRun(xPct, yPct);
      }
    }
  };

  const mathModule = GAME_MODULES.find((m) => m.id === 'math-forest')!;
  const wordTowerModule = GAME_MODULES.find((m) => m.id === 'word-tower')!;
  const focusModule = GAME_MODULES.find((m) => m.id === 'focus-labyrinth');
  const lockedModules = GAME_MODULES.filter((m) => m.status === 'coming_soon');
  const campfireLevel = Math.max(1, state.campfireLevel ?? 1);
  const unlockedAnimalIds = computeUnlockedFriends(
    campfireLevel,
    state.nightsSurvived,
    state.savedAnimals
  );
  const campfireSavedAnimals = getCampfireSeatedFriends(
    unlockedAnimalIds,
    state.campfireFriends
  );
  const todayKey = getLocalDateKey();
  const dailySynergy = normalizeDailySynergy(state.dailySynergy, todayKey);
  const portalCharges = getPortalChargesStatus(state, todayKey);
  const ftueStage = getEffectiveFtueStage(state);
  const isFtue = ftueStage !== 'complete';
  const artStudioProgress = getArtStudioProgress(state);

  const lockClass = (unlockedInFtue: boolean) =>
    isFtue && !unlockedInFtue ? 'blur-[3px] opacity-35 pointer-events-none select-none' : '';
  const activeRingClass = (isTarget: boolean) =>
    isFtue && isTarget
      ? 'z-30 ring-4 ring-amber-300/85 shadow-[0_0_32px_rgba(251,191,36,0.75)] animate-pulse'
      : '';

  return (
    <div
      ref={mapRef}
      data-testid="camp-hub-map"
      onPointerDown={handleMapPointerDown}
      onPointerMove={handleMapPointerMove}
      onPointerUp={handleMapPointerUp}
      onPointerCancel={handleMapPointerUp}
      className="game-viewport absolute inset-0 w-full h-full overflow-hidden select-none bg-gradient-to-b from-[#0b0a24] via-[#171742] to-[#0f292b]"
    >
      {/* Illustrated Hub Clearing Background with light readability scrim (fallback: CSS gradient) */}
      {BG_HUB && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={BG_HUB}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div
            className={`absolute inset-0 transition-colors duration-1000 ${
              timeOfDay === 'morning'
                ? 'bg-gradient-to-b from-amber-300/26 via-amber-100/12 to-emerald-950/18'
                : timeOfDay === 'day'
                ? 'bg-gradient-to-b from-sky-200/16 via-transparent to-emerald-950/14'
                : timeOfDay === 'evening'
                ? 'bg-gradient-to-b from-indigo-950/48 via-purple-900/28 to-[#0e1928]/44'
                : 'bg-gradient-to-b from-[#0b0a24]/38 via-indigo-950/16 to-[#0b1f22]/40'
            }`}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(7,8,24,0.34)_100%)]" />
          {/* Soft morning golden sun rays from above */}
          {timeOfDay === 'morning' && (
            <div
              data-testid="hub-time-overlay-morning"
              className="absolute inset-0 bg-[radial-gradient(ellipse_85%_55%_at_50%_-8%,rgba(253,224,71,0.36)_0%,rgba(251,191,36,0.12)_48%,transparent_78%)]"
            />
          )}
          {/* Evening cozy campfire glow enhancement */}
          {timeOfDay === 'evening' && (
            <div
              data-testid="hub-time-overlay-evening"
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_58%,rgba(245,158,11,0.22)_0%,transparent_48%)]"
            />
          )}
        </div>
      )}

      {/* Twinkling starfield + floating fireflies / daytime dust motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {(timeOfDay === 'evening' || timeOfDay === 'midnight') &&
          [
            {l: '10%', t: '6%', d: '0s'},
            {l: '22%', t: '11%', d: '0.7s'},
            {l: '38%', t: '5%', d: '1.4s'},
            {l: '56%', t: '8%', d: '0.3s'},
            {l: '72%', t: '6%', d: '1.1s'},
            {l: '89%', t: '10%', d: '1.7s'},
            {l: '17%', t: '21%', d: '1.3s'},
            {l: '79%', t: '19%', d: '0.6s'},
          ].map((s, idx) => (
            <div
              key={`star-${idx}`}
              style={{left: s.l, top: s.t, animationDelay: s.d}}
              className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-amber-100 shadow-[0_0_8px_#fde68a]"
            />
          ))}
        {timeOfDay === 'day' &&
          [
            {l: '15%', t: '24%', d: '0s'},
            {l: '34%', t: '18%', d: '0.9s'},
            {l: '52%', t: '28%', d: '1.8s'},
            {l: '71%', t: '22%', d: '0.5s'},
            {l: '84%', t: '36%', d: '1.3s'},
            {l: '27%', t: '48%', d: '2.1s'},
          ].map((m, idx) => (
            <div
              key={`mote-${idx}`}
              style={{left: m.l, top: m.t, animationDelay: m.d}}
              className="animate-float-slow absolute h-1.5 w-1.5 rounded-full bg-amber-100/70 shadow-[0_0_10px_rgba(254,243,199,0.75)]"
            />
          ))}
        {FIREFLIES.map((f, idx) => (
          <button
            key={`ff-${idx}`}
            type="button"
            aria-label="Поймать светлячка"
            onClick={(e) => {
              e.stopPropagation();
              audioEngine.playSfx('diamond');
              spawnHeart(parseFloat(f.l), parseFloat(f.t), '✨');
            }}
            style={{left: f.l, top: f.t, animationDelay: f.d}}
            className="pointer-events-auto animate-float-slow absolute -translate-x-1/2 -translate-y-1/2 p-2.5 -m-2.5 rounded-full focus:outline-none z-20"
          >
            <span
              className={`block rounded-full ${
                timeOfDay === 'evening'
                  ? 'h-2.5 w-2.5 bg-amber-200/95 shadow-[0_0_16px_#fde047]'
                  : timeOfDay === 'morning'
                  ? 'h-1.5 w-1.5 bg-yellow-100/55 shadow-[0_0_8px_#fef08a]'
                  : timeOfDay === 'day'
                  ? 'h-1.5 w-1.5 bg-amber-100/45 shadow-[0_0_6px_#fef3c7]'
                  : 'h-2 w-2 bg-amber-300/80 shadow-[0_0_12px_#fde047]'
              }`}
            />
          </button>
        ))}
        {/* Interactive Crescent Moon Easter Egg (evening / midnight / morning) */}
        {timeOfDay !== 'day' && (
          <button
            key={`moon-${moonSwayKey}`}
            type="button"
            data-testid="hub-moon-easter-egg"
            onClick={(e) => {
              e.stopPropagation();
              audioEngine.playSfx('ruleBell');
              setMoonSwayKey((k) => k + 1);
              spawnHeart(82, 10, '⭐');
              spawnHeart(78, 13, '✨');
              spawnHeart(87, 14, '⋆');
            }}
            aria-label="Волшебный месяц"
            style={{right: '6%', top: '3%'}}
            className={`pointer-events-auto absolute z-20 flex h-12 w-12 items-center justify-center rounded-full focus:outline-none ${
              moonSwayKey > 0 ? 'animate-moon-sway' : ''
            }`}
          >
            <span className="h-9 w-9 rounded-full bg-amber-100/15 blur-md absolute" aria-hidden="true" />
            <svg viewBox="0 0 36 36" className="relative h-8 w-8 drop-shadow-[0_0_10px_rgba(254,243,199,0.75)]">
              <path
                d="M22 4 A14 14 0 1 0 31 27 A11 11 0 1 1 22 4 Z"
                fill="#fef3c7"
                opacity="0.92"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Live Campfire Glow, Trails, Stone Circle & Symmetric Benches (fallback SVG scenery only if image missing) */}
      <svg
        viewBox="0 0 400 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <defs>
          <radialGradient id="campfireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity={Math.min(0.56, 0.30 + campfireLevel * 0.05)} />
            <stop offset="48%" stopColor="#7c3aed" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#13112c" stopOpacity="0" />
          </radialGradient>
          {!BG_HUB && (
            <>
              <linearGradient id="auroraRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.04" />
                <stop offset="45%" stopColor="#2dd4bf" stopOpacity="0.22" />
                <stop offset="75%" stopColor="#a78bfa" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#f472b6" stopOpacity="0.04" />
              </linearGradient>
              <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#fef3c7" stopOpacity="0" />
              </radialGradient>
            </>
          )}
        </defs>

        {!BG_HUB && (
          <>
            <path
              d="M-20 74 Q95 36 210 68 T420 50 L420 112 Q280 90 190 115 T-20 98 Z"
              fill="url(#auroraRibbon)"
            />
            <circle cx="332" cy="54" r="40" fill="url(#moonGlow)" />
            <path
              d="M336 34 A18 18 0 1 0 348 64 A14 14 0 1 1 336 34 Z"
              fill="#fef3c7"
              opacity="0.92"
            />
            <path
              d="M0 165 L52 120 L108 150 L165 112 L230 144 L292 108 L350 142 L400 118 L400 230 L0 230 Z"
              fill="#161b40"
              opacity="0.88"
            />
            <path
              d="M0 192 Q70 156 140 184 T280 176 T400 188 L400 270 L0 270 Z"
              fill="#102935"
              opacity="0.92"
            />
            <ellipse cx="200" cy="355" rx="194" ry="228" fill="#123133" opacity="0.88" />
            <ellipse cx="200" cy="342" rx="158" ry="188" fill="#19423f" opacity="0.92" />
            <ellipse cx="200" cy="332" rx="116" ry="136" fill="#215249" opacity="0.85" />
            <ellipse cx="200" cy="330" rx="108" ry="125" fill="none" stroke="#34d399" strokeWidth="1" strokeDasharray="3 14" opacity="0.28" />
          </>
        )}

        {!BG_HUB && (
          <>
            {/* Stepping-stone forest trails connecting landmarks (fallback only) */}
            <path
              d="M200 284 Q142 232 90 184 M200 284 Q258 232 312 184 M200 284 L200 118 M200 292 Q125 385 74 446 M200 292 Q275 385 326 446"
              fill="none"
              stroke="#132d2b"
              strokeWidth="22"
              strokeLinecap="round"
              opacity="0.45"
            />
            <path
              d="M200 284 Q142 232 90 184 M200 284 Q258 232 312 184 M200 284 L200 118 M200 292 Q125 385 74 446 M200 292 Q275 385 326 446"
              fill="none"
              stroke="#6ea898"
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray="1 18"
              opacity="0.72"
            />
          </>
        )}

        {/* Warm campfire glow pool */}
        <circle cx="200" cy="282" r="158" fill="url(#campfireGlow)" />

        {/* Stone circle & moss around campfire (only if illustrated background isn't providing the stone ring) */}
        {!BG_HUB && (
          <>
            <ellipse cx="200" cy="286" rx="48" ry="28" fill="#27323f" opacity="0.72" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const sx = 200 + Math.cos(rad) * 42;
              const sy = 286 + Math.sin(rad) * 22;
              return (
                <ellipse
                  key={deg}
                  cx={sx}
                  cy={sy}
                  rx="8.5"
                  ry="5.5"
                  fill="#64748b"
                  stroke="#1e293b"
                  strokeWidth="1.5"
                />
              );
            })}
          </>
        )}

        {/* Softened log benches under Fawn & Bunny (blended smoothly on illustrated clearing) */}
        <g aria-hidden="true">
          {/* Left bench under Fawn */}
          <g transform="translate(88 342) rotate(14)">
            <ellipse cx="0" cy="11" rx="34" ry="8" fill="#061414" opacity="0.48" />
            <rect x="-22" y="4" width="8" height="8" rx="2.5" fill="#4f2e19" opacity="0.88" />
            <rect x="14" y="4" width="8" height="8" rx="2.5" fill="#4f2e19" opacity="0.88" />
            <rect x="-32" y="-5" width="64" height="13" rx="6.5" fill="#7c4b2c" opacity="0.92" />
            <path d="M-24 -1.5 Q0 -4 24 -1.5" stroke="#b6784b" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.58" />
            <ellipse cx="29" cy="1.5" rx="4.2" ry="5.6" fill="#c79563" opacity="0.9" />
          </g>
          {/* Right bench under Bunny */}
          <g transform="translate(312 342) rotate(-14)">
            <ellipse cx="0" cy="11" rx="34" ry="8" fill="#061414" opacity="0.48" />
            <rect x="-22" y="4" width="8" height="8" rx="2.5" fill="#4f2e19" opacity="0.88" />
            <rect x="14" y="4" width="8" height="8" rx="2.5" fill="#4f2e19" opacity="0.88" />
            <rect x="-32" y="-5" width="64" height="13" rx="6.5" fill="#7c4b2c" opacity="0.92" />
            <path d="M-24 -1.5 Q0 -4 24 -1.5" stroke="#b6784b" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.58" />
            <ellipse cx="-29" cy="1.5" rx="4.2" ry="5.6" fill="#c79563" opacity="0.9" />
          </g>
        </g>

        {!BG_HUB && (
          <>
            <path d="M18 355 Q34 342 48 358 Q30 356 18 355 Z" fill="#10b981" opacity="0.45" />
            <path d="M382 355 Q366 342 352 358 Q370 356 382 355 Z" fill="#10b981" opacity="0.45" />
            <path d="M36 530 Q58 510 78 532 Q54 532 36 530 Z" fill="#10b981" opacity="0.45" />
            <path d="M364 530 Q342 510 322 532 Q346 532 364 530 Z" fill="#10b981" opacity="0.45" />
          </>
        )}
      </svg>

      {/* Fallback pine trees only when illustrated hub background is absent */}
      {!BG_HUB &&
        HUB_TREES.map((t, i) => (
          <div
            key={i}
            style={{left: `${t.x}%`, top: `${t.y}%`, transform: `translate(-50%, -70%) scale(${t.scale})`}}
            className="pointer-events-none absolute opacity-90"
          >
            <svg width="56" height="72" viewBox="0 0 56 72">
              <rect x="24" y="52" width="8" height="16" rx="2" fill="#5c3a21" />
              <polygon points="28,4 9,30 47,30" fill={t.dark ? '#174942' : '#1f5e53'} />
              <polygon points="28,16 6,44 50,44" fill={t.dark ? '#133d37' : '#174b42'} />
              <polygon points="28,28 3,56 53,56" fill={t.dark ? '#0f2f2b' : '#133c35'} />
            </svg>
          </div>
        ))}

      {/* Tap target ring */}
      {tapRing && (
        <div
          key={tapRing.key}
          style={{left: `${tapRing.x}%`, top: `${tapRing.y}%`}}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        >
          <div className="h-9 w-9 rounded-full border-2 border-amber-300/80 animate-ping" />
        </div>
      )}

      {/* Dust puffs under feet */}
      {dusts.map((d) => (
        <div
          key={d.id}
          style={{left: `${d.x}%`, top: `${d.y}%`}}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-amber-100/45 animate-ping"
        />
      ))}

      {/* Clean upper-left Art Studio easel badge (does not overlap Triad bar, Quest Board, or Tent) */}
      <button
        type="button"
        data-testid="hub-art-studio-btn"
        disabled={isFtue}
        tabIndex={isFtue ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation();
          if (isFtue) return;
          if (!artStudioProgress.unlocked) {
            audioEngine.playSfx('tap');
            showToast(getArtStudioLockedMessage(state), 5200);
            return;
          }
          audioEngine.playSfx('pageFlip');
          onNavigate('art-studio');
        }}
        aria-label={
          artStudioProgress.unlocked
            ? 'Творческая Мастерская — раскраски и гитара'
            : `Творческая Мастерская откроется на День 5 (${artStudioProgress.currentDays}/${artStudioProgress.requiredDays})`
        }
        style={{left: '13%', top: '14%'}}
        className={`game-btn absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 rounded-2xl border px-2.5 py-1.5 transition ${
          artStudioProgress.unlocked
            ? 'border-pink-300/55 bg-[#241645]/90 shadow-[0_6px_18px_rgba(244,114,182,0.35)] hover:scale-105 active:scale-95'
            : 'border-indigo-300/30 bg-[#151133]/90 opacity-75 hover:opacity-95'
        } ${lockClass(false)}`}
      >
        <span className="relative text-lg leading-none" aria-hidden="true">
          🎨
          {!artStudioProgress.unlocked && (
            <span className="absolute -right-2 -top-1 text-[10px]">🔒</span>
          )}
        </span>
        <span
          className={`text-[9.5px] font-black whitespace-nowrap leading-none ${
            artStudioProgress.unlocked ? 'text-pink-100' : 'text-amber-200/90'
          }`}
        >
          {artStudioProgress.unlocked ? 'Мастерская' : 'День 5'}
        </span>
      </button>

      {/* 1. ILLUSTRATED QUEST BOARD (new hub-quests.webp sprite + fallback SVG) */}
      <button
        type="button"
        data-testid="hub-quests-board"
        disabled={isFtue && ftueStage !== 'quests'}
        tabIndex={isFtue && ftueStage !== 'quests' ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation();
          if (isFtue && ftueStage !== 'quests') return;
          audioEngine.playSfx('tap');
          walkToAndRun(50, 26, () => onNavigate('quests'));
        }}
        aria-label="Доска Квестов"
        style={{left: '50%', top: '20%'}}
        className={`game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1 transition ${lockClass(
          ftueStage === 'quests'
        )} ${activeRingClass(ftueStage === 'quests')}`}
      >
        <div className="relative group-hover:scale-105 transition-transform">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-3.5 w-[78%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(4,12,18,0.58) 0%, rgba(4,12,18,0.18) 55%, transparent 78%)',
            }}
          />
          {SPRITE_QUESTS ? (
            <img
              src={SPRITE_QUESTS}
              alt=""
              className="relative w-22 h-22 sm:w-24 sm:h-24 object-contain hub-sprite-blend"
            />
          ) : (
            <svg viewBox="0 0 88 74" className="w-20 h-17 drop-shadow-xl" aria-hidden="true">
              <rect x="20" y="54" width="7" height="16" rx="2" fill="#4b2916" stroke="#291509" strokeWidth="1.5" />
              <rect x="61" y="54" width="7" height="16" rx="2" fill="#4b2916" stroke="#291509" strokeWidth="1.5" />
              <rect x="14" y="18" width="60" height="40" rx="5" fill="#7c4728" stroke="#3b1f0e" strokeWidth="2.5" />
              <rect x="19" y="23" width="50" height="30" rx="3" fill="#5c331c" />
              <rect x="23" y="26" width="18" height="22" rx="2" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
              <line x1="26" y1="32" x2="38" y2="32" stroke="#b45309" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="26" y1="37" x2="36" y2="37" stroke="#b45309" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="32" cy="26" r="2" fill="#ef4444" />
              <rect x="45" y="27" width="20" height="19" rx="2" transform="rotate(5 55 36)" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" />
              <polygon points="55,31 56.5,34 60,34.5 57.5,37 58,40 55,38.5 52,40 52.5,37 50,34.5 53.5,34" fill="#f59e0b" />
              <polygon points="44,4 6,20 82,20" fill="#9a3412" stroke="#451a03" strokeWidth="2.2" />
              <polygon points="44,7 14,19 74,19" fill="#c2410c" opacity="0.65" />
              <line x1="76" y1="20" x2="76" y2="28" stroke="#1e293b" strokeWidth="2" />
              <circle cx="76" cy="34" r="9" fill="#fde047" opacity="0.22" />
              <rect x="72" y="28" width="8" height="10" rx="2" fill="#fde047" stroke="#78350f" strokeWidth="1.5" />
            </svg>
          )}
          {(hasUnclaimedQuests || ftueStage === 'quests') && (
            <span className="absolute top-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-black text-white shadow-md animate-bounce">
              !
            </span>
          )}
        </div>
        <span className="-mt-1.5 rounded-lg bg-[#13112c]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200 shadow whitespace-nowrap">
          Доска Квестов
        </span>
      </button>

      {/* 2. ILLUSTRATED STYLE BOUTIQUE (new hub-boutique.webp sprite + fallback SVG) */}
      <button
        type="button"
        data-testid="hub-style-tent"
        disabled={isFtue && ftueStage !== 'wardrobe'}
        tabIndex={isFtue && ftueStage !== 'wardrobe' ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation();
          if (isFtue && ftueStage !== 'wardrobe') return;
          audioEngine.playSfx('tap');
          walkToAndRun(23, 35, () => onNavigate('wardrobe'));
        }}
        aria-label="Домик Стиля — Гардероб"
        style={{left: '21%', top: '32%'}}
        className={`game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 rounded-2xl p-1 transition ${lockClass(
          ftueStage === 'wardrobe'
        )} ${activeRingClass(ftueStage === 'wardrobe')}`}
      >
        <div className="relative group-hover:scale-105 transition-transform">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-3.5 w-[78%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(4,12,18,0.58) 0%, rgba(4,12,18,0.18) 55%, transparent 78%)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full bg-pink-400/20 blur-xl"
          />
          {SPRITE_BOUTIQUE ? (
            <img
              src={SPRITE_BOUTIQUE}
              alt=""
              className="relative w-23 h-23 sm:w-25 sm:h-25 object-contain hub-sprite-blend"
            />
          ) : (
            <svg viewBox="0 0 88 76" className="w-21 h-18 drop-shadow-[0_6px_18px_rgba(244,114,182,0.38)]" aria-hidden="true">
              <line x1="44" y1="3" x2="44" y2="14" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
              <polygon points="44,3 60,7 44,11" fill="#fde047" />
              <rect x="14" y="34" width="60" height="36" rx="4" fill="#311c52" stroke="#f472b6" strokeWidth="2" />
              <rect x="16" y="34" width="12" height="35" fill="#db2777" opacity="0.45" />
              <rect x="60" y="34" width="12" height="35" fill="#db2777" opacity="0.45" />
              <path d="M33 70 L33 48 Q44 38 55 48 L55 70 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
              <circle cx="44" cy="56" r="5" fill="#f472b6" />
              <polygon points="44,11 8,36 80,36" fill="#ec4899" stroke="#831843" strokeWidth="2.2" />
              <polygon points="44,11 24,36 44,36" fill="#fbcfe8" opacity="0.85" />
              <polygon points="44,11 64,36 80,36" fill="#be185d" opacity="0.85" />
              <path d="M10 36 Q18 42 26 36 Q35 42 44 36 Q53 42 62 36 Q70 42 78 36" fill="none" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
              <polygon points="73,16 74.5,19.5 78,20 75.5,22 76,25 73,23.5 70,25 70.5,22 68,20 71.5,19.5" fill="#fde047" />
            </svg>
          )}
          {ftueStage === 'wardrobe' && (
            <span className="absolute top-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-pink-500 text-xs font-black text-white shadow-md animate-bounce">
              🎁
            </span>
          )}
        </div>
        <span className="-mt-1.5 rounded-lg bg-[#13112c]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-pink-200 shadow whitespace-nowrap">
          Домик Стиля
        </span>
      </button>

      {/* 3. ILLUSTRATED CRYSTAL MINE PORTAL (new hub-mine.webp sprite + fallback SVG) */}
      <button
        type="button"
        data-testid="hub-crystal-portal"
        disabled={isFtue && ftueStage !== 'mine'}
        tabIndex={isFtue && ftueStage !== 'mine' ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation();
          if (isFtue && ftueStage !== 'mine') return;
          audioEngine.playSfx('portal');
          walkToAndRun(mathModule.portalPosition.x, mathModule.portalPosition.y + 6, () =>
            onNavigate('expedition-setup')
          );
        }}
        aria-label="Портал Кристальная Шахта — Играть"
        style={{left: `${mathModule.portalPosition.x}%`, top: `${mathModule.portalPosition.y}%`}}
        className={`game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 rounded-2xl p-1 transition ${lockClass(
          ftueStage === 'mine'
        )} ${activeRingClass(ftueStage === 'mine')}`}
      >
        <div className="relative group-hover:scale-105 transition-transform">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-3.5 w-[78%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(4,12,18,0.58) 0%, rgba(4,12,18,0.18) 55%, transparent 78%)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full bg-emerald-400/22 blur-xl"
          />
          {SPRITE_MINE ? (
            <img
              src={SPRITE_MINE}
              alt=""
              className="relative w-24 h-24 sm:w-26 sm:h-26 object-contain hub-sprite-blend"
            />
          ) : (
            <svg viewBox="0 0 88 86" className="w-21 h-20 drop-shadow-[0_0_24px_rgba(52,211,153,0.55)]" aria-hidden="true">
              <defs>
                <linearGradient id="portalVortex" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="50%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
              <rect x="20" y="18" width="48" height="58" rx="14" fill="url(#portalVortex)" />
              <ellipse cx="44" cy="48" rx="16" ry="22" fill="none" stroke="#e0f2fe" strokeWidth="2.5" strokeDasharray="7 5" opacity="0.85" />
              <ellipse cx="44" cy="48" rx="9" ry="13" fill="#a78bfa" opacity="0.55" />
              <rect x="8" y="6" width="72" height="14" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="2" />
              <rect x="8" y="20" width="14" height="56" rx="2" fill="#334155" stroke="#1e293b" strokeWidth="2" />
              <rect x="66" y="20" width="14" height="56" rx="2" fill="#334155" stroke="#1e293b" strokeWidth="2" />
              <line x1="28" y1="6" x2="28" y2="20" stroke="#1e293b" strokeWidth="2" />
              <line x1="60" y1="6" x2="60" y2="20" stroke="#1e293b" strokeWidth="2" />
              <polygon points="44,1 51,10 44,17 37,10" fill="#34d399" stroke="#064e3b" strokeWidth="1.8" />
              <polygon points="15,34 19,40 15,46 11,40" fill="#22d3ee" />
              <polygon points="73,34 77,40 73,46 69,40" fill="#f472b6" />
            </svg>
          )}
          {portalCharges.math.hasFullCharge && (
            <span
              data-testid="hub-charge-badge-math"
              title={`Полных заходов сегодня: ${portalCharges.math.remainingFull}/${portalCharges.math.maxFull}`}
              className="absolute top-0 right-0 flex items-center gap-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-1.5 py-0.5 text-[9.5px] font-black text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.8)]"
            >
              🔥{portalCharges.math.remainingFull}
            </span>
          )}
        </div>
        <span className="-mt-1.5 rounded-lg bg-emerald-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow whitespace-nowrap">
          {mathModule.title}
        </span>
      </button>

      {/* Rescued Forest Animals Sitting Around the Campfire */}
      {campfireSavedAnimals.map((animal) => (
        <button
          key={animal.id}
          type="button"
          data-testid={`saved-animal-${animal.id}`}
          disabled={isFtue}
          tabIndex={isFtue ? -1 : 0}
          onClick={(e) => {
            e.stopPropagation();
            if (isFtue) return;
            audioEngine.playSfx('pet');
            const pos = animal.seatPos || {x: 50, y: 50};
            spawnHeart(pos.x, pos.y - 6, '❤️');
            const pool = [
              ...animal.quotes,
              pickNextCompliment(),
            ];
            const phrase = pool[Math.floor(Math.random() * pool.length)];
            showToast(`${animal.name}: «${phrase}»`, 5200, animal);
          }}
          aria-label={`${animal.name} у костра`}
          style={{left: `${animal.seatPos?.x ?? 50}%`, top: `${animal.seatPos?.y ?? 50}%`}}
          className={`game-btn absolute z-[26] -translate-x-1/2 -translate-y-1/2 rounded-full p-0.5 hover:scale-110 active:scale-95 transition ${lockClass(
            false
          )}`}
        >
          <PetSprite petId={animal.petId} className="w-9 h-9 sm:w-10 sm:h-10 drop-shadow-md" />
        </button>
      ))}

      {/* Enlarged Center Campfire: Opens Campfire 99 Nights Modal + Upgrade */}
      <button
        type="button"
        data-testid="hub-campfire-btn"
        disabled={isFtue}
        tabIndex={isFtue ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation();
          if (isFtue) return;
          audioEngine.playSfx('diamond');
          spawnHeart(50, 38, '🔥');
          walkToAndRun(50, 56, () => {
            onOpenCampfireModal();
          });
        }}
        aria-label="Костёр 99 Ночей — нажми для улучшений и дров"
        style={{left: '50%', top: '45%'}}
        className={`game-btn absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1 transition ${lockClass(
          false
        )}`}
      >
        <div className="relative flex h-24 w-28 items-center justify-center">
          <div className="pointer-events-none absolute inset-0 rounded-full bg-orange-500/35 blur-lg animate-pulse" />
          {!isFtue && hasCampfireBadge && (
            <span
              data-testid="hub-campfire-badge"
              aria-label="Новые награды или улучшение у Костра"
              className="absolute right-2 top-1 z-30 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#13112c] bg-rose-500 text-[10px] font-black text-white shadow-[0_0_10px_rgba(244,63,94,0.85)] animate-bounce"
            >
              !
            </span>
          )}
          {/* Rising sparks */}
          <span
            style={{left: '36%', bottom: '45%', animationDelay: '0s'}}
            className="animate-spark-rise pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047]"
          />
          <span
            style={{left: '58%', bottom: '48%', animationDelay: '0.6s'}}
            className="animate-spark-rise pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-orange-300 shadow-[0_0_6px_#fb923c]"
          />
          <span
            style={{left: '48%', bottom: '52%', animationDelay: '1.2s'}}
            className="animate-spark-rise pointer-events-none absolute h-1 w-1 rounded-full bg-yellow-200"
          />

          <svg viewBox="0 0 92 84" className="w-24 h-22 overflow-visible group-hover:scale-105 transition-transform">
            <rect x="18" y="56" width="56" height="11" rx="5.5" transform="rotate(-12 46 61)" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
            <rect x="18" y="56" width="56" height="11" rx="5.5" transform="rotate(12 46 61)" fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
            <g className="animate-flame">
              <path d="M46 6 C68 28 66 54 46 58 C26 54 24 28 46 6 Z" fill="#f97316" />
              <path d="M46 20 C60 34 58 51 46 56 C34 51 32 34 46 20 Z" fill="#fde047" />
              <path d="M46 33 C52 40 51 50 46 53 C41 50 40 40 46 33 Z" fill="#fef9c3" />
            </g>
          </svg>
        </div>
        <div className="-mt-2 flex items-center gap-1 rounded-xl bg-[#13112c]/95 border border-amber-400/45 px-2.5 py-0.5 shadow-lg">
          <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="text-[11px] font-extrabold text-amber-200 tabular-nums whitespace-nowrap">
            Костёр Ур.{campfireLevel} · {state.nightsSurvived}/99
          </span>
        </div>
        <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-slate-900/90">
          <div
            className="h-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all"
            style={{width: `${Math.min(100, state.campfireWarmth)}%`}}
          />
        </div>
      </button>

      {/* Interactive Seasonal Mini Christmas Tree beside Campfire */}
      {isNewYear && (
        <button
          key={`tree-${treeShakeKey}`}
          type="button"
          data-testid="hub-ny-tree-easter-egg"
          disabled={isFtue}
          onClick={(e) => {
            e.stopPropagation();
            if (isFtue) return;
            audioEngine.playSfx('creatureChime');
            setTreeShakeKey((k) => k + 1);
            spawnHeart(66, 38, '❄️');
            spawnHeart(70, 40, '✨');
            spawnHeart(63, 42, '❄️');
          }}
          style={{left: '67%', top: '46%'}}
          aria-label="Новогодняя ёлочка — нажми для снежинок!"
          className={`game-btn absolute z-20 -translate-x-1/2 -translate-y-1/2 focus:outline-none ${
            treeShakeKey > 0 ? 'animate-tree-shake' : ''
          }`}
        >
          <MiniChristmasTree className="w-13 h-17 sm:w-16 sm:h-20" />
        </button>
      )}

      {/* Tidy Right-Side Round Mini-Buttons (New Year Gift & Birthday Cake) */}
      {!isFtue && ((showNewYearGift && onOpenNewYearGift) || (showBirthdayGift && onOpenBirthdayGift)) && (
        <div className="absolute right-2.5 top-[10.5%] z-30 flex flex-col items-end gap-2">
          {showNewYearGift && onOpenNewYearGift && (
            <button
              type="button"
              data-testid="hub-new-year-gift-btn"
              onClick={(e) => {
                e.stopPropagation();
                audioEngine.playSfx('diamond');
                onOpenNewYearGift();
              }}
              aria-label="Новогодний подарок — нажми, чтобы открыть!"
              className="game-btn flex flex-col items-center gap-0.5 rounded-2xl border border-amber-300/65 bg-[#2a153a]/92 px-2.5 py-1.5 shadow-[0_6px_18px_rgba(244,63,94,0.4)] hover:scale-105 active:scale-95 transition"
            >
              <span className="text-lg leading-none animate-bounce" aria-hidden="true">
                🎁
              </span>
              <span className="text-[9.5px] font-black text-amber-200 whitespace-nowrap leading-none">
                Подарок
              </span>
            </button>
          )}
          {showBirthdayGift && onOpenBirthdayGift && (
            <button
              type="button"
              data-testid="hub-birthday-btn"
              onClick={(e) => {
                e.stopPropagation();
                audioEngine.playSfx('victory');
                onOpenBirthdayGift();
              }}
              aria-label="Праздничный торт — День рождения!"
              className="game-btn flex flex-col items-center gap-0.5 rounded-2xl border border-pink-300/70 bg-[#2d1646]/92 px-2.5 py-1.5 shadow-[0_6px_18px_rgba(244,114,182,0.45)] hover:scale-105 active:scale-95 transition"
            >
              <span className="text-lg leading-none animate-pulse" aria-hidden="true">
                🎂
              </span>
              <span className="text-[9.5px] font-black text-pink-100 whitespace-nowrap leading-none">
                Торт
              </span>
            </button>
          )}
        </div>
      )}

      {/* 4. ILLUSTRATED WORD TOWER (new hub-tower.webp sprite + fallback SVG) */}
      <button
        type="button"
        data-testid="hub-word-tower"
        disabled={isFtue}
        tabIndex={isFtue ? -1 : 0}
        onClick={(e) => {
          e.stopPropagation();
          if (isFtue) return;
          audioEngine.playSfx('portal');
          walkToAndRun(wordTowerModule.portalPosition.x + 2, wordTowerModule.portalPosition.y - 6, () =>
            onNavigate('word-tower')
          );
        }}
        aria-label="Башня Слов — Играть"
        style={{
          left: `${Math.max(22, wordTowerModule.portalPosition.x)}%`,
          top: `${wordTowerModule.portalPosition.y}%`,
        }}
        className={`game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1 z-20 transition ${lockClass(
          false
        )}`}
      >
        <div className="relative group-hover:scale-105 transition-transform">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-3.5 w-[78%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(4,12,18,0.58) 0%, rgba(4,12,18,0.18) 55%, transparent 78%)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full bg-amber-300/20 blur-xl"
          />
          {SPRITE_TOWER ? (
            <img
              src={SPRITE_TOWER}
              alt=""
              className="relative w-24 h-26 sm:w-28 sm:h-28 object-contain hub-sprite-blend"
            />
          ) : (
            <svg
              viewBox="0 0 88 94"
              className="w-20 h-22 drop-shadow-[0_0_20px_rgba(245,158,11,0.48)]"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="wtHubGlow" cx="50%" cy="55%" r="50%">
                  <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="44" cy="54" r="38" fill="url(#wtHubGlow)" />
              <rect x="24" y="32" width="40" height="52" rx="4" fill="#eab88c" stroke="#581c87" strokeWidth="2.2" />
              <rect x="25" y="33" width="12" height="50" fill="#f7d5b2" opacity="0.55" />
              <rect x="20" y="30" width="48" height="6" rx="2" fill="#c48a62" stroke="#581c87" strokeWidth="1.8" />
              <polygon points="44,4 16,32 72,32" fill="#7c3aed" stroke="#3b0764" strokeWidth="2.4" strokeLinejoin="round" />
              <polygon points="44,8 26,30 44,30" fill="#a78bfa" opacity="0.6" />
              <path d="M27 23 Q44 19 61 23" fill="none" stroke="#fde68a" strokeWidth="1.6" opacity="0.7" />
              <circle cx="44" cy="4" r="3.5" fill="#fde047" stroke="#78350f" strokeWidth="1.2" />
              <path d="M31 53 L31 44 A4 4 0 0 1 39 44 L39 53 Z" fill="#fef08a" stroke="#78350f" strokeWidth="1.5" />
              <path d="M49 53 L49 44 A4 4 0 0 1 57 44 L57 53 Z" fill="#fef08a" stroke="#78350f" strokeWidth="1.5" />
              <path d="M36 84 L36 68 A8 8 0 0 1 52 68 L52 84 Z" fill="#fde047" stroke="#78350f" strokeWidth="1.8" />
              <circle cx="44" cy="72" r="2.2" fill="#92400e" />
              <circle cx="63" cy="25" r="5" fill="#fef3c7" stroke="#581c87" strokeWidth="1.2" />
              <circle cx="61.5" cy="24" r="1.2" fill="#312e81" />
              <circle cx="64.5" cy="24" r="1.2" fill="#312e81" />
            </svg>
          )}
          {portalCharges.word.hasFullCharge && (
            <span
              data-testid="hub-charge-badge-word"
              title={`Полных этажей сегодня: ${portalCharges.word.remainingFull}/${portalCharges.word.maxFull}`}
              className="absolute top-0 right-0 flex items-center gap-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-1.5 py-0.5 text-[9.5px] font-black text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.8)]"
            >
              🔥{portalCharges.word.remainingFull}
            </span>
          )}
        </div>
        <span className="-mt-1.5 rounded-lg bg-gradient-to-r from-amber-300 to-violet-300 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow whitespace-nowrap">
          {wordTowerModule.title}
        </span>
      </button>

      {/* 4b. ILLUSTRATED AQUA-SLIDE & ROPE-PARK PORTAL (new hub-aqua.webp sprite + fallback SVG) */}
      {focusModule && focusModule.status === 'ready' && (
        <button
          type="button"
          data-testid="hub-focus-labyrinth"
          disabled={isFtue}
          tabIndex={isFtue ? -1 : 0}
          onClick={(e) => {
            e.stopPropagation();
            if (isFtue) return;
            audioEngine.playSfx('splash');
            walkToAndRun(
              Math.min(76, focusModule.portalPosition.x) - 2,
              focusModule.portalPosition.y - 6,
              () => onNavigate('focus-labyrinth')
            );
          }}
          aria-label="Парк Приключений — Аква-Трасса и Верёвочный Парк"
          style={{
            left: `${Math.min(76, focusModule.portalPosition.x)}%`,
            top: `${focusModule.portalPosition.y}%`,
          }}
          className={`game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded-2xl p-1 z-20 transition ${lockClass(
            false
          )}`}
        >
          <div className="relative group-hover:scale-105 transition-transform">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-3.5 w-[78%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(4,12,18,0.58) 0%, rgba(4,12,18,0.18) 55%, transparent 78%)',
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-full bg-sky-400/22 blur-xl"
            />
            {SPRITE_AQUA ? (
              <img
                src={SPRITE_AQUA}
                alt=""
                className="relative w-24 h-24 sm:w-26 sm:h-26 object-contain hub-sprite-blend"
              />
            ) : (
              <HubAquaParkPortalSvg />
            )}
            {portalCharges.focus.hasFullCharge && (
              <span
                data-testid="hub-charge-badge-focus"
                title={`Полных заездов сегодня: ${portalCharges.focus.remainingFull}/${portalCharges.focus.maxFull}`}
                className="absolute top-0 right-0 flex items-center gap-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-1.5 py-0.5 text-[9.5px] font-black text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.8)]"
              >
                🔥{portalCharges.focus.remainingFull}
              </span>
            )}
          </div>
          <span className="-mt-1.5 rounded-lg bg-gradient-to-r from-sky-300 via-teal-300 to-emerald-300 px-2.5 py-0.5 text-[10.5px] font-black text-slate-950 shadow whitespace-nowrap">
            {focusModule.title}
          </span>
        </button>
      )}

      {/* 5. ILLUSTRATED IVY RUNE ARCHES FOR LOCKED PORTALS */}
      {lockedModules.map((mod) => (
        <button
          key={mod.id}
          type="button"
          disabled={isFtue}
          tabIndex={isFtue ? -1 : 0}
          onClick={(e) => {
            e.stopPropagation();
            if (isFtue) return;
            audioEngine.playSfx('tap');
            walkToAndRun(mod.portalPosition.x, mod.portalPosition.y - 4, () => {
              showToast(`${mod.title}: скоро откроется в следующем обновлении!`);
            });
          }}
          aria-label={`${mod.title} — скоро откроется`}
          style={{
            left: `${Math.min(73, mod.portalPosition.x)}%`,
            top: `${mod.portalPosition.y}%`,
          }}
          className={`game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center opacity-90 hover:opacity-100 transition group ${lockClass(
            false
          )}`}
        >
          <div className="relative group-hover:scale-105 transition-transform">
            <svg viewBox="0 0 76 72" className="w-17 h-16 drop-shadow-lg" aria-hidden="true">
              {/* Stone Rune Arch */}
              <path d="M12 64 L12 30 A26 26 0 0 1 64 30 L64 64 Z" fill="#1e1b4b" stroke="#475569" strokeWidth="3" />
              <path d="M20 64 L20 33 A18 18 0 0 1 56 33 L56 64 Z" fill="#164e63" opacity="0.7" />
              {/* Ivy vines */}
              <path d="M10 34 Q18 22 30 14 Q22 28 14 44" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
              <circle cx="22" cy="18" r="2.5" fill="#4ade80" />
              <circle cx="56" cy="24" r="2.5" fill="#4ade80" />
              {/* Carved glowing rune */}
              <polygon points="38,24 44,32 38,40 32,32" fill="none" stroke="#38bdf8" strokeWidth="1.8" opacity="0.65" />
              {/* Golden Padlock */}
              <path d="M32 45 V40 A6 6 0 0 1 44 40 V45" fill="none" stroke="#fbbf24" strokeWidth="3" />
              <rect x="29" y="44" width="18" height="14" rx="4" fill="#fbbf24" stroke="#92400e" strokeWidth="1.8" />
              <circle cx="38" cy="51" r="2.2" fill="#451a03" />
            </svg>
          </div>
          <span className="-mt-1 rounded-lg bg-[#13112c]/90 px-1.5 py-0.5 text-[9.5px] font-bold text-indigo-200 whitespace-nowrap">
            {mod.title} · Скоро
          </span>
        </button>
      ))}

      {/* Active Equipped Pet trailing behind Arina (with soft grass contact shadow) */}
      <div
        ref={petDomRef}
        data-testid="hub-active-pet"
        style={{left: '40%', top: '80%', transform: 'translate(-50%, -70%)'}}
        className="absolute z-20"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 h-2.5 w-9 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(4,12,18,0.52) 0%, rgba(4,12,18,0.16) 60%, transparent 80%)',
          }}
        />
        <button
          type="button"
          disabled={isFtue}
          tabIndex={isFtue ? -1 : 0}
          onClick={(e) => {
            e.stopPropagation();
            if (isFtue) return;
            audioEngine.playSfx('pet');
            const pos = simRef.current.petPos;
            spawnHeart(pos.x, pos.y - 6, '💛');
            if (onOpenPetCare) {
              onOpenPetCare();
            } else {
              const pet = getItemById(state.avatar.pet);
              if (pet) {
                showToast(`${pet.name}: ${pet.petBonus || pet.description}`);
              }
            }
          }}
          aria-label="Забота о питомце"
          className={`game-btn relative p-1 rounded-full active:scale-110 transition ${lockClass(false)}`}
        >
          <PetSprite petId={state.avatar.pet} className="w-11 h-11 drop-shadow-lg" />
          {isNewYear && (
            <MiniSantaHat className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-6 h-5" />
          )}
        </button>
      </div>

      {/* Player Avatar (Arina with soft grass contact shadow) */}
      <div
        ref={playerDomRef}
        data-testid="hub-player-avatar"
        style={{left: '50%', top: '77%', transform: 'translate(-50%, -82%)'}}
        className="pointer-events-none absolute z-30"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 h-3.5 w-14 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(4,12,18,0.58) 0%, rgba(4,12,18,0.18) 60%, transparent 80%)',
          }}
        />
        <div style={{transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)'}}>
          <ArinaAvatar
            avatar={state.avatar}
            showPet={false}
            animated={!isMoving}
            className="relative w-20 h-22 drop-shadow-xl"
          />
        </div>
      </div>

      {/* Floating hearts */}
      {hearts.map((h) => (
        <div
          key={h.id}
          style={{left: `${h.x}%`, top: `${h.y}%`}}
          className="pointer-events-none absolute z-40 -translate-x-1/2 animate-float-damage text-sm font-black text-amber-200 drop-shadow"
        >
          {h.text}
        </div>
      ))}

      {/* Floating virtual joystick (when dragging) */}
      {joystickVisual && (
        <div
          style={{left: joystickVisual.ox, top: joystickVisual.oy}}
          className="pointer-events-none fixed z-40 -translate-x-1/2 -translate-y-1/2 h-24 w-24 rounded-full border-2 border-white/25 bg-indigo-950/35"
        >
          <div
            style={{
              transform: `translate(${joystickVisual.kx}px, ${joystickVisual.ky}px)`,
            }}
            className="absolute left-1/2 top-1/2 -ml-5 -mt-5 h-10 w-10 rounded-full bg-amber-300/75 shadow-lg"
          />
        </div>
      )}

      {/* Seasonal gentle snowfall & top warm garland (pointer-events-none) */}
      {isNewYear && (
        <>
          <SnowfallOverlay intensity="light" className="absolute inset-0 z-30" />
          <WarmGarland className="absolute top-0 left-0 right-0 z-30 opacity-95" />
        </>
      )}

      {/* Compact Top Bar: Triad of the Day (3 worlds + Big Chest) OR FTUE Step Hint + Optional Toast */}
      <div className="pointer-events-none absolute top-1.5 left-0 right-0 z-40 flex flex-col items-center gap-1 px-2">
        {isFtue ? (
          <div
            data-testid="ftue-hub-banner"
            className="pointer-events-auto max-w-sm rounded-2xl border-2 border-amber-300/80 bg-[#151136]/95 px-3.5 py-1.5 text-center shadow-[0_6px_22px_rgba(251,191,36,0.35)]"
          >
            <span className="text-[11px] font-black text-amber-200 leading-snug">
              {ftueStage === 'mine' && '✨ Жми на Кристальную Шахту — твой первый поход!'}
              {ftueStage === 'quests' && '🏆 Ура, победа! Забери первую награду на Доске Квестов!'}
              {ftueStage === 'wardrobe' && '👗 Загляни в Домик Стиля — примерь подарок!'}
            </span>
          </div>
        ) : warnBannerText ? (
          <div
            data-testid="hub-priority-warn-banner"
            className="pointer-events-auto max-w-xs rounded-full border border-amber-300/55 bg-[#2a1d10]/92 px-3 py-1 text-center text-[10.5px] font-black text-amber-100 shadow-lg backdrop-blur-sm"
          >
            {warnBannerText}
          </div>
        ) : !dailySynergy.bonusClaimed ? (
          <button
            type="button"
            data-testid="hub-daily-triad-pill"
            onClick={(e) => {
              e.stopPropagation();
              audioEngine.playSfx('tap');
              const doneCount =
                (dailySynergy.mathDone ? 1 : 0) +
                (dailySynergy.wordDone ? 1 : 0) +
                (dailySynergy.focusDone ? 1 : 0);
              showToast(
                `Тройной Сундук Дня (${doneCount}/3): сыграй в Шахты, Башню и Парк Приключений сегодня → +${DAILY_SYNERGY_REWARD.diamonds} 💎, +${DAILY_SYNERGY_REWARD.wood} 🪵 и самоцвет!`,
                4500
              );
            }}
            aria-label="Тройной Сундук Дня — 3 игры"
            className="pointer-events-auto game-btn flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-[#13112c]/88 px-2.5 py-1 shadow-lg backdrop-blur-sm hover:border-amber-200/75 active:scale-95 transition"
          >
            {(
              [
                {id: 'math', icon: '⚔️', done: dailySynergy.mathDone, label: 'Шахты'},
                {id: 'word', icon: '🗼', done: dailySynergy.wordDone, label: 'Башня'},
                {id: 'focus', icon: '🎢', done: dailySynergy.focusDone, label: 'Парк'},
              ] as const
            ).map((item) => (
              <span
                key={item.id}
                title={`${item.label}: ${item.done ? 'пройдено' : 'ждёт тебя'}`}
                className={`relative flex h-5.5 w-5.5 items-center justify-center rounded-full text-[11px] border transition ${
                  item.done
                    ? 'border-emerald-300 bg-emerald-400/25 shadow-[0_0_8px_rgba(52,211,153,0.55)]'
                    : 'border-white/20 bg-white/8 opacity-75'
                }`}
              >
                <span>{item.icon}</span>
                {item.done && (
                  <Check className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 text-slate-950 p-0.5" />
                )}
              </span>
            ))}
            <span className="h-3.5 w-[1px] bg-white/15" aria-hidden="true" />
            <span className="text-[10.5px] font-black whitespace-nowrap text-amber-200">
              🎁 Сундук дня
            </span>
          </button>
        ) : null}

        {toastMsg ? (
          <div
            data-testid="hub-toast-msg"
            className="pointer-events-auto max-w-md rounded-2xl border border-amber-300/50 bg-[#13112c]/95 px-3.5 py-2 text-xs font-extrabold text-amber-100 shadow-2xl text-center flex flex-col items-center gap-1.5"
          >
            <span>{toastMsg}</span>
            {toastFriend && (
              <button
                type="button"
                data-testid="hub-read-friend-story-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  audioEngine.playSfx('tap');
                  setStoryFriend(toastFriend);
                }}
                className="game-btn rounded-xl bg-amber-400 px-3 py-1 text-[11px] font-black text-slate-950 hover:bg-amber-300"
              >
                Читать историю ✨
              </button>
            )}
          </div>
        ) : !isFtue && showHubHint ? (
          <div
            data-testid="hub-hint-strip"
            className="rounded-full border border-indigo-300/25 bg-[#13112c]/82 px-3 py-0.5 text-[10px] font-bold text-indigo-100/90 text-center shadow-md transition-opacity duration-300"
          >
            Тапни по поляне, костру, зверькам или порталу!
          </div>
        ) : null}
      </div>

      {storyFriend && (
        <FriendStoryModal
          friend={storyFriend}
          onClose={() => setStoryFriend(null)}
        />
      )}
    </div>
  );
};
