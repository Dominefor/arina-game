import React from 'react';
import {
  COLORING_VIEWBOX,
  type ColoringPageDef,
} from '../../data/coloringPages';
import {
  ART_STICKERS,
  GRADIENT_ART_COLORS,
  getSvgFillValue,
} from '../../data/coloringPalette';
import type {ArtSticker, SavedArtwork} from '../../types/game';

interface ColoringCanvasSvgProps {
  page: ColoringPageDef;
  artwork?: SavedArtwork;
  gradPrefix?: string;
  className?: string;
  interactive?: boolean;
  mode?: 'fill' | 'sticker';
  selectedStickerId?: string | null;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  onRegionTap?: (regionId: string, clientX: number, clientY: number) => void;
  onCanvasTap?: (pctX: number, pctY: number) => void;
  onStickerPointerDown?: (e: React.PointerEvent<SVGGElement>, sticker: ArtSticker) => void;
  onPointerMove?: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (e: React.PointerEvent<SVGSVGElement>) => void;
}

const STICKER_BY_KIND = new Map(ART_STICKERS.map((s) => [s.kind, s]));

export const ColoringCanvasSvg: React.FC<ColoringCanvasSvgProps> = ({
  page,
  artwork,
  gradPrefix = 'studio',
  className = 'w-full h-full',
  interactive = false,
  mode = 'fill',
  selectedStickerId = null,
  svgRef,
  onRegionTap,
  onCanvasTap,
  onStickerPointerDown,
  onPointerMove,
  onPointerUp,
}) => {
  const regionColors = artwork?.regionColors ?? {};
  const stickers = artwork?.stickers ?? [];
  const autoFrame = Boolean(artwork?.autoFrame);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!interactive || mode !== 'sticker' || !onCanvasTap) return;
    if ((e.target as Element).closest('[data-sticker-id]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pctX = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const pctY = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
    onCanvasTap(pctX, pctY);
  };

  return (
    <svg
      ref={svgRef}
      viewBox={COLORING_VIEWBOX}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      onClick={handleSvgClick}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={interactive ? {touchAction: 'none'} : undefined}
    >
      <defs>
        {GRADIENT_ART_COLORS.map((grad) => (
          <linearGradient
            key={grad.id}
            id={`${gradPrefix}-${grad.id}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            {(grad.stops ?? []).map((st, idx) => (
              <stop key={idx} offset={st.offset} stopColor={st.color} />
            ))}
          </linearGradient>
        ))}
        <linearGradient id={`${gradPrefix}-frame`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>

      {/* Warm paper backdrop */}
      <rect x="0" y="0" width="360" height="440" fill="#fffdf7" />

      {/* Closed fillable regions */}
      {page.regions.map((region) => {
        const fill = getSvgFillValue(regionColors[region.id], gradPrefix);
        return (
          <path
            key={region.id}
            data-region-id={region.id}
            d={region.d}
            fill={fill}
            stroke="#1e1b4b"
            strokeWidth={interactive ? 3 : 3.4}
            strokeLinejoin="round"
            strokeLinecap="round"
            className={
              interactive && mode === 'fill'
                ? 'cursor-pointer transition-[fill] duration-200 hover:brightness-95'
                : undefined
            }
            onClick={(e) => {
              if (!interactive || mode !== 'fill' || !onRegionTap) return;
              e.stopPropagation();
              onRegionTap(region.id, e.clientX, e.clientY);
            }}
          />
        );
      })}

      {/* Crisp ink detail overlays */}
      <g pointerEvents="none">
        {page.overlayPaths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke="#1e1b4b"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {(page.overlayCircles ?? []).map((c, idx) => (
          <circle key={idx} cx={c.cx} cy={c.cy} r={c.r} fill={c.fill} />
        ))}
      </g>

      {/* Stickers layer */}
      <g>
        {stickers.map((st) => {
          const def = STICKER_BY_KIND.get(st.kind);
          const x = (st.x / 100) * 360;
          const y = (st.y / 100) * 440;
          const isSelected = interactive && mode === 'sticker' && selectedStickerId === st.id;
          const rotation = typeof st.rotation === 'number' && Number.isFinite(st.rotation) ? st.rotation : 0;
          const safeScale = typeof st.scale === 'number' && Number.isFinite(st.scale) ? st.scale : 1;
          return (
            <g
              key={st.id}
              data-sticker-id={st.id}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotation.toFixed(0)}) scale(${safeScale.toFixed(2)})`}
              className={interactive && mode === 'sticker' ? 'cursor-grab active:cursor-grabbing' : ''}
              style={interactive ? {touchAction: 'none'} : undefined}
              onPointerDown={(e) => {
                if (!interactive || mode !== 'sticker' || !onStickerPointerDown) return;
                e.stopPropagation();
                onStickerPointerDown(e, st);
              }}
            >
              {isSelected && (
                <circle
                  cx="0"
                  cy="0"
                  r="22"
                  fill="rgba(251,191,36,0.2)"
                  stroke="#fbbf24"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              )}
              {st.kind === 'star' && (
                <polygon
                  points="0,-16 4.5,-5 16,-4 7,3.5 9.5,15 0,8.5 -9.5,15 -7,3.5 -16,-4 -4.5,-5"
                  fill="#fde047"
                  stroke="#92400e"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              )}
              {st.kind === 'crescent' && (
                <path
                  d="M6 -14 A14 14 0 1 0 13 10 A11 11 0 1 1 6 -14 Z"
                  fill="#fef08a"
                  stroke="#a16207"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              )}
              {st.kind === 'rainbow' && (
                <g fill="none" strokeLinecap="round">
                  <path d="M-16 8 A16 16 0 0 1 16 8" stroke="#fb7185" strokeWidth="4" />
                  <path d="M-12 8 A12 12 0 0 1 12 8" stroke="#fbbf24" strokeWidth="4" />
                  <path d="M-8 8 A8 8 0 0 1 8 8" stroke="#34d399" strokeWidth="4" />
                  <path d="M-4 8 A4 4 0 0 1 4 8" stroke="#60a5fa" strokeWidth="3.5" />
                  <ellipse cx="-14" cy="9" rx="5.5" ry="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
                  <ellipse cx="14" cy="9" rx="5.5" ry="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
                </g>
              )}
              {st.kind === 'cloud' && (
                <path
                  d="M-12 9 H12 A7 7 0 0 0 11 -5 A9 9 0 0 0 -6 -8 A7 7 0 0 0 -12 9 Z"
                  fill="#f0f9ff"
                  stroke="#38bdf8"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              )}
              {st.kind === 'snowflake' && (
                <g stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round">
                  <line x1="0" y1="-15" x2="0" y2="15" />
                  <line x1="-13" y1="-7.5" x2="13" y2="7.5" />
                  <line x1="-13" y1="7.5" x2="13" y2="-7.5" />
                  <circle cx="0" cy="0" r="3.5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
                  <path d="M-3 -11 L0 -8 L3 -11 M-3 11 L0 8 L3 11" fill="none" strokeWidth="1.6" />
                </g>
              )}
              {st.kind === 'lightning' && (
                <polygon
                  points="4,-16 -10,1 0,1 -4,16 11,-2 1,-2"
                  fill="#fde047"
                  stroke="#ca8a04"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              )}
              {st.kind === 'firefly' && (
                <g>
                  <circle cx="0" cy="0" r="14" fill="#fde047" opacity="0.32" />
                  <path
                    d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z"
                    fill="#fef08a"
                    stroke="#ca8a04"
                    strokeWidth="1.3"
                  />
                </g>
              )}
              {st.kind === 'flame' && (
                <g>
                  <path
                    d="M0 -16 C10 -6 14 2 10 10 C7 16 -7 16 -10 10 C-14 2 -10 -6 0 -16 Z"
                    fill="#f97316"
                    stroke="#9a3412"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M0 -6 C5 0 6 5 4 10 C2 13 -2 13 -4 10 C-6 5 -5 0 0 -6 Z"
                    fill="#fde047"
                  />
                </g>
              )}
              {st.kind === 'heart' && (
                <path
                  d="M0 13 C-16 2 -18 -11 -8 -14 C-3 -15 0 -10 0 -8 C0 -10 3 -15 8 -14 C18 -11 16 2 0 13 Z"
                  fill="#f472b6"
                  stroke="#831843"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              )}
              {st.kind === 'butterfly' && (
                <g>
                  <ellipse cx="-8" cy="-4" rx="8" ry="6" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="1.4" transform="rotate(-20 -8 -4)" />
                  <ellipse cx="8" cy="-4" rx="8" ry="6" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="1.4" transform="rotate(20 8 -4)" />
                  <ellipse cx="-6" cy="6" rx="5.5" ry="4.5" fill="#c084fc" stroke="#4c1d95" strokeWidth="1.3" />
                  <ellipse cx="6" cy="6" rx="5.5" ry="4.5" fill="#c084fc" stroke="#4c1d95" strokeWidth="1.3" />
                  <rect x="-1.8" y="-9" width="3.6" height="19" rx="1.8" fill="#1e1b4b" />
                </g>
              )}
              {st.kind === 'flower' && (
                <g>
                  <circle cx="0" cy="-9" r="6" fill="#fb7185" stroke="#9f1239" strokeWidth="1.3" />
                  <circle cx="9" cy="-3" r="6" fill="#fb7185" stroke="#9f1239" strokeWidth="1.3" />
                  <circle cx="5.5" cy="8" r="6" fill="#fb7185" stroke="#9f1239" strokeWidth="1.3" />
                  <circle cx="-5.5" cy="8" r="6" fill="#fb7185" stroke="#9f1239" strokeWidth="1.3" />
                  <circle cx="-9" cy="-3" r="6" fill="#fb7185" stroke="#9f1239" strokeWidth="1.3" />
                  <circle cx="0" cy="0" r="5" fill="#fde047" stroke="#b45309" strokeWidth="1.4" />
                </g>
              )}
              {st.kind === 'daisy' && (
                <g>
                  <ellipse cx="0" cy="-10" rx="3.5" ry="6.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" />
                  <ellipse cx="0" cy="10" rx="3.5" ry="6.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" />
                  <ellipse cx="-10" cy="0" rx="6.5" ry="3.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" />
                  <ellipse cx="10" cy="0" rx="6.5" ry="3.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" />
                  <ellipse cx="-7" cy="-7" rx="3.3" ry="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" transform="rotate(-45 -7 -7)" />
                  <ellipse cx="7" cy="-7" rx="3.3" ry="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" transform="rotate(45 7 -7)" />
                  <ellipse cx="-7" cy="7" rx="3.3" ry="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" transform="rotate(45 -7 7)" />
                  <ellipse cx="7" cy="7" rx="3.3" ry="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.1" transform="rotate(-45 7 7)" />
                  <circle cx="0" cy="0" r="5.5" fill="#facc15" stroke="#b45309" strokeWidth="1.4" />
                </g>
              )}
              {st.kind === 'leaf' && (
                <g>
                  <path
                    d="M-12 12 C-14 -4 -2 -14 14 -14 C14 2 4 14 -12 12 Z"
                    fill="#4ade80"
                    stroke="#166534"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path d="M-11 11 Q1 -1 10 -10" fill="none" stroke="#166534" strokeWidth="1.6" strokeLinecap="round" />
                </g>
              )}
              {st.kind === 'mushroom' && (
                <g>
                  <rect x="-5.5" y="1" width="11" height="14" rx="4" fill="#fef3c7" stroke="#92400e" strokeWidth="1.6" />
                  <path d="M-16 3 C-16 -13 16 -13 16 3 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.6" strokeLinejoin="round" />
                  <circle cx="-6" cy="-5" r="2.8" fill="#fef9c3" />
                  <circle cx="6" cy="-3" r="2.5" fill="#fef9c3" />
                  <circle cx="0" cy="-9" r="2" fill="#fef9c3" />
                </g>
              )}
              {st.kind === 'paw' && (
                <g fill="#c084fc" stroke="#581c87" strokeWidth="1.4">
                  <ellipse cx="0" cy="5" rx="8.5" ry="6.5" />
                  <circle cx="-9" cy="-5" r="3.6" />
                  <circle cx="-3" cy="-11" r="3.6" />
                  <circle cx="4" cy="-11" r="3.6" />
                  <circle cx="9.5" cy="-5" r="3.6" />
                </g>
              )}
              {st.kind === 'strawberry' && (
                <g>
                  <path
                    d="M-12 -3 C-12 6 -5 15 0 15 C5 15 12 6 12 -3 C12 -9 -12 -9 -12 -3 Z"
                    fill="#fb7185"
                    stroke="#9f1239"
                    strokeWidth="1.6"
                  />
                  <path d="M-10 -6 L-4 -2 L0 -8 L4 -2 L10 -6 L6 -11 L0 -9 L-6 -11 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.2" strokeLinejoin="round" />
                  <circle cx="-4" cy="2" r="1.2" fill="#fef08a" />
                  <circle cx="4" cy="2" r="1.2" fill="#fef08a" />
                  <circle cx="0" cy="7" r="1.2" fill="#fef08a" />
                  <circle cx="-5" cy="9" r="1" fill="#fef08a" />
                  <circle cx="5" cy="9" r="1" fill="#fef08a" />
                </g>
              )}
              {st.kind === 'note' && (
                <g>
                  <path
                    d="M-3 10 V-13 L13 -16 V6"
                    fill="none"
                    stroke="#6d28d9"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <ellipse cx="-7" cy="10" rx="5.5" ry="4" fill="#c084fc" stroke="#4c1d95" strokeWidth="1.6" />
                  <ellipse cx="9" cy="6" rx="5.5" ry="4" fill="#c084fc" stroke="#4c1d95" strokeWidth="1.6" />
                </g>
              )}
              {st.kind === 'guitar' && (
                <g transform="rotate(-35)">
                  <rect x="-2.2" y="-17" width="4.4" height="16" rx="1.5" fill="#92400e" stroke="#451a03" strokeWidth="1.2" />
                  <circle cx="0" cy="0" r="6.5" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.4" />
                  <circle cx="0" cy="8" r="8.5" fill="#f97316" stroke="#7c2d12" strokeWidth="1.5" />
                  <circle cx="0" cy="3" r="3" fill="#451a03" />
                  <rect x="-3.8" y="11" width="7.6" height="2" rx="1" fill="#451a03" />
                </g>
              )}
              {st.kind === 'crystal' && (
                <g>
                  <polygon
                    points="0,-16 11,-4 7,15 -7,15 -11,-4"
                    fill="#22d3ee"
                    stroke="#0e7490"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <polygon points="0,-16 6,-4 0,13 -6,-4" fill="#cffafe" opacity="0.65" />
                </g>
              )}
              {st.kind === 'crown' && (
                <g>
                  <polygon
                    points="-15,10 -13,-8 -5,1 0,-13 5,1 13,-8 15,10"
                    fill="#fde047"
                    stroke="#92400e"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <rect x="-15" y="9" width="30" height="4.5" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="1.3" />
                  <circle cx="0" cy="4" r="2.2" fill="#ec4899" />
                  <circle cx="-7.5" cy="5.5" r="1.8" fill="#38bdf8" />
                  <circle cx="7.5" cy="5.5" r="1.8" fill="#34d399" />
                </g>
              )}
              {!def && null}
            </g>
          );
        })}
      </g>

      {/* Auto decorative golden frame (flush outer matte eliminates rounded corner bleed) */}
      {autoFrame && (
        <g pointerEvents="none">
          <rect
            x="0"
            y="0"
            width="360"
            height="440"
            fill="none"
            stroke={`url(#${gradPrefix}-frame)`}
            strokeWidth="24"
          />
          <rect
            x="16"
            y="16"
            width="328"
            height="408"
            rx="10"
            fill="none"
            stroke="#fffbeb"
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity="0.92"
          />
          <circle cx="14" cy="14" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
          <circle cx="346" cy="14" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
          <circle cx="14" cy="426" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
          <circle cx="346" cy="426" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
        </g>
      )}
    </svg>
  );
};
