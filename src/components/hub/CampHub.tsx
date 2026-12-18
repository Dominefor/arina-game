import React, {useEffect, useRef, useState} from 'react';
import {Flame, Lock, ScrollText, Shirt, Sparkles} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {pickNextCompliment} from '../../data/compliments';
import {getItemById} from '../../data/wardrobeCatalog';
import {GAME_MODULES} from '../../games/registry';
import type {PlayerState, ScreenId} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../avatar/ArinaAvatar';

interface CampHubProps {
  state: PlayerState;
  hasUnclaimedQuests: boolean;
  onNavigate: (screen: ScreenId) => void;
  onStokeCampfire: () => void;
  onOpenNightsInfo?: () => void;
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
  {x: 7, y: 17, scale: 1.15, dark: false},
  {x: 93, y: 15, scale: 1.1, dark: true},
  {x: 5, y: 47, scale: 1.25, dark: true},
  {x: 95, y: 49, scale: 1.2, dark: false},
  {x: 33, y: 12, scale: 0.85, dark: true},
  {x: 66, y: 12, scale: 0.9, dark: false},
  {x: 9, y: 84, scale: 1.15, dark: false},
  {x: 91, y: 84, scale: 1.15, dark: true},
];

const GLOW_MUSHROOMS = [
  {x: 28, y: 43, color: '#34d399'},
  {x: 71, y: 45, color: '#a78bfa'},
  {x: 36, y: 78, color: '#38bdf8'},
  {x: 64, y: 77, color: '#f472b6'},
  {x: 16, y: 63, color: '#fde047'},
  {x: 84, y: 64, color: '#2dd4bf'},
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
  onStokeCampfire,
  onOpenNightsInfo,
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
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.42" />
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
        <circle cx="200" cy="285" r="145" fill="url(#campfireGlow)" />

        {/* Stone circle & moss around campfire */}
        <ellipse cx="200" cy="286" rx="44" ry="26" fill="#27323f" opacity="0.7" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const sx = 200 + Math.cos(rad) * 38;
          const sy = 286 + Math.sin(rad) * 20;
          return (
            <ellipse
              key={deg}
              cx={sx}
              cy={sy}
              rx="8"
              ry="5"
              fill="#64748b"
              stroke="#1e293b"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Cozy wooden logs & resting bench near campfire */}
        <rect x="86" y="318" width="42" height="10" rx="5" transform="rotate(-14 107 323)" fill="#6b3e22" stroke="#3b1f0e" strokeWidth="1.5" />
        <rect x="272" y="322" width="40" height="10" rx="5" transform="rotate(14 292 327)" fill="#6b3e22" stroke="#3b1f0e" strokeWidth="1.5" />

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

      {/* Quest Board (Top Center) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('tap');
          walkToAndRun(50, 25, () => onNavigate('quests'));
        }}
        aria-label="Доска Квестов"
        style={{left: '50%', top: '19%'}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1"
      >
        <div className="relative flex h-14 w-16 items-center justify-center rounded-2xl border-2 border-amber-600/90 bg-gradient-to-b from-[#6f3f24] to-[#4b2916] shadow-lg group-hover:scale-105 transition-transform">
          <div className="absolute -top-1.5 inset-x-1 h-2 rounded-t-lg bg-amber-900 border border-amber-700" />
          <ScrollText className="w-7 h-7 text-amber-200" />
          {hasUnclaimedQuests && (
            <span className="absolute -top-2.5 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-black text-white shadow-md animate-bounce">
              !
            </span>
          )}
        </div>
        <span className="mt-1 rounded-lg bg-[#13112c]/90 px-2 py-0.5 text-[11px] font-extrabold text-amber-200 shadow whitespace-nowrap">
          Доска Квестов
        </span>
      </button>

      {/* Dress-Up Boutique Cottage (Top Left) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('tap');
          walkToAndRun(23, 35, () => onNavigate('wardrobe'));
        }}
        aria-label="Домик Стиля — Гардероб"
        style={{left: '22%', top: '31%'}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 rounded-2xl p-1"
      >
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-pink-400/70 bg-gradient-to-b from-pink-500/35 to-indigo-950/95 shadow-[0_0_18px_rgba(244,114,182,0.3)] group-hover:scale-105 transition-transform">
          {/* Cozy Cottage Roof */}
          <svg
            viewBox="0 0 72 20"
            className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 w-[74px] h-5"
            aria-hidden="true"
          >
            <polygon points="36,1 2,19 70,19" fill="#ec4899" stroke="#831843" strokeWidth="2" />
            <circle cx="36" cy="11" r="3" fill="#fde047" />
          </svg>
          <Shirt className="w-8 h-8 text-pink-200" />
          <Sparkles className="w-4 h-4 text-amber-300 absolute top-1.5 right-1.5" />
        </div>
        <span className="mt-1 rounded-lg bg-[#13112c]/90 px-2 py-0.5 text-[11px] font-extrabold text-pink-200 shadow whitespace-nowrap">
          Домик Стиля
        </span>
      </button>

      {/* Ready Game Portal: Crystal Mine (Top Right) */}
      <button
        type="button"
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
        <div className="relative flex h-20 w-16 items-center justify-center rounded-t-3xl rounded-b-xl border-4 border-slate-700 bg-[#1e1b4b] shadow-[0_0_26px_rgba(52,211,153,0.5)] group-hover:scale-105 transition-transform overflow-hidden">
          <div className="absolute inset-1 rounded-t-2xl rounded-b-lg bg-gradient-to-b from-emerald-400 via-teal-500 to-violet-600 opacity-90 animate-pulse" />
          <Sparkles className="relative z-10 w-7 h-7 text-white drop-shadow" />
        </div>
        <span className="mt-1 rounded-lg bg-emerald-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow whitespace-nowrap">
          {mathModule.title}
        </span>
      </button>

      {/* Cozy Glowing Lantern by Campfire Path */}
      <div
        style={{left: '29%', top: '49%'}}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 opacity-90"
        aria-hidden="true"
      >
        <svg width="28" height="36" viewBox="0 0 28 36">
          <circle cx="14" cy="18" r="13" fill="#fde047" opacity="0.2" />
          <rect x="12" y="16" width="4" height="18" rx="1.5" fill="#78350f" />
          <polygon points="8,10 20,10 18,22 10,22" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
          <polygon points="7,10 14,4 21,10" fill="#475569" />
        </svg>
      </div>

      {/* Center Campfire: 99 Nights + 100 Compliments */}
      <button
        type="button"
        data-testid="hub-campfire-btn"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('diamond');
          const compliment = pickNextCompliment();
          showToast(`✨ ${compliment}`, 4200);
          spawnHeart(50, 39, state.wood > 0 ? '🔥 +Тепло!' : '🔥 Ура!');
          walkToAndRun(50, 56, () => {
            onStokeCampfire();
          });
        }}
        aria-label="Костёр 99 Ночей — нажми для тепла и комплимента"
        style={{left: '50%', top: '45%'}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1"
      >
        <div className="relative flex h-20 w-24 items-center justify-center">
          <div className="absolute inset-1 rounded-full bg-amber-500/30 blur-md" />
          <svg viewBox="0 0 80 72" className="w-20 h-18 overflow-visible">
            <rect x="16" y="48" width="48" height="10" rx="5" transform="rotate(-12 40 53)" fill="#78350f" />
            <rect x="16" y="48" width="48" height="10" rx="5" transform="rotate(12 40 53)" fill="#92400e" />
            <g className="animate-flame">
              <path d="M40 8 C58 26 56 46 40 50 C24 46 22 26 40 8 Z" fill="#f97316" />
              <path d="M40 20 C51 31 50 44 40 48 C30 44 29 31 40 20 Z" fill="#fde047" />
              <circle cx="34" cy="14" r="1.8" fill="#fef08a" />
              <circle cx="47" cy="18" r="1.5" fill="#fed7aa" />
            </g>
          </svg>
        </div>
        <div className="-mt-2 flex items-center gap-1.5 rounded-xl bg-[#13112c]/95 border border-amber-400/40 px-2.5 py-1 shadow">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs font-extrabold text-amber-200 tabular-nums whitespace-nowrap">
            Ночь {state.nightsSurvived} / 99
          </span>
        </div>
        <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-slate-900/90">
          <div
            className="h-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all"
            style={{width: `${Math.min(100, state.campfireWarmth)}%`}}
          />
        </div>
      </button>

      {onOpenNightsInfo && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            audioEngine.playSfx('tap');
            onOpenNightsInfo();
          }}
          style={{left: '74%', top: '49%'}}
          className="game-btn -translate-x-1/2 -translate-y-1/2 absolute rounded-xl bg-[#13112c]/90 border border-amber-400/35 px-2.5 py-1 text-[10px] font-extrabold text-amber-200 hover:bg-[#1e1b4b] shadow whitespace-nowrap"
        >
          99 ночей?
        </button>
      )}

      {/* Locked Future Game Portals */}
      {lockedModules.map((mod) => (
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
          style={{left: `${mod.portalPosition.x}%`, top: `${mod.portalPosition.y}%`}}
          className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center opacity-85 hover:opacity-100 transition"
        >
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-indigo-400/40 bg-indigo-950/80 shadow-md">
            <Lock className="w-6 h-6 text-indigo-300" />
          </div>
          <span className="mt-1 rounded-lg bg-[#13112c]/85 px-2 py-0.5 text-[10px] font-bold text-indigo-200 whitespace-nowrap">
            {mod.title} · Скоро
          </span>
        </button>
      ))}

      {/* Active Equipped Pet trailing behind Arina (matches selected Wardrobe pet!) */}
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
            Тапни по поляне, костру или порталу — Арина побежит туда!
          </div>
        )}
      </div>
    </div>
  );
};
