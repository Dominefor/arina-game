import React from 'react';

const LIGHT_FLAKES = [
  {left: '5%', size: 4, dur: '11s', delay: '0s', drift: '14px', opacity: 0.72},
  {left: '12%', size: 3, dur: '14s', delay: '-3s', drift: '-12px', opacity: 0.55},
  {left: '20%', size: 5, dur: '12.5s', delay: '-6s', drift: '18px', opacity: 0.78},
  {left: '28%', size: 3.5, dur: '15s', delay: '-2s', drift: '-15px', opacity: 0.62},
  {left: '36%', size: 4.5, dur: '10.5s', delay: '-8s', drift: '10px', opacity: 0.7},
  {left: '44%', size: 3, dur: '13.5s', delay: '-4.5s', drift: '-14px', opacity: 0.52},
  {left: '52%', size: 5, dur: '11.8s', delay: '-9s', drift: '16px', opacity: 0.8},
  {left: '60%', size: 3.5, dur: '16s', delay: '-1.5s', drift: '-10px', opacity: 0.6},
  {left: '68%', size: 4, dur: '12s', delay: '-7s', drift: '12px', opacity: 0.68},
  {left: '76%', size: 3, dur: '14.5s', delay: '-5s', drift: '-16px', opacity: 0.54},
  {left: '84%', size: 4.5, dur: '11.2s', delay: '-10s', drift: '14px', opacity: 0.74},
  {left: '92%', size: 3.5, dur: '13s', delay: '-3.5s', drift: '-12px', opacity: 0.64},
];

const EXTRA_FLAKES = [
  {left: '9%', size: 3.5, dur: '13.2s', delay: '-7.5s', drift: '-10px', opacity: 0.58},
  {left: '24%', size: 4, dur: '11.5s', delay: '-1s', drift: '15px', opacity: 0.66},
  {left: '39%', size: 3, dur: '15.2s', delay: '-9.5s', drift: '-12px', opacity: 0.5},
  {left: '56%', size: 4.5, dur: '12.8s', delay: '-2.5s', drift: '18px', opacity: 0.72},
  {left: '72%', size: 3.5, dur: '10.8s', delay: '-6.5s', drift: '-14px', opacity: 0.62},
  {left: '88%', size: 4, dur: '14.2s', delay: '-4s', drift: '12px', opacity: 0.68},
];

/**
 * Lightweight GPU-only CSS snowfall overlay. Strictly pointer-events-none.
 */
