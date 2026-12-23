import React, {useEffect, useRef, useState} from 'react';

interface SparkleDot {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  glyph: string;
}

const SPARKLE_COLORS = ['#fde047', '#fef9c3', '#f9a8d4', '#bae6fd', '#a7f3d0'];
const SPARKLE_GLYPHS = ['✦', '✧', '·', '✦', '⋆'];

interface TouchSparklesProps {
  active: boolean;
}

/**
 * Ultra-lightweight CSS touch sparkle bursts (4-6 tiny stars per tap,
 * pointer-events-none, auto-cleaned after 0.6s).
 */
export const TouchSparkles: React.FC<TouchSparklesProps> = ({active}) => {
  const [dots, setDots] = useState<SparkleDot[]>([]);
  const idRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const count = 4 + Math.floor(Math.random() * 3); // 4..6 stars
      const batch: SparkleDot[] = [];
      const baseId = idRef.current;
      idRef.current += count;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const dist = 16 + Math.random() * 24;
        batch.push({
          id: baseId + i,
          x: e.clientX,
          y: e.clientY,
          dx: Math.round(Math.cos(ang) * dist),
          dy: Math.round(Math.sin(ang) * dist - 8),
          size: 9 + Math.floor(Math.random() * 6),
          color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
          glyph: SPARKLE_GLYPHS[i % SPARKLE_GLYPHS.length],
        });
      }
      setDots((prev) => [...prev.slice(-18), ...batch]);
      const ids = new Set(batch.map((d) => d.id));
      const tid = window.setTimeout(() => {
        setDots((prev) => prev.filter((d) => !ids.has(d.id)));
      }, 620);
      timersRef.current.push(tid);
    };

    window.addEventListener('pointerdown', handlePointerDown, {passive: true});
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach((tid) => window.clearTimeout(tid));
      timersRef.current = [];
    };
  }, [active]);

  if (!active || dots.length === 0) return null;

  return (
    <div
      data-testid="touch-sparkles-layer"
      className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
      aria-hidden="true"
    >
      {dots.map((d) => (
        <span
          key={d.id}
          style={
            {
              left: d.x,
              top: d.y,
              fontSize: d.size,
              color: d.color,
              '--spark-dx': `${d.dx}px`,
              '--spark-dy': `${d.dy}px`,
            } as React.CSSProperties
          }
          className="animate-touch-sparkle absolute -translate-x-1/2 -translate-y-1/2 leading-none font-bold drop-shadow-[0_0_6px_rgba(253,224,71,0.85)]"
        >
          {d.glyph}
        </span>
      ))}
    </div>
  );
};
