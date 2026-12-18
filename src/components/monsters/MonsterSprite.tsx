import React from 'react';
import type {MonsterDef} from '../../games/math-forest/content/biomesAndMonsters';

interface MonsterSpriteProps {
  monster: MonsterDef;
  shielded?: boolean;
  className?: string;
}

export const MonsterSprite: React.FC<MonsterSpriteProps> = ({
  monster,
  shielded = false,
  className = 'w-32 h-32',
}) => {
  const [c1, c2, c3] = monster.colors;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 140 140" className="w-full h-full overflow-visible animate-float-slow">
        <ellipse cx="70" cy="126" rx="40" ry="8" fill="#09071a" opacity="0.5" />

        {monster.kind === 'slime' && (
          <g>
            <rect x="24" y="34" width="92" height="84" rx="22" fill={c2} stroke="#064e3b" strokeWidth="3.5" />
            <rect x="36" y="46" width="68" height="58" rx="14" fill={c1} opacity="0.7" />
            <rect x="44" y="64" width="14" height="14" rx="3" fill="#0f172a" />
            <rect x="82" y="64" width="14" height="14" rx="3" fill="#0f172a" />
            <rect x="47" y="67" width="4" height="4" fill="#fff" />
            <rect x="85" y="67" width="4" height="4" fill="#fff" />
            <path d="M58 92 Q70 98 82 92" fill="none" stroke="#064e3b" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'wolf' && (
          <g>
            <polygon points="32,48 40,16 58,38" fill={c2} stroke="#1e293b" strokeWidth="3" />
            <polygon points="108,48 100,16 82,38" fill={c2} stroke="#1e293b" strokeWidth="3" />
            <rect x="28" y="34" width="84" height="78" rx="26" fill={c1} stroke="#1e293b" strokeWidth="3.5" />
            <ellipse cx="70" cy="86" rx="26" ry="18" fill="#e2e8f0" />
            <circle cx="52" cy="64" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="88" cy="64" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2.5" />
            <polygon points="64,78 76,78 70,86" fill="#0f172a" />
          </g>
        )}

        {monster.kind === 'mimic' && (
          <g>
            <rect x="40" y="64" width="60" height="52" rx="14" fill={c3} stroke="#881337" strokeWidth="3" />
            <path d="M18 68 C18 22 122 22 122 68 Z" fill={c1} stroke="#881337" strokeWidth="3.5" />
            <circle cx="44" cy="46" r="8" fill="#fff1f2" />
            <circle cx="88" cy="42" r="9" fill="#fff1f2" />
            <circle cx="68" cy="30" r="6" fill="#fff1f2" />
            <circle cx="56" cy="86" r="5" fill="#1e1b4b" />
            <circle cx="84" cy="86" r="5" fill="#1e1b4b" />
            <path d="M62 102 Q70 96 78 102" fill="none" stroke="#881337" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'golem' && (
          <g>
            <polygon points="34,34 70,18 106,34 114,108 26,108" fill={c2} stroke="#0f172a" strokeWidth="3.5" />
            <polygon points="48,48 70,38 92,48 92,94 48,94" fill={c1} opacity="0.5" />
            <rect x="46" y="58" width="16" height="9" rx="2" fill="#22d3ee" />
            <rect x="78" y="58" width="16" height="9" rx="2" fill="#22d3ee" />
            <rect x="52" y="84" width="36" height="8" rx="2" fill="#1e1b4b" />
          </g>
        )}

        {monster.kind === 'deer_boss' && (
          <g>
            {/* Antlers */}
            <path d="M46 42 L26 12 M34 26 L18 24 M38 30 L42 14" stroke={c3} strokeWidth="5" strokeLinecap="round" />
            <path d="M94 42 L114 12 M106 26 L122 24 M102 30 L98 14" stroke={c3} strokeWidth="5" strokeLinecap="round" />
            <rect x="34" y="34" width="72" height="80" rx="24" fill={c2} stroke="#c7d2fe" strokeWidth="3" />
            <polygon points="70,38 82,56 70,68 58,56" fill={c3} />
            <circle cx="54" cy="68" r="7" fill="#fef08a" />
            <circle cx="86" cy="68" r="7" fill="#fef08a" />
            <circle cx="54" cy="68" r="2.5" fill="#1e1b4b" />
            <circle cx="86" cy="68" r="2.5" fill="#1e1b4b" />
            <path d="M58 94 Q70 100 82 94" fill="none" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'dragon_boss' && (
          <g>
            <polygon points="28,74 4,42 32,54" fill={c1} stroke="#4c1d95" strokeWidth="2.5" />
            <polygon points="112,74 136,42 108,54" fill={c1} stroke="#4c1d95" strokeWidth="2.5" />
            <polygon points="44,32 34,8 56,26" fill="#fde047" />
            <polygon points="96,32 106,8 84,26" fill="#fde047" />
            <rect x="34" y="28" width="72" height="84" rx="26" fill={c2} stroke="#f5d0fe" strokeWidth="3" />
            <ellipse cx="70" cy="88" rx="22" ry="20" fill={c3} opacity="0.35" />
            <circle cx="54" cy="62" r="7" fill="#22d3ee" />
            <circle cx="86" cy="62" r="7" fill="#22d3ee" />
            <polygon points="56,92 62,102 68,92 74,102 80,92" fill="#fff" />
          </g>
        )}

        {shielded && (
          <circle
            cx="70"
            cy="72"
            r="60"
            fill="#38bdf8"
            fillOpacity="0.18"
            stroke="#38bdf8"
            strokeWidth="3.5"
            strokeDasharray="8 6"
          />
        )}
      </svg>
    </div>
  );
};