export const SnowfallOverlay: React.FC<{
  intensity?: 'light' | 'cozy';
  className?: string;
}> = ({intensity = 'light', className = 'absolute inset-0 z-30'}) => {
  const flakes = intensity === 'cozy' ? [...LIGHT_FLAKES, ...EXTRA_FLAKES] : LIGHT_FLAKES;
  return (
    <div
      data-testid="seasonal-snowfall"
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${className}`}
    >
      {flakes.map((f, idx) => (
        <span
          key={idx}
          className="animate-snowfall absolute -top-3 rounded-full bg-white shadow-[0_0_6px_rgba(224,242,254,0.85)]"
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: f.dur,
            animationDelay: f.delay,
            ['--snow-drift' as string]: f.drift,
          }}
        />
      ))}
    </div>
  );
};

/**
 * Slim twinkling warm fairy-light garland (pointer-events-none).
 */
export const WarmGarland: React.FC<{className?: string}> = ({className = ''}) => {
  const bulbs = [
    {x: 18, y: 12, c: '#fde047', d: '0s'},
    {x: 48, y: 16, c: '#fb923c', d: '0.4s'},
    {x: 78, y: 12, c: '#f472b6', d: '0.8s'},
    {x: 108, y: 16, c: '#38bdf8', d: '1.2s'},
    {x: 138, y: 12, c: '#fde047', d: '0.3s'},
    {x: 168, y: 16, c: '#34d399', d: '0.9s'},
    {x: 198, y: 12, c: '#fb923c', d: '1.5s'},
    {x: 228, y: 16, c: '#fde047', d: '0.6s'},
    {x: 258, y: 12, c: '#f472b6', d: '1.1s'},
    {x: 288, y: 16, c: '#38bdf8', d: '0.2s'},
    {x: 318, y: 12, c: '#fde047', d: '1.4s'},
    {x: 348, y: 16, c: '#34d399', d: '0.7s'},
    {x: 378, y: 12, c: '#fb923c', d: '1.0s'},
  ];
  return (
    <div
      data-testid="seasonal-garland"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <svg viewBox="0 0 396 24" preserveAspectRatio="none" className="w-full h-4 overflow-visible">
        <path
          d="M0 6 Q24 18 48 12 Q78 4 108 12 Q138 18 168 12 Q198 4 228 12 Q258 18 288 12 Q318 4 348 12 Q372 18 396 6"
          fill="none"
          stroke="#475569"
          strokeWidth="1.4"
          opacity="0.85"
        />
        {bulbs.map((b, i) => (
          <g key={i}>
            <circle
              cx={b.x}
              cy={b.y}
              r="5"
              fill={b.c}
              opacity="0.24"
              className="animate-twinkle"
              style={{animationDelay: b.d}}
            />
            <circle
              cx={b.x}
              cy={b.y}
              r="2.4"
              fill={b.c}
              className="animate-twinkle"
              style={{animationDelay: b.d}}
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Cozy miniature decorated pine tree with twinkling lights for the CampHub clearing.
 */
export const MiniChristmasTree: React.FC<{className?: string}> = ({className = 'w-14 h-18'}) => (
  <svg
    data-testid="seasonal-mini-tree"
    viewBox="0 0 64 82"
    aria-hidden="true"
    className={`pointer-events-none overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)] ${className}`}
  >
    {/* Contact shadow */}
    <ellipse cx="32" cy="76" rx="20" ry="5" fill="#040d14" opacity="0.52" />
    {/* Trunk */}
    <rect x="27" y="64" width="10" height="12" rx="2.5" fill="#78350f" stroke="#451a03" strokeWidth="1.4" />
    {/* Pine tiers */}
    <polygon points="32,32 7,66 57,66" fill="#14532d" stroke="#052e16" strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="32,20 12,50 52,50" fill="#166534" stroke="#052e16" strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="32,10 18,34 46,34" fill="#15803d" stroke="#052e16" strokeWidth="1.6" strokeLinejoin="round" />
    {/* Soft snow dusting */}
    <path d="M22 28 Q32 33 42 28" stroke="#e0f2fe" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.85" />
    <path d="M16 47 Q24 52 32 47 Q40 52 48 47" stroke="#e0f2fe" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.8" />
    {/* Tiny garland ribbon */}
    <path d="M20 42 Q32 48 44 40" stroke="#fde047" strokeWidth="1.4" fill="none" opacity="0.78" />
    <path d="M14 58 Q32 66 50 56" stroke="#fde047" strokeWidth="1.5" fill="none" opacity="0.72" />
    {/* Twinkling ornaments */}
    <circle cx="26" cy="28" r="2.6" fill="#f43f5e" className="animate-twinkle" style={{animationDelay: '0s'}} />
    <circle cx="38" cy="26" r="2.4" fill="#fde047" className="animate-twinkle" style={{animationDelay: '0.5s'}} />
    <circle cx="22" cy="43" r="2.8" fill="#38bdf8" className="animate-twinkle" style={{animationDelay: '1.1s'}} />
    <circle cx="35" cy="45" r="2.8" fill="#f472b6" className="animate-twinkle" style={{animationDelay: '0.3s'}} />
    <circle cx="43" cy="42" r="2.4" fill="#fde047" className="animate-twinkle" style={{animationDelay: '1.5s'}} />
    <circle cx="19" cy="59" r="3" fill="#fde047" className="animate-twinkle" style={{animationDelay: '0.8s'}} />
    <circle cx="32" cy="60" r="3" fill="#fb7185" className="animate-twinkle" style={{animationDelay: '1.3s'}} />
    <circle cx="45" cy="57" r="2.8" fill="#38bdf8" className="animate-twinkle" style={{animationDelay: '0.2s'}} />
    {/* Golden star topper */}
    <polygon
      points="32,1 34.4,6.4 40.2,6.9 35.8,10.7 37.1,16.4 32,13.4 26.9,16.4 28.2,10.7 23.8,6.9 29.6,6.4"
      fill="#fde047"
      stroke="#ca8a04"
      strokeWidth="1.2"
    />
  </svg>
);

/**
 * Tiny festive New Year hat accent for Arina's equipped pet at the campfire.
 */
export const MiniSantaHat: React.FC<{className?: string}> = ({
  className = 'w-6 h-5',
}) => (
  <svg
    viewBox="0 0 36 28"
    aria-hidden="true"
    className={`pointer-events-none overflow-visible drop-shadow ${className}`}
  >
    <path
      d="M5 20 Q12 4 24 6 Q28 7 30 12 Q24 12 20 20 Z"
      fill="#e11d48"
      stroke="#881337"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <rect x="4" y="18" width="22" height="6" rx="3" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
    <circle cx="30" cy="13" r="3.6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
  </svg>
);
