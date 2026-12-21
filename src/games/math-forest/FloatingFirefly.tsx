import React, {useEffect, useRef, useState} from 'react';
import {Sparkles} from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface FloatingFireflyProps {
  id: number;
  onCatch: () => void;
}

function randomTarget(): Point {
  return {
    x: 12 + Math.random() * 74, // clamped within 10%..88%
    y: 14 + Math.random() * 22, // clamped within 12%..38% (upper third of arena)
  };
}

/**
 * Smoothly flying golden firefly using requestAnimationFrame with gentle
 * figure-8 sway, soft waypoint morphing every 1.2–1.8s, pulsing golden halo,
 * 3 fading spark trail dots, and a clear «ЛОВИ!» label.
 */
export const FloatingFirefly: React.FC<FloatingFireflyProps> = ({id, onCatch}) => {
  const [pos, setPos] = useState<Point>(() => ({
    x: 24 + Math.random() * 52,
    y: 18 + Math.random() * 14,
  }));
  const [trail, setTrail] = useState<Point[]>([]);

  const posRef = useRef<Point>(pos);
  const startRef = useRef<Point>(pos);
  const targetRef = useRef<Point>(randomTarget());
  const segStartRef = useRef<number>(0);
  const segDurRef = useRef<number>(1300 + Math.random() * 500);
  const trailRef = useRef<Point[]>([]);
  const lastTrailTsRef = useRef<number>(0);

  useEffect(() => {
    let rafId = 0;
    const t0 = performance.now();
    segStartRef.current = t0;
    startRef.current = posRef.current;
    targetRef.current = randomTarget();
    segDurRef.current = 1250 + Math.random() * 550;

    const tick = (now: number) => {
      const elapsedSeg = now - segStartRef.current;
      const u = Math.min(1, elapsedSeg / segDurRef.current);
      // Smooth easeInOutSine interpolation between waypoints
      const ease = -(Math.cos(Math.PI * u) - 1) / 2;

      const baseX = startRef.current.x + (targetRef.current.x - startRef.current.x) * ease;
      const baseY = startRef.current.y + (targetRef.current.y - startRef.current.y) * ease;

      // Gentle figure-8 / Lissajous weave layered on top
      const age = (now - t0) / 1000;
      const weaveX = Math.sin(age * 2.4) * 4.5;
      const weaveY = Math.sin(age * 4.8) * 3.0;

      const nx = Math.max(10, Math.min(88, baseX + weaveX));
      const ny = Math.max(12, Math.min(38, baseY + weaveY));

      const next = {x: nx, y: ny};
      posRef.current = next;
      setPos(next);

      if (now - lastTrailTsRef.current >= 75) {
        lastTrailTsRef.current = now;
        const nextTrail = [next, ...trailRef.current].slice(0, 3);
        trailRef.current = nextTrail;
        setTrail(nextTrail);
      }

      if (u >= 1) {
        startRef.current = {x: baseX, y: baseY};
        targetRef.current = randomTarget();
        segStartRef.current = now;
        segDurRef.current = 1200 + Math.random() * 600;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [id]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30" aria-hidden="false">
      {/* 3 Fading Spark Trail Dots */}
      {trail.map((pt, idx) => {
        const opacity = idx === 0 ? 0.72 : idx === 1 ? 0.45 : 0.22;
        const size = idx === 0 ? 8 : idx === 1 ? 6 : 4;
        return (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              left: `${pt.x}%`,
              top: `${pt.y}%`,
              width: `${size}px`,
              height: `${size}px`,
              opacity,
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200 shadow-[0_0_8px_#fde047]"
          />
        );
      })}

      {/* Interactive Glowing Firefly Button */}
      <button
        type="button"
        data-testid="battle-firefly-btn"
        onClick={onCatch}
        aria-label="Поймать золотого светлячка"
        style={{left: `${pos.x}%`, top: `${pos.y}%`}}
        className="game-btn pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full border-2 border-amber-100 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 px-2.5 py-1 text-[10.5px] font-black text-slate-950 shadow-[0_0_24px_rgba(253,224,71,0.95),0_0_10px_rgba(251,191,36,0.9)] active:scale-95"
      >
        {/* Outer pulsing halo */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2.5 rounded-full bg-amber-300/40 blur-md animate-ping"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full border border-yellow-100/70 animate-pulse"
        />
        <Sparkles className="relative z-10 w-3.5 h-3.5 text-amber-800 shrink-0" />
        <span className="relative z-10 tracking-wide whitespace-nowrap">ЛОВИ!</span>
      </button>
    </div>
  );
};
