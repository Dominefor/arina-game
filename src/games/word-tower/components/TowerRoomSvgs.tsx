import React from 'react';
import type {RoomSceneId} from '../content/decorCatalog';

interface WiseOwlSvgProps {
  mood?: 'calm' | 'rule' | 'cheer' | 'sad';
  className?: string;
}

export const WiseOwlSvg: React.FC<WiseOwlSvgProps> = ({
  mood = 'calm',
  className = 'w-10 h-10',
}) => {
  const flapping = mood === 'rule' || mood === 'cheer';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* Left wing */}
      <ellipse
        cx="13"
        cy="38"
        rx="7.5"
        ry="13"
        fill="#6d4c41"
        stroke="#3e2723"
        strokeWidth="1.6"
        className={flapping ? 'animate-owl-wing' : ''}
      />
      {/* Right wing */}
      <ellipse
        cx="51"
        cy="38"
        rx="7.5"
        ry="13"
        fill="#6d4c41"
        stroke="#3e2723"
        strokeWidth="1.6"
        className={flapping ? 'animate-owl-wing-right' : ''}
      />
      {/* Cozy feathered body */}
      <ellipse cx="32" cy="36" rx="18" ry="20" fill="#8d6e63" stroke="#3e2723" strokeWidth="2" />
      {/* Warm cream belly */}
      <ellipse cx="32" cy="41" rx="12" ry="12.5" fill="#fef3c7" />
      <path d="M25 36 Q28 38 31 36 M33 36 Q36 38 39 36 M27 42 Q32 45 37 42" stroke="#d97706" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Ear tufts */}
      <polygon points="15,21 19,11 25,18" fill="#5d4037" stroke="#3e2723" strokeWidth="1.5" />
      <polygon points="49,21 45,11 39,18" fill="#5d4037" stroke="#3e2723" strokeWidth="1.5" />
      {/* Scholar cap */}
      <polygon points="32,7 16,13 32,18 48,13" fill="#312e81" stroke="#fbbf24" strokeWidth="1.4" />
      <line x1="46" y1="14" x2="48" y2="21" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="48" cy="22" r="1.8" fill="#fbbf24" />
      {/* Eye discs */}
      <circle cx="24.5" cy="27" r="7" fill="#fffbeb" stroke="#5d4037" strokeWidth="1.6" />
      <circle cx="39.5" cy="27" r="7" fill="#fffbeb" stroke="#5d4037" strokeWidth="1.6" />
      {/* Pupils */}
      {mood === 'cheer' ? (
        <>
          <path d="M21 27 Q24.5 23 28 27" stroke="#1e1b4b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M36 27 Q39.5 23 43 27" stroke="#1e1b4b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'sad' ? (
        <>
          <circle cx="25" cy="28" r="2.8" fill="#1e1b4b" />
          <circle cx="39" cy="28" r="2.8" fill="#1e1b4b" />
          <path d="M20 22 L28 24 M44 22 L36 24" stroke="#5d4037" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="25" cy="27" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="27" r="3" fill="#1e1b4b" />
          <circle cx="26" cy="25.8" r="1.1" fill="#ffffff" />
          <circle cx="40" cy="25.8" r="1.1" fill="#ffffff" />
        </>
      )}
      {/* Golden beak */}
      <polygon points="29,30 35,30 32,35.5" fill="#f59e0b" stroke="#92400e" strokeWidth="1.2" />
      {/* Feet */}
      <ellipse cx="26" cy="56" rx="3.5" ry="2" fill="#f59e0b" />
      <ellipse cx="38" cy="56" rx="3.5" ry="2" fill="#f59e0b" />
    </svg>
  );
};

export const WindowCatSvg: React.FC = () => <>{renderRoomDecorSvg('sleeping_cat')}</>;

