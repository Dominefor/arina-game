import React from 'react';
import {BG_AQUA_TRACK, BG_AQUA_TWILIGHT, BG_ROPE_PARK} from '../../assets/backgrounds';
import type {FocusTubeId} from '../../types/game';
import {
  getFocusBackgroundKind,
  type FocusBiome,
  type FocusShapeKind,
  type FocusTrailStyle,
} from './focusEngine';

export const FocusShapeGlyph: React.FC<{
  shape: FocusShapeKind;
  color: string;
  size?: number;
}> = ({shape, color, size = 40}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{
        filter:
          'drop-shadow(0 1px 2px rgba(15,23,42,0.65)) drop-shadow(0 0 1px rgba(15,23,42,0.75))',
      }}
    >
      {shape === 'circle' && (
        <>
          <circle cx="24" cy="24" r="17" fill={color} stroke="#ffffff" strokeWidth="3" />
          <ellipse cx="18" cy="17" rx="5" ry="3" fill="#fff" opacity="0.45" />
        </>
      )}
      {shape === 'square' && (
        <>
          <rect
            x="8"
            y="8"
            width="32"
            height="32"
            rx="7"
            fill={color}
            stroke="#ffffff"
            strokeWidth="3"
          />
          <rect x="13" y="13" width="12" height="5" rx="2.5" fill="#fff" opacity="0.4" />
        </>
      )}
      {shape === 'triangle' && (
        <>
          <polygon
            points="24,6 43,40 5,40"
            fill={color}
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="24,13 30,24 18,24" fill="#fff" opacity="0.32" />
        </>
      )}
      {shape === 'star' && (
        <polygon
          points="24,4 29.8,17.2 44,18.6 33.4,28.1 36.4,42 24,34.8 11.6,42 14.6,28.1 4,18.6 18.2,17.2"
          fill={color}
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

interface TubePalette {
  outer: string;
  inner: string;
  stroke: string;
  accent: string;
  shine: string;
}

const TUBE_PALETTES: Record<string, TubePalette> = {
  orange_ring: {outer: '#f97316', inner: '#0c4a6e', stroke: '#7c2d12', accent: '#fef08a', shine: '#fff'},
  yellow_duck: {outer: '#facc15', inner: '#0c4a6e', stroke: '#854d0e', accent: '#fb923c', shine: '#fef9c3'},
  watermelon_slice: {outer: '#fb7185', inner: '#064e3b', stroke: '#15803d', accent: '#22c55e', shine: '#ffe4e6'},
  pink_flamingo: {outer: '#ec4899', inner: '#0c4a6e', stroke: '#831843', accent: '#fbcfe8', shine: '#fff'},
  strawberry_lime: {outer: '#f43f5e', inner: '#14532d', stroke: '#3f6212', accent: '#a3e635', shine: '#fef08a'},
  star_donut: {outer: '#c084fc', inner: '#4c1d95', stroke: '#6b21a8', accent: '#fde047', shine: '#f5d0fe'},
  aqua_wave: {outer: '#0ea5e9', inner: '#083344', stroke: '#0c4a6e', accent: '#a5f3fc', shine: '#e0f2fe'},
  rainbow_turtle: {outer: '#10b981', inner: '#064e3b', stroke: '#065f46', accent: '#facc15', shine: '#d1fae5'},
  mint_cat: {outer: '#2dd4bf', inner: '#115e59', stroke: '#0f766e', accent: '#fbcfe8', shine: '#ccfbf1'},
  cloud_raft: {outer: '#e0f2fe', inner: '#0c4a6e', stroke: '#38bdf8', accent: '#fde68a', shine: '#ffffff'},
  fox_boat: {outer: '#ea580c', inner: '#431407', stroke: '#7c2d12', accent: '#fef3c7', shine: '#ffedd5'},
  ice_snowflake: {outer: '#38bdf8', inner: '#082f49', stroke: '#0284c7', accent: '#e0f2fe', shine: '#ffffff'},
  neon_shark: {outer: '#2563eb', inner: '#172554', stroke: '#1e3a8a', accent: '#e879f9', shine: '#a5f3fc'},
  unicorn_glider: {outer: '#f472b6', inner: '#581c87', stroke: '#9d174d', accent: '#fde047', shine: '#fdf2f8'},
  cosmic_comet: {outer: '#6366f1', inner: '#1e1b4b', stroke: '#312e81', accent: '#fde047', shine: '#e9d5ff'},
  golden_dragon: {outer: '#f59e0b', inner: '#451a03', stroke: '#92400e', accent: '#fef08a', shine: '#fffbeb'},
  rainbow_raft: {outer: '#f43f5e', inner: '#0c4a6e', stroke: '#881337', accent: '#facc15', shine: '#fff'},
  crystal_dragon: {outer: '#10b981', inner: '#064e3b', stroke: '#065f46', accent: '#a78bfa', shine: '#a5f3fc'},
};

/**
 * 3-Layer Inflatable Tube SVG (120×96 coordinate space).
 * - `back`: water ripple, rear wings/tail/fin, and back half of the tube ring (behind Arina).
 * - `front`: front half of the tube rim (overlapping bottom of Arina's legs/skirt), cute front head/decor, and side droplets.
 */
export const InflatableTubeLayered: React.FC<{
  tubeId: FocusTubeId;
  layer: 'back' | 'front';
  className?: string;
}> = ({tubeId, layer, className = 'w-full h-full'}) => {
  const p = TUBE_PALETTES[tubeId] ?? TUBE_PALETTES.orange_ring;

  if (layer === 'back') {
    return (
      <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
        {/* Soft water ripple beneath */}
        <ellipse cx="60" cy="70" rx="52" ry="17" fill="#e0f2fe" opacity="0.34" />
        <ellipse cx="60" cy="71" rx="44" ry="13" fill="#0284c7" opacity="0.28" />

        {/* Back decorative silhouettes per tube */}
        {tubeId === 'yellow_duck' && (
          <path d="M12 52 Q6 40 20 44 L28 54 Z" fill="#facc15" stroke={p.stroke} strokeWidth="2.5" />
        )}
        {tubeId === 'pink_flamingo' && (
          <>
            <path d="M10 49 Q4 35 19 38 Q26 42 28 54 Z" fill="#f472b6" stroke={p.stroke} strokeWidth="2.4" />
            <path d="M12 53 Q10 45 20 46" fill="none" stroke="#fbcfe8" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {tubeId === 'mint_cat' && (
          <>
            <polygon points="18,48 16,32 30,43" fill="#2dd4bf" stroke={p.stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="20,46 19,37 27,44" fill="#fbcfe8" />
            <polygon points="102,48 104,32 90,43" fill="#2dd4bf" stroke={p.stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="100,46 101,37 93,44" fill="#fbcfe8" />
          </>
        )}
        {tubeId === 'fox_boat' && (
          <>
            <path d="M12 56 C-2 46 2 24 22 36 L30 50 Z" fill="#ea580c" stroke={p.stroke} strokeWidth="2.4" />
            <path d="M4 34 C9 29 14 31 16 37 C11 38 6 39 4 34 Z" fill="#fef3c7" />
            <polygon points="88,43 96,26 104,45" fill="#ea580c" stroke={p.stroke} strokeWidth="2.2" />
            <polygon points="91,42 96,32 101,43" fill="#fef3c7" />
          </>
        )}
        {tubeId === 'unicorn_glider' && (
          <>
            <path d="M18 52 Q2 24 28 34 Q36 42 36 52 Z" fill="#fde047" stroke="#9d174d" strokeWidth="2.2" />
            <path d="M102 52 Q118 24 92 34 Q84 42 84 52 Z" fill="#c084fc" stroke="#9d174d" strokeWidth="2.2" />
          </>
        )}
        {tubeId === 'golden_dragon' && (
          <>
            <path d="M22 50 L4 24 L26 36 L14 48 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M98 50 L116 24 L94 36 L106 48 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M20 45 L10 31" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
            <path d="M100 45 L110 31" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {tubeId === 'crystal_dragon' && (
          <>
            <polygon points="22,52 4,30 24,38 14,50" fill="#a78bfa" stroke="#3b0764" strokeWidth="2" />
            <polygon points="98,52 116,30 96,38 106,50" fill="#a78bfa" stroke="#3b0764" strokeWidth="2" />
          </>
        )}
        {tubeId === 'neon_shark' && (
          <path d="M20 50 C14 34 26 24 34 48 Z" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2.4" strokeLinejoin="round" />
        )}
        {tubeId === 'rainbow_turtle' && (
          <>
            <ellipse cx="14" cy="54" rx="10" ry="6" transform="rotate(-18 14 54)" fill="#34d399" stroke={p.stroke} strokeWidth="2.2" />
            <ellipse cx="106" cy="54" rx="10" ry="6" transform="rotate(18 106 54)" fill="#34d399" stroke={p.stroke} strokeWidth="2.2" />
          </>
        )}
        {tubeId === 'ice_snowflake' && (
          <g stroke="#e0f2fe" strokeWidth="3.5" strokeLinecap="round">
            <line x1="12" y1="42" x2="26" y2="52" />
            <line x1="108" y1="42" x2="94" y2="52" />
            <line x1="60" y1="36" x2="60" y2="48" />
          </g>
        )}
        {tubeId === 'cosmic_comet' && (
          <path
            d="M22 52 L2 36 L18 44 L8 28 L28 44"
            fill="#a855f7"
            stroke="#fde047"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        )}
        {tubeId === 'cloud_raft' && (
          <>
            <circle cx="24" cy="48" r="14" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.2" />
            <circle cx="96" cy="48" r="14" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.2" />
            <circle cx="60" cy="44" r="14" fill="#f0f9ff" stroke="#7dd3fc" strokeWidth="2" />
          </>
        )}

        {/* Back arc of the inflatable tube */}
        <path
          d="M14 64 C14 43 106 43 106 64 L90 64 C90 54 30 54 30 64 Z"
          fill={p.outer}
          stroke={p.stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Inner water shadow hole */}
        <ellipse cx="60" cy="62" rx="30" ry="11" fill={p.inner} opacity="0.65" />
      </svg>
    );
  }

  // FRONT LAYER (overlaps bottom of Arina's legs/skirt!)
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
      {/* Front crescent rim of the inflatable tube */}
      <path
        d="M14 60 C14 85 106 85 106 60 L90 60 C90 69 30 69 30 60 Z"
        fill={p.outer}
        stroke={p.stroke}
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Per-tube textures & patterns on the front rim */}
      {tubeId === 'orange_ring' && (
        <>
          <path d="M24 67 L34 64 L39 78 L28 77 Z" fill="#fef08a" />
          <path d="M86 64 L96 67 L92 77 L81 78 Z" fill="#fef08a" />
          <path d="M54 68 L66 68 L64 79 L56 79 Z" fill="#ffffff" />
        </>
      )}
      {tubeId === 'watermelon_slice' && (
        <>
          <path
            d="M17 65 C22 83 98 83 103 65"
            fill="none"
            stroke="#22c55e"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="42" cy="71" r="2.2" fill="#1e293b" />
          <circle cx="60" cy="73" r="2.2" fill="#1e293b" />
          <circle cx="78" cy="71" r="2.2" fill="#1e293b" />
        </>
      )}
      {tubeId === 'strawberry_lime' && (
        <>
          <path
            d="M19 64 C24 81 96 81 101 64"
            fill="none"
            stroke="#84cc16"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx="38" cy="70" r="1.8" fill="#fef08a" />
          <circle cx="52" cy="72" r="1.8" fill="#fef08a" />
          <circle cx="68" cy="72" r="1.8" fill="#fef08a" />
          <circle cx="82" cy="70" r="1.8" fill="#fef08a" />
        </>
      )}
      {tubeId === 'star_donut' && (
        <>
          <rect x="28" y="69" width="8" height="3.2" rx="1.6" transform="rotate(-14 32 70)" fill="#fde047" />
          <rect x="46" y="72" width="8" height="3.2" rx="1.6" transform="rotate(18 50 73)" fill="#34d399" />
          <rect x="64" y="71" width="8" height="3.2" rx="1.6" transform="rotate(-12 68 72)" fill="#f472b6" />
          <rect x="82" y="69" width="8" height="3.2" rx="1.6" transform="rotate(22 86 70)" fill="#38bdf8" />
          <polygon
            points="60,65 62.2,70 67.5,70.5 63.5,74 64.6,79 60,76.3 55.4,79 56.5,74 52.5,70.5 57.8,70"
            fill="#fde047"
            stroke="#b45309"
            strokeWidth="1.2"
          />
        </>
      )}
      {tubeId === 'aqua_wave' && (
        <path
          d="M20 69 Q34 62 46 70 T74 70 T100 69"
          fill="none"
          stroke="#a5f3fc"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      )}
      {tubeId === 'rainbow_turtle' && (
        <>
          <path d="M26 70 L44 68 L44 76 L26 75 Z" fill="#f43f5e" />
          <path d="M45 68 L60 69 L60 77 L45 76 Z" fill="#facc15" />
          <path d="M61 69 L76 68 L76 76 L61 77 Z" fill="#38bdf8" />
          <path d="M77 68 L94 70 L94 75 L77 76 Z" fill="#c084fc" />
        </>
      )}
      {tubeId === 'rainbow_raft' && (
        <>
          <path d="M22 68 Q60 78 98 68" fill="none" stroke="#facc15" strokeWidth="4" />
          <path d="M26 74 Q60 82 94 74" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
        </>
      )}
      {tubeId === 'ice_snowflake' && (
        <g fill="#ffffff" opacity="0.9">
          <polygon points="36,68 40,73 36,78 32,73" />
          <polygon points="60,69 64,74 60,79 56,74" />
          <polygon points="84,68 88,73 84,78 80,73" />
        </g>
      )}
      {tubeId === 'neon_shark' && (
        <>
          <path d="M22 70 Q60 79 98 70" fill="none" stroke="#e879f9" strokeWidth="3.5" />
          <polygon points="48,74 52,79 56,74" fill="#fff" />
          <polygon points="64,74 68,79 72,74" fill="#fff" />
        </>
      )}
      {tubeId === 'cosmic_comet' && (
        <g>
          <circle cx="34" cy="72" r="2.2" fill="#fde047" />
          <circle cx="54" cy="75" r="2.8" fill="#a5f3fc" />
          <circle cx="76" cy="73" r="2.2" fill="#f9a8d4" />
          <ellipse cx="60" cy="73" rx="12" ry="4" fill="none" stroke="#fde047" strokeWidth="1.6" transform="rotate(-10 60 73)" />
        </g>
      )}
      {tubeId === 'cloud_raft' && (
        <>
          <circle cx="34" cy="71" r="10" fill="#ffffff" />
          <circle cx="51" cy="74" r="11" fill="#ffffff" />
          <circle cx="69" cy="74" r="11" fill="#ffffff" />
          <circle cx="86" cy="71" r="10" fill="#ffffff" />
          <path d="M58 68 L60 72 L64 72.5 L61 75 L62 79 L58 77 L54 79 L55 75 L52 72.5 L56 72 Z" fill="#fde047" />
        </>
      )}
      {tubeId === 'mint_cat' && (
        <>
          <path d="M40 70 L32 68 M40 73 L32 75" stroke="#0f766e" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M80 70 L88 68 M80 73 L88 75" stroke="#0f766e" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="60,71 57,68 63,68" fill="#f472b6" />
          <path d="M55 74 Q60 78 65 74" fill="none" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {/* Front creature heads */}
      {tubeId === 'yellow_duck' && (
        <g transform="translate(86, 40)">
          <circle cx="12" cy="14" r="12" fill="#facc15" stroke={p.stroke} strokeWidth="2.4" />
          <polygon points="22,12 34,15 22,19" fill="#fb923c" stroke="#9a3412" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="16" cy="11" r="2.2" fill="#1e293b" />
          <circle cx="17" cy="10.2" r="0.8" fill="#fff" />
        </g>
      )}
      {tubeId === 'pink_flamingo' && (
        <g transform="translate(84, 18)">
          <path
            d="M12 48 C20 34 22 18 14 14 C8 12 6 20 12 24"
            fill="none"
            stroke="#f472b6"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="13" cy="14" r="8.5" fill="#f472b6" stroke={p.stroke} strokeWidth="2" />
          <polygon points="20,13 31,17 20,20" fill="#fef08a" stroke="#78350f" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="26,15 31,17 26,18.5" fill="#1e293b" />
          <circle cx="16" cy="12.5" r="1.8" fill="#1e293b" />
        </g>
      )}
      {tubeId === 'rainbow_turtle' && (
        <g transform="translate(88, 49)">
          <circle cx="11" cy="12" r="9.5" fill="#34d399" stroke={p.stroke} strokeWidth="2.2" />
          <circle cx="14" cy="10" r="1.8" fill="#1e293b" />
          <path d="M12 16 Q16 18 19 15" fill="none" stroke="#064e3b" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      {tubeId === 'fox_boat' && (
        <g transform="translate(49, 64)">
          <path d="M2 7 L11 16 L20 7 Z" fill="#fef3c7" stroke={p.stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="11" cy="12" r="2.6" fill="#1e293b" />
        </g>
      )}
      {tubeId === 'neon_shark' && (
        <g transform="translate(86, 48)">
          <path d="M0 10 C12 2 24 6 26 14 C20 20 8 20 0 14 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
          <circle cx="17" cy="10" r="2" fill="#e879f9" />
        </g>
      )}
      {tubeId === 'unicorn_glider' && (
        <g transform="translate(85, 29)">
          <path d="M10 30 C16 20 16 12 11 9" fill="none" stroke="#f9a8d4" strokeWidth="9" strokeLinecap="round" />
          <polygon points="14,6 24,-4 18,12" fill="#fde047" stroke="#b45309" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="13" cy="12" r="8" fill="#fdf2f8" stroke="#9d174d" strokeWidth="2" />
          <circle cx="16" cy="11" r="1.6" fill="#1e293b" />
        </g>
      )}
      {tubeId === 'golden_dragon' && (
        <g transform="translate(84, 30)">
          <path d="M8 28 C16 18 18 10 12 8" fill="none" stroke="#f59e0b" strokeWidth="10" strokeLinecap="round" />
          <polygon points="8,4 11,-4 15,6" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
          <polygon points="15,5 21,-3 20,8" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
          <circle cx="14" cy="12" r="8.5" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
          <circle cx="17" cy="11" r="2" fill="#10b981" />
          <circle cx="17.5" cy="10.5" r="0.8" fill="#fff" />
        </g>
      )}
      {tubeId === 'crystal_dragon' && (
        <g transform="translate(84, 32)">
          <polygon points="8,14 19,2 14,22" fill="#2dd4bf" stroke="#064e3b" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="14" cy="11" r="2.2" fill="#fde047" />
        </g>
      )}

      {/* Glossy tube highlight */}
      <path
        d="M27 65 C36 74 52 76 62 76"
        fill="none"
        stroke={p.shine}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.48"
      />
      {/* Cute side water droplets */}
      <circle cx="10" cy="67" r="3" fill="#e0f2fe" opacity="0.85" />
      <circle cx="110" cy="66" r="2.8" fill="#e0f2fe" opacity="0.85" />
      <circle cx="15" cy="76" r="2" fill="#a5f3fc" opacity="0.75" />
      <circle cx="106" cy="75" r="2" fill="#a5f3fc" opacity="0.75" />
    </svg>
  );
};

export const InflatableTubeSvg: React.FC<{
  tubeId: FocusTubeId;
  className?: string;
}> = ({tubeId, className = 'w-14 h-12'}) => (
  <div className={`relative ${className}`}>
    <InflatableTubeLayered tubeId={tubeId} layer="back" className="absolute inset-0 w-full h-full" />
    <InflatableTubeLayered tubeId={tubeId} layer="front" className="absolute inset-0 w-full h-full" />
  </div>
);

export const MiniPetTube: React.FC<{
  layer: 'back' | 'front';
  className?: string;
}> = ({layer, className = 'w-full h-full'}) => {
  if (layer === 'back') {
    return (
      <svg viewBox="0 0 60 44" className={className} aria-hidden="true">
        <ellipse cx="30" cy="30" rx="25" ry="9" fill="#e0f2fe" opacity="0.35" />
        <path
          d="M8 26 C8 14 52 14 52 26 L42 26 C42 20 18 20 18 26 Z"
          fill="#38bdf8"
          stroke="#0c4a6e"
          strokeWidth="2.5"
        />
        <ellipse cx="30" cy="25" rx="13" ry="5" fill="#0369a1" opacity="0.55" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 44" className={className} aria-hidden="true">
      <path
        d="M8 24 C8 38 52 38 52 24 L42 24 C42 29 18 29 18 24 Z"
        fill="#38bdf8"
        stroke="#0c4a6e"
        strokeWidth="2.5"
      />
      <path d="M16 28 L22 27 L23 34 L17 33 Z" fill="#fef08a" />
      <path d="M38 27 L44 28 L43 33 L37 34 Z" fill="#f472b6" />
      <circle cx="5" cy="28" r="2" fill="#e0f2fe" opacity="0.8" />
      <circle cx="55" cy="27" r="2" fill="#e0f2fe" opacity="0.8" />
    </svg>
  );
};

export const TrailParticles: React.FC<{
  trailStyle: FocusTrailStyle;
  isRope?: boolean;
}> = ({trailStyle, isRope = false}) => {
  const effectiveStyle: FocusTrailStyle = isRope
    ? trailStyle === 'stars' || trailStyle === 'sparkles' || trailStyle === 'rainbow'
      ? trailStyle
      : 'leaves'
    : trailStyle;

  const glyphMap: Record<FocusTrailStyle, string[]> = {
    foam: ['○', '•', '◌'],
    bubbles: ['🫧', '°', '○'],
    seeds: ['●', '🍉', '•'],
    sparkles: ['✨', '✦', '·'],
    stars: ['⭐', '✦', '✨'],
    frost: ['❄', '✦', '·'],
    rainbow: ['●', '✦', '●'],
    flames: ['🔥', '✦', '•'],
    leaves: ['🍃', '✦', '✨'],
  };
  const colorsMap: Record<FocusTrailStyle, string[]> = {
    foam: ['#ffffff', '#e0f2fe', '#a5f3fc'],
    bubbles: ['#e0f2fe', '#7dd3fc', '#ffffff'],
    seeds: ['#1e293b', '#fb7185', '#4ade80'],
    sparkles: ['#fef08a', '#f9a8d4', '#ffffff'],
    stars: ['#fde047', '#c084fc', '#ffffff'],
    frost: ['#e0f2fe', '#7dd3fc', '#ffffff'],
    rainbow: ['#f43f5e', '#facc15', '#38bdf8'],
    flames: ['#fb923c', '#fde047', '#ef4444'],
    leaves: ['#86efac', '#fde047', '#fef08a'],
  };
  const glyphs = glyphMap[effectiveStyle];
  const colors = colorsMap[effectiveStyle];

  return (
    <div className="pointer-events-none absolute left-1/2 -bottom-1 -translate-x-1/2 w-28 h-12 overflow-visible">
      {/* V-shaped speed wake right behind tube/feet */}
      <svg
        viewBox="0 0 112 44"
        className="absolute left-1/2 top-0 -translate-x-1/2 w-28 h-11 opacity-85"
        aria-hidden="true"
      >
        <path
          d="M42 2 L14 40 M70 2 L98 40"
          stroke={isRope ? '#fde047' : '#ffffff'}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="6 6"
          opacity="0.72"
        />
        <path
          d="M48 4 L26 42 M64 4 L86 42"
          stroke={isRope ? '#86efac' : '#a5f3fc'}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.6"
        />
      </svg>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const tx = side * (16 + Math.floor(i / 2) * 12);
        return (
          <span
            key={i}
            className="animate-focus-trail-drift absolute left-1/2 top-0 text-[11px] font-black"
            style={
              {
                color: colors[i % colors.length],
                animationDelay: `${i * 0.13}s`,
                marginLeft: `${side * 10}px`,
                '--tx': `${tx}px`,
              } as React.CSSProperties
            }
          >
            {glyphs[i % glyphs.length]}
          </span>
        );
      })}
    </div>
  );
};

export const GateBurstEffect: React.FC<{
  biome: FocusBiome;
  laneXPercent: number;
}> = ({biome, laneXPercent}) => {
  const palette =
    biome === 'aqua'
      ? ['#ffffff', '#38bdf8', '#e0f2fe', '#fde047', '#2dd4bf', '#a5f3fc']
      : ['#fde047', '#4ade80', '#f472b6', '#fb923c', '#ffffff', '#a78bfa'];
  const angles = [-150, -120, -90, -60, -30, 0, 30, 75, 110, 145];

  return (
    <div
      className="pointer-events-none absolute z-30"
      style={{left: `${laneXPercent}%`, top: '52%'}}
      aria-hidden="true"
    >
      {angles.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const bx = Math.round(Math.cos(rad) * (46 + (idx % 3) * 14));
        const by = Math.round(Math.sin(rad) * (38 + (idx % 3) * 12));
        return (
          <span
            key={deg}
            className={`animate-focus-burst-pop absolute shadow-md ${
              idx % 2 === 0 ? 'h-4 w-4 rounded-full' : 'h-3 w-3 rotate-45 rounded-[3px]'
            }`}
            style={
              {
                backgroundColor: palette[idx % palette.length],
                '--bx': `${bx}px`,
                '--by': `${by}px`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
};

const PassingLandmarkSprite: React.FC<{
  biome: FocusBiome;
  variant: number;
}> = ({biome, variant}) => {
  if (biome === 'aqua') {
    const kind = variant % 3;
    if (kind === 0) {
      // Striped colorful buoy
      const ringColor = variant % 2 === 0 ? '#f43f5e' : '#facc15';
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7 drop-shadow-md">
          <ellipse cx="18" cy="29" rx="13" ry="4" fill="#e0f2fe" opacity="0.7" />
          <path d="M10 27 L13 10 L23 10 L26 27 Z" fill={ringColor} stroke="#0c4a6e" strokeWidth="2" />
          <rect x="12" y="16" width="12" height="5" fill="#ffffff" />
          <circle cx="18" cy="7" r="3.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
      );
    }
    if (kind === 1) {
      // Crisp directional water-crest chevrons (replaces puffy round cloud blob)
      return (
        <svg viewBox="0 0 36 28" className="h-5 w-7 drop-shadow">
          <path
            d="M4 9 L18 17 L32 9"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.82"
          />
          <path
            d="M8 17 L18 23 L28 17"
            fill="none"
            stroke="#a5f3fc"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
        </svg>
      );
    }
    // Sun glint diamond sparkle
    return (
      <svg viewBox="0 0 28 28" className="h-5 w-5 drop-shadow-[0_0_8px_#fde047]">
        <polygon points="14,1 17,11 27,14 17,17 14,27 11,17 1,14 11,11" fill="#fef9c3" />
      </svg>
    );
  }

  // ROPE-PARK landmarks: wooden posts with colorful flags & falling leaves
  if (variant % 3 !== 2) {
    const flagColors = ['#ef4444', '#facc15', '#34d399', '#f472b6'];
    const flag = flagColors[variant % flagColors.length];
    return (
      <svg viewBox="0 0 36 44" className="h-9 w-7 drop-shadow-md">
        <rect x="14" y="8" width="6" height="32" rx="2" fill="#78350f" stroke="#271204" strokeWidth="1.8" />
        <polygon points="20,10 34,16 20,23" fill={flag} stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="17" cy="7" r="3" fill="#fde047" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="h-5 w-5 drop-shadow">
      <path d="M5 22 C4 10 14 4 24 6 C22 16 14 23 5 22 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.5" />
      <path d="M6 21 L20 9" stroke="#fef08a" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

export const FocusSceneBackdrop: React.FC<{
  biome: FocusBiome;
  stage?: number;
  speedMultiplier?: number;
  laneCount?: 2 | 3;
  showTrack?: boolean;
  paused?: boolean;
  dashActive?: boolean;
}> = ({
  biome,
  stage = 1,
  speedMultiplier = 1,
  laneCount = 3,
  showTrack = false,
  paused = false,
  dashActive = false,
}) => {
  const bgKind = getFocusBackgroundKind(stage);
  const imgSrc =
    bgKind === 'twilight'
      ? BG_AQUA_TWILIGHT ?? BG_AQUA_TRACK
      : bgKind === 'aqua'
        ? BG_AQUA_TRACK
        : BG_ROPE_PARK;

  const trackDuration = Math.max(0.38, (biome === 'aqua' ? 0.85 : 1.05) / speedMultiplier);
  const speedLineDuration = Math.max(0.3, 0.66 / speedMultiplier);
  const cruiseDuration = Math.max(2.1, 4.2 / speedMultiplier);
  const landmarkDuration = Math.max(0.75, 1.35 / speedMultiplier);
  const speedLineX = speedMultiplier > 1 ? [3, 9, 14, 86, 91, 97] : [4, 11, 89, 96];

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        dashActive ? 'animate-focus-bg-dash' : ''
      }`}
      aria-hidden="true"
    >
      {imgSrc ? (
        <div
          className={`absolute inset-0 ${showTrack && !paused ? 'animate-focus-bg-cruise' : ''}`}
          style={{'--bg-cruise-dur': `${cruiseDuration}s`} as React.CSSProperties}
        >
          <img src={imgSrc} alt="" className="h-full w-full object-cover object-center" />
          <div
            className={`absolute inset-0 ${
              bgKind === 'twilight'
                ? 'bg-gradient-to-b from-indigo-950/32 via-slate-950/10 to-slate-950/36'
                : 'bg-gradient-to-b from-slate-950/18 via-slate-950/6 to-slate-950/24'
            }`}
          />
        </div>
      ) : biome === 'aqua' ? (
        <div className="absolute inset-0 bg-gradient-to-b from-sky-500 via-cyan-500 to-teal-700" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-800 via-amber-700 to-amber-950" />
      )}

      {/* Animated Endless 3D Conveyor Track Overlay — true perspective + horizon dissolve */}
      {showTrack && biome === 'aqua' && (
        <div
          className="absolute inset-x-0 bottom-0 top-[22%] overflow-hidden"
          style={
            {
              '--track-dur': `${trackDuration}s`,
              perspective: '320px',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, rgba(0,0,0,0.92) 34%, black 100%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, rgba(0,0,0,0.92) 34%, black 100%)',
            } as React.CSSProperties
          }
        >
          {/* 3D Turquoise Stream with Crisp Running Foam Crests */}
          <div
            className="absolute inset-x-[-10%] bottom-[-8%] top-[-16%] origin-bottom"
            style={{
              transform: 'rotateX(60deg)',
            }}
          >
            <div
              className={`h-full w-full ${paused ? '' : 'animate-aqua-flow'}`}
              style={{
                background:
                  bgKind === 'twilight'
                    ? 'linear-gradient(90deg, rgba(14,165,233,0.22) 0%, rgba(56,189,248,0.42) 50%, rgba(14,165,233,0.22) 100%), repeating-linear-gradient(180deg, rgba(255,255,255,0.62) 0px, rgba(255,255,255,0.62) 5px, rgba(165,243,252,0.34) 5px, rgba(165,243,252,0.34) 11px, rgba(14,165,233,0.08) 11px, rgba(14,165,233,0.08) 48px)'
                    : 'linear-gradient(90deg, rgba(6,182,212,0.22) 0%, rgba(34,211,238,0.44) 50%, rgba(6,182,212,0.22) 100%), repeating-linear-gradient(180deg, rgba(255,255,255,0.68) 0px, rgba(255,255,255,0.68) 5px, rgba(186,230,253,0.38) 5px, rgba(186,230,253,0.38) 11px, rgba(6,182,212,0.08) 11px, rgba(6,182,212,0.08) 48px)',
                backgroundSize: '100% 96px',
                clipPath: 'polygon(12% 0%, 88% 0%, 98% 100%, 2% 100%)',
              }}
            />
            {/* Glossy white-cyan channel rails */}
            <div className="absolute inset-y-0 left-[8%] w-2 rounded-full bg-gradient-to-b from-white/25 via-white/85 to-cyan-100/90 shadow-[0_0_12px_rgba(224,242,254,0.75)]" />
            <div className="absolute inset-y-0 right-[8%] w-2 rounded-full bg-gradient-to-b from-white/25 via-white/85 to-cyan-100/90 shadow-[0_0_12px_rgba(224,242,254,0.75)]" />
            {/* Crisp lane foam dividers */}
            {Array.from({length: laneCount - 1}).map((_, i) => (
              <div
                key={i}
                className="absolute inset-y-0 w-[2px] border-r-2 border-dashed border-white/55"
                style={{left: `${((i + 1) / laneCount) * 84 + 8}%`}}
              />
            ))}
          </div>

          {/* Passing side buoys, ripple chevrons & sun glints */}
          {!paused && (
            <div
              className="absolute inset-0"
              style={{'--lm-dur': `${landmarkDuration}s`} as React.CSSProperties}
            >
              {[0, 1, 2, 3].map((i) => (
                <React.Fragment key={i}>
                  <div
                    className="animate-focus-landmark-left absolute left-[9%] top-[4%]"
                    style={{animationDelay: `${-(i * landmarkDuration) / 4}s`}}
                  >
                    <PassingLandmarkSprite biome="aqua" variant={i} />
                  </div>
                  <div
                    className="animate-focus-landmark-right absolute right-[9%] top-[4%]"
                    style={{animationDelay: `${-((i + 0.5) * landmarkDuration) / 4}s`}}
                  >
                    <PassingLandmarkSprite biome="aqua" variant={i + 1} />
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Edge speed & spray streaks */}
          {!paused && (
            <div
              className="absolute inset-0"
              style={{'--track-dur': `${speedLineDuration}s`} as React.CSSProperties}
            >
              {speedLineX.map((x, i) => (
                <div
                  key={`${x}-${i}`}
                  className={`animate-focus-speed-line absolute top-0 w-[2px] rounded-full ${
                    speedMultiplier > 1
                      ? 'h-16 bg-cyan-100/85 shadow-[0_0_8px_rgba(165,243,252,0.8)]'
                      : 'h-11 bg-white/55'
                  }`}
                  style={{left: `${x}%`, animationDelay: `${i * 0.12}s`}}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {showTrack && biome === 'rope' && (
        <div
          className="absolute inset-x-0 bottom-0 top-[22%] overflow-hidden"
          style={
            {
              '--track-dur': `${trackDuration}s`,
              perspective: '320px',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, rgba(0,0,0,0.92) 34%, black 100%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, rgba(0,0,0,0.92) 34%, black 100%)',
            } as React.CSSProperties
          }
        >
          {/* 3D Volumetric Wooden Planks + Air Gaps + Braided Hemp Side Ropes */}
          <div
            className="absolute inset-x-[-10%] bottom-[-8%] top-[-16%] origin-bottom"
            style={{
              transform: 'rotateX(60deg)',
            }}
          >
            <div
              className={`h-full w-full ${paused ? '' : 'animate-aqua-flow'}`}
              style={{
                background:
                  'repeating-linear-gradient(180deg, rgba(251,191,36,0.72) 0px, rgba(251,191,36,0.72) 3px, rgba(180,83,9,0.82) 3px, rgba(146,64,14,0.85) 20px, rgba(42,16,3,0.9) 20px, rgba(42,16,3,0.9) 25px, rgba(12,6,2,0.16) 25px, rgba(12,6,2,0.16) 48px)',
                backgroundSize: '100% 96px',
                clipPath: 'polygon(12% 0%, 88% 0%, 98% 100%, 2% 100%)',
              }}
            />
            {/* Thick braided hemp side ropes */}
            <div
              className="absolute inset-y-0 left-[9%] w-2.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.55)]"
              style={{
                background:
                  'repeating-linear-gradient(135deg, #fde68a 0px, #fde68a 4px, #b45309 4px, #b45309 8px)',
              }}
            />
            <div
              className="absolute inset-y-0 right-[9%] w-2.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.55)]"
              style={{
                background:
                  'repeating-linear-gradient(135deg, #fde68a 0px, #fde68a 4px, #b45309 4px, #b45309 8px)',
              }}
            />
            {/* Crisp amber lane guide cords */}
            {Array.from({length: laneCount - 1}).map((_, i) => (
              <div
                key={i}
                className="absolute inset-y-0 w-[2px] border-r-2 border-dashed border-amber-200/58"
                style={{left: `${((i + 1) / laneCount) * 82 + 9}%`}}
              />
            ))}
          </div>

          {/* Passing rope posts with pennants & falling leaves */}
          {!paused && (
            <div
              className="absolute inset-0"
              style={{'--lm-dur': `${landmarkDuration}s`} as React.CSSProperties}
            >
              {[0, 1, 2, 3].map((i) => (
                <React.Fragment key={i}>
                  <div
                    className="animate-focus-landmark-left absolute left-[9%] top-[4%]"
                    style={{animationDelay: `${-(i * landmarkDuration) / 4}s`}}
                  >
                    <PassingLandmarkSprite biome="rope" variant={i} />
                  </div>
                  <div
                    className="animate-focus-landmark-right absolute right-[9%] top-[4%]"
                    style={{animationDelay: `${-((i + 0.5) * landmarkDuration) / 4}s`}}
                  >
                    <PassingLandmarkSprite biome="rope" variant={i + 1} />
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Edge wind & golden speed lines */}
          {!paused && (
            <div
              className="absolute inset-0"
              style={{'--track-dur': `${speedLineDuration}s`} as React.CSSProperties}
            >
              {speedLineX.map((x, i) => (
                <div
                  key={`${x}-${i}`}
                  className={`animate-focus-speed-line absolute top-0 w-[2px] rounded-full ${
                    speedMultiplier > 1
                      ? 'h-14 bg-amber-200/85 shadow-[0_0_8px_rgba(253,224,71,0.7)]'
                      : 'h-10 bg-amber-100/50'
                  }`}
                  style={{left: `${x}%`, animationDelay: `${i * 0.14}s`}}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Breakthrough radial speed streaks & edge wind bursts */}
      {dashActive && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {[3, 7, 12, 88, 93, 97].map((x, i) => (
            <div
              key={`${x}-${i}`}
              className="animate-focus-wind-burst absolute top-0 w-[3px] h-24 rounded-full bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.9)]"
              style={{left: `${x}%`, animationDelay: `${(i % 3) * 0.04}s`}}
            />
          ))}
          {[
            {left: '14%', deg: 22},
            {left: '26%', deg: 12},
            {left: '74%', deg: -12},
            {left: '86%', deg: -22},
          ].map((s, idx) => (
            <div
              key={s.left}
              className="animate-focus-radial-streak absolute top-[18%] w-[2.5px] h-20 rounded-full bg-gradient-to-b from-white via-cyan-100 to-transparent shadow-[0_0_10px_rgba(255,255,255,0.9)]"
              style={
                {
                  left: s.left,
                  '--rdeg': `${s.deg}deg`,
                  animationDelay: `${idx * 0.03}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const HubAquaParkPortalSvg: React.FC = () => (
  <svg
    viewBox="0 0 92 84"
    className="w-21 h-19 drop-shadow-[0_0_20px_rgba(56,189,248,0.62)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="hubAquaArch" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="50%" stopColor="#2dd4bf" />
        <stop offset="100%" stopColor="#a78bfa" />
      </linearGradient>
      <linearGradient id="hubRainbow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f43f5e" />
        <stop offset="35%" stopColor="#facc15" />
        <stop offset="70%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#38bdf8" />
      </linearGradient>
    </defs>
    {/* Wooden rope-park side posts */}
    <rect
      x="10"
      y="20"
      width="9"
      height="54"
      rx="3"
      fill="#92400e"
      stroke="#451a03"
      strokeWidth="1.8"
    />
    <rect
      x="73"
      y="20"
      width="9"
      height="54"
      rx="3"
      fill="#92400e"
      stroke="#451a03"
      strokeWidth="1.8"
    />
    {/* Rainbow arch */}
    <path
      d="M14 58 A32 34 0 0 1 78 58"
      fill="none"
      stroke="url(#hubRainbow)"
      strokeWidth="9"
      strokeLinecap="round"
    />
    {/* Bright water pool inside */}
    <ellipse
      cx="46"
      cy="64"
      rx="28"
      ry="12"
      fill="url(#hubAquaArch)"
      stroke="#e0f2fe"
      strokeWidth="2"
    />
    {/* Swirling water slide curve */}
    <path
      d="M28 24 C46 28 32 48 54 54 C60 56 60 62 50 64"
      fill="none"
      stroke="#e0f2fe"
      strokeWidth="10"
      strokeLinecap="round"
    />
    <path
      d="M28 24 C46 28 32 48 54 54 C60 56 60 62 50 64"
      fill="none"
      stroke="#06b6d4"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Little pink flamingo tube floating */}
    <ellipse cx="38" cy="63" rx="7" ry="4" fill="#f472b6" stroke="#831843" strokeWidth="1" />
    {/* Pennants */}
    <polygon points="18,14 26,11 24,21" fill="#facc15" />
    <polygon points="46,6 54,10 46,16" fill="#f472b6" />
    <polygon points="74,14 66,11 68,21" fill="#34d399" />
  </svg>
);
