import React from 'react';

interface DeerBossSvgProps {
  idPrefix: string;
  colors: [string, string, string];
  enraged?: boolean;
  charging?: boolean;
}

/**
 * Flagship multi-layered crystalline-origami Shadow Deer artwork (3/4 profile facing left toward Arina & Campfire).
 * Supports dynamic color palettes for:
 * - Теневой Олень 99 Ночей (b03: indigo/violet/amber)
 * - Олень Полярного Сияния (b14: teal/emerald/ice)
 * - Золотой Олень Зари (b24: gold/amber/cream)
 */
export const DeerBossSvg: React.FC<DeerBossSvgProps> = ({
  idPrefix,
  colors,
  enraged = false,
  charging = false,
}) => {
  const [c1, c2, c3] = colors;
  const eyeColor = enraged ? '#fda4af' : c3;
  const glintColor = enraged ? '#fff1f2' : '#ffffff';

  return (
    <g
      data-testid="deer-boss-artwork"
      className={charging ? 'animate-deer-charge' : 'animate-boss-breathe'}
    >
      <defs>
        <linearGradient id={`${idPrefix}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="55%" stopColor={c2} />
          <stop offset="100%" stopColor="#0f0b29" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-neck`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={c1} stopOpacity="0.98" />
          <stop offset="65%" stopColor={c2} />
          <stop offset="100%" stopColor="#141038" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-facet`} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor="#e0e7ff" stopOpacity="0.34" />
          <stop offset="100%" stopColor={c1} stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-mane`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c3} stopOpacity="0.85" />
          <stop offset="45%" stopColor={c1} stopOpacity="0.72" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-antler`} x1="0" y1="1" x2="0.2" y2="0">
          <stop offset="0%" stopColor={c2} />
          <stop offset="50%" stopColor={c1} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id={`${idPrefix}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={eyeColor} stopOpacity="0.95" />
          <stop offset="55%" stopColor={c3} stopOpacity="0.4" />
          <stop offset="100%" stopColor={c3} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-mist`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={c1} stopOpacity="0" />
          <stop offset="35%" stopColor={c1} stopOpacity="0.38" />
          <stop offset="70%" stopColor={c3} stopOpacity="0.24" />
          <stop offset="100%" stopColor={c2} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Back mystical constellation aura behind silhouette */}
      <ellipse
        cx="72"
        cy="68"
        rx={enraged ? 58 : 50}
        ry={enraged ? 52 : 44}
        fill={`url(#${idPrefix}-glow)`}
        opacity={enraged ? 0.42 : 0.24}
      />

      {/* Back legs (slightly darker, faceted origami stance) */}
      <path
        d="M84 96 L90 116 L86 127 L93 127 L98 112 L94 94 Z"
        fill="#130f30"
        stroke={c1}
        strokeOpacity="0.32"
        strokeWidth="1"
      />
      <path
        d="M52 94 L46 116 L40 127 L48 127 L55 113 L60 95 Z"
        fill="#171238"
        stroke={c1}
        strokeOpacity="0.35"
        strokeWidth="1"
      />

      {/* Flowing smoky tail plume */}
      <path
        d="M106 86 C119 84 126 94 121 106 C117 100 112 97 105 97 Z"
        fill={`url(#${idPrefix}-mane)`}
        stroke={c3}
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />

      {/* Sculpted faceted body (3/4 profile facing left toward Arina) */}
      <path
        d="M44 78 Q58 70 86 73 Q104 75 110 88 Q108 100 94 102 L58 102 Q42 98 40 86 Z"
        fill={`url(#${idPrefix}-body)`}
        stroke={c1}
        strokeOpacity="0.7"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Origami crystal body planes */}
      <polygon points="44,78 72,73 68,94 42,88" fill={`url(#${idPrefix}-facet)`} />
      <polygon points="72,73 102,77 96,94 68,94" fill={c2} opacity="0.52" />
      <polygon points="42,88 68,94 58,102" fill="#0d0a24" opacity="0.45" />
      <polygon points="68,94 96,94 106,92 94,102" fill="#09071d" opacity="0.55" />
      {/* Thin luminous facet ribs */}
      <path
        d="M44 78 L68 94 L96 94 M72 73 L68 94 M102 77 L96 94"
        fill="none"
        stroke="#e0e7ff"
        strokeOpacity="0.4"
        strokeWidth="0.9"
      />

      {/* Living Constellations glowing across flank */}
      <g className={enraged ? 'animate-pulse' : ''}>
        <path
          d="M72 80 L83 84 L92 79 L98 88 L87 91 L83 84"
          fill="none"
          stroke={c3}
          strokeOpacity={enraged ? 0.95 : 0.65}
          strokeWidth="1"
          strokeDasharray="2 1.5"
        />
        <circle cx="72" cy="80" r="1.7" fill={glintColor} />
        <circle cx="83" cy="84" r="2.1" fill={eyeColor} />
        <circle cx="92" cy="79" r="1.5" fill={glintColor} />
        <circle cx="98" cy="88" r="1.8" fill={eyeColor} />
        <circle cx="87" cy="91" r="1.3" fill={glintColor} />
      </g>

      {/* Foreground legs (graceful proud stance) */}
      <path
        d="M49 90 L52 114 L46 128 L53 128 L61 114 L60 92 Z"
        fill={`url(#${idPrefix}-body)`}
        stroke="#e0e7ff"
        strokeOpacity="0.42"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M96 90 L102 113 L107 128 L100 128 L93 114 L88 94 Z"
        fill={`url(#${idPrefix}-body)`}
        stroke="#e0e7ff"
        strokeOpacity="0.38"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Glowing crystalline hooves */}
      <polygon points="45,125 53,125 54,129 44,129" fill={c3} opacity="0.9" />
      <polygon points="100,125 107,125 108,129 99,129" fill={c3} opacity="0.9" />

      {/* Layered smoky flowing mane along neck & shoulders */}
      <g className="animate-deer-mist">
        <path
          d="M58 46 C72 52 78 66 80 80 C70 76 64 78 58 84 C61 68 58 58 52 50 Z"
          fill={`url(#${idPrefix}-mane)`}
        />
        <path
          d="M56 54 C69 60 76 70 88 73 C76 79 66 82 54 88 Z"
          fill={c1}
          opacity="0.34"
        />
      </g>

      {/* Chest Rune Heart-Medallion (pulses faster in Rage!) */}
      <g
        transform="translate(49, 86)"
        className="animate-deer-medallion"
        style={{animationDuration: enraged ? '0.9s' : '2.2s'}}
      >
        <circle cx="0" cy="0" r={enraged ? 11 : 9} fill={`url(#${idPrefix}-glow)`} />
        <polygon
          points="0,-6.5 5.5,0 0,6.5 -5.5,0"
          fill={eyeColor}
          stroke="#ffffff"
          strokeWidth="1"
        />
        <polygon points="0,-3 2.5,0 0,3 -2.5,0" fill="#ffffff" opacity="0.9" />
      </g>

      {/* Graceful swaying Head, Neck, Grand Branching Antlers & Hanging Rune Lanterns */}
      <g className="animate-deer-head-sway">
        {/* Proud sculpted neck */}
        <path
          d="M42 78 L46 44 L61 42 L68 74 Z"
          fill={`url(#${idPrefix}-neck)`}
          stroke={c1}
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <polygon points="46,44 55,43 52,76 42,78" fill={`url(#${idPrefix}-facet)`} />
        <line x1="55" y1="43" x2="52" y2="76" stroke="#e0e7ff" strokeOpacity="0.45" strokeWidth="0.9" />

        {/* Back Antler (Grand multi-tier right branch) */}
        <path
          d="M58 40 C66 28 74 16 90 10 M66 29 C74 26 83 26 92 22 M74 19 C76 11 82 5 87 3 M62 34 C66 20 64 11 61 5 M80 25 C87 29 94 28 100 24"
          fill="none"
          stroke={`url(#${idPrefix}-antler)`}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M58 40 C66 28 74 16 90 10 M74 19 C76 11 82 5 87 3"
          fill="none"
          stroke="#fef9c3"
          strokeOpacity="0.65"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Front Antler (Sweeping majestic left branch) */}
        <path
          d="M47 40 C38 28 28 18 16 14 M39 30 C30 28 22 30 14 28 M31 21 C28 12 22 6 15 4 M43 34 C38 20 40 10 43 4 M24 20 C20 22 14 22 8 18"
          fill="none"
          stroke={`url(#${idPrefix}-antler)`}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M47 40 C38 28 28 18 16 14 M31 21 C28 12 22 6 15 4 M43 34 C38 20 40 10 43 4"
          fill="none"
          stroke="#fef9c3"
          strokeOpacity="0.72"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Shimmering constellation threads stretched between the grand antlers */}
        <path
          d="M16 14 Q43 22 61 5 M24 20 Q52 28 80 25 M43 4 Q64 12 87 3 M15 4 Q48 16 90 10"
          fill="none"
          stroke={c3}
          strokeOpacity={enraged ? 0.92 : 0.6}
          strokeWidth="0.9"
          strokeDasharray="2.5 2.5"
        />
        <circle cx="52" cy="12" r="1.4" fill="#fff" className="animate-pulse" />
        <circle cx="64" cy="18" r="1.2" fill={c3} className="animate-pulse" />
        <circle cx="34" cy="17" r="1.3" fill="#fff" className="animate-pulse" />

        {/* Hanging glowing rune lanterns swaying from antler tips */}
        <g transform="translate(16, 15)" className="animate-deer-lantern">
          <line x1="0" y1="0" x2="0" y2="7" stroke={c3} strokeWidth="0.9" />
          <circle cx="0" cy="9.5" r="5" fill={`url(#${idPrefix}-glow)`} />
          <polygon points="0,6 2.5,9.5 0,13 -2.5,9.5" fill={eyeColor} stroke="#fff" strokeWidth="0.6" />
        </g>
        <g
          transform="translate(90, 11)"
          className="animate-deer-lantern"
          style={{animationDelay: '0.8s'}}
        >
          <line x1="0" y1="0" x2="0" y2="8" stroke={c3} strokeWidth="0.9" />
          <circle cx="0" cy="10.5" r="5.5" fill={`url(#${idPrefix}-glow)`} />
          <polygon points="0,7 2.8,10.5 0,14 -2.8,10.5" fill={eyeColor} stroke="#fff" strokeWidth="0.6" />
        </g>
        <g
          transform="translate(61, 6)"
          className="animate-deer-lantern"
          style={{animationDelay: '1.5s'}}
        >
          <line x1="0" y1="0" x2="0" y2="6" stroke={c3} strokeWidth="0.8" />
          <circle cx="0" cy="8.5" r="4" fill={`url(#${idPrefix}-glow)`} />
          <circle cx="0" cy="8.5" r="2" fill="#fff7ed" />
        </g>

        {/* Ears (alert, graceful faceted silhouette) */}
        <path
          d="M58 40 L69 32 L64 44 Z"
          fill={c2}
          stroke="#e0e7ff"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <path
          d="M44 40 L37 29 L41 44 Z"
          fill={c1}
          stroke="#e0e7ff"
          strokeOpacity="0.6"
          strokeWidth="1"
        />

        {/* Sculpted faceted deer head (facing 3/4 left) */}
        <path
          d="M41 37 Q52 31 62 39 L63 50 L49 60 L29 56 Q27 49 34 44 Z"
          fill={`url(#${idPrefix}-neck)`}
          stroke="#e0e7ff"
          strokeOpacity="0.72"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Origami muzzle highlight facets */}
        <polygon points="41,37 54,35 49,50 32,48" fill={`url(#${idPrefix}-facet)`} />
        <polygon points="49,50 63,50 49,60" fill="#120d30" opacity="0.5" />
        <line x1="41" y1="37" x2="49" y2="50" stroke="#e0e7ff" strokeOpacity="0.45" strokeWidth="0.9" />
        <line x1="54" y1="35" x2="49" y2="50" stroke="#e0e7ff" strokeOpacity="0.4" strokeWidth="0.8" />

        {/* Noble glowing forehead rune crown mark */}
        <polygon
          points="44,39 46.5,43 44,47 41.5,43"
          fill={eyeColor}
          opacity="0.95"
        />

        {/* Nose tip */}
        <polygon points="29,52 34,53 31,57 28,55" fill="#0f0b24" />
        <circle cx="30" cy="53" r="0.9" fill="#e0e7ff" opacity="0.7" />

        {/* Noble glowing eye (slow serene blink, fairy-tale magical!) */}
        <g transform="translate(46, 47)">
          <circle cx="0" cy="0" r={enraged ? 7 : 5.5} fill={`url(#${idPrefix}-glow)`} />
          <g className="animate-deer-blink">
            <ellipse
              cx="0"
              cy="0"
              rx="4.2"
              ry="2.9"
              fill={eyeColor}
              stroke="#0f0b24"
              strokeWidth="0.8"
            />
            <ellipse cx="-0.4" cy="0" rx="1.6" ry="2.2" fill="#1e1b4b" />
            <circle cx="-1.3" cy="-0.8" r="1.1" fill={glintColor} />
          </g>
        </g>

        {/* Subtle far rim eye hint for 3/4 depth */}
        <ellipse cx="36.5" cy="46.5" rx="1.5" ry="1.1" fill={eyeColor} opacity="0.75" />
      </g>

      {/* Bottom swirling forest mist ribbons */}
      <g className="animate-deer-mist">
        <path
          d="M12 121 Q40 112 72 121 Q104 128 130 118 Q106 135 66 131 Q28 136 12 121 Z"
          fill={`url(#${idPrefix}-mist)`}
        />
      </g>
      <g
        className="animate-deer-mist"
        style={{animationDelay: '2.1s', animationDuration: '6.6s'}}
      >
        <path
          d="M20 129 Q54 119 88 128 Q112 134 128 126 Q98 139 58 136 Q28 138 20 129 Z"
          fill={`url(#${idPrefix}-mist)`}
          opacity="0.72"
        />
      </g>
    </g>
  );
};
