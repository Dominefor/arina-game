import React from 'react';
import {getBiomeBackground} from '../../assets/backgrounds';
import type {BiomeDef} from './content/biomesAndMonsters';

interface BiomeBackgroundProps {
  biome: BiomeDef;
  isBoss?: boolean;
  parallaxShift?: number;
}

export const BiomeBackground: React.FC<BiomeBackgroundProps> = ({
  biome,
  isBoss,
  parallaxShift = 0,
}) => {
  const s = biome.scenery;
  const bgSrc = getBiomeBackground(biome.id, s);
  const farOffset = -((parallaxShift * 4) % 24);
  const midOffset = -((parallaxShift * 7) % 36);
  const nearOffset = -((parallaxShift * 10) % 44);

  if (bgSrc) {
    const imgShiftPx = Math.max(-12, Math.min(12, -(parallaxShift % 5) * 3 + 6));
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={bgSrc}
          alt=""
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out"
          style={{transform: `scale(1.08) translateX(${imgShiftPx}px)`}}
        />
        {/* Soft vignette/scrim so hero, pet, monster, and HUD stay crisp */}
        <div
          className={`absolute inset-0 ${
            isBoss
              ? 'bg-gradient-to-b from-[#1a0a1e]/42 via-[#2c0e2a]/20 to-[#0e0718]/48'
              : 'bg-gradient-to-b from-[#0b1024]/30 via-transparent to-[#090d1c]/42'
          }`}
        />
        {/* Subtle ground contact shadows under hero and monster */}
        <svg viewBox="0 0 420 210" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <ellipse cx="90" cy="158" rx="38" ry="6.5" fill="#000000" opacity="0.16" />
          <ellipse cx="326" cy="158" rx="40" ry="7" fill="#000000" opacity="0.16" />
        </svg>
        {/* Subtle live ambient specks */}
        <span
          style={{left: '14%', top: '28%', animationDelay: '0s', backgroundColor: biome.accentColor}}
          className="animate-firefly-drift absolute h-1.5 w-1.5 rounded-full opacity-75 shadow-[0_0_8px_currentColor]"
        />
        <span
          style={{left: '62%', top: '22%', animationDelay: '1.1s', backgroundColor: s === 'lava' ? '#fb923c' : '#fef08a'}}
          className="animate-firefly-drift absolute h-1.5 w-1.5 rounded-full opacity-80"
        />
        <span
          style={{left: '84%', top: '42%', animationDelay: '2.0s', backgroundColor: biome.accentColor}}
          className="animate-firefly-drift absolute h-1.5 w-1.5 rounded-full opacity-70"
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 420 210"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky_${biome.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={biome.skyTop} />
          <stop offset="100%" stopColor={biome.skyBottom} />
        </linearGradient>
        <linearGradient id={`ground_${biome.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={biome.groundTop} />
          <stop offset="100%" stopColor={biome.groundBottom} />
        </linearGradient>
        <linearGradient id={`aurora_${biome.id}`} x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#c084fc" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="420" height="145" fill={`url(#sky_${biome.id})`} />
      {(s === 'twilight' || s === 'castle' || s === 'aurora') && (
        <g opacity="0.85">
          <circle cx="48" cy="24" r="1.2" fill="#fef9c3" />
          <circle cx="110" cy="18" r="1.5" fill="#fde68a" />
          <circle cx="176" cy="30" r="1.1" fill="#e0f2fe" />
          <circle cx="240" cy="16" r="1.4" fill="#fef08a" />
          <circle cx="315" cy="26" r="1.2" fill="#f5d0fe" />
          <circle cx="385" cy="18" r="1.5" fill="#fef9c3" />
        </g>
      )}
      {s === 'meadow' && (
        <g>
          <circle cx="348" cy="34" r="18" fill="#fde047" opacity="0.22" />
          <circle cx="348" cy="34" r="11" fill="#fef08a" opacity="0.9" />
          <ellipse cx="95" cy="32" rx="34" ry="10" fill="#ffffff" opacity="0.16" />
          <ellipse cx="210" cy="24" rx="26" ry="8" fill="#ffffff" opacity="0.14" />
        </g>
      )}
      {s === 'twilight' && (
        <g>
          <circle cx="350" cy="32" r="14" fill="#fef9c3" opacity="0.92" />
          <circle cx="344" cy="29" r="12" fill={biome.skyTop} />
        </g>
      )}
      {s === 'aurora' && (
        <path
          d="M0,45 Q85,15 170,42 T340,30 T420,44 L420,70 Q320,48 220,68 T0,62 Z"
          fill={`url(#aurora_${biome.id})`}
        />
      )}
      {s === 'lava' && (
        <g opacity="0.55">
          <circle cx="90" cy="40" r="2.2" fill="#fb923c" />
          <circle cx="155" cy="26" r="1.8" fill="#fde047" />
          <circle cx="275" cy="46" r="2.5" fill="#fb7185" />
          <circle cx="330" cy="28" r="2" fill="#fb923c" />
        </g>
      )}
      {isBoss && (
        <rect x="0" y="0" width="420" height="145" fill="#7c2d12" opacity="0.18" />
      )}
      <g style={{transform: `translateX(${farOffset}px)`, transition: 'transform 520ms ease-out'}}>
        <path
          d="M-30,126 Q75,78 155,112 T310,95 T460,118 L460,148 L-30,148 Z"
          fill={biome.hillFar}
        />
      </g>
      <g style={{transform: `translateX(${midOffset}px)`, transition: 'transform 520ms ease-out'}}>
        {s === 'meadow' && (
          <g fill="#123a32" opacity="0.9">
            <polygon points="40,125 22,90 58,90" />
            <polygon points="40,104 26,74 54,74" />
            <polygon points="105,126 88,94 122,94" />
            <polygon points="368,125 348,88 388,88" />
            <polygon points="368,100 352,70 384,70" />
          </g>
        )}
        {s === 'crystals' && (
          <g>
            <polygon points="38,0 54,0 46,32" fill="#0f293a" />
            <polygon points="120,0 132,0 126,24" fill="#0f293a" />
            <polygon points="296,0 314,0 305,36" fill="#0f293a" />
            <polygon points="36,128 46,84 58,128" fill="#2dd4bf" opacity="0.7" />
            <polygon points="48,128 58,98 68,128" fill="#38bdf8" opacity="0.6" />
            <polygon points="354,128 366,78 378,128" fill="#2dd4bf" opacity="0.75" />
            <polygon points="368,128 378,96 388,128" fill="#a78bfa" opacity="0.65" />
          </g>
        )}
        {s === 'twilight' && (
          <g fill="#0e0c29" opacity="0.92">
            <polygon points="28,128 12,86 44,86" />
            <polygon points="28,104 16,68 40,68" />
            <polygon points="82,128 66,94 98,94" />
            <polygon points="384,128 366,84 402,84" />
            <polygon points="384,102 370,66 398,66" />
          </g>
        )}
        {s === 'castle' && (
          <g fill="#261245" stroke="#a855f7" strokeWidth="0.6" strokeOpacity="0.4">
            <rect x="42" y="76" width="24" height="54" />
            <polygon points="38,76 54,50 70,76" />
            <rect x="74" y="92" width="38" height="38" />
            <rect x="334" y="72" width="28" height="58" />
            <polygon points="330,72 348,44 366,72" />
            <rect x="344" y="88" width="8" height="12" rx="4" fill="#f472b6" opacity="0.7" />
            <rect x="50" y="90" width="8" height="12" rx="4" fill="#38bdf8" opacity="0.7" />
          </g>
        )}
        {s === 'aurora' && (
          <g>
            <polygon points="10,126 52,66 96,126" fill="#183f63" />
            <polygon points="40,84 52,66 64,84 57,80 52,85 47,80" fill="#e0f2fe" opacity="0.8" />
            <polygon points="318,126 364,62 410,126" fill="#183f63" />
            <polygon points="350,82 364,62 378,82 370,78 364,84 358,78" fill="#e0f2fe" opacity="0.8" />
          </g>
        )}
        {s === 'lava' && (
          <g>
            <polygon points="24,126 60,72 98,126" fill="#2e0f18" />
            <polygon points="52,84 60,72 68,84" fill="#f97316" opacity="0.85" />
            <polygon points="324,126 360,68 398,126" fill="#2e0f18" />
            <polygon points="352,80 360,68 368,80" fill="#fb923c" opacity="0.85" />
          </g>
        )}
      </g>
      <g style={{transform: `translateX(${nearOffset}px)`, transition: 'transform 520ms ease-out'}}>
        <path
          d="M-40,132 Q110,108 215,126 T470,120 L470,152 L-40,152 Z"
          fill={biome.hillNear}
        />
      </g>
      <rect x="0" y="130" width="420" height="80" fill={`url(#ground_${biome.id})`} />
      <ellipse cx="105" cy="176" rx="68" ry="12" fill="#000000" opacity="0.22" />
      <ellipse cx="315" cy="176" rx="74" ry="13" fill="#000000" opacity="0.26" />
      {s === 'lava' ? (
        <path
          d="M150,185 Q210,174 265,192 T360,188"
          fill="none"
          stroke="#fb923c"
          strokeWidth="3"
          opacity="0.55"
        />
      ) : (
        <g opacity="0.55" fill={biome.accentColor}>
          <circle cx="32" cy="190" r="2.2" />
          <circle cx="195" cy="160" r="1.8" />
          <circle cx="388" cy="192" r="2.4" />
        </g>
      )}
    </svg>
  );
};
