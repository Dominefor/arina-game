import React from 'react';
import type {UralGemDef} from '../../data/uralGems';

interface UralGemIconProps {
  gem: UralGemDef;
  className?: string;
  locked?: boolean;
}

/**
 * Custom individual faceted SVG illustration for each of the 12 Ural gems.
 */
export const UralGemIcon: React.FC<UralGemIconProps> = ({gem, className = 'w-14 h-14', locked = false}) => {
  const uid = `gem-${gem.id}`;
  const lockedClass = locked ? 'brightness-0 invert opacity-22' : '';

  return (
    <svg
      viewBox="0 0 80 80"
      className={`${className} ${lockedClass} drop-shadow-md`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-body`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={gem.accentColor} />
          <stop offset="48%" stopColor={gem.primaryColor} />
          <stop offset="100%" stopColor={gem.secondaryColor} />
        </linearGradient>
        <radialGradient id={`${uid}-shine`} cx="35%" cy="28%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {gem.shape === 'malachite' && (
        <g>
          <ellipse cx="40" cy="40" rx="28" ry="24" fill={gem.secondaryColor} stroke="#022c22" strokeWidth="2.4" />
          <ellipse cx="40" cy="40" rx="23" ry="19" fill={gem.primaryColor} />
          <path d="M22 44 C26 28 52 24 58 40 C50 32 30 34 22 44 Z" fill="#047857" />
          <path d="M24 38 C32 22 54 24 56 36" fill="none" stroke={gem.accentColor} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M26 50 C34 42 46 42 54 50" fill="none" stroke="#a7f3d0" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="40" cy="39" r="6" fill="#064e3b" stroke={gem.accentColor} strokeWidth="2" />
          <ellipse cx="32" cy="29" rx="7" ry="3.5" fill="#fff" opacity="0.45" transform="rotate(-18 32 29)" />
        </g>
      )}

      {gem.shape === 'crystal' && (
        <g>
          <polygon points="40,6 56,22 54,62 40,74 26,62 24,22" fill={`url(#${uid}-body)`} stroke="#0369a1" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="40,6 56,22 40,34 24,22" fill="#f0f9ff" opacity="0.88" />
          <polygon points="24,22 40,34 40,74 26,62" fill="#bae6fd" opacity="0.5" />
          <polygon points="40,34 56,22 54,62 40,74" fill="#38bdf8" opacity="0.35" />
          <polygon points="18,36 27,43 26,64 16,58 14,44" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.8" opacity="0.92" />
          <polygon points="62,38 66,46 64,60 54,65 54,45" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" opacity="0.92" />
          <line x1="40" y1="6" x2="40" y2="74" stroke="#ffffff" strokeWidth="1.8" opacity="0.75" />
        </g>
      )}

      {gem.shape === 'amethyst' && (
        <g>
          <path d="M16 58 L20 26 L31 15 L41 28 L39 62 Z" fill="#9333ea" stroke="#3b0764" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M32 62 L35 16 L45 7 L56 22 L53 64 Z" fill={`url(#${uid}-body)`} stroke="#3b0764" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M51 60 L54 30 L65 24 L69 38 L64 62 Z" fill="#7e22ce" stroke="#3b0764" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="35,16 45,7 56,22 45,27" fill="#f3e8ff" opacity="0.7" />
          <path d="M13 60 Q40 72 67 60 L64 68 Q40 78 16 68 Z" fill="#4c1d95" stroke="#2e1065" strokeWidth="1.8" />
          <circle cx="43" cy="20" r="2.2" fill="#fff" opacity="0.85" />
        </g>
      )}

      {gem.shape === 'carnelian' && (
        <g>
          <path d="M40 10 C60 12 68 28 65 48 C62 64 51 70 40 70 C29 70 18 64 15 48 C12 28 20 12 40 10 Z" fill={`url(#${uid}-body)`} stroke="#7c2d12" strokeWidth="2.4" />
          <path d="M22 36 Q40 24 58 38" fill="none" stroke="#ffedd5" strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
          <path d="M20 49 Q40 60 60 47" fill="none" stroke="#9a3412" strokeWidth="2.2" opacity="0.45" strokeLinecap="round" />
          <ellipse cx="32" cy="24" rx="9" ry="4.5" fill="#fff" opacity="0.5" transform="rotate(-22 32 24)" />
          <circle cx="47" cy="54" r="5" fill="#fdba74" opacity="0.4" />
        </g>
      )}

      {gem.shape === 'jasper' && (
        <g>
          <ellipse cx="40" cy="40" rx="26" ry="28" fill={gem.secondaryColor} stroke="#450a0a" strokeWidth="2.4" />
          <path d="M16 32 Q32 20 48 30 T65 28 L64 46 Q46 54 32 42 T15 48 Z" fill={gem.primaryColor} />
          <path d="M20 52 Q36 44 50 54 T63 50 L56 61 Q40 68 24 61 Z" fill="#b45309" />
          <circle cx="29" cy="26" r="3.5" fill={gem.accentColor} opacity="0.85" />
          <circle cx="51" cy="39" r="4" fill="#fca5a5" opacity="0.7" />
          <circle cx="38" cy="56" r="3" fill="#fde68a" opacity="0.8" />
          <ellipse cx="31" cy="22" rx="8" ry="3.5" fill="#fff" opacity="0.38" transform="rotate(-20 31 22)" />
        </g>
      )}

      {gem.shape === 'rhodonite' && (
        <g>
          <polygon points="40,12 64,29 58,60 40,70 22,60 16,29" fill={`url(#${uid}-body)`} stroke="#500724" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="40,12 53,30 40,42 27,30" fill="#fbcfe8" opacity="0.7" />
          <path d="M24 38 L35 46 L31 58" fill="none" stroke="#4c0519" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
          <path d="M56 34 L46 48 L52 58" fill="none" stroke="#4c0519" strokeWidth="1.9" strokeLinecap="round" opacity="0.6" />
          <circle cx="32" cy="24" r="3" fill="#fff" opacity="0.65" />
        </g>
      )}

      {gem.shape === 'aquamarine' && (
        <g>
          <polygon points="26,12 54,12 64,22 64,58 54,68 26,68 16,58 16,22" fill={`url(#${uid}-body)`} stroke="#164e63" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="29,22 51,22 55,27 55,53 51,58 29,58 25,53 25,27" fill="#a5f3fc" opacity="0.62" stroke="#0891b2" strokeWidth="1.4" />
          <line x1="26" y1="12" x2="29" y2="22" stroke="#fff" strokeWidth="1.6" opacity="0.8" />
          <line x1="54" y1="12" x2="51" y2="22" stroke="#fff" strokeWidth="1.6" opacity="0.8" />
          <line x1="16" y1="22" x2="25" y2="27" stroke="#fff" strokeWidth="1.4" opacity="0.65" />
          <line x1="64" y1="58" x2="55" y2="53" stroke="#0e7490" strokeWidth="1.4" opacity="0.65" />
          <polygon points="31,26 44,26 32,46" fill="#fff" opacity="0.45" />
        </g>
      )}

      {gem.shape === 'pyrite' && (
        <g>
          {/* Minecraft-like natural cubic pyrite crystals */}
          <polygon points="20,26 42,16 62,26 62,52 40,62 20,52" fill={`url(#${uid}-body)`} stroke="#422006" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="20,26 42,16 62,26 40,36" fill="#fef08a" opacity="0.92" stroke="#713f12" strokeWidth="1.4" />
          <polygon points="20,26 40,36 40,62 20,52" fill="#eab308" stroke="#713f12" strokeWidth="1.2" />
          <polygon points="40,36 62,26 62,52 40,62" fill="#a16207" stroke="#713f12" strokeWidth="1.2" />
          {/* Little second cube peeking out */}
          <polygon points="46,42 58,36 70,42 70,58 58,64 46,58" fill="#fde047" stroke="#422006" strokeWidth="1.9" strokeLinejoin="round" />
          <polygon points="46,42 58,36 70,42 58,48" fill="#fef9c3" />
          <polygon points="58,48 70,42 70,58 58,64" fill="#ca8a04" />
          <circle cx="34" cy="24" r="2.2" fill="#fff" opacity="0.9" />
        </g>
      )}

      {gem.shape === 'moonstone' && (
        <g>
          <path d="M40 9 C56 26 64 38 64 50 A24 24 0 1 1 16 50 C16 38 24 26 40 9 Z" fill={`url(#${uid}-body)`} stroke="#312e81" strokeWidth="2.2" />
          <path d="M24 52 C28 38 44 34 56 46 C50 60 32 64 24 52 Z" fill="#e0f2fe" opacity="0.72" />
          <circle cx="40" cy="48" r="11" fill="#ffffff" opacity="0.34" />
          <ellipse cx="32" cy="34" rx="5.5" ry="9" fill="#ffffff" opacity="0.58" transform="rotate(24 32 34)" />
          <circle cx="51" cy="54" r="3" fill="#a5b4fc" opacity="0.7" />
        </g>
      )}

      {gem.shape === 'topaz' && (
        <g>
          <polygon points="40,6 66,30 40,74 14,30" fill={`url(#${uid}-body)`} stroke="#78350f" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="40,6 54,30 40,42 26,30" fill="#fef3c7" opacity="0.82" />
          <polygon points="14,30 26,30 40,74" fill="#f59e0b" opacity="0.65" />
          <polygon points="66,30 54,30 40,74" fill="#b45309" opacity="0.68" />
          <line x1="14" y1="30" x2="66" y2="30" stroke="#fef9c3" strokeWidth="1.7" opacity="0.85" />
          <polygon points="40,12 46,24 40,28 34,24" fill="#ffffff" opacity="0.65" />
        </g>
      )}

      {gem.shape === 'charoite' && (
        <g>
          <path d="M40 8 Q68 24 62 48 Q56 68 40 72 Q24 68 18 48 Q12 24 40 8 Z" fill={gem.secondaryColor} stroke="#2e1065" strokeWidth="2.3" />
          <path d="M22 36 C30 20 52 20 58 38 C46 32 32 42 22 36 Z" fill={gem.primaryColor} />
          <path d="M20 50 C32 42 46 58 60 44 C52 62 30 66 20 50 Z" fill="#a855f7" />
          <path d="M28 28 Q42 36 52 26" fill="none" stroke={gem.accentColor} strokeWidth="2.6" strokeLinecap="round" opacity="0.82" />
          <path d="M26 52 Q40 44 54 56" fill="none" stroke="#f5d0fe" strokeWidth="2.4" strokeLinecap="round" opacity="0.72" />
          <ellipse cx="32" cy="22" rx="6" ry="3" fill="#fff" opacity="0.52" transform="rotate(-24 32 22)" />
        </g>
      )}

      {gem.shape === 'emerald' && (
        <g>
          {/* Radiant golden halo behind legendary emerald */}
          <circle cx="40" cy="40" r="34" fill="#34d399" opacity="0.18" />
          <polygon points="24,8 56,8 68,20 68,58 56,72 24,72 12,58 12,20" fill={`url(#${uid}-body)`} stroke="#064e3b" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="28,18 52,18 58,25 58,53 52,61 28,61 22,53 22,25" fill="#6ee7b7" opacity="0.65" stroke="#047857" strokeWidth="1.6" />
          <polygon points="32,26 48,26 48,52 32,52" fill="#d1fae5" opacity="0.52" />
          <line x1="24" y1="8" x2="28" y2="18" stroke="#fff" strokeWidth="1.8" opacity="0.85" />
          <line x1="56" y1="8" x2="52" y2="18" stroke="#fff" strokeWidth="1.8" opacity="0.85" />
          <line x1="12" y1="20" x2="22" y2="25" stroke="#fff" strokeWidth="1.5" opacity="0.7" />
          <line x1="68" y1="20" x2="58" y2="25" stroke="#a7f3d0" strokeWidth="1.5" opacity="0.7" />
          {/* Legendary sparkle stars */}
          <path d="M64 12 L66 17 L71 19 L66 21 L64 26 L62 21 L57 19 L62 17 Z" fill="#fef08a" />
          <path d="M16 58 L17.5 62 L21.5 63.5 L17.5 65 L16 69 L14.5 65 L10.5 63.5 L14.5 62 Z" fill="#fef08a" />
        </g>
      )}

      {/* Subtle glass shine overlay */}
      {!locked && <circle cx="40" cy="40" r="28" fill={`url(#${uid}-shine)`} pointerEvents="none" />}
    </svg>
  );
};
