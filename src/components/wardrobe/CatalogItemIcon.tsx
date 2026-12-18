import React from 'react';
import type {CatalogItem} from '../../types/game';
import {PetSprite} from '../avatar/ArinaAvatar';

export const CatalogItemIcon: React.FC<{item: CatalogItem; className?: string}> = ({
  item,
  className = 'w-12 h-12',
}) => {
  if (item.category === 'pet') {
    return <PetSprite petId={item.id} className={className} />;
  }

  const [c1, c2] = item.previewColors;

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="14" fill="#13112c" stroke="#312e81" strokeWidth="2" />

      {item.category === 'outfit' && (
        <g>
          {item.id === 'outfit_star_dress' ? (
            <>
              <path d="M22 16 L42 16 L50 52 L14 52 Z" fill={c1} stroke="#fff" strokeWidth="1.5" />
              <circle cx="32" cy="38" r="4" fill="#fde047" />
              <circle cx="24" cy="44" r="2" fill="#fde047" />
              <circle cx="40" cy="44" r="2" fill="#fde047" />
            </>
          ) : item.id === 'outfit_diamond_armor' ? (
            <>
              <rect x="16" y="16" width="32" height="34" rx="5" fill={c1} stroke="#cffafe" strokeWidth="2" />
              <rect x="22" y="22" width="20" height="14" rx="3" fill={c2} />
              <rect x="16" y="40" width="32" height="6" fill="#083344" />
            </>
          ) : item.id === 'outfit_cat_hoodie' ? (
            <>
              <polygon points="18,22 22,12 28,20" fill={c1} />
              <polygon points="46,22 42,12 36,20" fill={c1} />
              <rect x="16" y="18" width="32" height="32" rx="10" fill={c1} stroke={c2} strokeWidth="2" />
              <circle cx="32" cy="34" r="6" fill="#fbcfe8" />
            </>
          ) : item.id === 'outfit_unicorn' ? (
            <>
              <rect x="16" y="16" width="32" height="34" rx="10" fill={c1} stroke={c2} strokeWidth="2" />
              <ellipse cx="32" cy="35" rx="10" ry="11" fill="#fde047" opacity="0.85" />
              <path d="M24 29 Q32 24 40 29" fill="none" stroke="#38bdf8" strokeWidth="3" />
            </>
          ) : item.id === 'outfit_gamer' ? (
            <>
              <rect x="15" y="16" width="34" height="34" rx="8" fill="#1e1b4b" stroke={c2} strokeWidth="2.5" />
              <rect x="29" y="16" width="6" height="34" fill={c1} />
              <circle cx="22" cy="28" r="3" fill="#22d3ee" />
            </>
          ) : (
            <>
              <rect x="16" y="16" width="32" height="34" rx="8" fill={c1} stroke={c2} strokeWidth="2" />
              <rect x="16" y="34" width="32" height="6" fill="#78350f" />
              <rect x="28" y="33" width="8" height="8" rx="2" fill="#fbbf24" />
            </>
          )}
        </g>
      )}

      {item.category === 'hairStyle' && (
        <g>
          <circle cx="32" cy="34" r="14" fill="#ffe0cc" stroke="#1e1b4b" strokeWidth="2" />
          {item.id === 'hair_twin' && (
            <>
              <path d="M18 26 Q8 36 12 48 Q20 46 20 34 Z" fill={c1} />
              <path d="M46 26 Q56 36 52 48 Q44 46 44 34 Z" fill={c1} />
            </>
          )}
          {item.id === 'hair_buns' && (
            <>
              <circle cx="17" cy="18" r="7" fill={c1} />
              <circle cx="47" cy="18" r="7" fill={c1} />
            </>
          )}
          {item.id === 'hair_long' && (
            <path d="M16 28 Q12 48 18 52 L46 52 Q52 48 48 28 Z" fill={c2} opacity="0.7" />
          )}
          <path d="M17 30 Q18 14 32 14 Q46 14 47 30 Q36 22 32 28 Q26 22 17 30 Z" fill={c1} />
        </g>
      )}

      {item.category === 'hairColor' && (
        <g>
          <path d="M18 46 C14 28 24 14 36 16 C48 18 50 34 42 46 C36 38 26 40 18 46 Z" fill={c1} stroke={c2} strokeWidth="2.5" />
          <circle cx="42" cy="22" r="4" fill="#fff" opacity="0.6" />
        </g>
      )}

      {item.category === 'headAccessory' && (
        <g>
          {item.id === 'head_crystal_crown' ? (
            <>
              <polygon points="14,44 20,20 28,36 32,14 36,36 44,20 50,44" fill={c1} stroke="#064e3b" strokeWidth="2" />
              <circle cx="32" cy="34" r="4" fill={c2} />
            </>
          ) : item.id === 'head_cat_ears' ? (
            <>
              <path d="M16 42 Q32 24 48 42" fill="none" stroke="#1e1b4b" strokeWidth="4" />
              <polygon points="16,36 18,16 30,30" fill={c1} stroke="#881337" strokeWidth="2" />
              <polygon points="48,36 46,16 34,30" fill={c1} stroke="#881337" strokeWidth="2" />
            </>
          ) : item.id === 'head_flower_wreath' ? (
            <>
              <circle cx="20" cy="36" r="6" fill={c1} />
              <circle cx="32" cy="26" r="6" fill="#fde047" />
              <circle cx="44" cy="36" r="6" fill="#38bdf8" />
              <circle cx="32" cy="40" r="5" fill={c2} />
            </>
          ) : item.id === 'head_pixel_glasses' ? (
            <>
              <rect x="12" y="24" width="17" height="14" rx="2" fill={c1} stroke={c2} strokeWidth="2.5" />
              <rect x="35" y="24" width="17" height="14" rx="2" fill={c1} stroke={c2} strokeWidth="2.5" />
              <rect x="29" y="28" width="6" height="4" fill={c2} />
            </>
          ) : (
            <circle cx="32" cy="32" r="10" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
          )}
        </g>
      )}

      {item.category === 'backItem' && (
        <g>
          {item.id === 'back_fairy_wings' ? (
            <>
              <path d="M31 32 C12 12 8 30 20 38 C12 46 22 54 31 40 Z" fill={c1} />
              <path d="M33 32 C52 12 56 30 44 38 C52 46 42 54 33 40 Z" fill={c2} />
            </>
          ) : item.id === 'back_pixel_wings' ? (
            <>
              <polygon points="30,30 10,16 14,36 22,48 30,42" fill={c1} />
              <polygon points="34,30 54,16 50,36 42,48 34,42" fill={c2} />
            </>
          ) : item.id === 'back_frog_bag' ? (
            <>
              <rect x="16" y="22" width="32" height="26" rx="8" fill={c1} stroke={c2} strokeWidth="2" />
              <circle cx="22" cy="20" r="5" fill={c1} />
              <circle cx="42" cy="20" r="5" fill={c1} />
              <circle cx="22" cy="20" r="2" fill="#0f172a" />
              <circle cx="42" cy="20" r="2" fill="#0f172a" />
            </>
          ) : item.id === 'back_night_cape' ? (
            <path d="M22 14 L14 50 Q32 56 50 50 L42 14 Z" fill={c1} stroke="#a78bfa" strokeWidth="2" />
          ) : (
            <circle cx="32" cy="32" r="10" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
          )}
        </g>
      )}

      {item.category === 'weapon' && (
        <g>
          {item.id === 'weapon_diamond_sword' ? (
            <g transform="rotate(35 32 32)">
              <rect x="29" y="42" width="6" height="12" fill="#78350f" />
              <rect x="22" y="38" width="20" height="5" fill={c2} />
              <polygon points="32,8 38,16 36,38 28,38 26,16" fill={c1} stroke="#cffafe" strokeWidth="1.5" />
            </g>
          ) : item.id === 'weapon_pickaxe' ? (
            <g transform="rotate(25 32 32)">
              <rect x="29" y="20" width="6" height="32" fill="#78350f" />
              <path d="M14 24 Q32 10 50 24 L45 30 Q32 20 19 30 Z" fill={c1} stroke={c2} strokeWidth="2" />
            </g>
          ) : item.id === 'weapon_lantern' ? (
            <g>
              <path d="M24 22 Q32 12 40 22" fill="none" stroke="#fb923c" strokeWidth="3" />
              <polygon points="22,22 42,22 46,48 18,48" fill={c2} stroke="#9a3412" strokeWidth="2.5" />
              <circle cx="32" cy="35" r="6" fill={c1} />
            </g>
          ) : (
            <g transform="rotate(25 32 32)">
              <rect x="29" y="24" width="6" height="28" rx="2" fill={c1} />
              <polygon points="32,8 36,16 44,17 38,22 39,30 32,26 25,30 26,22 20,17 28,16" fill={c2} />
            </g>
          )}
        </g>
      )}

      {item.category === 'faceExpr' && (
        <g>
          <circle cx="32" cy="32" r="18" fill="#ffe0cc" />
          <circle cx="25" cy="29" r="3.5" fill={item.id === 'face_starry' ? '#f59e0b' : '#1e1b4b'} />
          {item.id === 'face_wink' ? (
            <path d="M35 29 Q39 25 43 29" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            <circle cx="39" cy="29" r="3.5" fill={item.id === 'face_starry' ? '#f59e0b' : '#1e1b4b'} />
          )}
          <path d="M26 39 Q32 44 38 39" fill="none" stroke="#be185d" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {item.category === 'skinTone' && (
        <circle cx="32" cy="32" r="16" fill={c1} stroke={c2} strokeWidth="3" />
      )}
    </svg>
  );
};
