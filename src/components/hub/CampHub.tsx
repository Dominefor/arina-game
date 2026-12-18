import React, {useEffect, useRef, useState} from 'react';
import {Flame, Lock, ScrollText, Shirt, Sparkles} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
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
  {x: 8, y: 18, scale: 1.1},
  {x: 92, y: 16, scale: 1.05},
  {x: 6, y: 48, scale: 1.2},
  {x: 94, y: 50, scale: 1.15},
  {x: 34, y: 14, scale: 0.85},
  {x: 64, y: 14, scale: 0.9},
  {x: 11, y: 88, scale: 1.1},
  {x: 89, y: 88, scale: 1.1},
];

const GLOW_MUSHROOMS = [
  {x: 29, y: 42, color: '#34d399'},
  {x: 70, y: 46, color: '#a78bfa'},
  {x: 37, y: 77, color: '#38bdf8'},
  {x: 63, y: 76, color: '#f472b6'},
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

  // Mutable 60Hz simulation state (never forces 60Hz React re-renders!)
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

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const spawnHeart = (x: number, y: number, text = '❤️') => {
    const id = Date.now() + Math.random();
    setHearts((prev) => [...prev.slice(-5), {id, x, y, text}]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 950);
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

      // Keyboard vector
      if (sim.keys.has('ArrowLeft') || sim.keys.has('KeyA')) vx -= 1;
      if (sim.keys.has('ArrowRight') || sim.keys.has('KeyD')) vx += 1;
      if (sim.keys.has('ArrowUp') || sim.keys.has('KeyW')) vy -= 1;
      if (sim.keys.has('ArrowDown') || sim.keys.has('KeyS')) vy += 1;

      // Joystick vector
      if (Math.hypot(sim.joyVec.dx, sim.joyVec.dy) > 0.12) {
        vx = sim.joyVec.dx;
        vy = sim.joyVec.dy;
      }

      const speed = 28; // % per second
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

      // Smooth pet trailing behind Arina
      const desiredPetX = sim.pos.x + (sim.facingLeft ? 7 : -7);
      const desiredPetY = sim.pos.y + 3;
      sim.petPos.x += (desiredPetX - sim.petPos.x) * Math.min(1, dt * 6.5);
      sim.petPos.y += (desiredPetY - sim.petPos.y) * Math.min(1, dt * 6.5);

      // Update DOM positions directly at 60fps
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
    // Only handle direct ground clicks/drags; buttons stopPropagation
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
      className="game-viewport absolute inset-0 w-full h-full overflow-hidden select-none bg-gradient-to-b from-[#13112c] via-[#1c1a47] to-[#11262b]"
    >
      {/* Twinkling starfield */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          {l: '12%', t: '8%', d: '0s'},
          {l: '28%', t: '12%', d: '0.7s'},
          {l: '44%', t: '6%', d: '1.4s'},
          {l: '68%', t: '10%', d: '0.4s'},
          {l: '86%', t: '7%', d: '1.1s'},
          {l: '20%', t: '24%', d: '1.8s'},
          {l: '74%', t: '22%', d: '0.9s'},
        ].map((s, idx) => (
          <div
            key={idx}
            style={{left: s.l, top: s.t, animationDelay: s.d}}
            className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#fde68a]"
          />
        ))}
      </div>

      {/* Clearing meadow & paths SVG */}
      <svg
        viewBox="0 0 400 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
      >
        <defs>
          <radialGradient id="campfireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#7c3aed" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#13112c" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Cozy grass clearing */}
        <ellipse cx="200" cy="330" rx="175" ry="215" fill="#183635" opacity="0.72" />
        <ellipse cx="200" cy="325" rx="135" ry="165" fill="#1f4742" opacity="0.78" />
        {/* Warm campfire light pool */}
        <circle cx="200" cy="300" r="140" fill="url(#campfireGlow)" />
        {/* Paths to objects */}
        <path
          d="M200 300 Q140 240 88 186 M200 300 Q260 240 312 186 M200 300 L200 120 M200 300 Q120 390 72 444 M200 300 Q280 390 328 444"
          fill="none"
          stroke="#2d5a52"
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray="1 18"
          opacity="0.65"
        />
      </svg>

      {/* Stylized pine trees around the perimeter */}
      {HUB_TREES.map((t, i) => (
        <div
          key={i}
          style={{left: `${t.x}%`, top: `${t.y}%`, transform: `translate(-50%, -70%) scale(${t.scale})`}}
          className="pointer-events-none absolute opacity-85"
        >
          <svg width="52" height="68" viewBox="0 0 52 68">
            <rect x="22" y="50" width="8" height="14" rx="2" fill="#5c3a21" />
            <polygon points="26,6 6,36 46,36" fill="#153e38" />
            <polygon points="26,18 4,52 48,52" fill="#11332e" />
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
        <div className="relative flex h-14 w-16 items-center justify-center rounded-2xl border-2 border-amber-700/80 bg-[#5b341e] shadow-lg group-hover:scale-105 transition-transform">
          <ScrollText className="w-7 h-7 text-amber-200" />
          {hasUnclaimedQuests && (
            <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-black text-white shadow-md animate-bounce">
              !
            </span>
          )}
        </div>
        <span className="mt-1 rounded-lg bg-[#13112c]/85 px-2 py-0.5 text-[11px] font-extrabold text-amber-200 shadow whitespace-nowrap">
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
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-pink-400/60 bg-gradient-to-b from-pink-500/30 to-indigo-900/90 shadow-lg group-hover:scale-105 transition-transform">
          <Shirt className="w-8 h-8 text-pink-200" />
          <Sparkles className="w-4 h-4 text-amber-300 absolute top-1.5 right-1.5" />
        </div>
        <span className="mt-1 rounded-lg bg-[#13112c]/85 px-2 py-0.5 text-[11px] font-extrabold text-pink-200 shadow whitespace-nowrap">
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
        <div className="relative flex h-20 w-16 items-center justify-center rounded-t-3xl rounded-b-xl border-4 border-indigo-950 bg-[#1e1b4b] shadow-[0_0_24px_rgba(52,211,153,0.45)] group-hover:scale-105 transition-transform overflow-hidden">
          <div className="absolute inset-1 rounded-t-2xl rounded-b-lg bg-gradient-to-b from-emerald-400 via-teal-500 to-violet-600 opacity-85 animate-pulse" />
          <Sparkles className="relative z-10 w-7 h-7 text-white drop-shadow" />
        </div>
        <span className="mt-1 rounded-lg bg-emerald-500 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow whitespace-nowrap">
          {mathModule.title}
        </span>
      </button>

      {/* Center Campfire: 99 Nights */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          walkToAndRun(50, 56, () => {
            audioEngine.playSfx('diamond');
            onStokeCampfire();
            spawnHeart(50, 46, state.wood > 0 ? '🔥 +Тепло!' : '🔥 Костёр горит!');
          });
        }}
        aria-label="Костёр 99 Ночей"
        style={{left: '50%', top: '45%'}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl p-1"
      >
        <div className="relative flex h-20 w-24 items-center justify-center">
          <div className="absolute inset-2 rounded-full bg-amber-500/25 blur-md" />
          <svg viewBox="0 0 80 72" className="w-20 h-18 overflow-visible">
            <rect x="16" y="48" width="48" height="10" rx="5" transform="rotate(-12 40 53)" fill="#78350f" />
            <rect x="16" y="48" width="48" height="10" rx="5" transform="rotate(12 40 53)" fill="#92400e" />
            <g className="animate-flame">
              <path d="M40 10 C56 26 56 46 40 50 C24 46 24 26 40 10 Z" fill="#f97316" />
              <path d="M40 21 C50 31 50 44 40 48 C30 44 30 31 40 21 Z" fill="#fde047" />
            </g>
          </svg>
        </div>
        <div className=" -mt-2 flex items-center gap-1.5 rounded-xl bg-[#13112c]/90 border border-amber-400/35 px-2.5 py-1 shadow">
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

      {/* Saved animal sitting near campfire */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playSfx('pet');
          spawnHeart(30, 46, '❤️ Мур!');
          showToast('Зверёк радуется твоему возвращению!');
        }}
        aria-label="Погладить спасённого зверька у костра"
        style={{left: '29%', top: '49%'}}
        className="game-btn absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1 hover:scale-110 active:scale-95 transition"
      >
        <PetSprite petId="pet_fire_fox" className="w-10 h-10 drop-shadow-md" />
      </button>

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

      {/* Pet trailing behind Arina */}
      <div
        ref={petDomRef}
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

      {/* Helpful movement tip / toast */}
      <div className="pointer-events-none absolute bottom-22 left-0 right-0 z-30 flex justify-center px-4">
        {toastMsg ? (
          <div className="rounded-2xl border border-amber-300/40 bg-[#13112c]/95 px-4 py-2 text-xs font-bold text-amber-200 shadow-xl text-center">
            {toastMsg}
          </div>
        ) : (
          <div className="rounded-xl bg-[#13112c]/65 px-3 py-1 text-[11px] font-semibold text-indigo-200/85">
            Тапни по поляне или порталу — Арина побежит туда!
          </div>
        )}
      </div>
    </div>
  );
};
