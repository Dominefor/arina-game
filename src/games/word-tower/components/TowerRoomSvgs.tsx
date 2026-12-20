import React from 'react';

/**
 * Handcrafted cozy SVG mini-scenes placed inside the arched windows of
 * the Wise Owl's Word Tower (replacing flat emoji placeholders).
 */
export const WindowBookshelfSvg: React.FC = () => (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
    {/* Warm lantern back glow */}
    <rect width="40" height="36" fill="#fef3c7" opacity="0.25" />
    {/* Wooden shelves */}
    <rect x="4" y="15" width="32" height="3" rx="1" fill="#78350f" />
    <rect x="4" y="29" width="32" height="3" rx="1" fill="#78350f" />
    {/* Top row books */}
    <rect x="6" y="6" width="5" height="9" rx="1" fill="#ef4444" />
    <rect x="12" y="4" width="4" height="11" rx="1" fill="#3b82f6" />
    <rect x="17" y="7" width="5" height="8" rx="1" fill="#10b981" />
    <rect x="23" y="5" width="4" height="10" rx="1" fill="#a855f7" />
    {/* Tiny candle */}
    <rect x="30" y="9" width="3.5" height="6" rx="1" fill="#fffbeb" />
    <circle cx="31.7" cy="6.8" r="2.2" fill="#f59e0b" className="animate-pulse" />
    {/* Bottom row books */}
    <rect x="7" y="19" width="5" height="10" rx="1" fill="#f59e0b" />
    <rect x="13" y="21" width="5" height="8" rx="1" fill="#ec4899" />
    <rect x="19" y="18" width="4.5" height="11" rx="1" fill="#06b6d4" />
    <rect x="25" y="20" width="6" height="9" rx="1" fill="#8b5cf6" />
  </svg>
);

export const WindowCatSvg: React.FC = () => (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
    {/* Velvet cushion */}
    <ellipse cx="20" cy="29" rx="14" ry="5" fill="#7c3aed" stroke="#4c1d95" strokeWidth="1" />
    {/* Animated wagging tail */}
    <g transform="translate(27, 25)">
      <path
        d="M0,0 Q7,-5 4,-12"
        fill="none"
        stroke="#ea580c"
        strokeWidth="3"
        strokeLinecap="round"
        className="animate-wt-tail-wag"
      />
    </g>
    {/* Cat body */}
    <ellipse cx="19" cy="23" rx="8.5" ry="6.5" fill="#fb923c" />
    {/* Cat head & ears */}
    <circle cx="17" cy="14" r="5.5" fill="#fb923c" />
    <polygon points="12.5,11 13.5,5.5 16.5,9.5" fill="#fb923c" />
    <polygon points="21.5,11 20.5,5.5 17.5,9.5" fill="#fb923c" />
    {/* Closed sleepy happy eyes */}
    <path d="M14.5,14 Q15.5,15.5 16.5,14" stroke="#431407" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    <path d="M18,14 Q19,15.5 20,14" stroke="#431407" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    <circle cx="17.2" cy="16" r="0.9" fill="#f43f5e" />
  </svg>
);

export const WindowTelescopeSvg: React.FC = () => (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
    {/* Starry sparkle outside */}
    <circle cx="32" cy="7" r="2" fill="#fef08a" className="animate-twinkle" />
    <circle cx="27" cy="4" r="1.2" fill="#e0f2fe" />
    {/* Wooden tripod */}
    <line x1="17" y1="20" x2="10" y2="33" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="17" y1="20" x2="24" y2="33" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="17" y1="20" x2="17" y2="33" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />
    {/* Brass telescope tube */}
    <g transform="translate(18, 17) rotate(-32)">
      <rect x="-11" y="-3" width="22" height="6" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
      <rect x="9" y="-4" width="5" height="8" rx="1" fill="#fde047" stroke="#92400e" strokeWidth="1" />
      <rect x="-13" y="-2" width="4" height="4" rx="1" fill="#b45309" />
    </g>
  </svg>
);

export const WindowFireplaceSvg: React.FC = () => (
  <svg viewBox="0 0 44 38" className="h-full w-full" aria-hidden="true">
    {/* Brick arch mantle */}
    <rect x="4" y="6" width="36" height="30" rx="4" fill="#9a3412" stroke="#451a03" strokeWidth="1.6" />
    <rect x="2" y="5" width="40" height="5" rx="2" fill="#78350f" />
    {/* Dark hearth interior */}
    <path d="M10,36 L10,18 A12,11 0 0 1 34,18 L34,36 Z" fill="#1c1917" />
    {/* Tiny logs */}
    <rect x="13" y="29" width="18" height="4" rx="2" fill="#5c2d16" />
    {/* Living flame */}
    <g transform="translate(22, 30)">
      <g className="animate-flame" style={{transformBox: 'fill-box', transformOrigin: 'bottom center'}}>
        <path d="M0,-16 C7,-8 6,-1 0,0 C-6,-1 -7,-8 0,-16 Z" fill="#f97316" />
        <path d="M0,-10 C4,-5 3,-1 0,0 C-3,-1 -4,-5 0,-10 Z" fill="#fef08a" />
      </g>
    </g>
  </svg>
);

