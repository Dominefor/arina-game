import React, {useEffect, useRef, useState} from 'react';
import {Flame} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {SAVED_ANIMALS_INFO} from '../../data/campfireProgress';
import {pickNextCompliment} from '../../data/compliments';
import {getItemById} from '../../data/wardrobeCatalog';
import {GAME_MODULES} from '../../games/registry';
import type {PlayerState, ScreenId} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../avatar/ArinaAvatar';

interface CampHubProps {
  state: PlayerState;
  hasUnclaimedQuests: boolean;
  onNavigate: (screen: ScreenId) => void;
  onOpenCampfireModal: () => void;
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

const GLOW_MUSHROOMS = [
  {x: 24, y: 44, color: '#34d399'},
  {x: 76, y: 45, color: '#a78bfa'},
  {x: 35, y: 78, color: '#38bdf8'},
  {x: 65, y: 77, color: '#f472b6'},
  {x: 14, y: 64, color: '#fde047'},
  {x: 86, y: 64, color: '#2dd4bf'},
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
  onNavigate,
  onOpenCampfireModal,
}) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const playerDomRef = useRef<HTMLDivElement | null>(null);
  const petDomRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Mutable 60Hz simulation state (never forces 60Hz React re-renders)
  const simRef = useRef({
    pos: {x: 50, y: 71} as Vec2,
    petPos: {x: 41, y: 74} as Vec2,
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
  const [facingLeft, setFacingLeft] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const dragPointerId = useRef<number | null>(null);
  const pointerDownScreen = useRef<{x: number; y: number; time: number} | null>(null);

  const showToast = (msg: string, durationMs = 3400) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, durationMs);
  };

  const spawnHeart = (x: number, y: number, text = '❤️') => {
    const id = Date.now() + Math.random();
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
          const dId = now + Math.random();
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
  const lockedModules = GAME_MODULES.filter((m) => m.status === 'coming_soon');
  const campfireLevel = Math.max(1, state.campfireLevel ?? 1);
  const campfireSavedAnimals = SAVED_ANIMALS_INFO.filter((a) =>
    state.savedAnimals.includes(a.id)
  );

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
      {/* Twinkling starfield + floating fireflies */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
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
        {FIREFLIES.map((f, idx) => (
          <div
            key={`ff-${idx}`}
            style={{left: f.l, top: f.t, animationDelay: f.d}}
            className="animate-float-slow absolute h-2 w-2 rounded-full bg-amber-300/80 shadow-[0_0_12px_#fde047]"
          />
        ))}
      </div>

      {/* Rich Layered Forest & Clearing SVG Backdrop */}
      <svg
        viewBox="0 0 400 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <defs>
          <radialGradient id="campfireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity={Math.min(0.62, 0.36 + campfireLevel * 0.05)} />
            <stop offset="48%" stopColor="#7c3aed" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#13112c" stopOpacity="0" />
          </radialGradient>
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
        </defs>

        {/* Soft Northern Lights ribbon */}
        <path
          d="M-20 74 Q95 36 210 68 T420 50 L420 112 Q280 90 190 115 T-20 98 Z"
          fill="url(#auroraRibbon)"
        />

        {/* Crescent Moon in upper right */}
        <circle cx="332" cy="54" r="40" fill="url(#moonGlow)" />
        <path
          d="M336 34 A18 18 0 1 0 348 64 A14 14 0 1 1 336 34 Z"
          fill="#fef3c7"
          opacity="0.92"
        />

        {/* Distant Misty Mountain & Forest Ridge */}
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

        {/* Outer Meadow Clearing */}
        <ellipse cx="200" cy="355" rx="194" ry="228" fill="#123133" opacity="0.88" />
        <ellipse cx="200" cy="342" rx="158" ry="188" fill="#19423f" opacity="0.92" />
        <ellipse cx="200" cy="332" rx="116" ry="136" fill="#215249" opacity="0.85" />

        {/* Subtle grass blades & clover rings */}
        <ellipse cx="200" cy="330" rx="108" ry="125" fill="none" stroke="#34d399" strokeWidth="1" strokeDasharray="3 14" opacity="0.28" />

        {/* Stepping-stone forest trails connecting landmarks */}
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
          stroke="#4b7b6e"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="1 18"
          opacity="0.72"
        />

        {/* Warm campfire glow pool */}
        <circle cx="200" cy="282" r="158" fill="url(#campfireGlow)" />

        {/* Stone circle & moss around campfire */}
        <ellipse cx="200" cy="286" rx="48" ry="28" fill="#27323f" opacity="0.75" />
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

        {/* Cozy wooden logs & resting bench near campfire */}
        <rect x="82" y="320" width="44" height="10" rx="5" transform="rotate(-14 104 325)" fill="#6b3e22" stroke="#3b1f0e" strokeWidth="1.5" />
        <rect x="274" y="322" width="42" height="10" rx="5" transform="rotate(14 295 327)" fill="#6b3e22" stroke="#3b1f0e" strokeWidth="1.5" />

        {/* Decorative forest ferns around edges */}
        <path d="M18 355 Q34 342 48 358 Q30 356 18 355 Z" fill="#10b981" opacity="0.45" />
        <path d="M382 355 Q366 342 352 358 Q370 356 382 355 Z" fill="#10b981" opacity="0.45" />
        <path d="M36 530 Q58 510 78 532 Q54 532 36 530 Z" fill="#10b981" opacity="0.45" />
        <path d="M364 530 Q342 510 322 532 Q346 532 364 530 Z" fill="#10b981" opacity="0.45" />
      </svg>

      {/* Layered pine trees around the perimeter */}
      {HUB_TREES.map((t, i) => (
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

      {/* Glowing forest mushrooms */}
      {GLOW_MUSHROOMS.map((m, i) => (
        <div
          key={i}
          style={{left: `${m.x}%`, top: `${m.y}%`}}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        >
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill={m.color} opacity="0.2" />
            <rect x="10" y="13" width="4" height="8" rx="2" fill="#fef3c7" />
            <path d="M4 14 C4 6 20 6 20 14 Z" fill={m.color} />
            <circle cx="9" cy="10" r="1.5" fill="#fff" opacity="0.85" />
            <circle cx="15" cy="11" r="1.2" fill="#fff" opacity="0.85" />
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

      {/* 1. ILLUSTRATED QUEST BOARD: Wooden Roof, Pinned Scrolls & Hanging Lantern */}
      <button
        type="button"
        data-testid="hub-quests-board"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('tap');
          walkToAndRun(50, 25, () => onNavigate('quests'));
        }}
        aria-label="Доска Квестов"
        style={{left: '50%', top: '18%'}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1"
      >
        <div className="relative group-hover:scale-105 transition-transform">
          <svg viewBox="0 0 88 74" className="w-20 h-17 drop-shadow-xl" aria-hidden="true">
            {/* Wooden posts */}
            <rect x="20" y="54" width="7" height="16" rx="2" fill="#4b2916" stroke="#291509" strokeWidth="1.5" />
            <rect x="61" y="54" width="7" height="16" rx="2" fill="#4b2916" stroke="#291509" strokeWidth="1.5" />
            {/* Board frame */}
            <rect x="14" y="18" width="60" height="40" rx="5" fill="#7c4728" stroke="#3b1f0e" strokeWidth="2.5" />
            <rect x="19" y="23" width="50" height="30" rx="3" fill="#5c331c" />
            {/* Pinned scrolls & notices */}
            <rect x="23" y="26" width="18" height="22" rx="2" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
            <line x1="26" y1="32" x2="38" y2="32" stroke="#b45309" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="26" y1="37" x2="36" y2="37" stroke="#b45309" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="32" cy="26" r="2" fill="#ef4444" />
            <rect x="45" y="27" width="20" height="19" rx="2" transform="rotate(5 55 36)" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" />
            <polygon points="55,31 56.5,34 60,34.5 57.5,37 58,40 55,38.5 52,40 52.5,37 50,34.5 53.5,34" fill="#f59e0b" />
            {/* Pitched Shingle Roof */}
            <polygon points="44,4 6,20 82,20" fill="#9a3412" stroke="#451a03" strokeWidth="2.2" />
            <polygon points="44,7 14,19 74,19" fill="#c2410c" opacity="0.65" />
            {/* Hanging Lantern on side */}
            <line x1="76" y1="20" x2="76" y2="28" stroke="#1e293b" strokeWidth="2" />
            <circle cx="76" cy="34" r="9" fill="#fde047" opacity="0.22" />
            <rect x="72" y="28" width="8" height="10" rx="2" fill="#fde047" stroke="#78350f" strokeWidth="1.5" />
          </svg>
          {hasUnclaimedQuests && (
            <span className="absolute -top-1 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-black text-white shadow-md animate-bounce">
              !
            </span>
          )}
        </div>
        <span className="-mt-1 rounded-lg bg-[#13112c]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200 shadow whitespace-nowrap">
          Доска Квестов
        </span>
      </button>

      {/* 2. ILLUSTRATED STYLE BOUTIQUE: Striped Tent with Pennant & Warm Doorway */}
      <button
        type="button"
        data-testid="hub-style-tent"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('tap');
          walkToAndRun(23, 35, () => onNavigate('wardrobe'));
        }}
        aria-label="Домик Стиля — Гардероб"
        style={{left: '21%', top: '31%'}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 rounded-2xl p-1"
      >
        <div className="relative group-hover:scale-105 transition-transform">
          <svg viewBox="0 0 88 76" className="w-21 h-18 drop-shadow-[0_6px_18px_rgba(244,114,182,0.38)]" aria-hidden="true">
            {/* Pennant Pole */}
            <line x1="44" y1="3" x2="44" y2="14" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="44,3 60,7 44,11" fill="#fde047" />
            {/* Tent Body */}
            <rect x="14" y="34" width="60" height="36" rx="4" fill="#311c52" stroke="#f472b6" strokeWidth="2" />
            <rect x="16" y="34" width="12" height="35" fill="#db2777" opacity="0.45" />
            <rect x="60" y="34" width="12" height="35" fill="#db2777" opacity="0.45" />
            {/* Warm glowing doorway */}
            <path d="M33 70 L33 48 Q44 38 55 48 L55 70 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="44" cy="56" r="5" fill="#f472b6" />
            {/* Striped Boutique Roof */}
            <polygon points="44,11 8,36 80,36" fill="#ec4899" stroke="#831843" strokeWidth="2.2" />
            <polygon points="44,11 24,36 44,36" fill="#fbcfe8" opacity="0.85" />
            <polygon points="44,11 64,36 80,36" fill="#be185d" opacity="0.85" />
            {/* Scalloped awning edge */}
            <path d="M10 36 Q18 42 26 36 Q35 42 44 36 Q53 42 62 36 Q70 42 78 36" fill="none" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
            {/* Sparkle star */}
            <polygon points="73,16 74.5,19.5 78,20 75.5,22 76,25 73,23.5 70,25 70.5,22 68,20 71.5,19.5" fill="#fde047" />
          </svg>
        </div>
        <span className="-mt-1 rounded-lg bg-[#13112c]/90 px-2.5 py-0.5 text-[11px] font-extrabold text-pink-200 shadow whitespace-nowrap">
          Домик Стиля
        </span>
      </button>

      {/* 3. ILLUSTRATED CRYSTAL MINE PORTAL: Minecraft-Style Stone Arch + Glowing Vortex */}
      <button
        type="button"
        data-testid="hub-crystal-portal"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('portal');
          walkToAndRun(mathModule.portalPosition.x, mathModule.portalPosition.y + 6, () =>
            onNavigate('expedition-setup')
          );
        }}
        aria-label="Портал Кристальная Шахта — Играть"
        style={{left: `${mathModule.portalPosition.x}%`, top: `${mathModule.portalPosition.y}%`}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 rounded-2xl p-1"
      >
        <div className="relative group-hover:scale-105 transition-transform">
          <svg viewBox="0 0 88 86" className="w-21 h-20 drop-shadow-[0_0_24px_rgba(52,211,153,0.55)]" aria-hidden="true">
            <defs>
              <linearGradient id="portalVortex" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="50%" stopColor="#2dd4bf" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            {/* Glowing swirling vortex inside arch */}
            <rect x="20" y="18" width="48" height="58" rx="14" fill="url(#portalVortex)" />
            <ellipse cx="44" cy="48" rx="16" ry="22" fill="none" stroke="#e0f2fe" strokeWidth="2.5" strokeDasharray="7 5" opacity="0.85" />
            <ellipse cx="44" cy="48" rx="9" ry="13" fill="#a78bfa" opacity="0.55" />
            {/* Blocky Stone Portal Blocks */}
            <rect x="8" y="6" width="72" height="14" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="2" />
            <rect x="8" y="20" width="14" height="56" rx="2" fill="#334155" stroke="#1e293b" strokeWidth="2" />
            <rect x="66" y="20" width="14" height="56" rx="2" fill="#334155" stroke="#1e293b" strokeWidth="2" />
            {/* Block seams + emerald crystals embedded */}
            <line x1="28" y1="6" x2="28" y2="20" stroke="#1e293b" strokeWidth="2" />
            <line x1="60" y1="6" x2="60" y2="20" stroke="#1e293b" strokeWidth="2" />
            <polygon points="44,1 51,10 44,17 37,10" fill="#34d399" stroke="#064e3b" strokeWidth="1.8" />
            <polygon points="15,34 19,40 15,46 11,40" fill="#22d3ee" />
            <polygon points="73,34 77,40 73,46 69,40" fill="#f472b6" />
          </svg>
        </div>
        <span className="-mt-1 rounded-lg bg-emerald-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow whitespace-nowrap">
          {mathModule.title}
        </span>
      </button>

      {/* Cozy Glowing Lantern by Campfire Path */}
      <div
        style={{left: '28%', top: '48%'}}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 opacity-90"
        aria-hidden="true"
      >
        <svg width="28" height="36" viewBox="0 0 28 36">
          <circle cx="14" cy="18" r="13" fill="#fde047" opacity="0.22" />
          <rect x="12" y="16" width="4" height="18" rx="1.5" fill="#78350f" />
          <polygon points="8,10 20,10 18,22 10,22" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
          <polygon points="7,10 14,4 21,10" fill="#475569" />
        </svg>
      </div>

      {/* Rescued Forest Animals Sitting Around the Campfire */}
      {campfireSavedAnimals.map((animal) => (
        <button
          key={animal.id}
          type="button"
          data-testid={`saved-animal-${animal.id}`}
          onClick={(e) => {
            e.stopPropagation();
            audioEngine.playSfx('pet');
            spawnHeart(animal.seatPos.x, animal.seatPos.y - 6, '❤️');
            const pool = [
              ...animal.quotes,
              pickNextCompliment(),
            ];
            const phrase = pool[Math.floor(Math.random() * pool.length)];
            showToast(`${animal.name}: «${phrase}»`, 3800);
          }}
          aria-label={`${animal.name} у костра`}
          style={{left: `${animal.seatPos.x}%`, top: `${animal.seatPos.y}%`}}
          className="game-btn absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full p-0.5 hover:scale-110 active:scale-95 transition"
        >
          <PetSprite petId={animal.petId} className="w-9 h-9 sm:w-10 sm:h-10 drop-shadow-md" />
        </button>
      ))}

      {/* Enlarged Center Campfire: Opens Campfire 99 Nights Modal + Upgrade */}
      <button
        type="button"
        data-testid="hub-campfire-btn"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('diamond');
          const compliment = pickNextCompliment();
          showToast(`🔥 ${compliment}`, 4000);
          spawnHeart(50, 38, '🔥');
          walkToAndRun(50, 56, () => {
            onOpenCampfireModal();
          });
        }}
        aria-label="Костёр 99 Ночей — нажми для улучшений и дров"
        style={{left: '50%', top: '45%'}}
        className="game-btn absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1"
      >
        <div className="relative flex h-24 w-28 items-center justify-center">
          <div className="pointer-events-none absolute inset-0 rounded-full bg-orange-500/35 blur-lg animate-pulse" />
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

      {/* 4 & 5. ILLUSTRATED IVY RUNE ARCHES FOR LOCKED PORTALS */}
      {lockedModules.map((mod, idx) => (
        <button
          key={mod.id}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            audioEngine.playSfx('tap');
            walkToAndRun(mod.portalPosition.x, mod.portalPosition.y - 4, () => {
              showToast(`${mod.title}: скоро откроется в следующем обновлении!`);
            });
          }}
          aria-label={`${mod.title} — скоро откроется`}
          style={{
            left: `${idx === 0 ? Math.max(25, mod.portalPosition.x) : Math.min(73, mod.portalPosition.x)}%`,
            top: `${mod.portalPosition.y}%`,
          }}
          className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center opacity-90 hover:opacity-100 transition group"
        >
          <div className="relative group-hover:scale-105 transition-transform">
            <svg viewBox="0 0 76 72" className="w-17 h-16 drop-shadow-lg" aria-hidden="true">
              {/* Stone Rune Arch */}
              <path d="M12 64 L12 30 A26 26 0 0 1 64 30 L64 64 Z" fill="#1e1b4b" stroke="#475569" strokeWidth="3" />
              <path d="M20 64 L20 33 A18 18 0 0 1 56 33 L56 64 Z" fill={idx === 0 ? '#312e81' : '#164e63'} opacity="0.7" />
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

      {/* Active Equipped Pet trailing behind Arina */}
      <div
        ref={petDomRef}
        data-testid="hub-active-pet"
        style={{left: '41%', top: '74%', transform: 'translate(-50%, -70%)'}}
        className="absolute z-20"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            audioEngine.playSfx('pet');
            const pos = simRef.current.petPos;
            spawnHeart(pos.x, pos.y - 6, '💛');
            const pet = getItemById(state.avatar.pet);
            if (pet) {
              showToast(`${pet.name}: ${pet.petBonus || pet.description}`);
            }
          }}
          aria-label="Погладить питомца"
          className="game-btn p-1 rounded-full active:scale-110 transition"
        >
          <PetSprite petId={state.avatar.pet} className="w-11 h-11 drop-shadow-lg" />
        </button>
      </div>

      {/* Player Avatar (Arina) */}
      <div
        ref={playerDomRef}
        data-testid="hub-player-avatar"
        style={{left: '50%', top: '71%', transform: 'translate(-50%, -82%)'}}
        className="pointer-events-none absolute z-30"
      >
        <div style={{transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)'}}>
          <ArinaAvatar
            avatar={state.avatar}
            showPet={false}
            animated={!isMoving}
            className="w-20 h-22 drop-shadow-xl"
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

      {/* Campfire Compliment / Helpful Tip Banner */}
      <div className="pointer-events-none absolute bottom-22 left-0 right-0 z-30 flex justify-center px-4">
        {toastMsg ? (
          <div
            data-testid="hub-toast-msg"
            className="max-w-md rounded-2xl border border-amber-300/50 bg-[#13112c]/95 px-4 py-2 text-xs sm:text-sm font-extrabold text-amber-100 shadow-2xl text-center"
          >
            {toastMsg}
          </div>
        ) : (
          <div className="rounded-xl bg-[#13112c]/70 px-3 py-1 text-[11px] font-semibold text-indigo-200/85 text-center">
            Тапни по поляне, костру, зверькам или порталу!
          </div>
        )}
      </div>
    </div>
  );
};
