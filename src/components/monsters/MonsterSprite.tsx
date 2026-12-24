import React, {useId} from 'react';
import {
  MONSTER_ANIM_CLASS,
  type MonsterDef,
} from '../../games/math-forest/content/monsterTypes';

interface MonsterSpriteProps {
  monster: MonsterDef;
  shielded?: boolean;
  enraged?: boolean;
  milestone?: boolean;
  className?: string;
}

export const MonsterSprite: React.FC<MonsterSpriteProps> = ({
  monster,
  shielded = false,
  enraged = false,
  milestone = false,
  className = 'w-32 h-32',
}) => {
  const [c1, c2, c3] = monster.colors;
  const animCls = MONSTER_ANIM_CLASS[monster.animStyle] || 'animate-float-slow';
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  const gradBody = `ms-body-${uid}`;
  const gradBodyVert = `ms-bodyv-${uid}`;
  const gradAccent = `ms-acc-${uid}`;
  const gradGlow = `ms-glow-${uid}`;
  const gradWing = `ms-wing-${uid}`;
  const gradGold = `ms-gold-${uid}`;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {monster.isBoss && (
        <div
          className={`pointer-events-none absolute rounded-full blur-lg transition-opacity ${
            milestone ? '-inset-1.5 blur-xl' : 'inset-0.5'
          } ${
            enraged
              ? 'bg-rose-500/50 animate-pulse'
              : milestone
              ? 'bg-amber-400/28 animate-pulse'
              : 'bg-violet-500/32'
          }`}
        />
      )}

      {/* Subtle Trait Aura */}
      {monster.trait === 'star_aura' && (
        <div className="pointer-events-none absolute inset-0 rounded-full bg-amber-300/20 blur-md animate-pulse" />
      )}
      {monster.trait === 'ember' && (
        <div className="pointer-events-none absolute inset-2 rounded-full bg-orange-500/20 blur-md" />
      )}
      {monster.trait === 'frost' && (
        <div className="pointer-events-none absolute inset-2 rounded-full bg-cyan-400/20 blur-md" />
      )}
      {monster.trait === 'shadow_veil' && (
        <div className="pointer-events-none absolute inset-1 rounded-full bg-purple-900/45 blur-md" />
      )}

      <svg
        viewBox="0 0 140 140"
        data-anim={monster.animStyle}
        data-trait={monster.trait}
        data-kind={monster.kind}
        className={`relative z-10 w-full h-full overflow-visible ${animCls}`}
      >
        <defs>
          <linearGradient id={gradBody} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="65%" stopColor={c2} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={gradBodyVert} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="55%" stopColor={c2} />
            <stop offset="100%" stopColor={c3} stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={gradAccent} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c3} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
          <linearGradient id={gradWing} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} stopOpacity="0.95" />
            <stop offset="50%" stopColor={c2} stopOpacity="0.92" />
            <stop offset="100%" stopColor={c3} stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id={gradGlow} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={c3} stopOpacity="0.9" />
            <stop offset="60%" stopColor={c1} stopOpacity="0.45" />
            <stop offset="100%" stopColor={c2} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={gradGold} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>

        {/* Ground Contact Shadow */}
        <ellipse
          cx="70"
          cy="128"
          rx={milestone ? 56 : monster.isBoss ? 50 : 38}
          ry={milestone ? 9.5 : monster.isBoss ? 8.5 : 7.5}
          fill="#09071a"
          opacity={milestone ? '0.62' : '0.52'}
        />

        {/* Back Accessory: Wings, Flames, or Rune Ring */}
        {monster.accessory === 'wings' && (
          <g>
            <path
              d="M42 70 C24 44 10 34 6 42 C10 56 14 70 18 82 C28 74 35 76 42 84 Z"
              fill={`url(#${gradWing})`}
              opacity="0.94"
              stroke="#0f172a"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M40 72 L14 48 M38 78 L20 72" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M98 70 C116 44 130 34 134 42 C130 56 126 70 122 82 C112 74 105 76 98 84 Z"
              fill={`url(#${gradWing})`}
              opacity="0.94"
              stroke="#0f172a"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M100 72 L126 48 M102 78 L120 72" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}
        {monster.accessory === 'flames' && (
          <g opacity="0.88">
            <path
              d="M32 98 C14 70 22 34 44 46 C46 18 72 12 70 38 C90 16 114 34 98 62 C120 68 114 100 96 108 Z"
              fill="#f97316"
            />
            <path
              d="M42 96 C28 74 36 48 52 56 C54 34 72 28 70 48 C84 32 100 44 90 66 C104 72 98 96 86 104 Z"
              fill="#fde047"
              opacity="0.72"
            />
          </g>
        )}
        {monster.accessory === 'rune_ring' && (
          <g opacity="0.88">
            <ellipse
              cx="70"
              cy="72"
              rx="56"
              ry="20"
              transform="rotate(-14 70 72)"
              fill="none"
              stroke={c3}
              strokeWidth="2.8"
              strokeDasharray="7 5"
            />
            <circle cx="19" cy="84" r="3.5" fill={c3} />
            <circle cx="121" cy="60" r="3.5" fill={c3} />
          </g>
        )}

        {/* ============================================================
            REGULAR MONSTER ARCHETYPES (16) - GRADIENT & LIMB UPGRADE
           ============================================================ */}

        {monster.kind === 'slime' && (
          <g>
            {/* Gooey puddle skirt */}
            <ellipse cx="70" cy="119" rx="48" ry="9" fill={c2} stroke="#0f172a" strokeWidth="2.5" />
            <path
              d="M24 106 C20 68 32 36 70 36 C108 36 120 68 116 106 C116 118 24 118 24 106 Z"
              fill={`url(#${gradBody})`}
              stroke="#0f172a"
              strokeWidth="3"
            />
            {/* Translucent inner core + bubbles */}
            <path
              d="M36 98 C34 72 44 48 70 48 C96 48 106 72 104 98 C104 106 36 106 36 98 Z"
              fill={c1}
              opacity="0.65"
            />
            <ellipse cx="52" cy="52" rx="14" ry="6" transform="rotate(-16 52 52)" fill="#ffffff" opacity="0.48" />
            <circle cx="88" cy="58" r="4" fill="#ffffff" opacity="0.4" />
            <circle cx="40" cy="88" r="3.2" fill={c3} opacity="0.55" />
            {/* Eyes + catchlights */}
            <rect x="44" y="68" width="13" height="14" rx="4" fill="#0f172a" />
            <rect x="83" y="68" width="13" height="14" rx="4" fill="#0f172a" />
            <circle cx="49" cy="73" r="2.6" fill="#ffffff" />
            <circle cx="88" cy="73" r="2.6" fill="#ffffff" />
            <ellipse cx="42" cy="87" rx="4.5" ry="2.5" fill={c3} opacity="0.45" />
            <ellipse cx="98" cy="87" rx="4.5" ry="2.5" fill={c3} opacity="0.45" />
            <path d="M58 94 Q70 101 82 94" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'wolf' && (
          <g>
            {/* Bushy tail */}
            <path
              d="M98 96 C122 92 130 68 118 58 C112 68 104 80 96 88 Z"
              fill={c2}
              stroke="#0f172a"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Compact prowling body + paws */}
            <ellipse cx="70" cy="94" rx="34" ry="26" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="52" cy="118" rx="10" ry="6" fill={c1} stroke="#0f172a" strokeWidth="2.5" />
            <ellipse cx="88" cy="118" rx="10" ry="6" fill={c1} stroke="#0f172a" strokeWidth="2.5" />
            {/* Ears */}
            <polygon points="32,52 38,16 58,38" fill={c2} stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="38,44 41,24 52,38" fill={c3} opacity="0.65" />
            <polygon points="108,52 102,16 82,38" fill={c2} stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="102,44 99,24 88,38" fill={c3} opacity="0.65" />
            {/* Fur collar ruff */}
            <polygon points="40,80 54,92 70,84 86,92 100,80 92,102 70,108 48,102" fill={c3} opacity="0.82" />
            {/* Head */}
            <rect x="29" y="34" width="82" height="64" rx="26" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="78" rx="24" ry="16" fill="#e2e8f0" />
            <path d="M44 54 L58 60 M96 54 L82 60" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="52" cy="63" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="88" cy="63" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="53" cy="62" r="2.2" fill="#0f172a" />
            <circle cx="87" cy="62" r="2.2" fill="#0f172a" />
            <polygon points="64,74 76,74 70,82" fill="#0f172a" />
            <path d="M62 86 Q70 91 78 86" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'fox_spirit' && (
          <g>
            {/* Double mystic flame tail */}
            <path
              d="M96 96 C128 88 136 52 114 46 C108 62 102 74 96 82 Z"
              fill={`url(#${gradAccent})`}
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            <path
              d="M114 46 C118 52 116 62 108 68 C116 64 126 56 122 48 Z"
              fill="#fff7ed"
              opacity="0.85"
            />
            {/* Slender spirit torso + paws */}
            <ellipse cx="70" cy="96" rx="26" ry="22" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <ellipse cx="56" cy="117" rx="8" ry="5.5" fill={c1} stroke="#0f172a" strokeWidth="2.4" />
            <ellipse cx="84" cy="117" rx="8" ry="5.5" fill={c1} stroke="#0f172a" strokeWidth="2.4" />
            {/* Ears */}
            <polygon points="33,52 26,14 60,36" fill={c2} stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="37,46 33,22 52,36" fill="#fff7ed" opacity="0.7" />
            <polygon points="107,52 114,14 80,36" fill={c2} stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="103,46 107,22 88,36" fill="#fff7ed" opacity="0.7" />
            {/* Head */}
            <ellipse cx="70" cy="68" rx="39" ry="33" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <polygon points="48,68 70,98 92,68 70,78" fill="#fff7ed" />
            <circle cx="70" cy="48" r="4" fill={c3} opacity="0.9" />
            <circle cx="54" cy="62" r="5.5" fill="#0f172a" />
            <circle cx="86" cy="62" r="5.5" fill="#0f172a" />
            <circle cx="56" cy="60" r="2.2" fill="#fff" />
            <circle cx="88" cy="60" r="2.2" fill="#fff" />
            <polygon points="65,73 75,73 70,80" fill="#0f172a" />
          </g>
        )}

        {monster.kind === 'mushroom' && (
          <g>
            {/* Stubby root feet */}
            <ellipse cx="56" cy="117" rx="10" ry="6" fill={c3} stroke="#0f172a" strokeWidth="2.5" />
            <ellipse cx="84" cy="117" rx="10" ry="6" fill={c3} stroke="#0f172a" strokeWidth="2.5" />
            {/* Stem */}
            <rect x="46" y="66" width="48" height="50" rx="18" fill={c3} stroke="#0f172a" strokeWidth="3" />
            <path d="M52 72 H88 V80 Q70 86 52 80 Z" fill="#0f172a" opacity="0.14" />
            {/* Spotted dome cap */}
            <path
              d="M14 74 C14 18 126 18 126 74 Q70 86 14 74 Z"
              fill={`url(#${gradBody})`}
              stroke="#0f172a"
              strokeWidth="3"
            />
            <ellipse cx="42" cy="46" rx="9" ry="7" fill="#ffffff" opacity="0.92" />
            <ellipse cx="76" cy="34" rx="10" ry="7" fill="#ffffff" opacity="0.92" />
            <circle cx="104" cy="52" r="6.5" fill="#ffffff" opacity="0.9" />
            <circle cx="28" cy="60" r="4.5" fill="#ffffff" opacity="0.78" />
            <circle cx="58" cy="90" r="5" fill="#0f172a" />
            <circle cx="82" cy="90" r="5" fill="#0f172a" />
            <circle cx="60" cy="88" r="1.8" fill="#ffffff" />
            <circle cx="84" cy="88" r="1.8" fill="#ffffff" />
            <path d="M62 103 Q70 109 78 103" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'bat' && (
          <g>
            {/* Scalloped bat wings with wing bones */}
            <path
              d="M44 66 Q18 28 6 56 Q16 68 18 84 Q30 74 44 84 Z"
              fill={`url(#${gradWing})`}
              stroke="#0f172a"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M42 66 L14 48 M42 72 L22 72" stroke="#0f172a" strokeWidth="1.8" opacity="0.55" />
            <path
              d="M96 66 Q122 28 134 56 Q124 68 122 84 Q110 74 96 84 Z"
              fill={`url(#${gradWing})`}
              stroke="#0f172a"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M98 66 L126 48 M98 72 L118 72" stroke="#0f172a" strokeWidth="1.8" opacity="0.55" />
            {/* Ears */}
            <polygon points="48,48 50,22 65,42" fill={c1} stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points="92,48 90,22 75,42" fill={c1} stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
            {/* Fuzzy body + tiny claws */}
            <circle cx="70" cy="72" r="28" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="82" rx="18" ry="14" fill={c2} opacity="0.55" />
            <path d="M58 98 L54 108 M62 98 L60 108 M82 98 L86 108 M78 98 L80 108" stroke={c3} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="58" cy="66" r="5.5" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="82" cy="66" r="5.5" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="59" cy="65" r="2" fill="#fff" />
            <circle cx="83" cy="65" r="2" fill="#fff" />
            <polygon points="62,80 66,87 70,80 74,87 78,80" fill="#fff" />
          </g>
        )}

        {monster.kind === 'beetle' && (
          <g>
            {/* 6 articulated carapace legs */}
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path
                  d={`M38 ${62 + i * 14} L18 ${54 + i * 16} L12 ${70 + i * 16}`}
                  fill="none"
                  stroke={c2}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={`M102 ${62 + i * 14} L122 ${54 + i * 16} L128 ${70 + i * 16}`}
                  fill="none"
                  stroke={c2}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {/* Pincer mandibles */}
            <path d="M58 34 Q50 20 62 18" fill="none" stroke={c3} strokeWidth="4" strokeLinecap="round" />
            <path d="M82 34 Q90 20 78 18" fill="none" stroke={c3} strokeWidth="4" strokeLinecap="round" />
            {/* Glossy shell */}
            <ellipse cx="70" cy="76" rx="37" ry="39" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <line x1="70" y1="54" x2="70" y2="115" stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="52" cy="74" rx="8" ry="18" transform="rotate(-14 52 74)" fill="#ffffff" opacity="0.24" />
            <ellipse cx="70" cy="48" rx="24" ry="14" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <circle cx="58" cy="47" r="5" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="82" cy="47" r="5" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="59" cy="46" r="1.8" fill="#fff" />
            <circle cx="83" cy="46" r="1.8" fill="#fff" />
          </g>
        )}

        {monster.kind === 'crystal_orb' && (
          <g>
            {/* Orbiting mini crystal shards */}
            <polygon points="22,64 28,50 34,64 28,74" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <polygon points="106,68 112,54 118,68 112,78" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            {/* Faceted core */}
            <polygon points="70,18 112,56 96,108 44,108 28,56" fill={`url(#${gradBody})`} stroke={c3} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="70,30 98,58 86,96 54,96 42,58" fill={c1} opacity="0.72" />
            <polygon points="56,40 70,32 68,58" fill="#ffffff" opacity="0.58" />
            <line x1="70" y1="18" x2="70" y2="30" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2" />
            <circle cx="56" cy="68" r="6.2" fill="#0f172a" />
            <circle cx="84" cy="68" r="6.2" fill="#0f172a" />
            <circle cx="58" cy="66" r="2.4" fill="#fff" />
            <circle cx="86" cy="66" r="2.4" fill="#fff" />
            <path d="M62 84 Q70 91 78 84" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'lantern_imp' && (
          <g>
            {/* Imp claws gripping sides */}
            <ellipse cx="32" cy="78" rx="8" ry="6" fill={c2} stroke="#0f172a" strokeWidth="2.5" />
            <ellipse cx="108" cy="78" rx="8" ry="6" fill={c2} stroke="#0f172a" strokeWidth="2.5" />
            {/* Handle + inner glow */}
            <path d="M54 34 Q70 12 86 34" fill="none" stroke="#fbbf24" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="38" y="34" width="64" height="72" rx="16" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="46" y="42" width="48" height="54" rx="10" fill={`url(#${gradBodyVert})`} />
            <circle cx="70" cy="68" r="22" fill={`url(#${gradGlow})`} />
            {/* Bars + glowing face */}
            <line x1="70" y1="42" x2="70" y2="96" stroke="#0f172a" strokeOpacity="0.22" strokeWidth="2" />
            <circle cx="58" cy="64" r="6" fill="#0f172a" />
            <circle cx="82" cy="64" r="6" fill="#0f172a" />
            <circle cx="59" cy="62" r="2" fill="#fde047" />
            <circle cx="83" cy="62" r="2" fill="#fde047" />
            <path d="M58 82 Q70 92 82 82" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <rect x="34" y="102" width="72" height="11" rx="5.5" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
          </g>
        )}

        {monster.kind === 'mimic' && (
          <g>
            {/* Feet + stem */}
            <ellipse cx="54" cy="117" rx="9" ry="5" fill={c3} stroke="#0f172a" strokeWidth="2.4" />
            <ellipse cx="86" cy="117" rx="9" ry="5" fill={c3} stroke="#0f172a" strokeWidth="2.4" />
            <rect x="40" y="64" width="60" height="52" rx="14" fill={c3} stroke="#0f172a" strokeWidth="3" />
            {/* Cap + lock teeth */}
            <path d="M16 68 C16 20 124 20 124 68 Z" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <circle cx="44" cy="46" r="8" fill="#fff1f2" />
            <circle cx="88" cy="42" r="9" fill="#fff1f2" />
            <circle cx="68" cy="30" r="6" fill="#fff1f2" />
            <circle cx="56" cy="84" r="5.5" fill="#0f172a" />
            <circle cx="84" cy="84" r="5.5" fill="#0f172a" />
            <circle cx="58" cy="82" r="2" fill="#fde047" />
            <circle cx="86" cy="82" r="2" fill="#fde047" />
            <polygon points="56,98 62,106 68,98 74,106 80,98 86,106" fill="#fff" stroke="#0f172a" strokeWidth="1.2" />
          </g>
        )}

        {monster.kind === 'golem' && (
          <g>
            {/* Detached stone fists */}
            <rect x="12" y="68" width="18" height="24" rx="6" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <rect x="110" y="68" width="18" height="24" rx="6" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            {/* Craggy torso + legs */}
            <rect x="40" y="102" width="22" height="18" rx="5" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <rect x="78" y="102" width="22" height="18" rx="5" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <polygon points="34,34 70,18 106,34 114,106 26,106" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="48,48 70,38 92,48 92,92 48,92" fill={c1} opacity="0.52" />
            {/* Glowing visor + rune */}
            <rect x="46" y="58" width="16" height="9" rx="3" fill="#22d3ee" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="78" y="58" width="16" height="9" rx="3" fill="#22d3ee" stroke="#0f172a" strokeWidth="1.5" />
            <polygon points="70,74 78,84 70,94 62,84" fill={c3} opacity="0.9" />
          </g>
        )}

        {monster.kind === 'boar' && (
          <g>
            {/* Hooves + tufted ears */}
            <ellipse cx="48" cy="115" rx="9" ry="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
            <ellipse cx="92" cy="115" rx="9" ry="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.2" />
            <polygon points="34,48 26,26 48,38" fill={c1} stroke="#0f172a" strokeWidth="2.6" />
            <polygon points="106,48 114,26 92,38" fill={c1} stroke="#0f172a" strokeWidth="2.6" />
            {/* Mane + stocky body */}
            <polygon points="56,34 70,22 84,34 76,46 64,46" fill={c1} stroke="#0f172a" strokeWidth="2.2" />
            <ellipse cx="70" cy="76" rx="44" ry="36" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="86" rx="19" ry="13" fill={c1} stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="64" cy="86" r="3" fill="#0f172a" />
            <circle cx="76" cy="86" r="3" fill="#0f172a" />
            <circle cx="48" cy="64" r="5.5" fill="#0f172a" />
            <circle cx="92" cy="64" r="5.5" fill="#0f172a" />
            <circle cx="50" cy="62" r="2" fill="#fff" />
            <circle cx="94" cy="62" r="2" fill="#fff" />
            {/* Curved tusks */}
            <path d="M46 92 Q34 82 38 70" fill="none" stroke={c3} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M94 92 Q106 82 102 70" fill="none" stroke={c3} strokeWidth="5.5" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'spider' && (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path
                  d={`M40 ${68 + i * 10} L16 ${56 + i * 14} L10 ${78 + i * 14}`}
                  fill="none"
                  stroke={c2}
                  strokeWidth="4.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={`M100 ${68 + i * 10} L124 ${56 + i * 14} L130 ${78 + i * 14}`}
                  fill="none"
                  stroke={c2}
                  strokeWidth="4.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}
            <ellipse cx="70" cy="54" rx="22" ry="18" fill={c2} stroke="#0f172a" strokeWidth="2.6" />
            <circle cx="70" cy="78" r="33" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="56" cy="64" rx="8" ry="4" transform="rotate(-24 56 64)" fill="#ffffff" opacity="0.22" />
            <circle cx="56" cy="74" r="6" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="84" cy="74" r="6" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="70" cy="62" r="4.5" fill={c3} stroke="#0f172a" strokeWidth="1.2" />
            <circle cx="57" cy="72" r="2" fill="#fff" />
            <circle cx="85" cy="72" r="2" fill="#fff" />
            <path d="M58 94 Q70 88 82 94" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'owl' && (
          <g>
            {/* Folded wings */}
            <path d="M34 62 Q18 82 32 104 Q44 96 42 74 Z" fill={c2} stroke="#0f172a" strokeWidth="2.6" />
            <path d="M106 62 Q122 82 108 104 Q96 96 98 74 Z" fill={c2} stroke="#0f172a" strokeWidth="2.6" />
            {/* Ear tufts */}
            <polygon points="40,42 32,22 52,34" fill={c2} stroke="#0f172a" strokeWidth="2.4" />
            <polygon points="100,42 108,22 88,34" fill={c2} stroke="#0f172a" strokeWidth="2.4" />
            {/* Body + talons */}
            <ellipse cx="70" cy="74" rx="36" ry="42" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="88" rx="22" ry="23" fill={c3} />
            <path d="M60 88 Q64 92 68 88 M72 88 Q76 92 80 88" fill="none" stroke={c2} strokeWidth="2" strokeLinecap="round" />
            <path d="M54 115 L50 123 M58 115 L58 123 M82 115 L82 123 M86 115 L90 123" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="54" cy="59" r="12" fill="#fff" stroke={c2} strokeWidth="3" />
            <circle cx="86" cy="59" r="12" fill="#fff" stroke={c2} strokeWidth="3" />
            <circle cx="54" cy="59" r="5" fill="#0f172a" />
            <circle cx="86" cy="59" r="5" fill="#0f172a" />
            <circle cx="56" cy="57" r="2" fill="#fff" />
            <circle cx="88" cy="57" r="2" fill="#fff" />
            <polygon points="65,69 75,69 70,79" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.4" />
          </g>
        )}

        {monster.kind === 'crab' && (
          <g>
            {/* Walking legs */}
            {[0, 1].map((i) => (
              <g key={i}>
                <path d={`M36 ${84 + i * 10} L16 ${90 + i * 12} L12 ${108 + i * 8}`} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
                <path d={`M104 ${84 + i * 10} L124 ${90 + i * 12} L128 ${108 + i * 8}`} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
              </g>
            ))}
            {/* Pincer claws */}
            <path d="M38 66 L26 54" stroke={c2} strokeWidth="6" strokeLinecap="round" />
            <path d="M102 66 L114 54" stroke={c2} strokeWidth="6" strokeLinecap="round" />
            <path d="M14 48 C10 34 26 30 32 42 L24 48 L34 52 C26 62 14 58 14 48 Z" fill={c1} stroke="#0f172a" strokeWidth="2.8" />
            <path d="M126 48 C130 34 114 30 108 42 L116 48 L106 52 C114 62 126 58 126 48 Z" fill={c1} stroke="#0f172a" strokeWidth="2.8" />
            {/* Carapace */}
            <ellipse cx="70" cy="84" rx="42" ry="27" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="56" cy="74" rx="12" ry="5" fill="#ffffff" opacity="0.22" />
            <line x1="54" y1="64" x2="54" y2="54" stroke={c2} strokeWidth="4" />
            <line x1="86" y1="64" x2="86" y2="54" stroke={c2} strokeWidth="4" />
            <circle cx="54" cy="52" r="7" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="86" cy="52" r="7" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="54" cy="52" r="3" fill="#0f172a" />
            <circle cx="86" cy="52" r="3" fill="#0f172a" />
            <path d="M56 90 Q70 98 84 90" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'cactus' && (
          <g>
            {/* Terracotta desert pot base */}
            <polygon points="44,104 96,104 88,122 52,122" fill="#b45309" stroke="#0f172a" strokeWidth="2.8" />
            <rect x="40" y="98" width="60" height="9" rx="3" fill="#d97706" stroke="#0f172a" strokeWidth="2.6" />
            {/* Cactus arms + body */}
            <rect x="22" y="58" width="22" height="32" rx="11" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="96" y="52" width="22" height="36" rx="11" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="44" y="28" width="52" height="74" rx="26" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <line x1="60" y1="36" x2="60" y2="96" stroke="#0f172a" strokeOpacity="0.16" strokeWidth="2" />
            <line x1="80" y1="36" x2="80" y2="96" stroke="#0f172a" strokeOpacity="0.16" strokeWidth="2" />
            {/* Crown blossom */}
            <circle cx="70" cy="24" r="6" fill={c3} stroke="#0f172a" strokeWidth="2" />
            <circle cx="58" cy="62" r="5" fill="#0f172a" />
            <circle cx="82" cy="62" r="5" fill="#0f172a" />
            <circle cx="60" cy="60" r="1.8" fill="#fff" />
            <circle cx="84" cy="60" r="1.8" fill="#fff" />
            <path d="M62 80 Q70 86 78 80" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {monster.kind === 'ghost' && (
          <g>
            {/* Ethereal outer glow + wisps */}
            <circle cx="70" cy="68" r="48" fill={`url(#${gradGlow})`} opacity="0.55" />
            <path
              d="M32 70 C32 24 108 24 108 70 L110 112 L94 100 L78 115 L62 100 L46 115 L30 100 Z"
              fill={`url(#${gradBodyVert})`}
              stroke={c3}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M26 76 Q14 68 22 56" fill="none" stroke={c3} strokeWidth="4" strokeLinecap="round" />
            <path d="M114 76 Q126 68 118 56" fill="none" stroke={c3} strokeWidth="4" strokeLinecap="round" />
            <circle cx="54" cy="63" r="7.5" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="86" cy="63" r="7.5" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="55" cy="61" r="2.6" fill="#fff" />
            <circle cx="87" cy="61" r="2.6" fill="#fff" />
            <ellipse cx="70" cy="82" rx="8" ry="6" fill={c3} stroke="#0f172a" strokeWidth="1.6" />
          </g>
        )}

        {/* ============================================================
            FULL-BODIED BOSS ARCHETYPES (15 DISTINCT SILHOUETTES)
           ============================================================ */}

        {/* 1. SLIME BOSS: Towering multi-tier gelatinous king with royal shoulder blobs & floating cores */}
        {monster.kind === 'slime_boss' && (
          <g>
            {/* Wide puddle skirt + bubbling pools */}
            <ellipse cx="70" cy="121" rx="56" ry="10" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <circle cx="20" cy="116" r="8" fill={c1} stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="120" cy="116" r="8" fill={c1} stroke="#0f172a" strokeWidth="2.5" />
            {/* Gooey arm blobs */}
            <path d="M24 88 C8 82 6 106 24 108 Z" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <path d="M116 88 C132 82 134 106 116 108 Z" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            {/* Main royal gelatinous dome */}
            <path
              d="M20 108 C14 66 28 32 70 32 C112 32 126 66 120 108 C116 120 24 120 20 108 Z"
              fill={`url(#${gradBody})`}
              stroke="#0f172a"
              strokeWidth="3.5"
            />
            <path
              d="M32 100 C28 70 40 44 70 44 C100 44 112 70 108 100 C104 110 36 110 32 100 Z"
              fill={c1}
              opacity="0.72"
            />
            {/* Floating internal energy orbs + gloss */}
            <circle cx="42" cy="96" r="5" fill={c3} opacity="0.7" />
            <circle cx="98" cy="92" r="6" fill={c3} opacity="0.7" />
            <circle cx="70" cy="48" r="4" fill="#ffffff" opacity="0.65" />
            <ellipse cx="48" cy="46" rx="16" ry="6" transform="rotate(-14 48 46)" fill="#ffffff" opacity="0.48" />
            {/* Fierce brow & glowing eyes */}
            <path d="M40 60 L58 66 M100 60 L82 66" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="42" y="66" width="16" height="15" rx="4" fill="#0f172a" />
            <rect x="82" y="66" width="16" height="15" rx="4" fill="#0f172a" />
            <circle cx="50" cy="73" r="4" fill="#fde047" />
            <circle cx="90" cy="73" r="4" fill="#fde047" />
            <path d="M52 96 Q70 106 88 96" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="58,99 63,105 68,99 72,99 77,105 82,99" fill="#ffffff" opacity="0.9" />
          </g>
        )}

        {/* 2. WOLF BOSS: Full prowling Dire Wolf with muscular chest, mane ruff, 4 paws & curled tail */}
        {monster.kind === 'wolf_boss' && (
          <g>
            {/* Large curled wolf tail */}
            <path
              d="M102 98 C132 94 136 58 118 46 C114 62 108 78 96 86 Z"
              fill={c2}
              stroke="#0f172a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M118 46 C126 52 126 64 118 72" fill="none" stroke={c3} strokeWidth="3.5" strokeLinecap="round" />
            {/* Muscular haunches & torso */}
            <ellipse cx="70" cy="94" rx="38" ry="26" fill={c2} stroke="#0f172a" strokeWidth="3.2" />
            {/* Forelegs + clawed paws */}
            <rect x="38" y="96" width="15" height="24" rx="6" fill={c1} stroke="#0f172a" strokeWidth="2.8" />
            <rect x="87" y="96" width="15" height="24" rx="6" fill={c1} stroke="#0f172a" strokeWidth="2.8" />
            <ellipse cx="45" cy="120" rx="11" ry="6" fill={c3} stroke="#0f172a" strokeWidth="2.5" />
            <ellipse cx="95" cy="120" rx="11" ry="6" fill={c3} stroke="#0f172a" strokeWidth="2.5" />
            {/* Spiky chest mane */}
            <polygon
              points="34,76 48,92 60,82 70,98 80,82 92,92 106,76 96,104 70,112 44,104"
              fill={c3}
              stroke="#0f172a"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Tall wolf ears */}
            <polygon points="32,50 34,12 58,36" fill={c2} stroke="#0f172a" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="38,44 39,22 52,36" fill={c3} opacity="0.7" />
            <polygon points="108,50 106,12 82,36" fill={c2} stroke="#0f172a" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="102,44 101,22 88,36" fill={c3} opacity="0.7" />
            {/* Head + snout + fangs */}
            <rect x="28" y="32" width="84" height="58" rx="24" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3.2" />
            <ellipse cx="70" cy="74" rx="26" ry="17" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
            <path d="M40 50 L58 58 M100 50 L82 58" stroke="#0f172a" strokeWidth="3.4" strokeLinecap="round" />
            <circle cx="51" cy="60" r="7" fill="#22d3ee" stroke="#0f172a" strokeWidth="2" />
            <circle cx="89" cy="60" r="7" fill="#22d3ee" stroke="#0f172a" strokeWidth="2" />
            <circle cx="52" cy="59" r="2.6" fill="#0f172a" />
            <circle cx="88" cy="59" r="2.6" fill="#0f172a" />
            <polygon points="63,71 77,71 70,80" fill="#0f172a" />
            <polygon points="56,84 62,92 68,84 74,92 80,84" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
          </g>
        )}

        {/* 3. DEER BOSS: Forest Stag / Wendigo Spirit with towering antlers, rune cloak & hooves */}
        {monster.kind === 'deer_boss' && (
          <g>
            {/* Tattered forest cloak & slender legs */}
            <path
              d="M34 66 L22 116 L46 112 L58 122 L70 112 L82 122 L94 112 L118 116 L106 66 Z"
              fill={`url(#${gradBody})`}
              stroke="#e0e7ff"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Glowing rib/rune motif on cloak chest */}
            <path d="M54 84 H86 M58 94 H82 M62 104 H78" stroke={c3} strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
            <polygon points="70,74 78,86 70,98 62,86" fill={c3} opacity="0.9" />
            {/* Clawed forelimbs */}
            <path d="M36 74 L18 92 L24 100" fill="none" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M104 74 L122 92 L116 100" fill="none" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
            {/* Branching antlers */}
            <path d="M50 38 L24 10 M34 24 L14 22 M40 28 L44 10" stroke={c3} strokeWidth="5" strokeLinecap="round" />
            <path d="M90 38 L116 10 M106 24 L126 22 M100 28 L96 10" stroke={c3} strokeWidth="5" strokeLinecap="round" />
            {/* Stag skull mask head */}
            <path
              d="M42 36 C42 26 98 26 98 36 L90 72 C84 82 56 82 50 72 Z"
              fill={c2}
              stroke="#e0e7ff"
              strokeWidth="3"
            />
            <polygon points="70,34 80,50 70,60 60,50" fill={c3} opacity="0.85" />
            <circle cx="56" cy="58" r="7" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="84" cy="58" r="7" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="56" cy="58" r="2.8" fill="#0f172a" />
            <circle cx="84" cy="58" r="2.8" fill="#0f172a" />
          </g>
        )}

        {/* 4. DRAGON BOSS: Full Winged Dragon with spread wings, arched neck, belly scales & barbed tail */}
        {monster.kind === 'dragon_boss' && (
          <g>
            {/* Spread bat/dragon wings */}
            <path
              d="M46 66 L10 26 L16 58 L8 72 L28 74 L44 86 Z"
              fill={`url(#${gradWing})`}
              stroke="#0f172a"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M94 66 L130 26 L124 58 L132 72 L112 74 L96 86 Z"
              fill={`url(#${gradWing})`}
              stroke="#0f172a"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Barbed curved tail */}
            <path
              d="M94 104 C122 108 130 88 120 78"
              fill="none"
              stroke={c2}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polygon points="122,74 132,72 124,84" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            {/* Plated torso & hind legs */}
            <ellipse cx="70" cy="90" rx="30" ry="26" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3.2" />
            <ellipse cx="70" cy="92" rx="18" ry="20" fill={c3} opacity="0.45" />
            <path d="M56 84 H84 M54 94 H86 M58 104 H82" stroke="#0f172a" strokeOpacity="0.35" strokeWidth="2" />
            <ellipse cx="48" cy="118" rx="12" ry="6" fill={c1} stroke="#0f172a" strokeWidth="2.6" />
            <ellipse cx="92" cy="118" rx="12" ry="6" fill={c1} stroke="#0f172a" strokeWidth="2.6" />
            {/* Horned Dragon Head */}
            <polygon points="48,36 34,12 58,28" fill={c3} stroke="#0f172a" strokeWidth="2.2" />
            <polygon points="92,36 106,12 82,28" fill={c3} stroke="#0f172a" strokeWidth="2.2" />
            <rect x="42" y="26" width="56" height="44" rx="18" fill={`url(#${gradBody})`} stroke="#f5d0fe" strokeWidth="2.8" />
            <circle cx="56" cy="46" r="6.5" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="84" cy="46" r="6.5" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <ellipse cx="56" cy="46" rx="2" ry="4.5" fill="#0f172a" />
            <ellipse cx="84" cy="46" rx="2" ry="4.5" fill="#0f172a" />
            <polygon points="56,62 62,69 68,62 74,69 80,62 84,68" fill="#ffffff" />
          </g>
        )}

        {/* 5. TITAN BOSS: Massive Craggy Colossus with boulder fists, glowing chest core & pillar legs */}
        {monster.kind === 'titan_boss' && (
          <g>
            {/* Heavy pillar legs */}
            <rect x="38" y="96" width="24" height="26" rx="6" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="78" y="96" width="24" height="26" rx="6" fill={c2} stroke="#0f172a" strokeWidth="3" />
            {/* Broad boulder shoulders & torso */}
            <polygon
              points="26,42 52,28 88,28 114,42 106,102 34,102"
              fill={`url(#${gradBody})`}
              stroke={c3}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Massive detached stone gauntlets */}
            <rect x="8" y="54" width="22" height="36" rx="8" fill={c2} stroke={c3} strokeWidth="2.8" />
            <rect x="110" y="54" width="22" height="36" rx="8" fill={c2} stroke={c3} strokeWidth="2.8" />
            <line x1="12" y1="78" x2="26" y2="78" stroke="#0f172a" strokeWidth="2.2" />
            <line x1="114" y1="78" x2="128" y2="78" stroke="#0f172a" strokeWidth="2.2" />
            {/* Chest rune core */}
            <polygon points="70,66 84,80 70,94 56,80" fill={c3} stroke="#0f172a" strokeWidth="2" />
            <polygon points="70,72 77,80 70,88 63,80" fill="#ffffff" opacity="0.7" />
            {/* Visor eyes */}
            <rect x="44" y="44" width="18" height="9" rx="3" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="78" y="44" width="18" height="9" rx="3" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
          </g>
        )}

        {/* 6. PHOENIX BOSS: Solar Phoenix with spread flame wings, feathered tail plumes & crested beak */}
        {monster.kind === 'phoenix_boss' && (
          <g>
            {/* Spread fiery wings */}
            <path
              d="M52 64 C24 22 6 32 8 54 C14 58 22 66 16 78 C28 74 36 80 48 84 Z"
              fill={`url(#${gradWing})`}
              stroke="#0f172a"
              strokeWidth="2.6"
            />
            <path
              d="M88 64 C116 22 134 32 132 54 C126 58 118 66 124 78 C112 74 104 80 92 84 Z"
              fill={`url(#${gradWing})`}
              stroke="#0f172a"
              strokeWidth="2.6"
            />
            {/* Fanning tail plumes */}
            <path d="M58 96 L44 124 L62 108 L70 126 L78 108 L96 124 L82 96 Z" fill={c3} stroke="#0f172a" strokeWidth="2.2" />
            {/* Sleek feathered chest + crest */}
            <polygon points="70,14 60,34 80,34" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
            <ellipse cx="70" cy="68" rx="22" ry="34" fill={`url(#${gradBodyVert})`} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="78" rx="13" ry="18" fill="#fef08a" opacity="0.55" />
            {/* Eyes + sharp golden beak */}
            <circle cx="59" cy="52" r="5.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
            <circle cx="81" cy="52" r="5.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
            <circle cx="60" cy="51" r="2" fill="#0f172a" />
            <circle cx="80" cy="51" r="2" fill="#0f172a" />
            <polygon points="64,60 76,60 70,72" fill={`url(#${gradGold})`} stroke="#0f172a" strokeWidth="1.8" />
          </g>
        )}

        {/* 7. MAMMOTH BOSS: Towering Woolly Mammoth with shaggy fur cape, raised trunk, ivory tusks & pillars */}
        {monster.kind === 'mammoth_boss' && (
          <g>
            {/* Floppy furry ears */}
            <ellipse cx="28" cy="54" rx="12" ry="20" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <ellipse cx="112" cy="54" rx="12" ry="20" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            {/* Pillar legs + toenails */}
            <rect x="38" y="96" width="22" height="26" rx="7" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <rect x="80" y="96" width="22" height="26" rx="7" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <circle cx="44" cy="120" r="3" fill="#fef3c7" />
            <circle cx="54" cy="120" r="3" fill="#fef3c7" />
            <circle cx="86" cy="120" r="3" fill="#fef3c7" />
            <circle cx="96" cy="120" r="3" fill="#fef3c7" />
            {/* Shaggy woolly body */}
            <path
              d="M28 62 C28 24 112 24 112 62 L116 98 Q100 108 86 98 Q70 108 54 98 Q40 108 24 98 Z"
              fill={`url(#${gradBody})`}
              stroke="#0f172a"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Big curved ivory tusks */}
            <path d="M52 78 Q22 96 18 64" fill="none" stroke="#fef9c3" strokeWidth="7" strokeLinecap="round" />
            <path d="M52 78 Q22 96 18 64" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
            <path d="M88 78 Q118 96 122 64" fill="none" stroke="#fef9c3" strokeWidth="7" strokeLinecap="round" />
            {/* Articulated curled trunk */}
            <path
              d="M64 68 C62 88 64 106 78 106 C86 106 86 96 80 94"
              fill="none"
              stroke={c1}
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M64 68 C62 88 64 106 78 106 C86 106 86 96 80 94"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.3"
            />
            {/* Fierce eyes */}
            <circle cx="52" cy="54" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="88" cy="54" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="53" cy="54" r="2.2" fill="#0f172a" />
            <circle cx="87" cy="54" r="2.2" fill="#0f172a" />
          </g>
        )}

        {/* 8. BASILISK BOSS: Crowned hooded Cobra-Lizard with coiled base, clawed arms & forked tongue */}
        {monster.kind === 'basilisk_boss' && (
          <g>
            {/* Coiled scaly lower body */}
            <ellipse cx="70" cy="110" rx="46" ry="15" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <ellipse cx="70" cy="96" rx="34" ry="14" fill={c1} stroke="#0f172a" strokeWidth="2.8" />
            {/* Cobra hood crest */}
            <path
              d="M70 22 C36 22 22 54 34 78 L54 88 L86 88 L106 78 C118 54 104 22 70 22 Z"
              fill={`url(#${gradBody})`}
              stroke={c3}
              strokeWidth="3"
            />
            {/* Fore-claws */}
            <path d="M36 82 L22 92 L26 98" fill="none" stroke={c1} strokeWidth="5" strokeLinecap="round" />
            <path d="M104 82 L118 92 L114 98" fill="none" stroke={c1} strokeWidth="5" strokeLinecap="round" />
            {/* Head + slit eyes + forked tongue */}
            <ellipse cx="70" cy="52" rx="22" ry="20" fill={c2} stroke="#0f172a" strokeWidth="2.8" />
            <circle cx="60" cy="48" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
            <circle cx="80" cy="48" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
            <ellipse cx="60" cy="48" rx="1.8" ry="4.5" fill="#0f172a" />
            <ellipse cx="80" cy="48" rx="1.8" ry="4.5" fill="#0f172a" />
            <path d="M70 66 L70 78 L65 84 M70 78 L75 84" stroke="#fb7185" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        )}

        {/* 9. SPHINX BOSS: Cosmic Winged Lion with Nemes headdress, outstretched paws & rune collar */}
        {monster.kind === 'sphinx_boss' && (
          <g>
            {/* Spread golden-accented wings */}
            <path d="M46 66 L12 30 L18 68 L44 82 Z" fill={c1} stroke={c3} strokeWidth="2.5" />
            <path d="M94 66 L128 30 L122 68 L96 82 Z" fill={c1} stroke={c3} strokeWidth="2.5" />
            {/* Lion body + outstretched front paws */}
            <ellipse cx="70" cy="94" rx="36" ry="22" fill={`url(#${gradBody})`} stroke="#0f172a" strokeWidth="3" />
            <rect x="28" y="106" width="28" height="14" rx="7" fill={c1} stroke="#0f172a" strokeWidth="2.6" />
            <rect x="84" y="106" width="28" height="14" rx="7" fill={c1} stroke="#0f172a" strokeWidth="2.6" />
            {/* Nemes royal headdress */}
            <path
              d="M42 36 C42 20 98 20 98 36 L108 76 L88 80 L52 80 L32 76 Z"
              fill={c2}
              stroke={c3}
              strokeWidth="2.8"
            />
            <line x1="40" y1="52" x2="100" y2="52" stroke={c3} strokeWidth="2.2" />
            <line x1="36" y1="64" x2="104" y2="64" stroke={c3} strokeWidth="2.2" />
            {/* Face + rune collar */}
            <ellipse cx="70" cy="54" rx="20" ry="20" fill={c1} stroke="#0f172a" strokeWidth="2.6" />
            <circle cx="70" cy="34" r="4.5" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="61" cy="52" r="4.8" fill="#fef08a" stroke="#0f172a" strokeWidth="1.4" />
            <circle cx="79" cy="52" r="4.8" fill="#fef08a" stroke="#0f172a" strokeWidth="1.4" />
            <circle cx="61" cy="52" r="2" fill="#0f172a" />
            <circle cx="79" cy="52" r="2" fill="#0f172a" />
            <path d="M52 78 Q70 90 88 78" fill="none" stroke={`url(#${gradGold})`} strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {/* 10. SHADOW LORD: Towering Dark Cloaked Wraith Lord with void orb, hood & floating gauntlets */}
        {monster.kind === 'shadow_lord' && (
          <g>
            {/* Tattered spectral cloak */}
            <path
              d="M70 22 L110 48 L120 116 L98 108 L84 122 L70 110 L56 122 L42 108 L20 116 L30 48 Z"
              fill={`url(#${gradBodyVert})`}
              stroke={c3}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Floating clawed gauntlets */}
            <path d="M12 66 L26 60 L28 84 L14 82 Z" fill={c2} stroke={c3} strokeWidth="2.2" />
            <path d="M128 66 L114 60 L112 84 L126 82 Z" fill={c2} stroke={c3} strokeWidth="2.2" />
            {/* Dark hood + glowing eyes */}
            <path d="M48 44 C48 20 92 20 92 44 L86 64 L54 64 Z" fill="#09071a" stroke={c3} strokeWidth="2.4" />
            <polygon points="56,48 66,52 56,54" fill="#fde047" />
            <polygon points="84,48 74,52 84,54" fill="#fde047" />
            {/* Swirling Void Orb */}
            <circle cx="70" cy="84" r="14" fill={`url(#${gradGlow})`} stroke={c3} strokeWidth="2" />
            <circle cx="70" cy="84" r="6" fill="#ffffff" opacity="0.85" />
          </g>
        )}

        {/* 11. KRAKEN BOSS: Abyssal Cephalopod with ridged mantle, ear fins & 6 curling suction tentacles */}
        {monster.kind === 'kraken_boss' && (
          <g>
            {/* 6 curling suction-cupped tentacles */}
            <path d="M44 92 Q16 96 10 116" fill="none" stroke={c1} strokeWidth="10" strokeLinecap="round" />
            <path d="M54 98 Q34 116 24 122" fill="none" stroke={c2} strokeWidth="9" strokeLinecap="round" />
            <path d="M64 102 Q58 118 50 124" fill="none" stroke={c1} strokeWidth="8" strokeLinecap="round" />
            <path d="M76 102 Q82 118 90 124" fill="none" stroke={c1} strokeWidth="8" strokeLinecap="round" />
            <path d="M86 98 Q106 116 116 122" fill="none" stroke={c2} strokeWidth="9" strokeLinecap="round" />
            <path d="M96 92 Q124 96 130 116" fill="none" stroke={c1} strokeWidth="10" strokeLinecap="round" />
            {/* Suction cup dots */}
            <circle cx="18" cy="108" r="2.2" fill={c3} />
            <circle cx="32" cy="116" r="2.2" fill={c3} />
            <circle cx="122" cy="108" r="2.2" fill={c3} />
            <circle cx="108" cy="116" r="2.2" fill={c3} />
            {/* Mantle fins + bulbous head */}
            <polygon points="36,42 18,28 32,58" fill={c1} stroke={c3} strokeWidth="2.4" />
            <polygon points="104,42 122,28 108,58" fill={c1} stroke={c3} strokeWidth="2.4" />
            <ellipse cx="70" cy="60" rx="42" ry="40" fill={`url(#${gradBody})`} stroke={c3} strokeWidth="3.2" />
            <ellipse cx="70" cy="50" rx="24" ry="16" fill={c1} opacity="0.52" />
            {/* Stern eyes + beak */}
            <path d="M40 54 L60 60 M100 54 L80 60" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="51" cy="67" r="8.5" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="89" cy="67" r="8.5" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
            <circle cx="51" cy="67" r="3.5" fill="#0f172a" />
            <circle cx="89" cy="67" r="3.5" fill="#0f172a" />
            <polygon points="65,80 75,80 70,90" fill="#0f172a" />
          </g>
        )}

        {/* 12. MOTH BOSS: Giant Emperor Moth with upper/lower eyespot wings, fuzzy thorax & plumed antennae */}
        {monster.kind === 'moth_boss' && (
          <g>
            {/* Upper & lower patterned wings */}
            <path d="M56 64 C16 14 6 42 14 72 C22 86 44 82 58 76 Z" fill={`url(#${gradWing})`} stroke={c3} strokeWidth="2.8" />
            <path d="M84 64 C124 14 134 42 126 72 C118 86 96 82 82 76 Z" fill={`url(#${gradWing})`} stroke={c3} strokeWidth="2.8" />
            <path d="M56 78 C24 84 18 112 36 116 C50 118 60 100 62 88 Z" fill={c2} stroke={c3} strokeWidth="2.5" />
            <path d="M84 78 C116 84 122 112 104 116 C90 118 80 100 78 88 Z" fill={c2} stroke={c3} strokeWidth="2.5" />
            {/* Eyespots on wings */}
            <circle cx="32" cy="56" r="9" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="32" cy="56" r="4" fill="#0f172a" />
            <circle cx="108" cy="56" r="9" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="108" cy="56" r="4" fill="#0f172a" />
            {/* Feathered antennae */}
            <path d="M62 36 Q48 16 38 18" fill="none" stroke={c3} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M78 36 Q92 16 102 18" fill="none" stroke={c3} strokeWidth="3.2" strokeLinecap="round" />
            {/* Fuzzy segmented moth body */}
            <ellipse cx="70" cy="76" rx="18" ry="38" fill={c2} stroke="#0f172a" strokeWidth="3" />
            <path d="M56 78 H84 M57 88 H83 M60 98 H80" stroke={c3} strokeOpacity="0.6" strokeWidth="2.2" />
            <circle cx="62" cy="54" r="5.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="78" cy="54" r="5.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
          </g>
        )}

        {/* 13. GOLEM KING: Crowned Crystal/Marble Monolith King with armored pauldrons, gauntlets & greaves */}
        {monster.kind === 'golem_king' && (
          <g>
            {/* Armored greaves */}
            <rect x="40" y="100" width="22" height="22" rx="5" fill={c2} stroke={c3} strokeWidth="2.8" />
            <rect x="78" y="100" width="22" height="22" rx="5" fill={c2} stroke={c3} strokeWidth="2.8" />
            {/* Royal armored monolith torso */}
            <polygon
              points="26,42 70,18 114,42 110,104 30,104"
              fill={`url(#${gradBody})`}
              stroke={c3}
              strokeWidth="3.4"
              strokeLinejoin="round"
            />
            {/* Pauldrons + floating gauntlets */}
            <polygon points="10,48 32,36 34,64 12,68" fill={c1} stroke={c3} strokeWidth="2.4" />
            <polygon points="130,48 108,36 106,64 128,68" fill={c1} stroke={c3} strokeWidth="2.4" />
            <rect x="10" y="72" width="18" height="26" rx="5" fill={c2} stroke={c3} strokeWidth="2.4" />
            <rect x="112" y="72" width="18" height="26" rx="5" fill={c2} stroke={c3} strokeWidth="2.4" />
            {/* Inner breastplate + diamond heart */}
            <polygon points="46,50 70,36 94,50 94,94 46,94" fill={c1} opacity="0.55" />
            <polygon points="70,64 81,78 70,92 59,78" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <rect x="42" y="52" width="16" height="8" rx="2.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="82" y="52" width="16" height="8" rx="2.5" fill="#fef08a" stroke="#0f172a" strokeWidth="1.5" />
          </g>
        )}

        {/* 14. SERPENT BOSS: S-coiled multi-scale Dragon-Serpent with dorsal ridges, belly scutes & fangs */}
        {monster.kind === 'serpent_boss' && (
          <g>
            {/* Undulating S-coils */}
            <path
              d="M20 112 C18 68 58 64 78 68 C114 74 122 106 86 114 C62 118 42 106 46 86"
              fill="none"
              stroke={c2}
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d="M20 112 C18 68 58 64 78 68 C114 74 122 106 86 114 C62 118 42 106 46 86"
              fill="none"
              stroke={c1}
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.72"
            />
            {/* Dorsal spine spikes */}
            <polygon points="24,80 14,72 28,68" fill={c3} />
            <polygon points="108,82 122,78 112,92" fill={c3} />
            {/* Horned serpent head */}
            <polygon points="56,34 48,14 66,28" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <polygon points="84,34 92,14 74,28" fill={c3} stroke="#0f172a" strokeWidth="1.8" />
            <ellipse cx="70" cy="48" rx="26" ry="22" fill={`url(#${gradBody})`} stroke={c3} strokeWidth="3" />
            <circle cx="60" cy="44" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
            <circle cx="80" cy="44" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="1.6" />
            <ellipse cx="60" cy="44" rx="1.8" ry="4" fill="#0f172a" />
            <ellipse cx="80" cy="44" rx="1.8" ry="4" fill="#0f172a" />
            <path d="M70 64 L70 76 L64 82 M70 76 L76 82" stroke="#fb7185" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}

        {/* 15. COMET BOSS: Cosmic Star-Comet Guardian with blazing plasma tail, rocky core & orbital ring */}
        {monster.kind === 'comet_boss' && (
          <g>
            {/* Blazing comet tail streaks */}
            <path
              d="M84 36 L132 12 L116 48 L136 62 L94 74 Z"
              fill={c3}
              opacity="0.86"
            />
            <path d="M88 46 L126 24 L108 58 Z" fill="#ffffff" opacity="0.52" />
            {/* Planetary core */}
            <circle cx="66" cy="76" r="40" fill={`url(#${gradBody})`} stroke={c3} strokeWidth="3.6" />
            <circle cx="60" cy="70" r="24" fill={c1} opacity="0.55" />
            {/* Tilted orbital ring + mini moonlet */}
            <ellipse
              cx="66"
              cy="78"
              rx="54"
              ry="14"
              transform="rotate(-18 66 78)"
              fill="none"
              stroke="#fef08a"
              strokeWidth="2.6"
              strokeDasharray="10 6"
            />
            <circle cx="20" cy="94" r="5" fill={c3} stroke="#0f172a" strokeWidth="1.6" />
            {/* Starry eyes & fierce grin */}
            <circle cx="52" cy="68" r="7" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="80" cy="68" r="7" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="52" cy="68" r="2.6" fill="#0f172a" />
            <circle cx="80" cy="68" r="2.6" fill="#0f172a" />
            <path d="M52 90 Q66 99 80 90" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
          </g>
        )}

        {/* Top Accessories */}
        {monster.accessory === 'crown' && (
          <polygon
            points="48,28 56,8 65,22 70,5 75,22 84,8 92,28"
            fill={`url(#${gradGold})`}
            stroke="#78350f"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        )}
        {monster.accessory === 'halo' && (
          <ellipse cx="70" cy="12" rx="26" ry="6.5" fill="none" stroke="#fde047" strokeWidth="4" />
        )}
        {monster.accessory === 'crystals' && (
          <g>
            <polygon points="52,30 58,10 66,28" fill="#22d3ee" stroke="#083344" strokeWidth="2" />
            <polygon points="74,28 82,10 88,30" fill="#a78bfa" stroke="#312e81" strokeWidth="2" />
          </g>
        )}
        {monster.accessory === 'spikes' && (
          <g>
            <polygon points="46,32 52,14 58,32" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <polygon points="64,28 70,10 76,28" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
            <polygon points="82,32 88,14 94,32" fill={c3} stroke="#0f172a" strokeWidth="1.5" />
          </g>
        )}
        {monster.accessory === 'horns' && (
          <g>
            <path d="M44 34 Q28 18 36 6 Q44 18 52 30 Z" fill={c3} stroke="#0f172a" strokeWidth="2" />
            <path d="M96 34 Q112 18 104 6 Q96 18 88 30 Z" fill={c3} stroke="#0f172a" strokeWidth="2" />
          </g>
        )}

        {/* Trait micro-ornaments */}
        {monster.trait === 'thunder' && (
          <polygon points="108,20 100,38 110,38 102,56 122,34 111,34" fill="#fde047" stroke="#713f12" strokeWidth="1.2" />
        )}
        {monster.trait === 'frost' && (
          <g stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" opacity="0.9">
            <line x1="22" y1="30" x2="22" y2="42" />
            <line x1="16" y1="36" x2="28" y2="36" />
            <line x1="118" y1="26" x2="118" y2="38" />
            <line x1="112" y1="32" x2="124" y2="32" />
          </g>
        )}
        {monster.trait === 'star_aura' && (
          <g fill="#fef08a">
            <polygon points="24,26 27,32 33,34 27,36 24,42 21,36 15,34 21,32" />
            <polygon points="118,22 120,27 125,29 120,31 118,36 116,31 111,29 116,27" />
          </g>
        )}
        {monster.trait === 'toxic' && (
          <g fill="#bef264" opacity="0.85">
            <circle cx="24" cy="40" r="4" />
            <circle cx="116" cy="48" r="3.5" />
            <circle cx="30" cy="24" r="2.5" />
          </g>
        )}
        {monster.trait === 'mirror' && (
          <polygon points="116,22 124,34 116,46 108,34" fill="#e0f2fe" opacity="0.7" stroke="#818cf8" strokeWidth="1.5" />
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