export const WindowTeaTableSvg: React.FC = () => (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
    {/* Steam curls */}
    <path d="M16,13 Q14,9 16,6" stroke="#fff7ed" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.8" className="animate-spark-rise" />
    <path d="M21,12 Q23,8 21,5" stroke="#fff7ed" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7" className="animate-spark-rise" style={{animationDelay: '0.6s'}} />
    {/* Tablecloth */}
    <rect x="5" y="24" width="30" height="4" rx="1.5" fill="#92400e" />
    <rect x="9" y="28" width="3" height="7" fill="#78350f" />
    <rect x="28" y="28" width="3" height="7" fill="#78350f" />
    {/* Teapot */}
    <ellipse cx="18" cy="20" rx="6.5" ry="5" fill="#34d399" stroke="#065f46" strokeWidth="1.2" />
    <circle cx="18" cy="14" r="1.8" fill="#065f46" />
    <path d="M11.5,19 Q8,17 9,14" stroke="#065f46" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M24.5,18 Q28,18 27,21 Q26,23 24,22" stroke="#065f46" strokeWidth="1.4" fill="none" />
    {/* Cup */}
    <rect x="28" y="20" width="5" height="4.5" rx="1" fill="#fef3c7" stroke="#92400e" strokeWidth="1" />
  </svg>
);

export const WindowChandelierSvg: React.FC = () => (
  <svg viewBox="0 0 44 38" className="h-full w-full" aria-hidden="true">
    <line x1="22" y1="0" x2="22" y2="12" stroke="#fbbf24" strokeWidth="2" />
    <path d="M8,17 Q22,26 36,17" fill="none" stroke="#f59e0b" strokeWidth="2" />
    <polygon points="22,12 28,22 22,30 16,22" fill="#e9d5ff" stroke="#a855f7" strokeWidth="1.2" />
    <polygon points="9,16 12,23 9,27 6,23" fill="#fef08a" className="animate-twinkle" />
    <polygon points="35,16 38,23 35,27 32,23" fill="#fef08a" className="animate-twinkle" style={{animationDelay: '0.5s'}} />
    <circle cx="22" cy="12" r="2.5" fill="#fde047" />
  </svg>
);

export const WindowGlobeSvg: React.FC = () => (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
    <rect x="14" y="29" width="12" height="3.5" rx="1.5" fill="#92400e" />
    <path d="M20,24 L20,29" stroke="#d97706" strokeWidth="2.5" />
    <circle cx="20" cy="15" r="10" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.4" />
    <path d="M13,12 Q18,9 21,14 Q18,19 13,17 Z" fill="#34d399" />
    <path d="M24,15 Q28,13 28,18 Q25,21 23,19 Z" fill="#fde047" opacity="0.85" />
    <circle cx="20" cy="15" r="12.5" fill="none" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="3 2" />
  </svg>
);

export const WindowMusicBoxSvg: React.FC = () => (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
    <rect x="10" y="20" width="20" height="12" rx="2.5" fill="#f472b6" stroke="#831843" strokeWidth="1.4" />
    <rect x="10" y="17" width="20" height="4" rx="1.5" fill="#fbbf24" />
    <text x="15" y="13" fontSize="10" fill="#fef08a" className="animate-float-slow">♪</text>
    <text x="24" y="10" fontSize="9" fill="#fbcfe8" className="animate-float-slow" style={{animationDelay: '0.6s'}}>♫</text>
  </svg>
);

export const WindowLanternSvg: React.FC = () => (
  <svg viewBox="0 0 40 36" className="h-full w-full" aria-hidden="true">
    <line x1="20" y1="0" x2="20" y2="8" stroke="#fde047" strokeWidth="1.6" />
    <g transform="translate(20, 18)">
      <g className="animate-float-slow">
        <circle cx="0" cy="0" r="11" fill="#fde047" opacity="0.28" />
        <rect x="-7" y="-9" width="14" height="17" rx="6" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.4" />
        <rect x="-5" y="-6" width="10" height="11" rx="4" fill="#fef08a" opacity="0.85" />
        <line x1="-5" y1="-9" x2="5" y2="-9" stroke="#78350f" strokeWidth="2.2" />
        <line x1="-5" y1="8" x2="5" y2="8" stroke="#78350f" strokeWidth="2.2" />
      </g>
    </g>
  </svg>
);

export const WindowCloudRugSvg: React.FC = () => (
  <svg viewBox="0 0 44 38" className="h-full w-full" aria-hidden="true">
    <circle cx="15" cy="24" r="7" fill="#f8fafc" />
    <circle cx="23" cy="20" r="9" fill="#ffffff" />
    <circle cx="31" cy="24" r="7" fill="#e0e7ff" />
    <ellipse cx="23" cy="27" rx="14" ry="5" fill="#e0e7ff" />
    <circle cx="13" cy="11" r="1.8" fill="#fef08a" className="animate-twinkle" />
    <circle cx="33" cy="10" r="1.5" fill="#fde047" className="animate-twinkle" style={{animationDelay: '0.6s'}} />
  </svg>
);

