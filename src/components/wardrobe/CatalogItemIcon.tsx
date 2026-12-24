import React, {useId} from 'react';
import type {CatalogItem} from '../../types/game';
import {PetSprite} from '../avatar/PetSprite';
import {
  AvatarPartGradientDefs,
  renderBackItemBackSvg,
  renderHeadAccessorySvg,
  renderOutfitFrontSvg,
  renderOutfitSleevesSvg,
  renderWeaponLocalSvg,
  sanitizeSvgUid,
} from '../avatar/avatarPartRenderers';

const BACKPACK_VARIANTS = new Set(['frog_bag', 'cat_pack', 'panda_pack', 'jetpack']);
const UPRIGHT_WEAPON_VARIANTS = new Set(['lantern', 'compass', 'book', 'harp', 'bow', 'laser']);

export const CatalogItemIcon: React.FC<{item: CatalogItem; className?: string}> = ({
  item,
  className = 'w-12 h-12',
}) => {
  const uid = sanitizeSvgUid(useId());

  if (item.category === 'pet') {
    return <PetSprite petId={item.id} className={className} />;
  }

  const [c1, c2] = item.previewColors;
  const v = item.variant || '';

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <AvatarPartGradientDefs uid={uid} c1={c1} c2={c2} />
      <defs>
        <linearGradient id={`${uid}_tile_bg`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#100e26" />
        </linearGradient>
        <radialGradient id={`${uid}_tile_glow`} cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.22" />
          <stop offset="100%" stopColor={c1} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}_tile_clip`}>
          <rect x="4" y="4" width="56" height="56" rx="14" />
        </clipPath>
      </defs>

      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="14"
        fill={`url(#${uid}_tile_bg)`}
        stroke="#3730a3"
        strokeWidth="2"
      />
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="14"
        fill={`url(#${uid}_tile_glow)`}
      />

      <g clipPath={`url(#${uid}_tile_clip)`}>
        {item.category === 'outfit' && (
          v === 'arina_classic' ? (
            <g transform="translate(32, 32) scale(0.47) translate(-90, -138)">
              {/* Mini wide-leg joggers + crisp white tee matching ArinaAvatar */}
              <path
                d="M61 138 L119 138 L124 170 Q110 174 96 170 L93 152 L87 152 L84 170 Q70 174 56 170 Z"
                fill="#cfd4dc"
                stroke="#64748b"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
              <rect x="61" y="137" width="58" height="8" rx="3.5" fill="#bfc6d1" stroke="#64748b" strokeWidth="1.8" />
              <path d="M89 142 Q86 149 85 153 M91 142 Q94 148 95 152" fill="none" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
              {renderOutfitFrontSvg(v, c1, c2, '#ffe0cc', '#f4bfa1', uid)}
              {renderOutfitSleevesSvg(v, c1, c2, uid)}
            </g>
          ) : (
            <g transform="translate(32, 32) scale(0.49) translate(-90, -134)">
              {renderOutfitFrontSvg(v, c1, c2, '#ffe0cc', '#f4bfa1', uid)}
              {renderOutfitSleevesSvg(v, c1, c2, uid)}
            </g>
          )
        )}

        {item.category === 'weapon' && (
          <g
            transform={
              UPRIGHT_WEAPON_VARIANTS.has(v)
                ? 'translate(32, 33) scale(0.84)'
                : v === 'bard_guitar'
                ? 'translate(31, 33) rotate(24) scale(0.82)'
                : 'translate(31, 33) rotate(28) scale(0.8)'
            }
          >
            {renderWeaponLocalSvg(v, c1, c2, uid)}
          </g>
        )}

        {item.category === 'backItem' && (
          v === 'none' ? (
            <circle cx="32" cy="32" r="10" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
          ) : BACKPACK_VARIANTS.has(v) ? (
            <g transform="translate(32, 33) scale(0.56) translate(-90, -128)">
              {renderBackItemBackSvg(v, c1, c2, uid)}
            </g>
          ) : v === 'fox_tail' ? (
            <g transform="translate(31, 33) scale(0.62) translate(-119, -130)">
              {renderBackItemBackSvg(v, c1, c2, uid)}
            </g>
          ) : (
            <g transform="translate(32, 32) scale(0.36) translate(-90, -128)">
              {renderBackItemBackSvg(v, c1, c2, uid)}
            </g>
          )
        )}

        {item.category === 'headAccessory' && (
          v === 'none' ? (
            <circle cx="32" cy="32" r="10" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
          ) : v === 'pixel_glasses' || v === 'heart_glasses' ? (
            <g transform="translate(32, 32) scale(0.72) translate(-90, -65)">
              {renderHeadAccessorySvg(v, c1, c2, 'front', uid)}
            </g>
          ) : v === 'headset' ? (
            <g transform="translate(32, 34) scale(0.46) translate(-90, -48)">
              {renderHeadAccessorySvg(v, c1, c2, 'front', uid)}
            </g>
          ) : v === 'wizard_hat' || v === 'pirate' ? (
            <g transform="translate(32, 36) scale(0.52) translate(-90, -22)">
              {renderHeadAccessorySvg(v, c1, c2, 'front', uid)}
            </g>
          ) : (
            <g transform="translate(32, 34) scale(0.58) translate(-90, -23)">
              {renderHeadAccessorySvg(v, c1, c2, 'front', uid)}
            </g>
          )
        )}

        {item.category === 'hairStyle' && (
          <g>
            <circle cx="32" cy="34" r="14" fill="#ffe0cc" stroke="#1e1b4b" strokeWidth="2" />
            {(v === 'twin' || v === 'ribbon_tails' || v === 'twin_braids') && (
              <>
                <path d="M18 26 Q8 36 12 48 Q20 46 20 34 Z" fill={c1} stroke={c2} strokeWidth="1.5" />
                <path d="M46 26 Q56 36 52 48 Q44 46 44 34 Z" fill={c1} stroke={c2} strokeWidth="1.5" />
              </>
            )}
            {(v === 'buns' || v === 'star_queen' || v === 'princess_half') && (
              <>
                <circle cx="17" cy="18" r="7" fill={c1} stroke={c2} strokeWidth="1.5" />
                <circle cx="47" cy="18" r="7" fill={c1} stroke={c2} strokeWidth="1.5" />
              </>
            )}
            {(v === 'long' || v === 'mermaid' || v === 'elf') && (
              <path d="M16 28 Q12 48 18 54 L46 54 Q52 48 48 28 Z" fill={c2} opacity="0.82" />
            )}
            {(v === 'braid' || v === 'ponytail' || v === 'side_tail') && (
              <path d="M44 24 Q58 32 50 50 Q42 46 42 32 Z" fill={c2} />
            )}
            {(v === 'curly' || v === 'drill_curls' || v === 'fluffy') && (
              <>
                <circle cx="15" cy="34" r="6" fill={c2} />
                <circle cx="49" cy="34" r="6" fill={c2} />
              </>
            )}
            {v === 'arina_bun' ? (
              <>
                <circle cx="32" cy="15" r="6.5" fill={c1} stroke={c2} strokeWidth="1.8" />
                <path d="M18 30 Q18 16 32 16 Q46 16 46 30 Q40 22 32 23 Q24 22 18 30 Z" fill={c1} stroke={c2} strokeWidth="1.6" />
                <path d="M18 28 Q14 36 18 44" fill="none" stroke={c1} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M46 28 Q50 36 46 44" fill="none" stroke={c1} strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : (
              <path d="M17 30 Q18 14 32 14 Q46 14 47 30 Q36 22 32 28 Q26 22 17 30 Z" fill={c1} stroke={c2} strokeWidth="1.6" />
            )}
            <path d="M24 20 Q32 16 40 20" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          </g>
        )}

        {item.category === 'hairColor' && (
          <g>
            <path
              d="M17 47 C13 27 24 13 36 15 C49 17 51 34 42 47 C36 39 26 40 17 47 Z"
              fill={`url(#${uid}_g1d)`}
              stroke={c2}
              strokeWidth="2.4"
            />
            <path d="M24 22 Q33 17 41 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <circle cx="41" cy="23" r="3" fill="#ffffff" opacity="0.65" />
          </g>
        )}

        {item.category === 'faceExpr' && (
          <g>
            <circle cx="32" cy="32" r="18" fill="#ffe0cc" stroke="#d6a58b" strokeWidth="1.8" />
            <ellipse cx="22" cy="35" rx="3.4" ry="2" fill="#fb7185" opacity="0.45" />
            <ellipse cx="42" cy="35" rx="3.4" ry="2" fill="#fb7185" opacity="0.45" />
            {v === 'heart_eyes' ? (
              <>
                <path d="M25 32 C20 28 20 24 23.5 24 C25 24 25 26 25 26 C25 26 25 24 26.5 24 C30 24 30 28 25 32 Z" fill="#e11d48" />
                <path d="M39 32 C34 28 34 24 37.5 24 C39 24 39 26 39 26 C39 26 39 24 40.5 24 C44 24 44 28 39 32 Z" fill="#e11d48" />
              </>
            ) : v === 'wink' || v === 'smirk' ? (
              <>
                <circle cx="25" cy="29" r="3.5" fill="#1e1b4b" />
                <circle cx="26.2" cy="27.6" r="1.2" fill="#fff" />
                <path d="M35 29 Q39 25 43 29" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : v === 'laugh' || v === 'excited' ? (
              <>
                <path d="M21 29 Q25 25 29 29" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M35 29 Q39 25 43 29" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : v === 'arina_smile' ? (
              <>
                <circle cx="25" cy="29" r="3.6" fill="#6f4e37" />
                <circle cx="25" cy="29" r="1.8" fill="#2e1f14" />
                <circle cx="26.2" cy="27.6" r="1.2" fill="#fff" />
                <circle cx="39" cy="29" r="3.6" fill="#6f4e37" />
                <circle cx="39" cy="29" r="1.8" fill="#2e1f14" />
                <circle cx="40.2" cy="27.6" r="1.2" fill="#fff" />
              </>
            ) : (
              <>
                <circle cx="25" cy="29" r="3.5" fill={c1} />
                <circle cx="26.2" cy="27.6" r="1.2" fill="#fff" />
                <circle cx="39" cy="29" r="3.5" fill={c2} />
                <circle cx="40.2" cy="27.6" r="1.2" fill="#fff" />
              </>
            )}
            <path d="M26 39 Q32 44 38 39" fill="none" stroke="#be185d" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {item.category === 'skinTone' && (
          <g>
            <rect x="16" y="14" width="32" height="36" rx="14" fill={`url(#${uid}_g1)`} stroke={c2} strokeWidth="2.6" />
            <ellipse cx="24" cy="36" rx="4" ry="2.2" fill="#fb7185" opacity="0.45" />
            <ellipse cx="40" cy="36" rx="4" ry="2.2" fill="#fb7185" opacity="0.45" />
            <circle cx="26" cy="29" r="2.2" fill="#1e1b4b" />
            <circle cx="38" cy="29" r="2.2" fill="#1e1b4b" />
            <path d="M28 38 Q32 41 36 38" fill="none" stroke="#831843" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};
