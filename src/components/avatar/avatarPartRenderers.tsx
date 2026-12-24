import React from 'react';

/**
 * Shared detailed SVG part renderers used identically by BOTH ArinaAvatar
 * (full character viewBox 0 0 180 200) and CatalogItemIcon (64x64 preview tiles).
 * Every gradient ID is namespaced by `uid` so multiple cards never collide.
 */

export function sanitizeSvgUid(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}

export const AvatarPartGradientDefs: React.FC<{
  uid: string;
  c1: string;
  c2: string;
}> = ({uid, c1, c2}) => (
  <defs>
    <linearGradient id={`${uid}_g1`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor={c1} />
      <stop offset="100%" stopColor={c2} />
    </linearGradient>
    <linearGradient id={`${uid}_g1d`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
      <stop offset="28%" stopColor={c1} />
      <stop offset="100%" stopColor={c2} />
    </linearGradient>
    <linearGradient id={`${uid}_g_wing`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor={c1} stopOpacity="0.96" />
      <stop offset="55%" stopColor={c2} stopOpacity="0.88" />
      <stop offset="100%" stopColor={c1} stopOpacity="0.72" />
    </linearGradient>
    <linearGradient id={`${uid}_g_gold`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#fef9c3" />
      <stop offset="45%" stopColor="#fbbf24" />
      <stop offset="100%" stopColor="#92400e" />
    </linearGradient>
    <linearGradient id={`${uid}_g_steel`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#f8fafc" />
      <stop offset="50%" stopColor="#94a3b8" />
      <stop offset="100%" stopColor="#334155" />
    </linearGradient>
    <linearGradient id={`${uid}_g_wood`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#b45309" />
      <stop offset="50%" stopColor="#78350f" />
      <stop offset="100%" stopColor="#451a03" />
    </linearGradient>
    <linearGradient id={`${uid}_g_blade`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor={c2} />
      <stop offset="42%" stopColor="#ffffff" stopOpacity="0.95" />
      <stop offset="58%" stopColor={c1} />
      <stop offset="100%" stopColor={c2} />
    </linearGradient>
    <radialGradient id={`${uid}_g_gem`} cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="40%" stopColor={c1} />
      <stop offset="100%" stopColor={c2} />
    </radialGradient>
    <radialGradient id={`${uid}_g_flame`} cx="50%" cy="68%" r="60%">
      <stop offset="0%" stopColor="#fffbeb" />
      <stop offset="38%" stopColor="#fde047" />
      <stop offset="72%" stopColor="#f97316" />
      <stop offset="100%" stopColor="#dc2626" stopOpacity="0.85" />
    </radialGradient>
    <linearGradient id={`${uid}_g_rainbow`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#f472b6" />
      <stop offset="28%" stopColor="#fde047" />
      <stop offset="54%" stopColor="#34d399" />
      <stop offset="78%" stopColor="#38bdf8" />
      <stop offset="100%" stopColor="#a78bfa" />
    </linearGradient>
    <linearGradient id={`${uid}_g_sheen`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
    </linearGradient>
    <radialGradient id={`${uid}_g_halo`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={c2} stopOpacity="0.7" />
      <stop offset="60%" stopColor={c1} stopOpacity="0.22" />
      <stop offset="100%" stopColor={c1} stopOpacity="0" />
    </radialGradient>
  </defs>
);

// Small helper for crisp 4-point star sparkle
const SparkleStar: React.FC<{cx: number; cy: number; r: number; fill?: string; opacity?: number}> = ({
  cx,
  cy,
  r,
  fill = '#fef08a',
  opacity = 1,
}) => (
  <path
    d={`M${cx} ${cy - r} Q${cx + r * 0.16} ${cy - r * 0.16} ${cx + r} ${cy} Q${cx + r * 0.16} ${cy + r * 0.16} ${cx} ${cy + r} Q${cx - r * 0.16} ${cy + r * 0.16} ${cx - r} ${cy} Q${cx - r * 0.16} ${cy - r * 0.16} ${cx} ${cy - r} Z`}
    fill={fill}
    opacity={opacity}
  />
);

// ===================== OUTFITS (FRONT, BACK, SLEEVES) =====================

export function renderOutfitSleevesSvg(
  outfitVar: string,
  oc1: string,
  oc2: string,
  uid: string
): React.ReactNode {
  const g1 = `url(#${uid}_g1)`;
  const gold = `url(#${uid}_g_gold)`;
  switch (outfitVar) {
    case 'arina_classic':
      return (
        <g>
          <path d="M43 110 Q52 100 61 103 L60 120 Q51 122 42 119 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M137 110 Q128 100 119 103 L120 120 Q129 122 138 119 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M45 117 Q52 119 59 117" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
          <path d="M121 117 Q128 119 135 117" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
        </g>
      );
    case 'diamond_armor':
    case 'knight':
    case 'astro': {
      const stroke = outfitVar === 'knight' ? '#78350f' : outfitVar === 'astro' ? '#475569' : '#083344';
      const trim = outfitVar === 'knight' ? gold : outfitVar === 'astro' ? oc2 : '#a5f3fc';
      return (
        <g>
          {/* Left arm sleeve + layered pauldron */}
          <rect x="43" y="114" width="17" height="22" rx="6" fill={outfitVar === 'astro' ? '#e2e8f0' : oc2} stroke={stroke} strokeWidth="2" />
          <path d="M39 111 Q42 98 62 102 L61 118 Q48 122 39 116 Z" fill={g1} stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M42 112 Q51 114 60 111" fill="none" stroke={trim} strokeWidth="2.2" />
          <rect x="43" y="129" width="17" height="6" rx="2.5" fill={trim} stroke={stroke} strokeWidth="1.4" />
          {/* Right arm sleeve + layered pauldron */}
          <rect x="120" y="114" width="17" height="22" rx="6" fill={outfitVar === 'astro' ? '#e2e8f0' : oc2} stroke={stroke} strokeWidth="2" />
          <path d="M141 111 Q138 98 118 102 L119 118 Q132 122 141 116 Z" fill={g1} stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M138 112 Q129 114 120 111" fill="none" stroke={trim} strokeWidth="2.2" />
          <rect x="120" y="129" width="17" height="6" rx="2.5" fill={trim} stroke={stroke} strokeWidth="1.4" />
        </g>
      );
    }
    case 'kimono':
      return (
        <g>
          {/* Wide draped kimono sleeves */}
          <path d="M60 103 L40 106 Q34 128 38 144 L59 138 Z" fill={g1} stroke="#831843" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M40 139 L58 134" stroke={oc2} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="48" cy="126" r="2.8" fill="#fbcfe8" opacity="0.9" />
          <path d="M120 103 L140 106 Q146 128 142 144 L121 138 Z" fill={g1} stroke="#831843" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M140 139 L122 134" stroke={oc2} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="132" cy="126" r="2.8" fill="#fbcfe8" opacity="0.9" />
        </g>
      );
    case 'cat_hoodie':
    case 'unicorn':
    case 'bee_sweater':
    case 'sport':
    case 'gamer':
    case 'cyber':
    case 'cherry': {
      const sleeveFill = outfitVar === 'gamer' || outfitVar === 'cyber' ? '#1e1b4b' : g1;
      const sleeveStroke = outfitVar === 'cyber' || outfitVar === 'gamer' ? oc2 : outfitVar === 'cat_hoodie' ? '#831843' : outfitVar === 'unicorn' ? '#6b21a8' : '#1e1b4b';
      const cuffFill = outfitVar === 'cat_hoodie' ? '#fbcfe8' : outfitVar === 'bee_sweater' ? oc2 : outfitVar === 'unicorn' ? '#fde047' : oc2;
      return (
        <g>
          <rect x="42" y="104" width="18" height="31" rx="8" fill={sleeveFill} stroke={sleeveStroke} strokeWidth="2.2" />
          <rect x="120" y="104" width="18" height="31" rx="8" fill={sleeveFill} stroke={sleeveStroke} strokeWidth="2.2" />
          <rect x="42" y="128" width="18" height="6" rx="2.5" fill={cuffFill} stroke={sleeveStroke} strokeWidth="1.4" />
          <rect x="120" y="128" width="18" height="6" rx="2.5" fill={cuffFill} stroke={sleeveStroke} strokeWidth="1.4" />
          {(outfitVar === 'gamer' || outfitVar === 'cyber' || outfitVar === 'sport') && (
            <>
              <line x1="46" y1="108" x2="46" y2="126" stroke={outfitVar === 'sport' ? '#ffffff' : oc1} strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
              <line x1="134" y1="108" x2="134" y2="126" stroke={outfitVar === 'sport' ? '#ffffff' : oc1} strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
            </>
          )}
          {outfitVar === 'bee_sweater' && (
            <>
              <rect x="43" y="114" width="16" height="5" fill={oc2} />
              <rect x="121" y="114" width="16" height="5" fill={oc2} />
            </>
          )}
        </g>
      );
    }
    case 'sailor':
    case 'ranger':
      return (
        <g>
          <path d="M43 108 Q50 100 61 103 L60 123 Q50 125 42 121 Z" fill={outfitVar === 'sailor' ? oc2 : g1} stroke="#1e1b4b" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M137 108 Q130 100 119 103 L120 123 Q130 125 138 121 Z" fill={outfitVar === 'sailor' ? oc2 : g1} stroke="#1e1b4b" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M43 118 Q51 121 59 118" fill="none" stroke={outfitVar === 'sailor' ? oc1 : '#78350f'} strokeWidth="2.6" />
          <path d="M121 118 Q129 121 137 118" fill="none" stroke={outfitVar === 'sailor' ? oc1 : '#78350f'} strokeWidth="2.6" />
        </g>
      );
    case 'pirate':
    case 'witch':
      return (
        <g>
          <path d="M42 108 Q48 100 61 103 L59 131 Q49 134 41 129 Z" fill={g1} stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M138 108 Q132 100 119 103 L121 131 Q131 134 139 129 Z" fill={g1} stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="41" y="126" width="18" height="6" rx="2.5" fill={outfitVar === 'pirate' ? '#f8fafc' : gold} stroke="#0f172a" strokeWidth="1.4" />
          <rect x="121" y="126" width="18" height="6" rx="2.5" fill={outfitVar === 'pirate' ? '#f8fafc' : gold} stroke="#0f172a" strokeWidth="1.4" />
        </g>
      );
    case 'star_dress':
    case 'fairy_gown':
    case 'ice_queen':
    case 'dawn':
    case 'strawberry':
      return (
        <g>
          {/* Puffy fairytale shoulder sleeves */}
          <ellipse cx="52" cy="109" rx="10" ry="8" fill={outfitVar === 'strawberry' ? '#fef3c7' : g1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="128" cy="109" rx="10" ry="8" fill={outfitVar === 'strawberry' ? '#fef3c7' : g1} stroke="#1e1b4b" strokeWidth="2" />
          <path d="M46 106 Q52 102 57 107" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.65" strokeLinecap="round" />
          <path d="M123 107 Q128 102 134 106" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.65" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

export function renderOutfitFrontSvg(
  outfitVar: string,
  oc1: string,
  oc2: string,
  skinFill: string,
  skinShadow: string,
  uid: string
): React.ReactNode {
  const g1 = `url(#${uid}_g1)`;
  const g1d = `url(#${uid}_g1d)`;
  const gold = `url(#${uid}_g_gold)`;
  const steel = `url(#${uid}_g_steel)`;
  const sheen = `url(#${uid}_g_sheen)`;

  switch (outfitVar) {
    case 'star_dress':
    case 'fairy_gown':
    case 'ice_queen':
    case 'dawn':
    case 'strawberry': {
      const isIce = outfitVar === 'ice_queen';
      const isFairy = outfitVar === 'fairy_gown';
      const isDawn = outfitVar === 'dawn';
      const isStraw = outfitVar === 'strawberry';
      return (
        <g>
          {/* Full layered skirt with scalloped/flared hem */}
          <path
            d={
              isFairy
                ? 'M64 102 L116 102 L120 124 L138 160 L120 156 L108 168 L90 158 L72 168 L60 156 L42 160 L60 124 Z'
                : 'M63 102 L117 102 L120 125 L140 160 Q116 171 90 166 Q64 171 40 160 L60 125 Z'
            }
            fill={g1}
            stroke="#1e1b4b"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Translucent tulle overskirt folds */}
          <path d="M74 128 Q68 148 58 164" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.32" strokeLinecap="round" />
          <path d="M106 128 Q112 148 122 164" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.32" strokeLinecap="round" />
          <path d="M90 127 L90 165" fill="none" stroke="#000000" strokeWidth="1.6" opacity="0.16" />
          {/* Fitted corset bodice */}
          <path
            d="M63 102 Q77 109 90 104 Q103 109 117 102 L114 126 L66 126 Z"
            fill={isStraw ? '#fef3c7' : oc2}
            stroke="#1e1b4b"
            strokeWidth="1.8"
            opacity="0.95"
          />
          {/* Sweetheart neckline shimmer */}
          <path d="M70 102 Q81 112 90 107 Q99 112 110 102" fill={skinFill} stroke="#1e1b4b" strokeWidth="1.5" />
          {/* Sash belt + centerpiece */}
          <path d="M62 124 Q90 130 118 124 L117 130 Q90 136 63 130 Z" fill={isDawn || outfitVar === 'star_dress' ? gold : isIce ? '#e0f2fe' : isFairy ? '#fde68a' : '#ef4444'} stroke="#1e1b4b" strokeWidth="1.5" />
          {isStraw ? (
            <>
              {/* Pinafore straps & scalloped cream apron */}
              <rect x="69" y="102" width="5" height="24" rx="2" fill={oc1} stroke="#9f1239" strokeWidth="1.3" />
              <rect x="106" y="102" width="5" height="24" rx="2" fill={oc1} stroke="#9f1239" strokeWidth="1.3" />
              <path d="M70 130 L110 130 L118 158 Q104 163 90 158 Q76 163 62 158 Z" fill="#fefce8" opacity="0.92" stroke="#f59e0b" strokeWidth="1.5" />
              {/* Cute strawberry emblem */}
              <path d="M90 138 C96 138 97 148 90 153 C83 148 84 138 90 138 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.3" />
              <path d="M85 138 L90 142 L95 138 L92 135 L90 138 L88 135 Z" fill="#22c55e" />
              <circle cx="88" cy="144" r="0.8" fill="#fef08a" />
              <circle cx="92" cy="144" r="0.8" fill="#fef08a" />
              <circle cx="90" cy="148" r="0.8" fill="#fef08a" />
            </>
          ) : isIce ? (
            <>
              {/* Frosted ice overskirt & snowflake emblem */}
              <path d="M64 130 L116 130 L128 154 L106 148 L90 160 L74 148 L52 154 Z" fill="#e0f2fe" opacity="0.38" />
              <path d="M90 137 L90 153 M83 141 L97 149 M83 149 L97 141" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
              <circle cx="90" cy="145" r="2.6" fill="#7dd3fc" stroke="#ffffff" strokeWidth="1.1" />
              <SparkleStar cx={68} cy={150} r={4} fill="#ffffff" />
              <SparkleStar cx={112} cy={150} r={4} fill="#e0f2fe" />
            </>
          ) : isFairy ? (
            <>
              {/* Layered translucent leaf petals & golden dew drops */}
              <path d="M64 128 Q78 148 90 132 Q102 148 116 128 L124 148 Q106 142 90 152 Q74 142 56 148 Z" fill="#a7f3d0" opacity="0.58" stroke="#047857" strokeWidth="1.2" />
              <circle cx="90" cy="128" r="4" fill="#fde047" stroke="#065f46" strokeWidth="1.3" />
              <circle cx="72" cy="148" r="2.6" fill="#fef08a" />
              <circle cx="108" cy="148" r="2.6" fill="#fef08a" />
              <SparkleStar cx={90} cy={146} r={5} fill="#fef9c3" />
            </>
          ) : isDawn ? (
            <>
              {/* Sunrise rays bodice + layered dusk-to-gold skirt */}
              <path d="M60 144 Q90 134 120 144 L132 158 Q90 169 48 158 Z" fill="#f472b6" opacity="0.55" />
              <path d="M72 150 Q90 144 108 150" fill="none" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="90" cy="127" r="5" fill="#fef08a" stroke="#92400e" strokeWidth="1.5" />
              <SparkleStar cx={90} cy={143} r={7} fill="#fffbeb" />
              <SparkleStar cx={68} cy={150} r={4} fill="#fde047" />
              <SparkleStar cx={112} cy={150} r={4} fill="#fde047" />
            </>
          ) : (
            <>
              {/* Star Princess sparkles & crescent gem */}
              <circle cx="90" cy="127" r="4.2" fill="#fef08a" stroke="#1e1b4b" strokeWidth="1.3" />
              <SparkleStar cx={90} cy={145} r={6.5} fill="#fef08a" />
              <SparkleStar cx={68} cy={151} r={4.2} fill="#ffffff" opacity={0.92} />
              <SparkleStar cx={112} cy={151} r={4.2} fill="#ffffff" opacity={0.92} />
              <circle cx="77" cy={138} r={1.8} fill="#fde047" />
              <circle cx="103" cy={138} r={1.8} fill="#fde047" />
            </>
          )}
          {/* Top gloss sheen */}
          <path d="M66 105 L114 105 L112 117 L68 117 Z" fill={sheen} />
        </g>
      );
    }

    case 'diamond_armor':
    case 'knight':
    case 'astro': {
      const isDiamond = outfitVar === 'diamond_armor';
      const isKnight = outfitVar === 'knight';
      const stroke = isKnight ? '#78350f' : isDiamond ? '#083344' : '#475569';
      return (
        <g>
          {/* Main chestplate */}
          <path
            d="M59 102 L121 102 L122 146 Q90 156 58 146 Z"
            fill={g1d}
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {isDiamond ? (
            <>
              {/* Beveled pixel-diamond armor plates */}
              <polygon points="64,104 90,114 116,104 116,134 90,141 64,134" fill="#0e7490" opacity="0.55" stroke="#a5f3fc" strokeWidth="1.5" />
              <polygon points="90,112 99,122 90,132 81,122" fill="#e0f2fe" stroke="#0891b2" strokeWidth="1.8" />
              <polygon points="90,115 95,122 90,129 85,122" fill="#22d3ee" />
              {/* Belt & layered tassets */}
              <rect x="60" y="139" width="60" height="8" rx="2" fill="#083344" stroke="#67e8f9" strokeWidth="1.3" />
              <rect x="63" y="146" width="16" height="10" rx="2" fill={g1} stroke={stroke} strokeWidth="1.8" />
              <rect x="82" y="147" width="16" height="11" rx="2" fill="#0891b2" stroke={stroke} strokeWidth="1.8" />
              <rect x="101" y="146" width="16" height="10" rx="2" fill={g1} stroke={stroke} strokeWidth="1.8" />
            </>
          ) : isKnight ? (
            <>
              {/* Sculpted royal breastplate + crest */}
              <path d="M63 105 L117 105 L114 134 Q90 142 66 134 Z" fill={gold} stroke="#78350f" strokeWidth="1.7" />
              <line x1="90" y1="106" x2="90" y2="137" stroke="#78350f" strokeWidth="1.5" opacity="0.55" />
              <circle cx="90" cy="120" r="8" fill="#dc2626" stroke="#fef08a" strokeWidth="2" />
              <SparkleStar cx={90} cy={120} r={5} fill="#fef08a" />
              {/* Velvet waist tabard */}
              <rect x="60" y="139" width="60" height="7" rx="2" fill="#78350f" />
              <path d="M77 146 L103 146 L101 164 L90 158 L79 164 Z" fill="#b91c1c" stroke="#fef08a" strokeWidth="1.6" />
              <circle cx="67" cy="109" r="1.8" fill="#fef08a" />
              <circle cx="113" cy="109" r="1.8" fill="#fef08a" />
            </>
          ) : (
            <>
              {/* Spacesuit neck collar ring, harness & telemetry panel */}
              <rect x="70" y="99" width="40" height="7" rx="3.5" fill={steel} stroke="#334155" strokeWidth="1.8" />
              <path d="M69 106 L69 144 M111 106 L111 144" stroke={oc2} strokeWidth="4.2" opacity="0.9" />
              <rect x="76" y="114" width="28" height="20" rx="4" fill="#1e293b" stroke={steel} strokeWidth="2" />
              <circle cx="83" cy="121" r="2.8" fill="#ef4444" />
              <circle cx="90" cy="121" r="2.8" fill="#fde047" />
              <circle cx="97" cy="121" r="2.8" fill="#34d399" />
              <rect x="81" y="127" width="18" height="3.5" rx="1.5" fill="#38bdf8" />
              <rect x="60" y="140" width="60" height="7" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1.3" />
              <rect x="84" y="139" width="12" height="9" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.4" />
            </>
          )}
        </g>
      );
    }

    case 'cat_hoodie':
      return (
        <g>
          {/* Cute plush hoodie body */}
          <path
            d="M58 103 Q90 98 122 103 Q125 130 123 152 Q90 158 57 152 Q55 130 58 103 Z"
            fill={g1}
            stroke="#831843"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Hood cowl collar peeking at neck */}
          <path d="M66 101 Q90 118 114 101" fill="#fbcfe8" stroke="#831843" strokeWidth="2" strokeLinejoin="round" />
          {/* Tiny kitty ears on neckline */}
          <polygon points="69,104 71,96 77,103" fill={oc1} stroke="#831843" strokeWidth="1.6" />
          <polygon points="111,104 109,96 103,103" fill={oc1} stroke="#831843" strokeWidth="1.6" />
          {/* Hoodie drawstrings */}
          <path d="M84 111 L82 122" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M96 111 L98 122" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="82" cy="123" r="2.1" fill="#fef08a" stroke="#831843" strokeWidth="1" />
          <circle cx="98" cy="123" r="2.1" fill="#fef08a" stroke="#831843" strokeWidth="1" />
          {/* Paw print chest patch */}
          <circle cx="90" cy="130" r="6.8" fill="#fce7f3" />
          <circle cx="84" cy="123" r="2.6" fill="#fce7f3" />
          <circle cx="90" cy="120.5" r="2.6" fill="#fce7f3" />
          <circle cx="96" cy="123" r="2.6" fill="#fce7f3" />
          {/* Kangaroo front pocket */}
          <path d="M68 139 L112 139 L109 150 L71 150 Z" fill={oc2} opacity="0.35" stroke="#831843" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Rib-knit hem */}
          <rect x="59" y="148" width="62" height="6" rx="3" fill={oc2} stroke="#831843" strokeWidth="1.4" />
        </g>
      );

    case 'unicorn':
      return (
        <g>
          {/* Fluffy pastel onesie */}
          <path
            d="M58 103 Q90 99 122 103 Q125 132 122 155 Q90 160 58 155 Q55 132 58 103 Z"
            fill={g1}
            stroke="#6b21a8"
            strokeWidth="2.7"
          />
          {/* Cloud tummy patch */}
          <ellipse cx="90" cy="133" rx="18" ry="18" fill="#fdf4ff" stroke="#d8b4fe" strokeWidth="1.6" />
          {/* Soft chest rainbow arcs */}
          <path d="M77 129 Q90 120 103 129" fill="none" stroke="#f472b6" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M79 134 Q90 126 101 134" fill="none" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M81 139 Q90 132 99 139" fill="none" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
          {/* Heart zipper pull */}
          <line x1="90" y1="103" x2="90" y2="115" stroke="#c084fc" strokeWidth="2" />
          <circle cx="90" cy="115" r="3" fill="#fde047" stroke="#6b21a8" strokeWidth="1.2" />
          <SparkleStar cx={68} cy={116} r={3.5} fill="#fef08a" />
          <SparkleStar cx={112} cy={144} r={3.5} fill="#fef08a" />
        </g>
      );

    case 'gamer':
    case 'cyber': {
      const isCyber = outfitVar === 'cyber';
      return (
        <g>
          {/* Sleek dark jacket with neon piping */}
          <path
            d="M58 102 L122 102 L121 153 L59 153 Z"
            fill="#171530"
            stroke={oc2}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* High collar */}
          <path d="M68 102 L75 96 L105 96 L112 102 Z" fill="#1e1b4b" stroke={oc1} strokeWidth="1.8" />
          {/* Glowing angled zip & side panels */}
          <path d="M59 108 L74 128 L59 148" fill="none" stroke={oc1} strokeWidth="3.2" opacity="0.85" />
          <path d="M121 108 L106 128 L121 148" fill="none" stroke={oc1} strokeWidth="3.2" opacity="0.85" />
          <rect x="87" y="102" width="6" height="50" fill={oc1} opacity="0.9" />
          <line x1="90" y1="102" x2="90" y2="152" stroke="#ffffff" strokeWidth="1.3" opacity="0.7" />
          {isCyber ? (
            <>
              {/* Holographic cyber core */}
              <polygon points="90,115 100,125 90,135 80,125" fill="#0f172a" stroke={oc2} strokeWidth="2.2" />
              <polygon points="90,119 95,125 90,131 85,125" fill={oc1} />
            </>
          ) : (
            <>
              {/* Mini glowing controller emblem */}
              <rect x="66" y="117" width="14" height="9" rx="4" fill={oc2} stroke="#fff" strokeWidth="1" />
              <circle cx="70" cy="121.5" r="1.4" fill="#0f172a" />
              <circle cx="76" cy="120.5" r="1.1" fill="#fde047" />
              <circle cx="76" cy="123" r="1.1" fill="#f472b6" />
              <line x1="101" y1="121" x2="112" y2="121" stroke={oc2} strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}
          <rect x="59" y="148" width="62" height="6" rx="2" fill={oc2} opacity="0.8" />
        </g>
      );
    }

    case 'bee_sweater':
      return (
        <g>
          <path d="M59 102 Q90 99 121 102 L121 153 Q90 157 59 153 Z" fill={g1} stroke={oc2} strokeWidth="2.6" />
          {/* Cozy rib-knit collar */}
          <path d="M71 102 Q90 112 109 102" fill="none" stroke={oc2} strokeWidth="5" strokeLinecap="round" />
          {/* Fuzzy honey-brown stripes */}
          <rect x="60" y="115" width="60" height="8" fill={oc2} />
          <rect x="60" y="131" width="60" height="8" fill={oc2} />
          {/* Subtle knit texture dashes */}
          <line x1="65" y1="127" x2="115" y2="127" stroke="#fef08a" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.65" />
          {/* Tiny golden bee brooch */}
          <ellipse cx="90" cy="120" rx="5.5" ry="4" fill="#fde047" stroke="#451a03" strokeWidth="1.3" />
          <ellipse cx="87" cy="116" rx="3.2" ry="2" fill="#e0f2fe" opacity="0.9" />
          <ellipse cx="93" cy="116" rx="3.2" ry="2" fill="#e0f2fe" opacity="0.9" />
          {/* Rib-knit hem */}
          <rect x="59" y="148" width="62" height="6" rx="2.5" fill={oc2} />
        </g>
      );

    case 'sailor':
    case 'cherry': {
      const isCherry = outfitVar === 'cherry';
      return (
        <g>
          {/* Blouse top */}
          <path d="M60 102 L120 102 L119 135 L61 135 Z" fill={isCherry ? oc2 : oc2} stroke="#1e1b4b" strokeWidth="2.4" />
          {isCherry ? (
            <>
              {/* Crimson knit cardigan panels + crisp blouse */}
              <path d="M60 102 L82 102 L82 135 L60 135 Z" fill={g1} stroke="#881337" strokeWidth="1.8" />
              <path d="M120 102 L98 102 L98 135 L120 135 Z" fill={g1} stroke="#881337" strokeWidth="1.8" />
              {/* Gold buttons */}
              <circle cx="85" cy="116" r="1.8" fill="#fbbf24" />
              <circle cx="85" cy="124" r="1.8" fill="#fbbf24" />
              {/* Cherry brooch */}
              <circle cx="71" cy="117" r="3" fill="#be123c" />
              <circle cx="76" cy="118.5" r="3" fill="#e11d48" />
              <path d="M71 114 Q74 109 76 115" fill="none" stroke="#16a34a" strokeWidth="1.4" />
              {/* Checkered pleated skirt */}
              <path d="M60 134 L120 134 L127 158 L53 158 Z" fill="#9f1239" stroke="#1e1b4b" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M72 134 L69 158 M84 134 L83 158 M96 134 L97 158 M108 134 L111 158" stroke="#fda4af" strokeWidth="1.8" opacity="0.55" />
              <line x1="56" y1="146" x2="124" y2="146" stroke="#fde68a" strokeWidth="1.5" opacity="0.5" />
            </>
          ) : (
            <>
              {/* Classic navy sailor flap collar with double white stripe */}
              <polygon points="61,102 119,102 90,127" fill={oc1} stroke="#1e1b4b" strokeWidth="2" strokeLinejoin="round" />
              <path d="M68 102 L90 121 L112 102" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.9" />
              {/* Crisp red ribbon bow */}
              <polygon points="90,123 80,119 82,129" fill="#f43f5e" stroke="#881337" strokeWidth="1.2" />
              <polygon points="90,123 100,119 98,129" fill="#f43f5e" stroke="#881337" strokeWidth="1.2" />
              <path d="M88 125 L84 136 L88 133 L90 137 L92 133 L96 136 L92 125 Z" fill="#e11d48" />
              <circle cx="90" cy="123" r="3" fill="#fb7185" stroke="#881337" strokeWidth="1.1" />
              {/* Pleated navy skirt */}
              <path d="M60 134 L120 134 L128 158 L52 158 Z" fill={oc1} stroke="#1e1b4b" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M72 135 L68 157 M84 135 L83 157 M96 135 L97 157 M108 135 L112 157" stroke="#1e3a8a" strokeWidth="1.6" />
              <line x1="55" y1="152" x2="125" y2="152" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" />
            </>
          )}
        </g>
      );
    }

    case 'kimono':
      return (
        <g>
          {/* Draped sakura kimono wrap */}
          <path d="M60 102 L120 102 L125 160 Q90 165 55 160 Z" fill={g1} stroke="#831843" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Authentic overlapping Y-collar (left over right) */}
          <path d="M72 102 L100 134" stroke="#fdf2f8" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M108 102 L86 126" stroke="#fdf2f8" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M72 102 L100 134" stroke="#831843" strokeWidth="1.5" opacity="0.45" />
          {/* Embroidered sakura blossoms */}
          <circle cx="72" cy="148" r="4.2" fill="#fce7f3" />
          <circle cx="72" cy="148" r="1.5" fill="#fbbf24" />
          <circle cx="107" cy="151" r="3.6" fill="#fce7f3" />
          <circle cx="107" cy="151" r="1.3" fill="#fbbf24" />
          <circle cx="110" cy="119" r="2.8" fill="#fbcfe8" />
          {/* Thick brocade obi sash + obijime cord */}
          <rect x="59" y="128" width="62" height="14" rx="2" fill={gold} stroke="#78350f" strokeWidth="1.8" />
          <line x1="59" y1="135" x2="121" y2="135" stroke="#be185d" strokeWidth="2.4" />
          <circle cx="90" cy="135" r="3.5" fill="#fef08a" stroke="#831843" strokeWidth="1.3" />
        </g>
      );

    case 'witch':
    case 'pirate':
    case 'sport': {
      const isWitch = outfitVar === 'witch';
      const isPirate = outfitVar === 'pirate';
      return (
        <g>
          <path
            d={isWitch ? 'M60 102 L120 102 L132 159 Q90 167 48 159 Z' : 'M59 102 L121 102 L122 154 Q90 159 58 154 Z'}
            fill={g1}
            stroke="#0f172a"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {isWitch ? (
            <>
              {/* Pointed starlight collar */}
              <path d="M62 102 L76 116 L90 109 L104 116 L118 102 Z" fill="#4c1d95" stroke={oc2} strokeWidth="1.7" />
              <rect x="61" y="129" width="58" height="7" rx="2" fill={gold} stroke="#78350f" strokeWidth="1.4" />
              <circle cx="90" cy="132.5" r="4" fill="#fef08a" stroke="#581c87" strokeWidth="1.3" />
              <SparkleStar cx={74} cy={148} r={4.5} fill="#fde047" />
              <SparkleStar cx={108} cy={146} r={3.8} fill="#fde047" />
              <path d="M88 117 A4 4 0 1 0 94 121 A3 3 0 1 1 88 117 Z" fill="#fde047" />
            </>
          ) : isPirate ? (
            <>
              {/* Ruffled jabot + coat lapels + brass buttons + baldric belt */}
              <path d="M81 102 L99 102 L94 126 L90 130 L86 126 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" />
              <path d="M64 102 L114 148" stroke="#78350f" strokeWidth="5.5" strokeLinecap="round" />
              <rect x="85" y="120" width="9" height="9" rx="2" fill={gold} stroke="#451a03" strokeWidth="1.4" />
              <circle cx="72" cy="118" r="2.2" fill="#fbbf24" />
              <circle cx="72" cy="130" r="2.2" fill="#fbbf24" />
              <circle cx="108" cy="118" r="2.2" fill="#fbbf24" />
              <circle cx="108" cy="130" r="2.2" fill="#fbbf24" />
              <rect x="60" y="138" width="60" height="7" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.3" />
            </>
          ) : (
            <>
              {/* Athletic champion zip jacket */}
              <path d="M60 118 L120 118 L120 128 L60 128 Z" fill="#ffffff" opacity="0.9" />
              <path d="M60 125 L120 125" stroke={oc2} strokeWidth="2.6" />
              <line x1="90" y1="102" x2="90" y2="152" stroke="#ffffff" strokeWidth="2.4" />
              <SparkleStar cx={73} cy={111} r={4.2} fill="#fde047" />
              <rect x="59" y="148" width="62" height="6" rx="2" fill={oc2} />
            </>
          )}
        </g>
      );
    }

    case 'arina_classic':
      return (
        <g>
          {/* Relaxed crisp white short-sleeve tee with soft curved hem */}
          <path
            d="M60 102 L120 102 Q122 122 121 135 Q96 141 60 136 Q58 122 60 102 Z"
            fill="#f8fafc"
            stroke="#64748b"
            strokeWidth="2.3"
          />
          <path d="M77 102 Q90 111 103 102" fill={skinFill} stroke="#64748b" strokeWidth="1.8" />
          <path d="M68 127 Q84 131 104 128" fill="none" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path
            d="M73 117 Q77 115 81 117 Q85 119 89 116 Q93 114 97 117 Q101 119 105 116"
            fill="none"
            stroke="#f472b6"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.6"
          />
          <rect x="66" y="135" width="48" height="4" rx="1.5" fill={skinShadow} opacity="0.7" />
        </g>
      );

    case 'ranger':
    default:
      return (
        <g>
          {/* Forest tunic with flared hem & leather belt + pouch */}
          <path
            d="M60 102 L120 102 L122 135 L127 156 Q90 163 53 156 L58 135 Z"
            fill={g1}
            stroke={oc2}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Leafy scarf-collar trim */}
          <path d="M60 102 Q75 114 90 107 Q105 114 120 102 L117 112 Q103 119 90 114 Q77 119 63 112 Z" fill={oc2} stroke="#052e16" strokeWidth="1.4" />
          {/* Laced front V-neck */}
          <path d="M84 108 L96 112 M84 113 L96 117" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round" />
          {/* Vertical tunic fold shading */}
          <path d="M74 120 L70 154 M106 120 L110 154" stroke="#052e16" strokeWidth="1.4" opacity="0.22" />
          {/* Stitched leather belt, brass buckle & side pouch */}
          <rect x="58" y="132" width="64" height="9" rx="2.5" fill="#78350f" stroke="#451a03" strokeWidth="1.7" />
          <rect x="83" y="130" width="14" height="13" rx="3" fill={gold} stroke="#451a03" strokeWidth="1.6" />
          <rect x="87" y="133.5" width="6" height="6" rx="1" fill="#78350f" />
          <rect x="104" y="138" width="12" height="11" rx="3" fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
          <circle cx="110" cy="142" r="1.4" fill="#fbbf24" />
          <path d="M62 104 L118 104 L117 110 L63 110 Z" fill={sheen} />
        </g>
      );
  }
}

export function renderOutfitBackSvg(
  outfitVar: string,
  oc1: string,
  oc2: string,
  skinShadow: string,
  uid: string
): React.ReactNode {
  const g1 = `url(#${uid}_g1)`;
  const g1d = `url(#${uid}_g1d)`;
  const gold = `url(#${uid}_g_gold)`;
  switch (outfitVar) {
    case 'star_dress':
    case 'fairy_gown':
    case 'ice_queen':
    case 'dawn':
    case 'strawberry':
      return (
        <g>
          <path
            d={
              outfitVar === 'fairy_gown'
                ? 'M64 102 L116 102 L120 124 L138 160 L120 156 L108 168 L90 158 L72 168 L60 156 L42 160 L60 124 Z'
                : 'M63 102 L117 102 L120 125 L140 160 Q116 171 90 166 Q64 171 40 160 L60 125 Z'
            }
            fill={g1}
            stroke="#1e1b4b"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M62 124 Q90 130 118 124 L117 130 Q90 136 63 130 Z" fill={oc2} opacity="0.9" />
          {/* Cute back sash bow */}
          <polygon points="90,127 77,120 79,134" fill={outfitVar === 'strawberry' ? '#ef4444' : gold} stroke="#1e1b4b" strokeWidth="1.4" />
          <polygon points="90,127 103,120 101,134" fill={outfitVar === 'strawberry' ? '#ef4444' : gold} stroke="#1e1b4b" strokeWidth="1.4" />
          <circle cx="90" cy="127" r="4" fill="#fef08a" stroke="#1e1b4b" strokeWidth="1.3" />
          <path d="M74 134 Q69 150 61 163 M106 134 Q111 150 119 163" stroke="#ffffff" strokeWidth="2" opacity="0.28" strokeLinecap="round" />
        </g>
      );
    case 'diamond_armor':
    case 'knight':
    case 'astro':
      return (
        <g>
          <path d="M59 102 L121 102 L122 146 Q90 156 58 146 Z" fill={g1d} stroke="#0f172a" strokeWidth="2.7" />
          <path d="M65 113 L115 113" stroke={oc2} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <rect x="74" y="118" width="32" height="16" rx="4" fill="#1e293b" opacity="0.45" stroke="#ffffff" strokeWidth="1.3" />
          <rect x="60" y="139" width="60" height="8" rx="2" fill="#1e1b4b" opacity="0.65" />
        </g>
      );
    case 'cat_hoodie':
      return (
        <g>
          <path d="M58 103 Q90 98 122 103 Q125 130 123 152 Q90 158 57 152 Q55 130 58 103 Z" fill={g1} stroke="#831843" strokeWidth="2.7" />
          <path d="M64 102 Q90 125 116 102 Z" fill={oc2} stroke="#831843" strokeWidth="2" opacity="0.9" />
          <polygon points="70,104 72,94 79,103" fill={oc1} stroke="#831843" strokeWidth="1.6" />
          <polygon points="110,104 108,94 101,103" fill={oc1} stroke="#831843" strokeWidth="1.6" />
          <rect x="59" y="148" width="62" height="6" rx="3" fill={oc2} />
        </g>
      );
    case 'kimono':
      return (
        <g>
          <path d="M60 102 L120 102 L125 160 Q90 165 55 160 Z" fill={g1} stroke="#831843" strokeWidth="2.5" />
          <rect x="59" y="128" width="62" height="12" rx="2" fill={gold} stroke="#78350f" strokeWidth="1.6" />
          {/* Traditional back obi drum bow */}
          <rect x="78" y="122" width="24" height="22" rx="5" fill={gold} stroke="#78350f" strokeWidth="2" />
          <line x1="78" y1="133" x2="102" y2="133" stroke="#be185d" strokeWidth="2.5" />
          <circle cx="72" cy="149" r="3.6" fill="#fce7f3" />
          <circle cx="108" cy="149" r="3.6" fill="#fce7f3" />
        </g>
      );
    case 'sailor':
    case 'cherry':
      return (
        <g>
          <rect x="60" y="102" width="60" height="33" rx="6" fill={outfitVar === 'cherry' ? g1 : oc2} stroke="#1e1b4b" strokeWidth="2.3" />
          {outfitVar === 'sailor' && (
            <>
              <rect x="64" y="102" width="52" height="22" rx="3" fill={oc1} stroke="#1e1b4b" strokeWidth="1.8" />
              <line x1="68" y1="118" x2="112" y2="118" stroke="#ffffff" strokeWidth="2.2" />
            </>
          )}
          <path d="M60 134 L120 134 L128 158 L52 158 Z" fill={outfitVar === 'cherry' ? '#9f1239' : oc1} stroke="#1e1b4b" strokeWidth="2.2" />
        </g>
      );
    case 'bee_sweater':
      return (
        <g>
          <path d="M59 102 Q90 99 121 102 L121 153 Q90 157 59 153 Z" fill={g1} stroke={oc2} strokeWidth="2.6" />
          <rect x="60" y="115" width="60" height="8" fill={oc2} />
          <rect x="60" y="131" width="60" height="8" fill={oc2} />
        </g>
      );
    case 'arina_classic':
      return (
        <g>
          <path d="M60 102 L120 102 Q122 122 121 135 Q96 141 60 136 Q58 122 60 102 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2.3" />
          <path d="M77 102 Q90 106 103 102" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M68 128 Q88 132 110 128" fill="none" stroke="#cbd5e1" strokeWidth="1.7" strokeLinecap="round" opacity="0.75" />
          <rect x="66" y="135" width="48" height="4" rx="1.5" fill={skinShadow} opacity="0.65" />
        </g>
      );
    case 'unicorn':
    case 'gamer':
    case 'cyber':
    case 'witch':
    case 'pirate':
    case 'sport':
    case 'ranger':
    default:
      return (
        <g>
          <path
            d={outfitVar === 'witch' || outfitVar === 'ranger' ? 'M60 102 L120 102 L127 156 Q90 163 53 156 Z' : 'M59 102 L121 102 L122 153 Q90 158 58 153 Z'}
            fill={outfitVar === 'gamer' || outfitVar === 'cyber' ? '#171530' : g1}
            stroke={outfitVar === 'cyber' || outfitVar === 'gamer' ? oc2 : '#0f172a'}
            strokeWidth="2.5"
          />
          <rect x="59" y="133" width="62" height="7" rx="2" fill={outfitVar === 'ranger' ? '#78350f' : oc2} opacity="0.88" />
        </g>
      );
  }
}

// ===================== WEAPONS (LOCAL ORIGIN 0,0, ~56px tall) =====================

export function renderWeaponLocalSvg(
  weaponVar: string,
  wc1: string,
  wc2: string,
  uid: string
): React.ReactNode {
  const blade = `url(#${uid}_g_blade)`;
  const gold = `url(#${uid}_g_gold)`;
  const steel = `url(#${uid}_g_steel)`;
  const wood = `url(#${uid}_g_wood)`;
  const gem = `url(#${uid}_g_gem)`;
  const flame = `url(#${uid}_g_flame)`;
  const rainbow = `url(#${uid}_g_rainbow)`;
  const halo = `url(#${uid}_g_halo)`;

  switch (weaponVar) {
    case 'diamond_sword':
    case 'ruby_sword':
    case 'dawn_blade': {
      const isDawn = weaponVar === 'dawn_blade';
      const isRuby = weaponVar === 'ruby_sword';
      const guardFill = isDawn || isRuby ? gold : steel;
      const edgeStroke = isDawn ? '#92400e' : isRuby ? '#4c0519' : '#082f49';
      return (
        <g>
          {/* Ambient energy glow */}
          <ellipse cx="0" cy="-8" rx="11" ry="22" fill={halo} opacity="0.55" />
          {/* Tapered faceted blade */}
          <polygon
            points={`0,-30 7.5,-19 6,10 -6,10 -7.5,-19`}
            fill={blade}
            stroke={edgeStroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Beveled central ridge fuller */}
          <line x1="0" y1="-26" x2="0" y2="8" stroke="#ffffff" strokeWidth="2.1" opacity="0.9" />
          <line x1="-2.8" y1="-16" x2="-2.8" y2="7" stroke={wc2} strokeWidth="1" opacity="0.55" />
          {isDawn && <SparkleStar cx={0} cy={-12} r={5.5} fill="#fef9c3" />}
          {/* Winged ornate crossguard */}
          <path
            d="M-14 9 Q-7 13 0 10 Q7 13 14 9 L11 16 Q6 14 0 16 Q-6 14 -11 16 Z"
            fill={guardFill}
            stroke="#1e1b4b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="12.5" r="3.1" fill={gem} stroke="#1e1b4b" strokeWidth="1.1" />
          {/* Wrapped leather grip */}
          <rect x="-3.2" y="15" width="6.4" height="12" rx="1.6" fill={wood} stroke="#1e1b4b" strokeWidth="1.6" />
          <line x1="-3" y1="18.5" x2="3" y2="20" stroke="#fbbf24" strokeWidth="1.2" opacity="0.7" />
          <line x1="-3" y1="22.5" x2="3" y2="24" stroke="#fbbf24" strokeWidth="1.2" opacity="0.7" />
          {/* Gem pommel */}
          <polygon points="0,26 4.5,29.5 0,33 -4.5,29.5" fill={gem} stroke="#1e1b4b" strokeWidth="1.5" />
        </g>
      );
    }

    case 'pickaxe':
    case 'emerald_axe':
      return (
        <g>
          {/* Wooden haft with leather grip wrap */}
          <rect x="-3.2" y="-12" width="6.4" height="42" rx="2.5" fill={wood} stroke="#1e1b4b" strokeWidth="1.8" />
          <line x1="-3" y1="12" x2="3" y2="14" stroke="#d97706" strokeWidth="1.4" />
          <line x1="-3" y1="17" x2="3" y2="19" stroke="#d97706" strokeWidth="1.4" />
          <line x1="-3" y1="22" x2="3" y2="24" stroke="#d97706" strokeWidth="1.4" />
          {/* Metal binding collar */}
          <rect x="-5" y="-15" width="10" height="8" rx="2" fill={steel} stroke="#1e1b4b" strokeWidth="1.6" />
          {weaponVar === 'emerald_axe' ? (
            <g>
              {/* Double-edge beveled emerald battle axe */}
              <path
                d="M4 -17 Q19 -26 22 -8 Q19 6 4 0 Z"
                fill={blade}
                stroke={wc2}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M-4 -17 Q-13 -22 -14 -11 Q-13 -1 -4 -3 Z"
                fill={blade}
                stroke={wc2}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M12 -19 Q17 -10 12 -2" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.8" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              {/* Faceted crystal pickaxe head */}
              <path
                d="M-23 -7 Q0 -26 23 -7 L17 -1 Q0 -14 -17 -1 Z"
                fill={blade}
                stroke={wc2}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M-15 -8 Q0 -19 15 -8" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" strokeLinecap="round" />
              <circle cx="0" cy="-12" r="3" fill="#e0f2fe" stroke={wc2} strokeWidth="1.2" />
            </g>
          )}
        </g>
      );

    case 'lantern':
      return (
        <g>
          {/* Warm golden lantern glow halo */}
          <circle cx="0" cy="4" r="24" fill={halo} />
          {/* Curved hanging iron ring */}
          <path d="M-8 -16 Q0 -28 8 -16" fill="none" stroke="#451a03" strokeWidth="3.2" strokeLinecap="round" />
          {/* Peaked metal cap */}
          <polygon points="0,-20 14,-11 -14,-11" fill={gold} stroke="#451a03" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Glass lantern body */}
          <path d="M-11 -11 L11 -11 L13 15 L-13 15 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="2.1" strokeLinejoin="round" />
          {/* Live flame inside */}
          <path d="M0 -5 C7 2 6 12 0 12 C-6 12 -7 2 0 -5 Z" fill={flame} />
          <ellipse cx="0" cy="7" rx="2.4" ry="3.5" fill="#fffbeb" />
          {/* Wrought iron cage bars */}
          <line x1="-5" y1="-11" x2="-6" y2="15" stroke="#78350f" strokeWidth="1.6" />
          <line x1="5" y1="-11" x2="6" y2="15" stroke="#78350f" strokeWidth="1.6" />
          <line x1="-12" y1="2" x2="12" y2="2" stroke="#78350f" strokeWidth="1.3" opacity="0.7" />
          {/* Specular glass reflection */}
          <line x1="-8" y1="-7" x2="-9" y2="6" stroke="#ffffff" strokeWidth="1.8" opacity="0.75" strokeLinecap="round" />
          {/* Base plate */}
          <rect x="-15" y="15" width="30" height="5" rx="2.2" fill={gold} stroke="#451a03" strokeWidth="1.8" />
        </g>
      );

    case 'torch':
      return (
        <g>
          <circle cx="0" cy="-16" r="19" fill={halo} />
          <rect x="-4" y="-6" width="8" height="36" rx="2" fill={wood} stroke="#1e1b4b" strokeWidth="1.9" />
          {/* Iron torch bracket */}
          <rect x="-6.5" y="-9" width="13" height="6" rx="1.5" fill={steel} stroke="#1e1b4b" strokeWidth="1.5" />
          {/* Multi-layer glowing flame */}
          <path d="M0 -30 C13 -19 12 -6 0 -6 C-12 -6 -13 -19 0 -30 Z" fill={flame} stroke="#9a3412" strokeWidth="1.2" />
          <path d="M0 -23 C6 -16 6 -8 0 -8 C-6 -8 -6 -16 0 -23 Z" fill="#fef08a" />
          {/* Ember sparks */}
          <circle cx="-9" cy="-26" r="1.6" fill="#fde047" />
          <circle cx="9" cy="-22" r="1.4" fill="#fb923c" />
        </g>
      );

    case 'book':
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={halo} opacity="0.45" />
          {/* Stacked gilded pages on right edge */}
          <rect x="-12" y="-18" width="28" height="36" rx="3.5" fill="#fef3c7" stroke="#78350f" strokeWidth="1.8" />
          {/* Main embossed grimoire cover */}
          <rect x="-15" y="-20" width="28" height="40" rx="4" fill={`url(#${uid}_g1)`} stroke="#1e1b4b" strokeWidth="2.1" />
          {/* Leather spine */}
          <rect x="-15" y="-20" width="6" height="40" rx="2" fill="#1e1b4b" opacity="0.4" />
          {/* Ornate brass corner clasps */}
          <path d="M6 -20 L13 -20 L13 -13" fill="none" stroke={gold} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M6 20 L13 20 L13 13" fill="none" stroke={gold} strokeWidth="3.2" strokeLinecap="round" />
          {/* Arcane glowing emblem */}
          <circle cx="1" cy="-2" r="7.5" fill="none" stroke="#fef08a" strokeWidth="1.8" />
          <SparkleStar cx={1} cy={-2} r={6} fill="#fef08a" />
          {/* Hanging ribbon bookmark */}
          <path d="M-2 20 L-2 29 L1.5 26 L5 29 L5 20 Z" fill="#fb7185" stroke="#881337" strokeWidth="1" />
        </g>
      );

    case 'lollipop':
      return (
        <g>
          {/* Striped candy stick */}
          <rect x="-2.8" y="-2" width="5.6" height="33" rx="2.5" fill="#f8fafc" stroke="#1e1b4b" strokeWidth="1.6" />
          <line x1="-2.5" y1="6" x2="2.5" y2="9" stroke={wc1} strokeWidth="2" />
          <line x1="-2.5" y1="15" x2="2.5" y2="18" stroke={wc2} strokeWidth="2" />
          {/* Cute ribbon bow */}
          <polygon points="0,-2 -8,-6 -7,1" fill={wc2} stroke="#831843" strokeWidth="1.1" />
          <polygon points="0,-2 8,-6 7,1" fill={wc2} stroke="#831843" strokeWidth="1.1" />
          {/* Glossy swirled lollipop dome */}
          <circle cx="0" cy="-14" r="14" fill={wc1} stroke="#831843" strokeWidth="2.1" />
          <path d="M0 -14 C3 -18 9 -16 9 -11 C9 -4 0 -1 -6 -6 C-11 -11 -9 -22 1 -23" fill="none" stroke="#fef9c3" strokeWidth="3.2" strokeLinecap="round" opacity="0.92" />
          <path d="M-7 -20 Q-3 -25 4 -24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        </g>
      );

    case 'bubble':
      return (
        <g>
          {/* Pearl iridescent wand stem */}
          <rect x="-2.6" y="-4" width="5.2" height="34" rx="2.5" fill={`url(#${uid}_g1)`} stroke="#1e1b4b" strokeWidth="1.6" />
          {/* Heart/ring blower head */}
          <circle cx="0" cy="-14" r="10.5" fill="none" stroke={gold} strokeWidth="3.6" />
          <circle cx="0" cy="-14" r="8.2" fill="#e0f2fe" opacity="0.5" />
          {/* Floating iridescent bubbles */}
          <circle cx="-13" cy="-24" r="5" fill="#bae6fd" opacity="0.7" stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="13" cy="-25" r="3.8" fill="#f0abfc" opacity="0.7" stroke="#ffffff" strokeWidth="1.1" />
          <circle cx="10" cy="-8" r="2.8" fill="#fde047" opacity="0.75" stroke="#ffffff" strokeWidth="1" />
          <circle cx="-14.5" cy="-25.5" r="1.4" fill="#ffffff" />
        </g>
      );

    case 'umbrella':
      return (
        <g>
          {/* Curved J-handle shaft */}
          <path d="M0 -14 L0 23 Q0 30 -7 28" fill="none" stroke="#831843" strokeWidth="3.6" strokeLinecap="round" />
          {/* Scalloped floral canopy */}
          <path
            d="M-23 -4 Q-12 -28 0 -28 Q12 -28 23 -4 Q15 -9 10 -4 Q4 -9 0 -4 Q-4 -9 -10 -4 Q-15 -9 -23 -4 Z"
            fill={`url(#${uid}_g1)`}
            stroke="#831843"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Canopy rib lines */}
          <path d="M0 -28 L-10 -4 M0 -28 L10 -4 M0 -28 L0 -4" stroke="#ffffff" strokeWidth="1.4" opacity="0.6" />
          <circle cx="0" cy="-30" r="2.6" fill={gold} stroke="#831843" strokeWidth="1.2" />
          <circle cx="-11" cy="-15" r="2.4" fill="#fef08a" opacity="0.9" />
          <circle cx="11" cy="-14" r="2.4" fill="#ffffff" opacity="0.9" />
        </g>
      );

    case 'compass':
      return (
        <g>
          {/* Crown hanging loop */}
          <circle cx="0" cy="-21" r="5" fill="none" stroke={gold} strokeWidth="2.8" />
          <rect x="-3.5" y="-18" width="7" height="5" rx="1.5" fill={gold} stroke="#78350f" strokeWidth="1.3" />
          {/* Outer brass compass housing */}
          <circle cx="0" cy="2" r="18" fill={gold} stroke="#451a03" strokeWidth="2.2" />
          <circle cx="0" cy="2" r="13.5" fill="#fefce8" stroke="#78350f" strokeWidth="1.5" />
          {/* Rose dial ticks */}
          <line x1="0" y1="-10" x2="0" y2="-6" stroke="#78350f" strokeWidth="1.8" />
          <line x1="0" y1="10" x2="0" y2="14" stroke="#78350f" strokeWidth="1.8" />
          <line x1="-12" y1="2" x2="-8" y2="2" stroke="#78350f" strokeWidth="1.8" />
          <line x1="8" y1="2" x2="12" y2="2" stroke="#78350f" strokeWidth="1.8" />
          {/* Compass needle */}
          <polygon points="0,-9 4,2 0,4 -4,2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.9" />
          <polygon points="0,13 4,2 0,0 -4,2" fill="#334155" stroke="#0f172a" strokeWidth="0.9" />
          <circle cx="0" cy="2" r="2.4" fill="#fde047" stroke="#78350f" strokeWidth="1" />
          {/* Crystal glass glint */}
          <path d="M-8 -6 Q-2 -11 6 -7" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.65" strokeLinecap="round" />
        </g>
      );

    case 'bow':
      return (
        <g>
          {/* Glowing bowstring */}
          <line x1="-6" y1="-26" x2="-6" y2="26" stroke="#e0f2fe" strokeWidth="1.8" />
          {/* Recurved crystalline limbs */}
          <path
            d="M-6 -26 C18 -18 16 -6 10 0 C16 6 18 18 -6 26"
            fill="none"
            stroke={`url(#${uid}_g1)`}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M-5 -24 C15 -16 14 -6 9 0" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.65" strokeLinecap="round" />
          {/* Leather grip wrap */}
          <rect x="6" y="-5" width="7" height="10" rx="2" fill={gold} stroke="#1e1b4b" strokeWidth="1.4" />
          {/* Nocked energy arrow */}
          <line x1="-14" y1="0" x2="21" y2="0" stroke={wc2} strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="24,0 16,-4.5 18,0 16,4.5" fill="#fef08a" stroke="#1e1b4b" strokeWidth="1.1" />
          <polygon points="-15,0 -9,-4 -11,0 -9,4" fill="#f0abfc" />
        </g>
      );

    case 'harp':
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={halo} opacity="0.4" />
          {/* Gleaming strings */}
          <line x1="-5" y1="-15" x2="-5" y2="17" stroke="#fef9c3" strokeWidth="1.3" />
          <line x1="0" y1="-18" x2="0" y2="16" stroke="#fef9c3" strokeWidth="1.3" />
          <line x1="5" y1="-15" x2="5" y2="15" stroke="#fef9c3" strokeWidth="1.3" />
          <line x1="10" y1="-9" x2="10" y2="13" stroke="#fef9c3" strokeWidth="1.2" />
          {/* Sculpted wooden/golden harp frame */}
          <path
            d="M-12 22 L-12 -16 C-8 -28 12 -22 15 -4 C17 10 8 19 -12 22 Z"
            fill="none"
            stroke={gold}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M-12 22 L-12 -16 C-8 -28 12 -22 15 -4 C17 10 8 19 -12 22 Z"
            fill="none"
            stroke="#78350f"
            strokeWidth="1.6"
          />
          <circle cx="-12" cy="-16" r="4" fill="#fef08a" stroke="#78350f" strokeWidth="1.3" />
          <SparkleStar cx={6} cy={-16} r={3.5} fill="#ffffff" />
        </g>
      );

    case 'bard_guitar':
      return (
        <g>
          {/* Fretted neck */}
          <rect x="-2.6" y="-26" width="5.2" height="27" rx="1.6" fill={wood} stroke="#1e1b4b" strokeWidth="1.5" />
          <line x1="-2.4" y1="-18" x2="2.4" y2="-18" stroke="#cbd5e1" strokeWidth="0.9" />
          <line x1="-2.4" y1="-12" x2="2.4" y2="-12" stroke="#cbd5e1" strokeWidth="0.9" />
          <line x1="-2.4" y1="-6" x2="2.4" y2="-6" stroke="#cbd5e1" strokeWidth="0.9" />
          {/* Headstock + tuning pegs */}
          <rect x="-4.8" y="-32" width="9.6" height="7" rx="2.2" fill={wc2} stroke="#1e1b4b" strokeWidth="1.5" />
          <circle cx="-6.5" cy="-30" r="1.4" fill="#fde047" />
          <circle cx="-6.5" cy="-26.5" r="1.4" fill="#fde047" />
          <circle cx="6.5" cy="-30" r="1.4" fill="#fde047" />
          <circle cx="6.5" cy="-26.5" r="1.4" fill="#fde047" />
          {/* Acoustic figure-8 body with warm sunburst gradient */}
          <ellipse cx="0" cy="4" rx="10.2" ry="8.5" fill={`url(#${uid}_g1d)`} stroke="#451a03" strokeWidth="2" />
          <ellipse cx="0" cy="15.5" rx="13.2" ry="10.5" fill={`url(#${uid}_g1d)`} stroke="#451a03" strokeWidth="2" />
          {/* Sound hole + ornate star rosette */}
          <circle cx="0" cy="8.5" r="4.8" fill="#1e1b4b" stroke="#fde047" strokeWidth="1.6" />
          <SparkleStar cx={0} cy={8.5} r={3.6} fill="#fef08a" />
          {/* Wooden bridge */}
          <rect x="-6.5" y="18.5" width="13" height="3.2" rx="1" fill="#451a03" stroke="#fbbf24" strokeWidth="0.8" />
          {/* 4 taut strings */}
          <line x1="-1.8" y1="-26" x2="-3.4" y2="19.5" stroke="#fff7ed" strokeWidth="0.8" opacity="0.92" />
          <line x1="-0.6" y1="-26" x2="-1.1" y2="19.5" stroke="#fff7ed" strokeWidth="0.8" opacity="0.92" />
          <line x1="0.6" y1="-26" x2="1.1" y2="19.5" stroke="#fff7ed" strokeWidth="0.8" opacity="0.92" />
          <line x1="1.8" y1="-26" x2="3.4" y2="19.5" stroke="#fff7ed" strokeWidth="0.8" opacity="0.92" />
        </g>
      );

    case 'laser':
      return (
        <g>
          {/* Energy glow at barrel */}
          <circle cx="19" cy="-4" r="9" fill={halo} />
          {/* Sleek sci-fi blaster frame */}
          <path d="M-16 -10 L18 -10 L21 -4 L18 4 L-6 4 L-12 16 L-19 14 L-14 2 L-16 -4 Z" fill={steel} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          {/* Neon plasma chamber */}
          <rect x="-10" y="-7" width="22" height="7" rx="3" fill={`url(#${uid}_g1)`} stroke="#0f172a" strokeWidth="1.2" />
          <line x1="-6" y1="-3.5" x2="9" y2="-3.5" stroke="#ffffff" strokeWidth="1.6" opacity="0.8" strokeLinecap="round" />
          {/* Top sight scope */}
          <rect x="-5" y="-15" width="12" height="5" rx="2" fill={wc2} stroke="#0f172a" strokeWidth="1.3" />
          {/* Plasma nozzle */}
          <rect x="17" y="-8" width="5" height="8" rx="1.5" fill={wc2} stroke="#0f172a" strokeWidth="1.2" />
          <circle cx="21" cy="-4" r="2.2" fill="#e0f2fe" />
          {/* Angled grip */}
          <line x1="-13" y1="7" x2="-9" y2="13" stroke={wc2} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'feather':
      return (
        <g>
          <circle cx="0" cy="-10" r="19" fill={halo} opacity="0.45" />
          {/* Curved golden phoenix plume */}
          <path d="M-2 27 Q0 -4 8 -28 C16 -16 14 2 -2 12 C-12 4 -12 -14 8 -28" fill={`url(#${uid}_g1d)`} stroke="#78350f" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Feather barbs sheen */}
          <path d="M2 -2 Q9 -8 10 -15 M1 5 Q-7 0 -7 -8" fill="none" stroke="#fef08a" strokeWidth="1.4" opacity="0.8" strokeLinecap="round" />
          {/* Golden quill shaft & nib */}
          <path d="M-2 29 Q1 0 8 -27" fill="none" stroke="#fef9c3" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="-2,31 -5,24 1,24" fill={gold} stroke="#78350f" strokeWidth="1.1" />
        </g>
      );

    case 'brush':
      return (
        <g>
          {/* Wooden artist handle */}
          <path d="M-3 30 L-2.4 -4 L2.4 -4 L3 30 Z" fill={wood} stroke="#1e1b4b" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Metal ferrule */}
          <rect x="-4.5" y="-10" width="9" height="7" rx="1.5" fill={steel} stroke="#1e1b4b" strokeWidth="1.5" />
          {/* Lush paint-dipped rainbow bristles */}
          <path d="M-6 -10 C-9 -20 -3 -28 0 -30 C4 -25 9 -18 6 -10 Z" fill={rainbow} stroke="#1e1b4b" strokeWidth="1.8" strokeLinejoin="round" />
          <SparkleStar cx={-9} cy={-24} r={3.5} fill="#fef08a" />
          <SparkleStar cx={10} cy={-19} r={2.8} fill="#f472b6" />
        </g>
      );

    case 'ice_wand':
      return (
        <g>
          <circle cx="0" cy="-14" r="19" fill={halo} opacity="0.7" />
          {/* Twisted frost shaft */}
          <rect x="-2.8" y="-6" width="5.6" height="36" rx="2.8" fill={`url(#${uid}_g1)`} stroke="#0c4a6e" strokeWidth="1.8" />
          <path d="M-2.5 2 L2.5 8 M-2.5 13 L2.5 19" stroke="#e0f2fe" strokeWidth="1.5" />
          {/* Six-point crystalline snowflake head */}
          <g transform="translate(0, -14)">
            <line x1="0" y1="-15" x2="0" y2="15" stroke="#e0f2fe" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="-13" y1="-7.5" x2="13" y2="7.5" stroke="#7dd3fc" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="-13" y1="7.5" x2="13" y2="-7.5" stroke="#7dd3fc" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="0" cy="0" r="6" fill={gem} stroke="#0369a1" strokeWidth="1.6" />
            <SparkleStar cx={0} cy={0} r={4} fill="#ffffff" />
          </g>
        </g>
      );

    case 'star_staff':
      return (
        <g>
          <circle cx="0" cy="-14" r="20" fill={halo} opacity="0.75" />
          {/* Celestial staff pole with gold wrap */}
          <rect x="-3" y="-6" width="6" height="36" rx="3" fill={`url(#${uid}_g1)`} stroke="#1e1b4b" strokeWidth="1.8" />
          <rect x="-4.5" y="-8" width="9" height="5" rx="1.8" fill={gold} stroke="#78350f" strokeWidth="1.2" />
          {/* Fluttering ribbon beneath cradle */}
          <path d="M-3 -3 Q-14 4 -10 15" fill="none" stroke="#f472b6" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M3 -3 Q14 3 11 14" fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
          {/* Golden crescent moon cradle */}
          <path
            d="M0 -28 A13 13 0 1 0 12 -8 A9.5 9.5 0 1 1 0 -28 Z"
            fill={gold}
            stroke="#78350f"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Floating inner star crystal */}
          <SparkleStar cx={3} cy={-16} r={7} fill="#fef08a" />
          <circle cx="3" cy="-16" r="2.1" fill="#ffffff" />
        </g>
      );

    case 'wand':
    default:
      return (
        <g>
          <circle cx="0" cy="-14" r="18" fill={halo} opacity="0.7" />
          {/* Spiral ribbon handle */}
          <rect x="-2.8" y="-5" width="5.6" height="34" rx="2.8" fill={`url(#${uid}_g1)`} stroke="#1e1b4b" strokeWidth="1.7" />
          <path d="M-2.8 4 L2.8 8 M-2.8 14 L2.8 18" stroke="#fef08a" strokeWidth="1.4" opacity="0.85" />
          {/* Mini golden wings flanking the star */}
          <path d="M-5 -12 Q-17 -20 -15 -8 Q-10 -6 -5 -9 Z" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
          <path d="M5 -12 Q17 -20 15 -8 Q10 -6 5 -9 Z" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
          {/* Faceted star head */}
          <polygon
            points="0,-29 3.6,-19 14,-18 6,-11 8.5,-1 0,-6.5 -8.5,-1 -6,-11 -14,-18 -3.6,-19"
            fill={gold}
            stroke="#78350f"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <SparkleStar cx={0} cy={-15} r={5.5} fill="#ffffff" />
        </g>
      );
  }
}

// ===================== BACK ITEMS (WINGS, CAPES, BACKPACKS) =====================

export function renderBackItemFrontSvg(
  backVar: string,
  bc1: string,
  bc2: string,
  uid: string
): React.ReactNode {
  const gWing = `url(#${uid}_g_wing)`;
  const g1 = `url(#${uid}_g1)`;
  const gold = `url(#${uid}_g_gold)`;
  const rainbow = `url(#${uid}_g_rainbow)`;
  const halo = `url(#${uid}_g_halo)`;

  switch (backVar) {
    case 'none':
      return null;
    case 'fairy_wings':
    case 'bee_wings':
      return (
        <g opacity="0.93">
          {/* Upper translucent veined wings */}
          <path d="M74 114 C24 68 12 108 42 126 C24 142 46 168 76 134 Z" fill={gWing} stroke={bc2} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M106 114 C156 68 168 108 138 126 C156 142 134 168 104 134 Z" fill={gWing} stroke={bc2} strokeWidth="2.4" strokeLinejoin="round" />
          {/* Wing veins & iridescent sheen */}
          <path d="M68 117 Q42 96 28 106 M66 125 Q46 138 42 152" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.7" strokeLinecap="round" />
          <path d="M112 117 Q138 96 152 106 M114 125 Q134 138 138 152" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.7" strokeLinecap="round" />
          <SparkleStar cx={41} cy={103} r={3.5} fill="#ffffff" opacity={0.9} />
          <SparkleStar cx={139} cy={103} r={3.5} fill="#ffffff" opacity={0.9} />
        </g>
      );
    case 'pixel_wings':
      return (
        <g>
          <polygon points="74,110 20,78 24,106 16,120 34,124 28,146 52,140 74,136" fill={gWing} stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="106,110 160,78 156,106 164,120 146,124 152,146 128,140 106,136" fill={gWing} stroke="#1e1b4b" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Voxel glow facets */}
          <polygon points="34,94 48,100 44,114 30,108" fill="#e0f2fe" opacity="0.7" />
          <polygon points="146,94 132,100 136,114 150,108" fill="#e0f2fe" opacity="0.7" />
        </g>
      );
    case 'butterfly':
      return (
        <g opacity="0.96">
          <path d="M74 114 C28 68 12 112 42 128 C28 148 48 166 74 134 Z" fill={gWing} stroke="#451a03" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M106 114 C152 68 168 112 138 128 C152 148 132 166 106 134 Z" fill={gWing} stroke="#451a03" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Monarch dark veins & white margin dots */}
          <path d="M70 116 L32 96 M68 122 L38 120 M70 128 L46 150" stroke="#451a03" strokeWidth="2" opacity="0.75" />
          <path d="M110 116 L148 96 M112 122 L142 120 M110 128 L134 150" stroke="#451a03" strokeWidth="2" opacity="0.75" />
          <circle cx="29" cy="106" r="2.2" fill="#ffffff" />
          <circle cx="151" cy="106" r="2.2" fill="#ffffff" />
          <circle cx="43" cy="150" r="2" fill="#ffffff" />
          <circle cx="137" cy="150" r="2" fill="#ffffff" />
        </g>
      );
    case 'angel':
    case 'ice_wings': {
      const isIce = backVar === 'ice_wings';
      return (
        <g>
          {/* Layered feather / crystal wing fans */}
          <path d="M74 110 C28 60 12 104 28 142 C42 142 56 136 74 134 Z" fill={gWing} stroke={bc2} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M106 110 C152 60 168 104 152 142 C138 142 124 136 106 134 Z" fill={gWing} stroke={bc2} strokeWidth="2.4" strokeLinejoin="round" />
          <path
            d={isIce ? 'M66 112 L32 90 M64 122 L28 118 M66 130 L38 138' : 'M62 110 Q40 100 28 112 M62 120 Q42 116 30 128 M64 128 Q48 128 38 138'}
            fill="none"
            stroke={isIce ? '#ffffff' : bc2}
            strokeWidth={isIce ? '2.2' : '2'}
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d={isIce ? 'M114 112 L148 90 M116 122 L152 118 M114 130 L142 138' : 'M118 110 Q140 100 152 112 M118 120 Q138 116 150 128 M116 128 Q132 128 142 138'}
            fill="none"
            stroke={isIce ? '#ffffff' : bc2}
            strokeWidth={isIce ? '2.2' : '2'}
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      );
    }
    case 'dragon':
    case 'bat':
      return (
        <g>
          {/* Scalloped membrane dragon/bat wings with bone struts */}
          <path d="M74 112 L16 74 L24 108 L18 134 Q36 126 48 142 Q60 130 74 140 Z" fill={gWing} stroke={bc2} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M106 112 L164 74 L156 108 L162 134 Q144 126 132 142 Q120 130 106 140 Z" fill={gWing} stroke={bc2} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M70 112 L20 79 M68 116 L24 118 M68 120 L48 139" stroke={bc2} strokeWidth="1.8" opacity="0.7" />
          <path d="M110 112 L160 79 M112 116 L156 118 M112 120 L132 139" stroke={bc2} strokeWidth="1.8" opacity="0.7" />
        </g>
      );
    case 'night_cape':
    case 'star_cape':
    case 'leaf_cloak':
      return (
        <g>
          <path d="M50 100 L28 174 Q90 190 152 174 L130 100 Z" fill={g1} stroke={bc2} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M62 108 L46 172 M118 108 L134 172" stroke={bc2} strokeWidth="2" opacity="0.4" />
          {(backVar === 'star_cape' || backVar === 'night_cape') && (
            <>
              <SparkleStar cx={46} cy={146} r={4.5} fill="#fef08a" />
              <SparkleStar cx={134} cy={150} r={4.5} fill="#fef08a" />
            </>
          )}
        </g>
      );
    case 'frog_bag':
      return (
        <g>
          <rect x="40" y="100" width="100" height="50" rx="16" fill={g1} stroke={bc2} strokeWidth="2.8" />
          <circle cx="52" cy="93" r="9.5" fill={bc1} stroke={bc2} strokeWidth="2.4" />
          <circle cx="128" cy="93" r="9.5" fill={bc1} stroke={bc2} strokeWidth="2.4" />
          <circle cx="52" cy="92" r="5" fill="#fefce8" />
          <circle cx="128" cy="92" r="5" fill="#fefce8" />
          <circle cx="52.5" cy="92" r="2.5" fill="#0f172a" />
          <circle cx="127.5" cy="92" r="2.5" fill="#0f172a" />
        </g>
      );
    case 'cat_pack':
      return (
        <g>
          <rect x="40" y="100" width="100" height="50" rx="16" fill={g1} stroke="#9d174d" strokeWidth="2.8" />
          <polygon points="44,104 49,82 63,97" fill={bc1} stroke="#9d174d" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="136,104 131,82 117,97" fill={bc1} stroke="#9d174d" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="48,101 51,88 59,97" fill={bc2} />
          <polygon points="132,101 129,88 121,97" fill={bc2} />
        </g>
      );
    case 'panda_pack':
      return (
        <g>
          <rect x="40" y="100" width="100" height="50" rx="16" fill={g1} stroke={bc2} strokeWidth="2.8" />
          <circle cx="51" cy="92" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="129" cy="92" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="51" cy="92" r="4" fill="#475569" opacity="0.55" />
          <circle cx="129" cy="92" r="4" fill="#475569" opacity="0.55" />
        </g>
      );
    case 'rainbow_ribbon':
      return (
        <g>
          <path d="M74 116 L24 92 L32 144 Z" fill={rainbow} stroke="#831843" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M106 116 L156 92 L148 144 Z" fill={rainbow} stroke="#075985" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M74 128 L54 174 L70 167 Z" fill="#fde047" stroke="#92400e" strokeWidth="1.4" />
          <path d="M106 128 L126 174 L110 167 Z" fill="#34d399" stroke="#065f46" strokeWidth="1.4" />
        </g>
      );
    case 'jetpack':
      return (
        <g>
          <rect x="38" y="102" width="19" height="44" rx="6" fill={g1} stroke="#0f172a" strokeWidth="2.4" />
          <rect x="123" y="102" width="19" height="44" rx="6" fill={g1} stroke="#0f172a" strokeWidth="2.4" />
          <polygon points="41,146 54,146 47.5,168" fill={`url(#${uid}_g_flame)`} />
          <polygon points="126,146 139,146 132.5,168" fill={`url(#${uid}_g_flame)`} />
        </g>
      );
    case 'fox_tail':
      return (
        <g>
          <path d="M112 146 Q164 134 156 94 Q134 106 116 134 Z" fill={g1} stroke="#7c2d12" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M142 118 Q155 108 156 94 Q143 97 136 109 Z" fill={bc2} />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <path d="M62 102 Q24 126 30 162 Q48 166 56 136 Z" fill={g1} stroke={bc2} strokeWidth="2.4" />
          <path d="M118 102 Q156 126 150 162 Q132 166 124 136 Z" fill={g1} stroke={bc1} strokeWidth="2.4" />
        </g>
      );
    case 'sun_halo':
      return (
        <g opacity="0.95">
          <circle cx="90" cy="108" r="58" fill={halo} />
          <circle cx="90" cy="108" r="50" fill="none" stroke={gold} strokeWidth="5.5" strokeDasharray="11 7" />
          <circle cx="90" cy="108" r="39" fill="none" stroke="#fef08a" strokeWidth="2.2" opacity="0.85" />
        </g>
      );
    default:
      return null;
  }
}

export function renderBackItemBackSvg(
  backVar: string,
  bc1: string,
  bc2: string,
  uid: string
): React.ReactNode {
  const g1 = `url(#${uid}_g1)`;
  const gold = `url(#${uid}_g_gold)`;
  const rainbow = `url(#${uid}_g_rainbow)`;
  const flame = `url(#${uid}_g_flame)`;
  const halo = `url(#${uid}_g_halo)`;

  switch (backVar) {
    case 'none':
      return null;
    case 'frog_bag':
      return (
        <g>
          <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#15803d" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#15803d" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M84 104 Q90 95 96 104" fill="none" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="71" cy="102" r="9.5" fill={g1} stroke={bc2} strokeWidth="2.6" />
          <circle cx="109" cy="102" r="9.5" fill={g1} stroke={bc2} strokeWidth="2.6" />
          <circle cx="71" cy="101" r="5.3" fill="#fefce8" />
          <circle cx="109" cy="101" r="5.3" fill="#fefce8" />
          <circle cx="71" cy="101" r="2.7" fill="#0f172a" />
          <circle cx="109" cy="101" r="2.7" fill="#0f172a" />
          <circle cx="72.2" cy="99.8" r="1.1" fill="#fff" />
          <circle cx="110.2" cy="99.8" r="1.1" fill="#fff" />
          <rect x="56" y="105" width="68" height="49" rx="17" fill={g1} stroke={bc2} strokeWidth="2.8" />
          <ellipse cx="69" cy="117" rx="4.5" ry="2.6" fill="#fb7185" opacity="0.65" />
          <ellipse cx="111" cy="117" rx="4.5" ry="2.6" fill="#fb7185" opacity="0.65" />
          <path d="M77 117 Q90 126 103 117" fill="none" stroke="#14532d" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="66" y="128" width="48" height="19" rx="8" fill={bc2} opacity="0.9" stroke="#14532d" strokeWidth="2" />
          <line x1="71" y1="130" x2="109" y2="130" stroke="#dcfce7" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="90" cy="130.5" r="2.8" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
        </g>
      );
    case 'cat_pack':
      return (
        <g>
          <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#9d174d" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#9d174d" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M84 104 Q90 95 96 104" fill="none" stroke="#9d174d" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="60,111 65,89 80,105" fill={g1} stroke="#9d174d" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="120,111 115,89 100,105" fill={g1} stroke="#9d174d" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="64,107 67,95 76,105" fill={bc2} />
          <polygon points="116,107 113,95 104,105" fill={bc2} />
          <rect x="56" y="105" width="68" height="49" rx="18" fill={g1} stroke="#9d174d" strokeWidth="2.8" />
          <circle cx="76" cy="118" r="2.8" fill="#1e1b4b" />
          <circle cx="104" cy="118" r="2.8" fill="#1e1b4b" />
          <circle cx="77" cy="117" r="1" fill="#fff" />
          <circle cx="105" cy="117" r="1" fill="#fff" />
          <polygon points="87,121 93,121 90,125" fill="#be185d" />
          <path d="M83 126 Q86.5 129 90 126 Q93.5 129 97 126" fill="none" stroke="#831843" strokeWidth="2" strokeLinecap="round" />
          <line x1="63" y1="120" x2="70" y2="121" stroke="#831843" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="63" y1="124" x2="70" y2="124" stroke="#831843" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="110" y1="121" x2="117" y2="120" stroke="#831843" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="110" y1="124" x2="117" y2="124" stroke="#831843" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="67" y="131" width="46" height="17" rx="8" fill={bc2} stroke="#9d174d" strokeWidth="1.8" />
          <line x1="72" y1="133" x2="108" y2="133" stroke="#db2777" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.7" />
          <circle cx="90" cy="133.5" r="2.8" fill="#fbbf24" stroke="#831843" strokeWidth="1.2" />
        </g>
      );
    case 'panda_pack':
      return (
        <g>
          <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#1e293b" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#1e293b" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M84 104 Q90 95 96 104" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="67" cy="101" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="113" cy="101" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
          <rect x="56" y="105" width="68" height="49" rx="18" fill={g1} stroke={bc2} strokeWidth="2.8" />
          <ellipse cx="75" cy="119" rx="7.2" ry="5.5" transform="rotate(-16 75 119)" fill={bc2} />
          <ellipse cx="105" cy="119" rx="7.2" ry="5.5" transform="rotate(16 105 119)" fill={bc2} />
          <circle cx="76" cy="118.5" r="2.1" fill="#fff" />
          <circle cx="104" cy="118.5" r="2.1" fill="#fff" />
          <ellipse cx="90" cy="124" rx="3.5" ry="2.2" fill={bc2} />
          <path d="M85 127 Q90 130 95 127" fill="none" stroke={bc2} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="67" y="132" width="46" height="16" rx="7.5" fill={bc2} stroke="#0f172a" strokeWidth="1.8" />
          <line x1="72" y1="134" x2="108" y2="134" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="90" cy="134" r="2.6" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.1" />
        </g>
      );
    case 'jetpack':
      return (
        <g>
          <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#0369a1" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#0369a1" strokeWidth="5.5" strokeLinecap="round" />
          <rect x="66" y="108" width="48" height="36" rx="9" fill="#334155" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="90" cy="126" r="8" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
          <circle cx="90" cy="126" r="3.5" fill="#e0f2fe" />
          <rect x="52" y="103" width="20" height="45" rx="7" fill={g1} stroke="#0f172a" strokeWidth="2.5" />
          <rect x="108" y="103" width="20" height="45" rx="7" fill={g1} stroke="#0f172a" strokeWidth="2.5" />
          <rect x="55" y="112" width="14" height="5" rx="2" fill="#e0f2fe" opacity="0.75" />
          <rect x="111" y="112" width="14" height="5" rx="2" fill="#e0f2fe" opacity="0.75" />
          <polygon points="55,148 69,148 62,172" fill={flame} />
          <polygon points="111,148 125,148 118,172" fill={flame} />
        </g>
      );
    case 'night_cape':
    case 'star_cape':
    case 'leaf_cloak':
      return (
        <g>
          <path d="M56 101 Q90 107 124 101 L148 174 Q90 188 32 174 Z" fill={g1} stroke={bc2} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M72 110 Q66 144 60 176" fill="none" stroke={bc2} strokeWidth="2.2" opacity="0.45" strokeLinecap="round" />
          <path d="M108 110 Q114 144 120 176" fill="none" stroke={bc2} strokeWidth="2.2" opacity="0.45" strokeLinecap="round" />
          <path d="M90 108 L90 178" fill="none" stroke={bc2} strokeWidth="1.8" opacity="0.32" strokeLinecap="round" />
          <path d="M58 102 Q90 109 122 102" fill="none" stroke={bc2} strokeWidth="4" strokeLinecap="round" />
          {(backVar === 'star_cape' || backVar === 'night_cape') && (
            <>
              <SparkleStar cx={72} cy={134} r={4.5} fill="#fef08a" />
              <SparkleStar cx={106} cy={140} r={4} fill="#fef08a" />
              <SparkleStar cx={90} cy={156} r={5.5} fill="#ffffff" />
            </>
          )}
          {backVar === 'leaf_cloak' && (
            <>
              <path d="M76 134 Q90 128 104 134" fill="none" stroke="#86efac" strokeWidth="2" opacity="0.7" strokeLinecap="round" />
              <path d="M70 152 Q90 144 110 152" fill="none" stroke="#86efac" strokeWidth="2" opacity="0.7" strokeLinecap="round" />
            </>
          )}
        </g>
      );
    case 'fox_tail':
      return (
        <g>
          <path d="M86 144 Q142 156 152 106 Q130 106 112 128 Q98 136 86 138 Z" fill={g1} stroke="#7c2d12" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M140 122 Q151 114 152 106 Q139 107 132 115 Q138 119 140 122 Z" fill={bc2} />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <path d="M62 99 Q90 108 118 99 Q120 108 90 112 Q60 108 62 99 Z" fill={g1} stroke={bc2} strokeWidth="2.2" />
          <path d="M70 108 Q50 132 54 162 Q68 164 76 132 Z" fill={g1} stroke={bc2} strokeWidth="2.4" />
          <path d="M110 108 Q130 132 126 162 Q112 164 104 132 Z" fill={g1} stroke={bc1} strokeWidth="2.4" />
        </g>
      );
    case 'rainbow_ribbon':
      return (
        <g>
          <path d="M88 118 L40 94 L46 142 Z" fill={rainbow} stroke="#831843" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M92 118 L140 94 L134 142 Z" fill={rainbow} stroke="#075985" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M84 126 L64 172 L80 166 Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
          <path d="M96 126 L116 172 L100 166 Z" fill="#34d399" stroke="#065f46" strokeWidth="1.5" />
          <circle cx="90" cy="118" r="9" fill="#f472b6" stroke="#831843" strokeWidth="2.5" />
        </g>
      );
    case 'sun_halo':
      return (
        <g opacity="0.95">
          <circle cx="90" cy="108" r="56" fill={halo} />
          <circle cx="90" cy="108" r="48" fill="none" stroke={gold} strokeWidth="5.5" strokeDasharray="11 7" />
        </g>
      );
    case 'fairy_wings':
    case 'bee_wings':
    case 'pixel_wings':
    case 'butterfly':
    case 'angel':
    case 'ice_wings':
    case 'dragon':
    case 'bat':
      return (
        <g>
          {renderBackItemFrontSvg(backVar, bc1, bc2, uid)}
          <ellipse cx="90" cy="120" rx="10" ry="7" fill={bc2} stroke="#1e1b4b" strokeWidth="2" opacity="0.9" />
        </g>
      );
    default:
      return null;
  }
}

export function renderBackItemFrontStrapsSvg(
  backVar: string,
  bc1: string,
  bc2: string
): React.ReactNode {
  if (backVar === 'frog_bag' || backVar === 'cat_pack' || backVar === 'panda_pack' || backVar === 'jetpack') {
    const strapFill =
      backVar === 'frog_bag'
        ? '#15803d'
        : backVar === 'cat_pack'
        ? '#db2777'
        : backVar === 'panda_pack'
        ? '#1e293b'
        : '#0369a1';
    const strapStroke = backVar === 'panda_pack' ? '#94a3b8' : '#0f172a';
    const buckleFill =
      backVar === 'panda_pack' ? '#e2e8f0' : backVar === 'cat_pack' ? '#fef08a' : '#fbbf24';
    return (
      <g>
        <path d="M65 102 Q68 122 63 141 L69 143 Q74 123 72 102 Z" fill={strapFill} stroke={strapStroke} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M115 102 Q112 122 117 141 L111 143 Q106 123 108 102 Z" fill={strapFill} stroke={strapStroke} strokeWidth="1.4" strokeLinejoin="round" />
        {backVar === 'jetpack' && (
          <path d="M69 120 Q90 123 111 120" fill="none" stroke={strapFill} strokeWidth="3" strokeLinecap="round" />
        )}
        <rect x="64" y="124" width="7.5" height="5.5" rx="1.5" fill={buckleFill} stroke="#1e1b4b" strokeWidth="1.2" />
        <rect x="108.5" y="124" width="7.5" height="5.5" rx="1.5" fill={buckleFill} stroke="#1e1b4b" strokeWidth="1.2" />
      </g>
    );
  }
  if (backVar === 'night_cape' || backVar === 'star_cape' || backVar === 'leaf_cloak') {
    const claspFill = backVar === 'leaf_cloak' ? '#4ade80' : '#fde047';
    return (
      <g>
        <path d="M62 103 Q90 113 118 103" fill="none" stroke={bc2} strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="90" cy="108" r="4.2" fill={claspFill} stroke="#1e1b4b" strokeWidth="1.5" />
      </g>
    );
  }
  if (backVar === 'scarf') {
    return (
      <path d="M63 103 Q90 112 117 103 Q115 111 90 114 Q65 111 63 103 Z" fill={bc1} stroke={bc2} strokeWidth="1.8" />
    );
  }
  return null;
}

// ===================== HEAD ACCESSORIES =====================

export function renderHeadAccessorySvg(
  headVar: string,
  hc1: string,
  hc2: string,
  view: 'front' | 'back',
  uid: string
): React.ReactNode {
  const g1 = `url(#${uid}_g1)`;
  const g1d = `url(#${uid}_g1d)`;
  const gold = `url(#${uid}_g_gold)`;
  const gem = `url(#${uid}_g_gem)`;
  const rainbow = `url(#${uid}_g_rainbow)`;

  switch (headVar) {
    case 'none':
      return null;
    case 'cat_ears':
    case 'fox_ears':
      return (
        <g>
          <path d="M56 38 Q90 16 124 38" fill="none" stroke="#1e1b4b" strokeWidth="3.6" strokeLinecap="round" />
          <polygon points="54,38 58,10 75,30" fill={g1d} stroke="#451a03" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="126,38 122,10 105,30" fill={g1d} stroke="#451a03" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="58,34 61,18 70,30" fill={hc2} opacity="0.92" />
          <polygon points="122,34 119,18 110,30" fill={hc2} opacity="0.92" />
          {headVar === 'cat_ears' && (
            <>
              <polygon points="90,26 83,21 84,29" fill="#fb7185" stroke="#881337" strokeWidth="1.1" />
              <polygon points="90,26 97,21 96,29" fill="#fb7185" stroke="#881337" strokeWidth="1.1" />
              <circle cx="90" cy="26" r="2.6" fill="#fef08a" stroke="#881337" strokeWidth="1" />
            </>
          )}
        </g>
      );
    case 'bunny_ears':
      return (
        <g>
          <path d="M58 38 Q90 19 122 38" fill="none" stroke="#831843" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="68" cy="13" rx="8.5" ry="19" transform="rotate(-8 68 13)" fill={g1d} stroke="#831843" strokeWidth="2.3" />
          <ellipse cx="112" cy="13" rx="8.5" ry="19" transform="rotate(8 112 13)" fill={g1d} stroke="#831843" strokeWidth="2.3" />
          <ellipse cx="68" cy="15" rx="4.2" ry="12.5" transform="rotate(-8 68 15)" fill={hc2} opacity="0.9" />
          <ellipse cx="112" cy="15" rx="4.2" ry="12.5" transform="rotate(8 112 15)" fill={hc2} opacity="0.9" />
          <circle cx="90" cy="27" r="3.2" fill="#f472b6" stroke="#831843" strokeWidth="1.2" />
        </g>
      );
    case 'new_year_crown':
      return (
        <g transform="translate(0, -4)">
          <path d="M56 39 Q90 10 124 39" fill="none" stroke="#e0f2fe" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M58 38 Q90 12 122 38" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="3 5" />
          {[
            {x: 90, y: 10, r: 8.5},
            {x: 68, y: 24, r: 5.5},
            {x: 112, y: 24, r: 5.5},
          ].map((sf, i) => (
            <g key={i} transform={`translate(${sf.x}, ${sf.y})`}>
              <line x1={0} y1={-sf.r} x2={0} y2={sf.r} stroke="#f0f9ff" strokeWidth="2.1" strokeLinecap="round" />
              <line x1={-sf.r * 0.87} y1={-sf.r * 0.5} x2={sf.r * 0.87} y2={sf.r * 0.5} stroke="#bae6fd" strokeWidth="1.9" strokeLinecap="round" />
              <line x1={-sf.r * 0.87} y1={sf.r * 0.5} x2={sf.r * 0.87} y2={-sf.r * 0.5} stroke="#bae6fd" strokeWidth="1.9" strokeLinecap="round" />
              <circle cx="0" cy="0" r={i === 0 ? 2.8 : 1.8} fill="#fde047" />
            </g>
          ))}
          <circle cx="79" cy="18" r="2.6" fill="#fde047" className="animate-twinkle" />
          <circle cx="101" cy="18" r="2.6" fill="#fb7185" className="animate-twinkle" style={{animationDelay: '0.5s'}} />
          <circle cx="62" cy="31" r="2.1" fill="#34d399" className="animate-twinkle" style={{animationDelay: '0.9s'}} />
          <circle cx="118" cy="31" r="2.1" fill="#fde047" className="animate-twinkle" style={{animationDelay: '1.2s'}} />
        </g>
      );
    case 'crystal_crown':
    case 'snow_crown':
    case 'star_tiara':
      return (
        <g>
          <polygon
            points="60,34 68,12 81,27 90,5 99,27 112,12 120,34"
            fill={headVar === 'star_tiara' ? gold : g1d}
            stroke="#0f172a"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <polygon points="90,8 95,22 90,26 85,22" fill="#ffffff" opacity="0.45" />
          <circle cx="90" cy="24" r="4.6" fill={gem} stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="71" cy="26" r="2.4" fill="#fef08a" stroke="#0f172a" strokeWidth="1" />
          <circle cx="109" cy="26" r="2.4" fill="#fef08a" stroke="#0f172a" strokeWidth="1" />
          <SparkleStar cx={90} cy={4} r={4.5} fill="#fef9c3" />
        </g>
      );
    case 'flower_wreath':
      return (
        <g>
          <path d="M58 36 Q90 22 122 36" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
          {[
            {cx: 66, cy: 33, f: hc1},
            {cx: 82, cy: 28, f: '#fde047'},
            {cx: 98, cy: 28, f: '#38bdf8'},
            {cx: 114, cy: 33, f: hc2},
          ].map((fl, i) => (
            <g key={i}>
              <circle cx={fl.cx - 3} cy={fl.cy} r="3.4" fill={fl.f} />
              <circle cx={fl.cx + 3} cy={fl.cy} r="3.4" fill={fl.f} />
              <circle cx={fl.cx} cy={fl.cy - 3} r="3.4" fill={fl.f} />
              <circle cx={fl.cx} cy={fl.cy + 3} r="3.4" fill={fl.f} />
              <circle cx={fl.cx} cy={fl.cy} r="2.3" fill="#fef9c3" stroke="#854d0e" strokeWidth="0.9" />
            </g>
          ))}
        </g>
      );
    case 'pixel_glasses':
    case 'heart_glasses':
      if (view === 'back') return null;
      return (
        <g>
          {headVar === 'heart_glasses' ? (
            <>
              <path d="M73 74 C60 66 60 56 68 56 C71 56 73 59 73 59 C73 59 75 56 78 56 C86 56 86 66 73 74 Z" fill={hc1} stroke={hc2} strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M107 74 C94 66 94 56 102 56 C105 56 107 59 107 59 C107 59 109 56 112 56 C120 56 120 66 107 74 Z" fill={hc1} stroke={hc2} strokeWidth="2.4" strokeLinejoin="round" />
              <line x1="85" y1="62" x2="95" y2="62" stroke={hc2} strokeWidth="3" strokeLinecap="round" />
              <path d="M67 61 L71 65" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
              <path d="M101 61 L105 65" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
            </>
          ) : (
            <>
              <rect x="59" y="58" width="26" height="15" rx="2" fill="#0f172a" stroke={hc2} strokeWidth="2.4" />
              <rect x="95" y="58" width="26" height="15" rx="2" fill="#0f172a" stroke={hc2} strokeWidth="2.4" />
              <rect x="85" y="62" width="10" height="4" fill={hc2} />
              <line x1="63" y1="62" x2="72" y2="62" stroke="#ffffff" strokeWidth="2.4" />
              <line x1="66" y1="66" x2="71" y2="66" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
              <line x1="99" y1="62" x2="108" y2="62" stroke="#ffffff" strokeWidth="2.4" />
              <line x1="102" y1="66" x2="107" y2="66" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
            </>
          )}
        </g>
      );
    case 'wizard_hat':
      return (
        <g>
          <ellipse cx="90" cy="31" rx="46" ry="8.5" fill={g1} stroke="#1e1b4b" strokeWidth="2.5" />
          <path d="M64 30 Q78 2 96 -6 Q98 6 116 30 Z" fill={g1d} stroke="#1e1b4b" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M67 27 Q90 32 113 27" fill="none" stroke={gold} strokeWidth="4.2" />
          <rect x="85" y="24" width="10" height="8" rx="1.8" fill={gold} stroke="#78350f" strokeWidth="1.2" />
          <SparkleStar cx={91} cy={12} r={5.5} fill="#fef08a" />
        </g>
      );
    case 'pirate':
      return (
        <g>
          {/* Bright crimson feather plume tucked on the side */}
          <path d="M116 25 C128 11 140 8 141 14 C136 19 128 24 120 29 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M120 24 Q131 15 137 14" fill="none" stroke="#fef08a" strokeWidth="1.2" opacity="0.85" strokeLinecap="round" />
          {/* Rounded captain crown peeking above the upturned brim */}
          <path d="M62 28 C64 8 116 8 118 28 Z" fill={g1d} stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M72 19 Q90 11 108 19" fill="none" stroke="#e2e8f0" strokeWidth="2.2" opacity="0.32" strokeLinecap="round" />
          {/* Upturned tricorn brim with gold trim piping */}
          <path d="M44 33 Q64 11 90 15 Q116 11 136 33 L127 39 Q90 32 53 39 Z" fill={g1} stroke={gold} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M52 33 Q90 25 128 33" fill="none" stroke="#f8fafc" strokeWidth="1.3" opacity="0.24" strokeLinecap="round" />
          {/* Gold compass/star emblem in center */}
          <circle cx="90" cy="25" r="6.2" fill={gold} stroke="#78350f" strokeWidth="1.5" />
          <SparkleStar cx={90} cy={25} r={4} fill="#1e293b" />
          <circle cx="88" cy="23" r="1.2" fill="#fffbeb" opacity="0.85" />
        </g>
      );
    case 'frog_hat':
      return (
        <g>
          <path d="M50 39 Q90 10 130 39 Z" fill={g1d} stroke={hc2} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="68" cy="19" r="8.5" fill={g1d} stroke={hc2} strokeWidth="2.2" />
          <circle cx="112" cy="19" r="8.5" fill={g1d} stroke={hc2} strokeWidth="2.2" />
          <circle cx="68" cy="19" r="4.6" fill="#fefce8" />
          <circle cx="112" cy="19" r="4.6" fill="#fefce8" />
          <circle cx="68" cy="19" r="2.5" fill="#0f172a" />
          <circle cx="112" cy="19" r="2.5" fill="#0f172a" />
          <circle cx="69.2" cy="17.8" r="1" fill="#ffffff" />
          <circle cx="113.2" cy="17.8" r="1" fill="#ffffff" />
          <path d="M48 39 Q90 32 132 39" fill="none" stroke={hc2} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'headset':
      return (
        <g>
          {/* Neon cat ears on top of headband */}
          <polygon points="61,32 63,16 74,27" fill={hc1} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="119,32 117,16 106,27" fill={hc1} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="64,29 65,21 71,27" fill={hc2} />
          <polygon points="116,29 115,21 109,27" fill={hc2} />
          {/* Arch band */}
          <path d="M46 64 C46 16 134 16 134 64" fill="none" stroke={g1} strokeWidth="6.5" strokeLinecap="round" />
          {/* Glowing padded earcups */}
          <rect x="38" y="53" width="14" height="25" rx="6" fill="#1e1b4b" stroke={hc2} strokeWidth="2.2" />
          <rect x="128" y="53" width="14" height="25" rx="6" fill="#1e1b4b" stroke={hc2} strokeWidth="2.2" />
          <line x1="42" y1="59" x2="42" y2="72" stroke={hc2} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="138" y1="59" x2="138" y2="72" stroke={hc2} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'beret':
      return (
        <g>
          <ellipse cx="94" cy="26" rx="34" ry="12.5" transform="rotate(-10 94 26)" fill={g1d} stroke={hc2} strokeWidth="2.4" />
          <path d="M68 25 Q92 17 118 22" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.3" strokeLinecap="round" />
          <line x1="94" y1="10" x2="96" y2="16" stroke={hc2} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 'halo':
      return (
        <g>
          <ellipse cx="90" cy="14" rx="29" ry="7" fill="none" stroke="#fef08a" strokeWidth="7" opacity="0.4" />
          <ellipse cx="90" cy="14" rx="28" ry="6" fill="none" stroke={gold} strokeWidth="4.2" />
        </g>
      );
    case 'unicorn_horn':
      return (
        <g>
          <polygon points="82,31 90,-1 98,31" fill={rainbow} stroke="#854d0e" strokeWidth="2" strokeLinejoin="round" />
          <line x1="85" y1="22" x2="95" y2="18" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
          <line x1="87" y1="13" x2="93" y2="10" stroke="#ffffff" strokeWidth="1.4" opacity="0.8" />
          <polygon points="55,36 62,16 73,30" fill="#fdf4ff" stroke="#6b21a8" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="125,36 118,16 107,30" fill="#fdf4ff" stroke="#6b21a8" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="60,33 63,21 69,30" fill={hc2} />
          <polygon points="120,33 117,21 111,30" fill={hc2} />
        </g>
      );
    case 'big_bow':
      return (
        <g>
          <path d="M90 25 Q66 6 58 22 Q56 36 90 29 Z" fill={g1d} stroke={hc2} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M90 25 Q114 6 122 22 Q124 36 90 29 Z" fill={g1d} stroke={hc2} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M84 26 L68 20 M96 26 L112 20" stroke="#ffffff" strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
          <circle cx="90" cy="26" r="6.5" fill={hc2} stroke="#831843" strokeWidth="1.5" />
        </g>
      );
    case 'mushroom':
      return (
        <g>
          <path d="M44 36 C48 4 132 4 136 36 Q90 42 44 36 Z" fill={g1d} stroke="#7f1d1d" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M52 36 Q90 30 128 36" fill="none" stroke="#fef3c7" strokeWidth="3.5" opacity="0.85" />
          <circle cx="70" cy="22" r="5.5" fill={hc2} />
          <circle cx="94" cy="14" r="6.5" fill={hc2} />
          <circle cx="113" cy="25" r="4.5" fill={hc2} />
          <circle cx="82" cy="29" r="3.2" fill={hc2} opacity="0.85" />
        </g>
      );
    case 'sprout':
      return (
        <g>
          <path d="M90 30 Q90 12 104 8" fill="none" stroke={hc2} strokeWidth="3.6" strokeLinecap="round" />
          <ellipse cx="105" cy="9" rx="10" ry="5.5" transform="rotate(-22 105 9)" fill={g1d} stroke={hc2} strokeWidth="2" />
          <ellipse cx="81" cy="15" rx="7" ry="4" transform="rotate(26 81 15)" fill={g1d} stroke={hc2} strokeWidth="1.8" />
        </g>
      );
    default:
      return null;
  }
}

export function getWeaponHandTransform(weaponVar: string): string {
  switch (weaponVar) {
    case 'lantern':
      return 'translate(139, 134)';
    case 'compass':
      return 'translate(139, 125)';
    case 'book':
      return 'translate(138, 120) rotate(-10)';
    case 'harp':
      return 'translate(138, 114) rotate(-6)';
    case 'bow':
      return 'translate(136, 110) rotate(8)';
    case 'laser':
      return 'translate(138, 116) rotate(-12)';
    case 'bard_guitar':
      return 'translate(135, 110) rotate(22)';
    case 'umbrella':
      return 'translate(137, 108) rotate(14)';
    case 'diamond_sword':
    case 'ruby_sword':
    case 'dawn_blade':
      return 'translate(141, 104) rotate(20)';
    case 'pickaxe':
    case 'emerald_axe':
      return 'translate(140, 106) rotate(22)';
    default:
      return 'translate(139, 106) rotate(18)';
  }
}