export const WindowOwlThroneSvg: React.FC = () => (
  <svg viewBox="0 0 44 38" className="h-full w-full" aria-hidden="true">
    <rect x="11" y="9" width="22" height="20" rx="8" fill="#7c3aed" stroke="#fbbf24" strokeWidth="1.8" />
    <rect x="8" y="22" width="28" height="10" rx="4" fill="#6d28d9" stroke="#fbbf24" strokeWidth="1.5" />
    <polygon points="16,9 19,2 22,8 25,2 28,9" fill="#facc15" stroke="#92400e" strokeWidth="1" />
  </svg>
);

export function renderRoomDecorSvg(decorId?: string): React.ReactNode {
  switch (decorId) {
    case 'bookshelf':
      return <WindowBookshelfSvg />;
    case 'window_kitten':
      return <WindowCatSvg />;
    case 'telescope':
      return <WindowTelescopeSvg />;
    case 'cozy_fireplace':
      return <WindowFireplaceSvg />;
    case 'tea_table':
      return <WindowTeaTableSvg />;
    case 'crystal_chandelier':
      return <WindowChandelierSvg />;
    case 'magic_globe':
      return <WindowGlobeSvg />;
    case 'music_box':
      return <WindowMusicBoxSvg />;
    case 'hanging_lanterns':
      return <WindowLanternSvg />;
    case 'cloud_rug':
      return <WindowCloudRugSvg />;
    case 'owl_throne':
      return <WindowOwlThroneSvg />;
    default:
      return <WindowLanternSvg />;
  }
}

interface WiseOwlSvgProps {
  mood: 'calm' | 'rule' | 'cheer' | 'sad';
  className?: string;
}

/**
 * Expressive Wise Owl mascot that blinks, tilts gently, and flaps wings
 * on combos or while softly explaining a spelling rule.
 */
export const WiseOwlSvg: React.FC<WiseOwlSvgProps> = ({mood, className = 'w-12 h-12'}) => {
  const flapping = mood === 'cheer' || mood === 'rule';
  return (
    <svg viewBox="0 0 64 60" className={className} aria-hidden="true">
      {/* Soft wings */}
      <g transform="translate(15, 34)">
        <ellipse
          cx="-6"
          cy="2"
          rx="10"
          ry="13"
          fill="#b45309"
          stroke="#78350f"
          strokeWidth="1.5"
          className={flapping ? 'animate-owl-wing' : undefined}
        />
      </g>
      <g transform="translate(49, 34)">
        <ellipse
          cx="6"
          cy="2"
          rx="10"
          ry="13"
          fill="#b45309"
          stroke="#78350f"
          strokeWidth="1.5"
          className={flapping ? 'animate-owl-wing-right' : undefined}
        />
      </g>
      {/* Body */}
      <ellipse cx="32" cy="34" rx="18" ry="20" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
      {/* Cozy cream belly */}
      <ellipse cx="32" cy="40" rx="11" ry="12" fill="#fef3c7" />
      {/* Feather tufts / ears */}
      <polygon points="18,19 14,7 26,15" fill="#d97706" stroke="#78350f" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="46,19 50,7 38,15" fill="#d97706" stroke="#78350f" strokeWidth="1.6" strokeLinejoin="round" />
      {/* Cute scholarly glasses / eyes */}
      <circle cx="24" cy="25" r="7.5" fill="#fffbeb" stroke="#78350f" strokeWidth="1.6" />
      <circle cx="40" cy="25" r="7.5" fill="#fffbeb" stroke="#78350f" strokeWidth="1.6" />
      {mood === 'sad' ? (
        <>
          <path d="M20,27 Q24,23 28,27" stroke="#1e1b4b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M36,27 Q40,23 44,27" stroke="#1e1b4b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'cheer' ? (
        <>
          <path d="M20,26 Q24,20 28,26" stroke="#1e1b4b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M36,26 Q40,20 44,26" stroke="#1e1b4b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <g className="animate-fawn-blink">
          <circle cx="24.5" cy="25" r="3.4" fill="#1e1b4b" />
          <circle cx="39.5" cy="25" r="3.4" fill="#1e1b4b" />
          <circle cx="23.5" cy="23.8" r="1.2" fill="#fff" />
          <circle cx="38.5" cy="23.8" r="1.2" fill="#fff" />
        </g>
      )}
      {/* Tiny beak */}
      <polygon points="28.5,29 35.5,29 32,35" fill="#fb923c" stroke="#9a3412" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Tiny feet */}
      <rect x="23" y="52" width="6" height="4" rx="2" fill="#fb923c" />
      <rect x="35" y="52" width="6" height="4" rx="2" fill="#fb923c" />
      {/* Small glowing scarf when cheering */}
      {mood === 'cheer' && (
        <path d="M20,34 Q32,39 44,34" stroke="#ec4899" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
};