export const renderRoomDecorSvg = (id: RoomSceneId | string): React.ReactNode => {
  switch (id) {
    case 'aquarium':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#133a5e" />
          <rect x="6" y="7" width="52" height="34" rx="5" fill="#1e6091" stroke="#93c5fd" strokeWidth="1.8" />
          <path d="M8,36 Q20,33 32,36 T56,36 L56,39 L8,39 Z" fill="#fde68a" opacity="0.7" />
          <path d="M16,37 Q13,26 17,19 Q19,27 17,37 Z" fill="#34d399" />
          <path d="M48,37 Q51,25 47,17 Q45,26 47,37 Z" fill="#10b981" />
          <ellipse cx="28" cy="21" rx="6" ry="3.8" fill="#fb923c" />
          <polygon points="22,21 17,17.5 17,24.5" fill="#f97316" />
          <circle cx="31" cy="20" r="1" fill="#0f172a" />
          <ellipse cx="42" cy="27" rx="4.5" ry="2.8" fill="#facc15" />
          <polygon points="46.5,27 51,24.5 51,29.5" fill="#eab308" />
          <circle cx="40" cy="26.3" r="0.8" fill="#0f172a" />
          <circle cx="24" cy="14" r="1.4" fill="#e0f2fe" opacity="0.85" />
          <circle cx="26.5" cy="10.5" r="1" fill="#e0f2fe" opacity="0.75" />
          <circle cx="38" cy="16" r="1.2" fill="#e0f2fe" opacity="0.8" />
        </svg>
      );

    case 'fireplace_window':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#381d2a" />
          <rect x="12" y="14" width="40" height="32" rx="4" fill="#7c2d12" stroke="#f59e0b" strokeWidth="1.5" />
          <path d="M20,46 L20,27 A12,12 0 0 1 44,27 L44,46 Z" fill="#1c0d08" />
          <rect x="9" y="12" width="46" height="4" rx="2" fill="#9a3412" />
          <rect x="15" y="7" width="4" height="5" rx="1" fill="#fde68a" />
          <circle cx="17" cy="5.5" r="1.4" fill="#fbbf24" />
          <rect x="45" y="7" width="4" height="5" rx="1" fill="#fde68a" />
          <circle cx="47" cy="5.5" r="1.4" fill="#fbbf24" />
          <path d="M25,44 Q32,26 39,44 Z" fill="#f97316" />
          <path d="M28,44 Q32,32 36,44 Z" fill="#fde047" />
          <rect x="23" y="42" width="18" height="3.5" rx="1.5" fill="#451a03" />
        </svg>
      );

    case 'sleeping_cat':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2e1d4e" />
          <ellipse cx="32" cy="40" rx="22" ry="6" fill="#be185d" />
          <ellipse cx="32" cy="39" rx="18" ry="4" fill="#f472b6" opacity="0.45" />
          <ellipse cx="31" cy="32" rx="12" ry="7.5" fill="#fb923c" />
          <circle cx="41" cy="28" r="6.5" fill="#fb923c" />
          <polygon points="36,24 37.5,16.5 41.5,22.5" fill="#f97316" />
          <polygon points="41.5,22.5 45.5,16.5 46.5,24.5" fill="#f97316" />
          <path d="M38,28.5 Q40,30 42,28.5" stroke="#431407" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M43,28.5 Q44.5,30 46,28.5" stroke="#431407" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M21,34 Q13,34 15,27" stroke="#f97316" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="15" cy="14" r="3.2" fill="#fef08a" opacity="0.85" />
          <circle cx="22" cy="10" r="1.2" fill="#fde047" />
        </svg>
      );

    case 'telescope_balcony':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#131842" />
          <circle cx="16" cy="12" r="1.4" fill="#fef08a" />
          <circle cx="46" cy="9" r="1.8" fill="#fde047" />
          <circle cx="52" cy="19" r="1.2" fill="#bae6fd" />
          <path d="M44,12 A6,6 0 1 0 51,19 A4.6,4.6 0 1 1 44,12 Z" fill="#fef08a" />
          <line x1="30" y1="26" x2="21" y2="45" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="30" y1="26" x2="39" y2="45" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="30" y1="26" x2="30" y2="46" stroke="#78350f" strokeWidth="2.2" />
          <g transform="rotate(-24 30 25)">
            <rect x="16" y="22" width="29" height="6.5" rx="2.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
            <rect x="43" y="21" width="5.5" height="8.5" rx="1.5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
            <rect x="12" y="23.3" width="5" height="4" rx="1" fill="#f59e0b" />
          </g>
        </svg>
      );

    case 'bookshelf_nook':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2c1b47" />
          <rect x="8" y="4" width="48" height="42" rx="3" fill="#5c3317" stroke="#92400e" strokeWidth="1.5" />
          <rect x="10" y="19" width="44" height="3.2" fill="#b45309" />
          <rect x="10" y="34" width="44" height="3.2" fill="#b45309" />
          <rect x="13" y="8" width="5.5" height="11" rx="1" fill="#ef4444" />
          <rect x="19.5" y="9" width="5.5" height="10" rx="1" fill="#3b82f6" />
          <rect x="26" y="7" width="6" height="12" rx="1" fill="#10b981" />
          <rect x="33" y="10" width="5" height="9" rx="1" fill="#f59e0b" />
          <rect x="13" y="23" width="6" height="11" rx="1" fill="#a855f7" />
          <rect x="20" y="24.5" width="5.5" height="9.5" rx="1" fill="#ec4899" />
          <rect x="26.5" y="23" width="6" height="11" rx="1" fill="#eab308" />
          <line x1="45" y1="7" x2="41" y2="46" stroke="#fde68a" strokeWidth="2.2" />
          <line x1="53" y1="7" x2="49" y2="46" stroke="#fde68a" strokeWidth="2.2" />
          <line x1="44.2" y1="14" x2="52" y2="14" stroke="#f59e0b" strokeWidth="1.6" />
          <line x1="43" y1="24" x2="51" y2="24" stroke="#f59e0b" strokeWidth="1.6" />
          <line x1="42" y1="34" x2="50" y2="34" stroke="#f59e0b" strokeWidth="1.6" />
        </svg>
      );

    case 'cocoon_chair':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2e1d52" />
          <line x1="32" y1="0" x2="32" y2="11" stroke="#fde68a" strokeWidth="2" />
          <ellipse cx="32" cy="27" rx="15" ry="16" fill="#7c2d12" stroke="#f59e0b" strokeWidth="2" />
          <ellipse cx="32" cy="27" rx="11.5" ry="13" fill="#4c1d95" />
          <ellipse cx="32" cy="34" rx="9.5" ry="5" fill="#fb7185" />
          <circle cx="29" cy="27" r="4" fill="#fde047" />
          <circle cx="35.5" cy="28" r="3.5" fill="#38bdf8" />
        </svg>
      );

    case 'lantern_garland':
    case 'lantern_glow':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2a194a" />
          <path d="M2,10 Q18,21 32,12 T62,11" stroke="#fbbf24" strokeWidth="1.6" fill="none" />
          <circle cx="15" cy="21" r="6" fill="#fb923c" opacity="0.28" />
          <rect x="11.5" y="16" width="7" height="10" rx="3" fill="#fdba74" stroke="#f97316" strokeWidth="1.2" />
          <circle cx="32" cy="18" r="6.5" fill="#fde047" opacity="0.3" />
          <rect x="28.5" y="13" width="7" height="10" rx="3" fill="#fef08a" stroke="#eab308" strokeWidth="1.2" />
          <circle cx="49" cy="21" r="6" fill="#f472b6" opacity="0.28" />
          <rect x="45.5" y="16" width="7" height="10" rx="3" fill="#fbcfe8" stroke="#ec4899" strokeWidth="1.2" />
          <path d="M12,39 L52,39" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'snow_window':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#1e3a5f" />
          <circle cx="16" cy="14" r="2.2" fill="#e0f2fe" />
          <circle cx="46" cy="12" r="2.5" fill="#e0f2fe" />
          <circle cx="32" cy="10" r="1.6" fill="#bae6fd" />
          <circle cx="24" cy="24" r="1.8" fill="#ffffff" />
          <circle cx="42" cy="22" r="1.5" fill="#ffffff" />
          <path d="M0,38 Q18,32 36,37 T64,35 L64,48 L0,48 Z" fill="#f8fafc" />
          <circle cx="24" cy="36" r="4.5" fill="#e0f2fe" stroke="#93c5fd" strokeWidth="1" />
          <circle cx="33" cy="38" r="3.6" fill="#e0f2fe" stroke="#93c5fd" strokeWidth="1" />
          <rect x="30" y="0" width="4" height="48" fill="#78350f" opacity="0.55" />
          <rect x="0" y="22" width="64" height="3.5" fill="#78350f" opacity="0.55" />
        </svg>
      );

    case 'blooming_cacti':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#312054" />
          <rect x="8" y="38" width="48" height="4" rx="2" fill="#92400e" />
          <polygon points="14,38 24,38 22,28 16,28" fill="#ea580c" />
          <rect x="16.5" y="16" width="5" height="12" rx="2.5" fill="#10b981" />
          <circle cx="19" cy="15" r="2.8" fill="#f43f5e" />
          <polygon points="27,38 39,38 37,27 29,27" fill="#d97706" />
          <rect x="30" y="11" width="6" height="16" rx="3" fill="#059669" />
          <path d="M30,19 L25,19 L25,14" stroke="#059669" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="33" cy="10" r="3.2" fill="#fb7185" />
          <polygon points="42,38 52,38 50,29 44,29" fill="#c2410c" />
          <circle cx="47" cy="24" r="5" fill="#34d399" />
          <circle cx="47" cy="19" r="2.4" fill="#fde047" />
        </svg>
      );

    case 'easel_paints':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2d1e4d" />
          <line x1="32" y1="6" x2="21" y2="45" stroke="#b45309" strokeWidth="2.6" />
          <line x1="32" y1="6" x2="43" y2="45" stroke="#b45309" strokeWidth="2.6" />
          <rect x="20" y="12" width="24" height="20" rx="2" fill="#fffbeb" stroke="#92400e" strokeWidth="1.5" />
          <path d="M22,28 Q28,19 34,25 T42,20 L42,30 L22,30 Z" fill="#38bdf8" />
          <circle cx="27" cy="17" r="2.5" fill="#fbbf24" />
          <ellipse cx="48" cy="36" rx="7" ry="5" fill="#fde68a" />
          <circle cx="45" cy="35" r="1.4" fill="#ef4444" />
          <circle cx="48.5" cy="34" r="1.4" fill="#3b82f6" />
          <circle cx="51" cy="36.5" r="1.4" fill="#22c55e" />
        </svg>
      );

    case 'guitar_window':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2c1d4c" />
          <g transform="rotate(14 33 26)">
            <rect x="30" y="6" width="5" height="17" rx="1.5" fill="#78350f" />
            <rect x="28.5" y="4" width="8" height="4" rx="1.5" fill="#451a03" />
            <circle cx="32.5" cy="26" r="7" fill="#f59e0b" stroke="#92400e" strokeWidth="1.4" />
            <circle cx="32.5" cy="35" r="9.2" fill="#d97706" stroke="#92400e" strokeWidth="1.4" />
            <circle cx="32.5" cy="28" r="3" fill="#451a03" />
            <rect x="29.5" y="37" width="6" height="2" rx="1" fill="#451a03" />
          </g>
          <circle cx="15" cy="16" r="2.2" fill="#fde047" />
          <path d="M17,16 L17,10 L21,11" stroke="#fde047" strokeWidth="1.5" fill="none" />
        </svg>
      );

    case 'gramophone':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2a1a45" />
          <rect x="16" y="33" width="26" height="10" rx="2" fill="#92400e" stroke="#f59e0b" strokeWidth="1.2" />
          <ellipse cx="29" cy="32" rx="11" ry="2.5" fill="#1e293b" />
          <path d="M36,31 Q41,22 38,16" stroke="#fbbf24" strokeWidth="2.5" fill="none" />
          <polygon points="37,17 50,7 53,23" fill="#fde047" stroke="#d97706" strokeWidth="1.2" />
          <ellipse cx="51" cy="15" rx="3" ry="8" fill="#fef08a" opacity="0.85" />
          <circle cx="16" cy="16" r="2" fill="#a78bfa" />
          <path d="M18,16 L18,10" stroke="#a78bfa" strokeWidth="1.5" />
        </svg>
      );

    case 'tea_samovar':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#321b46" />
          <rect x="10" y="39" width="44" height="5" rx="2" fill="#78350f" />
          <polygon points="24,39 36,39 34,34 26,34" fill="#d97706" />
          <ellipse cx="30" cy="24" rx="8.5" ry="11" fill="#fbbf24" stroke="#b45309" strokeWidth="1.4" />
          <rect x="26" y="10" width="8" height="4" rx="1.5" fill="#f59e0b" />
          <circle cx="30" cy="8.5" r="2" fill="#fde047" />
          <path d="M21,21 C17,21 17,27 21,27" stroke="#b45309" strokeWidth="1.8" fill="none" />
          <path d="M39,21 C43,21 43,27 39,27" stroke="#b45309" strokeWidth="1.8" fill="none" />
          <rect x="44" y="32" width="8" height="7" rx="2" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.2" />
          <path d="M46,29 Q47,26 48,29" stroke="#e0f2fe" strokeWidth="1.3" fill="none" />
        </svg>
      );

    case 'cuckoo_clock':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2c1d45" />
          <polygon points="32,5 16,18 48,18" fill="#b45309" stroke="#fde68a" strokeWidth="1.4" />
          <rect x="20" y="18" width="24" height="20" rx="2" fill="#78350f" stroke="#f59e0b" strokeWidth="1.2" />
          <circle cx="32" cy="28" r="6.5" fill="#fef3c7" stroke="#92400e" strokeWidth="1.2" />
          <line x1="32" y1="28" x2="32" y2="23.5" stroke="#451a03" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="32" y1="28" x2="35.5" y2="28" stroke="#451a03" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="32" cy="13" r="3" fill="#fde047" />
          <line x1="27" y1="38" x2="27" y2="46" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="27" cy="45" r="2" fill="#d97706" />
          <line x1="37" y1="38" x2="37" y2="45" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="37" cy="44" r="2" fill="#d97706" />
        </svg>
      );

    case 'travel_globe':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#1e2454" />
          <rect x="23" y="38" width="18" height="4.5" rx="2" fill="#92400e" />
          <line x1="32" y1="34" x2="32" y2="39" stroke="#f59e0b" strokeWidth="2.5" />
          <path d="M23,11 A13,13 0 1 1 41,32" stroke="#fbbf24" strokeWidth="2.2" fill="none" />
          <circle cx="32" cy="22" r="10.5" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.2" />
          <path d="M26,18 Q31,15 35,19 Q33,24 27,23 Z" fill="#34d399" />
          <path d="M35,23 Q40,22 39,28 Q35,29 33,26 Z" fill="#10b981" />
        </svg>
      );

    case 'plush_bear':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#331e4d" />
          <circle cx="23" cy="14" r="4.5" fill="#b45309" />
          <circle cx="41" cy="14" r="4.5" fill="#b45309" />
          <circle cx="23" cy="14" r="2.2" fill="#fde68a" />
          <circle cx="41" cy="14" r="2.2" fill="#fde68a" />
          <ellipse cx="32" cy="34" rx="10" ry="9.5" fill="#b45309" />
          <ellipse cx="32" cy="35" rx="6" ry="6" fill="#fde68a" />
          <circle cx="32" cy="20" r="8.5" fill="#d97706" />
          <ellipse cx="32" cy="22" rx="4.2" ry="3.2" fill="#fef3c7" />
          <circle cx="32" cy="21" r="1.4" fill="#451a03" />
          <circle cx="28.5" cy="18.5" r="1.2" fill="#0f172a" />
          <circle cx="35.5" cy="18.5" r="1.2" fill="#0f172a" />
          <path d="M27,27 Q32,30 37,27" stroke="#fb7185" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'firefly_jar':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#131c42" />
          <rect x="20" y="13" width="24" height="29" rx="6" fill="#bae6fd" opacity="0.22" stroke="#bae6fd" strokeWidth="1.8" />
          <rect x="23" y="9" width="18" height="4.5" rx="1.5" fill="#b45309" />
          <circle cx="28" cy="23" r="4" fill="#fde047" opacity="0.35" />
          <circle cx="28" cy="23" r="1.8" fill="#fef08a" />
          <circle cx="36" cy="28" r="4.5" fill="#a3e635" opacity="0.35" />
          <circle cx="36" cy="28" r="1.8" fill="#d9f99d" />
          <circle cx="30" cy="34" r="3.8" fill="#fde047" opacity="0.35" />
          <circle cx="30" cy="34" r="1.6" fill="#fef08a" />
          <circle cx="37" cy="19" r="3.2" fill="#fef08a" opacity="0.3" />
          <circle cx="37" cy="19" r="1.4" fill="#ffffff" />
        </svg>
      );

    case 'floating_candles':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#1d1440" />
          <rect x="16" y="20" width="5.5" height="14" rx="1.5" fill="#fef3c7" />
          <ellipse cx="18.8" cy="15.5" rx="2.4" ry="4" fill="#fbbf24" />
          <ellipse cx="18.8" cy="16.5" rx="1.2" ry="2.2" fill="#fef08a" />
          <rect x="29.5" y="13" width="5.5" height="16" rx="1.5" fill="#fef3c7" />
          <ellipse cx="32.2" cy="8.5" rx="2.4" ry="4" fill="#fb923c" />
          <ellipse cx="32.2" cy="9.5" rx="1.2" ry="2.2" fill="#fef08a" />
          <rect x="43" y="23" width="5.5" height="13" rx="1.5" fill="#fef3c7" />
          <ellipse cx="45.8" cy="18.5" rx="2.4" ry="4" fill="#fbbf24" />
          <ellipse cx="45.8" cy="19.5" rx="1.2" ry="2.2" fill="#fef08a" />
        </svg>
      );

    case 'potion_bottles':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#231645" />
          <rect x="8" y="38" width="48" height="4" rx="2" fill="#78350f" />
          <circle cx="19" cy="30" r="7.5" fill="#38bdf8" opacity="0.85" stroke="#bae6fd" strokeWidth="1.4" />
          <rect x="16.5" y="19" width="5" height="5" fill="#bae6fd" />
          <rect x="17" y="17" width="4" height="2.5" fill="#b45309" />
          <polygon points="32,17 41,38 23,38" fill="#ec4899" opacity="0.85" stroke="#fbcfe8" strokeWidth="1.4" />
          <rect x="30" y="12" width="4" height="5" fill="#fbcfe8" />
          <rect x="44" y="25" width="9" height="13" rx="3" fill="#a855f7" opacity="0.85" stroke="#e9d5ff" strokeWidth="1.4" />
          <rect x="46.5" y="20" width="4" height="5" fill="#e9d5ff" />
          <circle cx="32" cy="31" r="1.4" fill="#ffffff" />
        </svg>
      );

    case 'cozy_scarf':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2f1c4c" />
          <circle cx="32" cy="11" r="3" fill="#fbbf24" />
          <path d="M26,14 Q32,10 38,14 L38,35 L33,35 L33,20 L31,20 L31,38 L26,38 Z" fill="#ef4444" />
          <rect x="26" y="23" width="5" height="2.5" fill="#fde047" />
          <rect x="26" y="30" width="5" height="2.5" fill="#fde047" />
          <rect x="33" y="26" width="5" height="2.5" fill="#fde047" />
        </svg>
      );

    case 'mini_fountain':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#182a4d" />
          <ellipse cx="32" cy="37" rx="18" ry="6" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.5" />
          <ellipse cx="32" cy="36" rx="14" ry="4" fill="#38bdf8" />
          <rect x="29" y="23" width="6" height="13" fill="#cbd5e1" />
          <ellipse cx="32" cy="23" rx="9" ry="3" fill="#e2e8f0" />
          <path d="M32,21 Q25,11 21,23" stroke="#bae6fd" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M32,21 Q39,11 43,23" stroke="#bae6fd" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="32" cy="14" r="2.2" fill="#e0f2fe" />
        </svg>
      );

    case 'rainbow_curtain':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#251d4d" />
          <path d="M8,40 A24,24 0 0 1 56,40" stroke="#ef4444" strokeWidth="3.5" fill="none" />
          <path d="M12,40 A20,20 0 0 1 52,40" stroke="#f59e0b" strokeWidth="3.5" fill="none" />
          <path d="M16,40 A16,16 0 0 1 48,40" stroke="#fde047" strokeWidth="3.5" fill="none" />
          <path d="M20,40 A12,12 0 0 1 44,40" stroke="#22c55e" strokeWidth="3.5" fill="none" />
          <path d="M24,40 A8,8 0 0 1 40,40" stroke="#38bdf8" strokeWidth="3.5" fill="none" />
          <circle cx="13" cy="40" r="5" fill="#f8fafc" />
          <circle cx="51" cy="40" r="5" fill="#f8fafc" />
        </svg>
      );

    case 'cloud_hammock':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#1e2257" />
          <line x1="10" y1="12" x2="18" y2="25" stroke="#fde68a" strokeWidth="1.5" />
          <line x1="54" y1="12" x2="46" y2="25" stroke="#fde68a" strokeWidth="1.5" />
          <path d="M16,25 Q32,41 48,25 Z" fill="#f1f5f9" stroke="#bae6fd" strokeWidth="1.5" />
          <circle cx="24" cy="27" r="4.5" fill="#ffffff" />
          <circle cx="32" cy="29" r="5" fill="#ffffff" />
          <circle cx="40" cy="27" r="4.5" fill="#ffffff" />
          <circle cx="20" cy="12" r="1.4" fill="#fef08a" />
          <circle cx="44" cy="10" r="1.8" fill="#fef08a" />
        </svg>
      );

    case 'paper_cranes':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#291a4d" />
          <line x1="22" y1="0" x2="22" y2="18" stroke="#fde68a" strokeWidth="1" />
          <polygon points="14,22 22,16 30,22 22,25" fill="#f9a8d4" />
          <polygon points="22,16 26,11 24,18" fill="#f472b6" />
          <line x1="43" y1="0" x2="43" y2="26" stroke="#fde68a" strokeWidth="1" />
          <polygon points="34,30 43,24 52,30 43,34" fill="#7dd3fc" />
          <polygon points="43,24 47,19 45,26" fill="#38bdf8" />
        </svg>
      );

    case 'chess_table':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2c1d45" />
          <rect x="14" y="30" width="36" height="5" rx="1.5" fill="#92400e" />
          <line x1="32" y1="35" x2="32" y2="46" stroke="#78350f" strokeWidth="3.5" />
          <rect x="20" y="25" width="6" height="5" fill="#f8fafc" />
          <rect x="26" y="25" width="6" height="5" fill="#1e293b" />
          <rect x="32" y="25" width="6" height="5" fill="#f8fafc" />
          <rect x="38" y="25" width="6" height="5" fill="#1e293b" />
          <polygon points="23,25 25,17 27,25" fill="#fef3c7" stroke="#b45309" strokeWidth="0.9" />
          <circle cx="25" cy="16" r="1.8" fill="#fef3c7" />
          <polygon points="37,25 39,16 41,25" fill="#334155" stroke="#94a3b8" strokeWidth="0.9" />
          <circle cx="39" cy="15" r="1.8" fill="#475569" />
        </svg>
      );

    case 'donut_pillow':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#321b4e" />
          <circle cx="32" cy="27" r="14" fill="#f59e0b" />
          <path d="M19,25 A13.5,13.5 0 0 1 45,25 Q40,30 32,27 Q24,30 19,25 Z" fill="#f472b6" />
          <circle cx="32" cy="27" r="4.8" fill="#321b4e" />
          <rect x="24" y="18" width="3" height="1.5" rx="0.7" fill="#fef08a" transform="rotate(20 24 18)" />
          <rect x="35" y="17" width="3" height="1.5" rx="0.7" fill="#38bdf8" transform="rotate(-25 35 17)" />
          <rect x="39" y="22" width="3" height="1.5" rx="0.7" fill="#a3e635" transform="rotate(15 39 22)" />
        </svg>
      );

    case 'sleeping_fox':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#231a46" />
          <ellipse cx="32" cy="39" rx="20" ry="5" fill="#10b981" opacity="0.45" />
          <ellipse cx="32" cy="32" rx="12" ry="7" fill="#ea580c" />
          <path d="M22,35 Q12,35 15,26 Q19,23 23,31 Z" fill="#f97316" />
          <circle cx="15.5" cy="26.5" r="2.2" fill="#f8fafc" />
          <circle cx="40" cy="28" r="6" fill="#ea580c" />
          <polygon points="36,24 37.5,17 41,22.5" fill="#c2410c" />
          <polygon points="41,22.5 45,17.5 45.5,24.5" fill="#c2410c" />
          <path d="M38,29 Q40,30.5 42,29" stroke="#1e293b" strokeWidth="1.2" fill="none" />
        </svg>
      );

    case 'reading_owlet':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#22194a" />
          <ellipse cx="32" cy="25" rx="10" ry="11" fill="#a78bfa" />
          <ellipse cx="32" cy="27" rx="6.5" ry="7" fill="#ede9fe" />
          <polygon points="24,17 26,12 29,16" fill="#7c3aed" />
          <polygon points="40,17 38,12 35,16" fill="#7c3aed" />
          <circle cx="28.5" cy="21" r="2.4" fill="#fef08a" />
          <circle cx="35.5" cy="21" r="2.4" fill="#fef08a" />
          <circle cx="28.5" cy="21" r="1.1" fill="#0f172a" />
          <circle cx="35.5" cy="21" r="1.1" fill="#0f172a" />
          <polygon points="31,23 33,23 32,25" fill="#f59e0b" />
          <polygon points="20,35 32,37 32,44 20,41" fill="#fef3c7" stroke="#92400e" strokeWidth="1" />
          <polygon points="44,35 32,37 32,44 44,41" fill="#fde68a" stroke="#92400e" strokeWidth="1" />
        </svg>
      );

    case 'bird_feeder':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#1e2f4f" />
          <polygon points="32,8 16,20 48,20" fill="#b45309" stroke="#fde68a" strokeWidth="1.2" />
          <rect x="20" y="34" width="24" height="4" rx="1.5" fill="#92400e" />
          <line x1="22" y1="20" x2="22" y2="34" stroke="#78350f" strokeWidth="2" />
          <line x1="42" y1="20" x2="42" y2="34" stroke="#78350f" strokeWidth="2" />
          <ellipse cx="32" cy="29" rx="5.5" ry="4" fill="#facc15" />
          <circle cx="36" cy="26" r="3" fill="#1e293b" />
          <circle cx="36.5" cy="25.5" r="0.9" fill="#ffffff" />
          <polygon points="38.8,26 42,27 38.8,28" fill="#f97316" />
          <path d="M27,28 L21,25" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'craft_chest':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2e1b46" />
          <rect x="16" y="25" width="32" height="16" rx="3" fill="#92400e" stroke="#f59e0b" strokeWidth="1.4" />
          <path d="M16,25 Q32,16 48,25 Z" fill="#b45309" stroke="#f59e0b" strokeWidth="1.4" />
          <rect x="30" y="23" width="4" height="5" rx="1" fill="#fde047" />
          <circle cx="24" cy="22" r="4.5" fill="#f472b6" />
          <circle cx="39" cy="21" r="4.2" fill="#38bdf8" />
          <path d="M21,24 Q14,32 16,42" stroke="#f472b6" strokeWidth="1.6" fill="none" />
        </svg>
      );

    case 'star_wreath':
    case 'star_garland':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#211847" />
          <circle cx="32" cy="24" r="13" fill="none" stroke="#10b981" strokeWidth="5.5" />
          <circle cx="32" cy="11" r="2.6" fill="#fde047" />
          <circle cx="44" cy="20" r="2.4" fill="#fb7185" />
          <circle cx="39" cy="35" r="2.6" fill="#fde047" />
          <circle cx="24" cy="34" r="2.4" fill="#38bdf8" />
          <circle cx="20" cy="20" r="2.6" fill="#fde047" />
          <polygon points="32,34 27,42 32,39 37,42" fill="#ef4444" />
        </svg>
      );

    case 'star_mirror':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#251a4e" />
          <ellipse cx="32" cy="24" rx="14" ry="17" fill="#fbbf24" />
          <ellipse cx="32" cy="24" rx="11" ry="14" fill="#bae6fd" />
          <line x1="25" y1="16" x2="36" y2="27" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <line x1="27" y1="24" x2="34" y2="31" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
          <circle cx="14" cy="12" r="1.8" fill="#fef08a" />
          <circle cx="50" cy="35" r="1.8" fill="#fef08a" />
        </svg>
      );

    case 'flower_boxes':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#2d2050" />
          <rect x="10" y="32" width="44" height="10" rx="2" fill="#b45309" stroke="#fde68a" strokeWidth="1.2" />
          <circle cx="20" cy="25" r="5" fill="#fb7185" />
          <circle cx="20" cy="25" r="2" fill="#fde047" />
          <circle cx="32" cy="22" r="5.5" fill="#facc15" />
          <circle cx="32" cy="22" r="2" fill="#ea580c" />
          <circle cx="44" cy="25" r="5" fill="#c084fc" />
          <circle cx="44" cy="25" r="2" fill="#fef08a" />
        </svg>
      );

    case 'crystal_chime':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#17244d" />
          <rect x="12" y="7" width="40" height="3.5" rx="1.5" fill="#fde68a" />
          <line x1="20" y1="10" x2="20" y2="21" stroke="#bae6fd" strokeWidth="1.4" />
          <polygon points="20,21 24,29 20,37 16,29" fill="#67e8f9" />
          <line x1="32" y1="10" x2="32" y2="17" stroke="#bae6fd" strokeWidth="1.4" />
          <polygon points="32,17 37,27 32,37 27,27" fill="#c084fc" />
          <line x1="44" y1="10" x2="44" y2="23" stroke="#bae6fd" strokeWidth="1.4" />
          <polygon points="44,23 48,30 44,37 40,30" fill="#fde047" />
        </svg>
      );

    case 'hanging_ivy':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#1a2c42" />
          <path d="M16,4 Q20,20 14,38" stroke="#10b981" strokeWidth="2.2" fill="none" />
          <path d="M48,4 Q43,22 49,40" stroke="#059669" strokeWidth="2.2" fill="none" />
          <ellipse cx="14" cy="14" rx="4" ry="2.4" fill="#34d399" />
          <ellipse cx="20" cy="22" rx="4" ry="2.4" fill="#10b981" />
          <ellipse cx="13" cy="31" rx="4" ry="2.4" fill="#34d399" />
          <ellipse cx="49" cy="15" rx="4" ry="2.4" fill="#34d399" />
          <ellipse cx="43" cy="24" rx="4" ry="2.4" fill="#10b981" />
          <ellipse cx="50" cy="33" rx="4" ry="2.4" fill="#34d399" />
        </svg>
      );

    case 'aurora_banner':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#112942" />
          <polygon points="18,6 46,6 46,38 32,31 18,38" fill="#10b981" stroke="#fef08a" strokeWidth="1.6" />
          <polygon points="32,14 34.5,20 41,20 36,24 38,30 32,26 26,30 28,24 23,20 29.5,20" fill="#fde047" />
        </svg>
      );

    case 'moon_weathervane':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#141840" />
          <path d="M35,10 A13,13 0 1 0 46,30 A10,10 0 1 1 35,10 Z" fill="#fef08a" />
          <circle cx="20" cy="14" r="1.8" fill="#bae6fd" />
          <circle cx="48" cy="17" r="1.5" fill="#fde047" />
        </svg>
      );

    case 'galaxy_dome':
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#090726" />
          <ellipse cx="32" cy="24" rx="18" ry="6" fill="none" stroke="#c084fc" strokeWidth="2" transform="rotate(-18 32 24)" />
          <circle cx="32" cy="24" r="7.5" fill="#f472b6" />
          <circle cx="15" cy="13" r="1.6" fill="#fef08a" />
          <circle cx="50" cy="16" r="1.5" fill="#bae6fd" />
          <circle cx="21" cy="36" r="1.4" fill="#fde047" />
        </svg>
      );

    case 'warm_curtains':
    default:
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full">
          <rect x="0" y="0" width="64" height="48" fill="#3b214f" />
          <rect x="14" y="8" width="36" height="32" rx="4" fill="#fef08a" opacity="0.72" />
          <path d="M12,6 Q22,22 14,42 L10,42 L10,6 Z" fill="#e11d48" />
          <path d="M52,6 Q42,22 50,42 L54,42 L54,6 Z" fill="#e11d48" />
          <rect x="8" y="4" width="48" height="3.5" rx="1.5" fill="#fbbf24" />
        </svg>
      );
  }
};
