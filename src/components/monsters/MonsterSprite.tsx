import React from 'react';
import type {MonsterDef} from '../../games/math-forest/content/biomesAndMonsters';

interface MonsterSpriteProps {
  monster: MonsterDef;
  shielded?: boolean;
  enraged?: boolean;
  className?: string;
}

export const MonsterSprite: React.FC<MonsterSpriteProps> = ({
  monster,
  shielded = false,
  enraged = false,
  className = 'w-32 h-32',
}) => {
  const [c1, c2, c3] = monster.colors;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {monster.isBoss && (
        <div
          className={`pointer-events-none absolute inset-1 rounded-full blur-lg transition-opacity ${
            enraged ? 'bg-rose-500/45 animate-pulse' : 'bg-violet-500/30'
          }`}
        />
      )}

      <svg viewBox="0 0 140 140" className="relative z-10 w-full h-full overflow-visible animate-float-slow">
        <ellipse cx="70" cy="128" rx={monster.isBoss ? 48 : 38} ry="8" fill="#09071a" opacity="0.55" />

        {/* Back Accessory: Wings or Flames */}
        {monster.accessory === 'wings' && (
          <g>
            <path d="M40 70 L6 34 L18 76 L38 84 Z" fill={c3} opacity="0.9" stroke="#1e1b4b" strokeWidth="2.5" />
            <path d="M100 70 L134 34 L122 76 L102 84 Z" fill={c3} opacity="0.9" stroke="#1e1b4b" strokeWidth="2.5" />
          </g>
        )}
        {monster.accessory === 'flames' && (
          <g opacity="0.85">
            <path d="M36 94 C16 64 26 30 48 44 C50 18 74 12 72 40 C92 18 112 36 96 62 C116 68 110 98 94 104 Z" fill="#f97316" />
          </g>
        )}

        {/* Body by Archetype */}
        {monster.kind === 'slime' && (
          <g>
            <rect x="24" y="38" width="92" height="80" rx="22" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="35" y="48" width="70" height="54" rx="14" fill={c1} opacity="0.72" />
            <rect x="44" y="66" width="13" height="13" rx="3" fill="#0f172a" />
            <rect x="83" y="66" width="13" height="13" rx="3" fill="#0f172a" />
            <rect x="47" y="69" width="4" height="4" fill="#fff" />
            <rect x="86" y="69" width="4" height="4" fill="#fff" />
            <path d="M58 92 Q70 98 82 92" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'wolf' && (
          <g>
            <polygon points="32,48 40,16 58,38" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <polygon points="108,48 100,16 82,38" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="28" y="34" width="84" height="78" rx="26" fill={c1} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="86" rx="26" ry="18" fill="#e2e8f0" />
            <circle cx="52" cy="64" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="88" cy="64" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <polygon points="64,78 76,78 70,86" fill="#0f172a" />
          </g>
        )}

        {monster.kind === 'mimic' && (
          <g>
            <rect x="40" y="64" width="60" height="52" rx="14" fill={c3} stroke="#0f172a" strokeWidth="3" />
            <path d="M18 68 C18 22 122 22 122 68 Z" fill={c1} stroke="#0f172a" strokeWidth="3" />
            <circle cx="44" cy="46" r="8" fill="#fff1f2" />
            <circle cx="88" cy="42" r="9" fill="#fff1f2" />
            <circle cx="68" cy="30" r="6" fill="#fff1f2" />
            <circle cx="56" cy="86" r="5" fill="#0f172a" />
            <circle cx="84" cy="86" r="5" fill="#0f172a" />
            <path d="M62 102 Q70 96 78 102" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'golem' && (
          <g>
            <polygon points="34,34 70,18 106,34 114,108 26,108" fill={c2} stroke="#0f172a" strokeWidth="3.5" />
            <polygon points="48,48 70,38 92,48 92,94 48,94" fill={c1} opacity="0.55" />
            <rect x="46" y="58" width="16" height="9" rx="2" fill="#22d3ee" />
            <rect x="78" y="58" width="16" height="9" rx="2" fill="#22d3ee" />
            <rect x="52" y="84" width="36" height="8" rx="2" fill="#0f172a" />
          </g>
        )}

        {monster.kind === 'boar' && (
          <g>
            <ellipse cx="70" cy="76" rx="44" ry="36" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="86" rx="18" ry="12" fill={c1} stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="64" cy="86" r="3" fill="#0f172a" />
            <circle cx="76" cy="86" r="3" fill="#0f172a" />
            <circle cx="48" cy="64" r="5.5" fill="#0f172a" />
            <circle cx="92" cy="64" r="5.5" fill="#0f172a" />
            <path d="M46 92 Q36 82 40 72" fill="none" stroke={c3} strokeWidth="5" strokeLinecap="round" />
            <path d="M94 92 Q104 82 100 72" fill="none" stroke={c3} strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'spider' && (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path d={`M40 ${68 + i * 10} L16 ${58 + i * 14} L10 ${78 + i * 14}`} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
                <path d={`M100 ${68 + i * 10} L124 ${58 + i * 14} L130 ${78 + i * 14}`} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
              </g>
            ))}
            <circle cx="70" cy="76" r="34" fill={c1} stroke="#0f172a" strokeWidth="3" />
            <circle cx="56" cy="70" r="6" fill={c3} />
            <circle cx="84" cy="70" r="6" fill={c3} />
            <circle cx="70" cy="60" r="4" fill={c3} />
            <path d="M58 92 Q70 86 82 92" fill="none" stroke="#0f172a" strokeWidth="3" />
          </g>
        )}

        {monster.kind === 'owl' && (
          <g>
            <ellipse cx="70" cy="74" rx="38" ry="42" fill={c1} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="86" rx="22" ry="24" fill={c3} />
            <circle cx="54" cy="60" r="12" fill="#fff" stroke={c2} strokeWidth="3" />
            <circle cx="86" cy="60" r="12" fill="#fff" stroke={c2} strokeWidth="3" />
            <circle cx="54" cy="60" r="5" fill="#0f172a" />
            <circle cx="86" cy="60" r="5" fill="#0f172a" />
            <polygon points="65,70 75,70 70,79" fill="#f59e0b" />
          </g>
        )}

        {monster.kind === 'crab' && (
          <g>
            <circle cx="24" cy="48" r="14" fill={c1} stroke="#0f172a" strokeWidth="3" />
            <circle cx="116" cy="48" r="14" fill={c1} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="82" rx="42" ry="28" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <circle cx="54" cy="54" r="6" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="86" cy="54" r="6" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="54" cy="54" r="2.5" fill="#0f172a" />
            <circle cx="86" cy="54" r="2.5" fill="#0f172a" />
            <path d="M56 88 Q70 96 84 88" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'cactus' && (
          <g>
            <rect x="24" y="64" width="22" height="32" rx="11" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="94" y="56" width="22" height="36" rx="11" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="44" y="30" width="52" height="88" rx="26" fill={c1} stroke="#0f172a" strokeWidth="3" />
            <circle cx="58" cy="64" r="5" fill="#0f172a" />
            <circle cx="82" cy="64" r="5" fill="#0f172a" />
            <path d="M62 82 Q70 88 78 82" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'ghost' && (
          <g>
            <path
              d="M32 70 C32 26 108 26 108 70 L108 112 L92 100 L78 114 L62 100 L48 114 L32 100 Z"
              fill={c1}
              stroke={c3}
              strokeWidth="3"
            />
            <circle cx="54" cy="64" r="7" fill={c3} />
            <circle cx="86" cy="64" r="7" fill={c3} />
            <ellipse cx="70" cy="82" rx="8" ry="6" fill={c3} />
          </g>
        )}

        {/* Towering Boss Archetypes */}
        {monster.kind === 'slime_boss' && (
          <g>
            <rect x="16" y="34" width="108" height="88" rx="28" fill={c2} stroke="#0f172a" strokeWidth="3.5" />
            <rect x="28" y="46" width="84" height="62" rx="18" fill={c1} opacity="0.82" />
            <rect x="42" y="64" width="15" height="15" rx="3" fill="#0f172a" />
            <rect x="83" y="64" width="15" height="15" rx="3" fill="#0f172a" />
            <rect x="46" y="67" width="5" height="5" fill="#fde047" />
            <rect x="87" y="67" width="5" height="5" fill="#fde047" />
            <path d="M52 94 Q70 104 88 94" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'wolf_boss' && (
          <g>
            <polygon points="28,46 38,10 60,36" fill={c2} stroke="#0f172a" strokeWidth="3.5" />
            <polygon points="112,46 102,10 80,36" fill={c2} stroke="#0f172a" strokeWidth="3.5" />
            <rect x="24" y="32" width="92" height="86" rx="26" fill={c1} stroke="#0f172a" strokeWidth="3.5" />
            <ellipse cx="70" cy="86" rx="28" ry="20" fill={c3} />
            <circle cx="50" cy="64" r="7.5" fill="#22d3ee" stroke="#0f172a" strokeWidth="2" />
            <circle cx="90" cy="64" r="7.5" fill="#22d3ee" stroke="#0f172a" strokeWidth="2" />
            <polygon points="62,78 78,78 70,88" fill="#0f172a" />
            <polygon points="56,96 62,105 68,96 74,105 80,96" fill="#fff" />
          </g>
        )}

        {monster.kind === 'deer_boss' && (
          <g>
            <path d="M46 42 L24 8 M32 26 L14 22 M38 30 L44 10" stroke={c3} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M94 42 L116 8 M108 26 L126 22 M102 30 L96 10" stroke={c3} strokeWidth="5.5" strokeLinecap="round" />
            <rect x="30" y="34" width="80" height="84" rx="24" fill={c2} stroke="#e0e7ff" strokeWidth="3.5" />
            <polygon points="70,38 84,58 70,70 56,58" fill={c3} />
            <circle cx="52" cy="70" r="8" fill="#fef08a" />
            <circle cx="88" cy="70" r="8" fill="#fef08a" />
            <circle cx="52" cy="70" r="3" fill="#0f172a" />
            <circle cx="88" cy="70" r="3" fill="#0f172a" />
            <path d="M56 96 Q70 104 84 96" fill="none" stroke="#e0e7ff" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'dragon_boss' && (
          <g>
            <polygon points="44,32 34,8 56,26" fill={c3} />
            <polygon points="96,32 106,8 84,26" fill={c3} />
            <rect x="30" y="28" width="80" height="88" rx="26" fill={c2} stroke="#f5d0fe" strokeWidth="3.5" />
            <ellipse cx="70" cy="90" rx="24" ry="20" fill={c3} opacity="0.35" />
            <circle cx="52" cy="62" r="8" fill={c3} />
            <circle cx="88" cy="62" r="8" fill={c3} />
            <polygon points="52,94 60,104 68,94 76,104 84,94" fill="#fff" />
          </g>
        )}

        {(monster.kind === 'titan_boss' || monster.kind === 'mammoth_boss') && (
          <g>
            <rect x="22" y="34" width="96" height="86" rx="22" fill={c2} stroke={c3} strokeWidth="3.5" />
            <rect x="34" y="44" width="72" height="44" rx="12" fill={c1} opacity="0.65" />
            <rect x="44" y="58" width="18" height="10" rx="3" fill="#fef08a" />
            <rect x="78" y="58" width="18" height="10" rx="3" fill="#fef08a" />
            {monster.kind === 'mammoth_boss' && (
              <>
                <path d="M40 94 Q20 108 18 82" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
                <path d="M100 94 Q120 108 122 82" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {(monster.kind === 'phoenix_boss' || monster.kind === 'basilisk_boss' || monster.kind === 'sphinx_boss' || monster.kind === 'shadow_lord') && (
          <g>
            <polygon points="70,18 106,46 98,112 42,112 34,46" fill={c2} stroke={c3} strokeWidth="3.5" />
            <polygon points="70,30 94,54 88,100 52,100 46,54" fill={c1} opacity="0.5" />
            <circle cx="54" cy="64" r="7.5" fill="#fef08a" />
            <circle cx="86" cy="64" r="7.5" fill="#fef08a" />
            <polygon points="62,80 78,80 70,90" fill={c3} />
          </g>
        )}

        {/* Top Accessories */}
        {monster.accessory === 'crown' && (
          <polygon points="48,30 56,10 66,24 70,6 74,24 84,10 92,30" fill="#fde047" stroke="#92400e" strokeWidth="2.5" />
        )}
        {monster.accessory === 'crystals' && (
          <g>
            <polygon points="52,32 58,12 66,30" fill="#22d3ee" stroke="#083344" strokeWidth="2" />
            <polygon points="74,30 82,12 88,32" fill="#a78bfa" stroke="#312e81" strokeWidth="2" />
          </g>
        )}
        {monster.accessory === 'spikes' && (
          <g>
            <polygon points="46,34 52,16 58,34" fill={c3} />
            <polygon points="64,30 70,12 76,30" fill={c3} />
            <polygon points="82,34 88,16 94,34" fill={c3} />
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
