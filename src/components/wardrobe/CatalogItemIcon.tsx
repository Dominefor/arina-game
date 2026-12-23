import React from 'react';
import type {CatalogItem} from '../../types/game';
import {PetSprite} from '../avatar/PetSprite';

export const CatalogItemIcon: React.FC<{item: CatalogItem; className?: string}> = ({
  item,
  className = 'w-12 h-12',
}) => {
  if (item.category === 'pet') {
    return <PetSprite petId={item.id} className={className} />;
  }

  const [c1, c2] = item.previewColors;
  const v = item.variant || '';

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="14" fill="#13112c" stroke="#312e81" strokeWidth="2" />

      {item.category === 'outfit' && (
        <g>
          {['star_dress', 'fairy_gown', 'ice_queen', 'dawn', 'strawberry'].includes(v) ? (
            <>
              <path d="M22 16 L42 16 L50 52 L14 52 Z" fill={c1} stroke={c2} strokeWidth="2" />
              <circle cx="32" cy="38" r="4" fill="#fde047" />
              <circle cx="24" cy="45" r="2.2" fill="#fde047" />
              <circle cx="40" cy="45" r="2.2" fill="#fde047" />
            </>
          ) : ['diamond_armor', 'knight', 'astro'].includes(v) ? (
            <>
              <rect x="16" y="16" width="32" height="34" rx="6" fill={c1} stroke={c2} strokeWidth="2.2" />
              <rect x="22" y="22" width="20" height="14" rx="3" fill={c2} opacity="0.85" />
              <rect x="16" y="40" width="32" height="6" fill="#083344" />
            </>
          ) : v === 'cat_hoodie' ? (
            <>
              <polygon points="18,22 22,12 28,20" fill={c1} />
              <polygon points="46,22 42,12 36,20" fill={c1} />
              <rect x="16" y="18" width="32" height="32" rx="10" fill={c1} stroke={c2} strokeWidth="2" />
              <circle cx="32" cy="34" r="6" fill="#fbcfe8" />
            </>
          ) : v === 'unicorn' ? (
            <>
              <rect x="16" y="16" width="32" height="34" rx="10" fill={c1} stroke={c2} strokeWidth="2" />
              <ellipse cx="32" cy="35" rx="10" ry="11" fill="#fde047" opacity="0.85" />
              <path d="M24 29 Q32 24 40 29" fill="none" stroke="#38bdf8" strokeWidth="3" />
            </>
          ) : v === 'gamer' || v === 'cyber' ? (
            <>
              <rect x="15" y="16" width="34" height="34" rx="8" fill="#1e1b4b" stroke={c2} strokeWidth="2.5" />
              <rect x="29" y="16" width="6" height="34" fill={c1} />
              <circle cx="22" cy="28" r="3" fill={c2} />
            </>
          ) : v === 'bee_sweater' ? (
            <>
              <rect x="16" y="16" width="32" height="34" rx="8" fill={c1} stroke={c2} strokeWidth="2" />
              <rect x="16" y="26" width="32" height="5" fill={c2} />
              <rect x="16" y="36" width="32" height="5" fill={c2} />
            </>
          ) : v === 'sailor' || v === 'cherry' ? (
            <>
              <rect x="16" y="16" width="32" height="34" rx="6" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
              <polygon points="18,16 46,16 32,32" fill={c1} />
              <circle cx="32" cy="31" r="3.5" fill="#fb7185" />
            </>
          ) : v === 'arina_classic' ? (
            <>
              {/* White short-sleeve tee */}
              <path d="M18 14 L46 14 L48 31 L16 31 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
              <line x1="25" y1="22" x2="39" y2="22" stroke="#f472b6" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
              {/* Loose light-grey wide-leg joggers */}
              <path d="M18 33 L46 33 L49 52 L34 52 L32 42 L30 52 L15 52 Z" fill="#cfd4dc" stroke="#64748b" strokeWidth="1.8" strokeLinejoin="round" />
              <line x1="32" y1="34" x2="30" y2="41" stroke="#f8fafc" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="32" y1="34" x2="34" y2="41" stroke="#f8fafc" strokeWidth="1.5" strokeLinecap="round" />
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
          {(v === 'twin' || v === 'ribbon_tails' || v === 'twin_braids') && (
            <>
              <path d="M18 26 Q8 36 12 48 Q20 46 20 34 Z" fill={c1} />
              <path d="M46 26 Q56 36 52 48 Q44 46 44 34 Z" fill={c1} />
            </>
          )}
          {(v === 'buns' || v === 'star_queen' || v === 'princess_half') && (
            <>
              <circle cx="17" cy="18" r="7" fill={c1} />
              <circle cx="47" cy="18" r="7" fill={c1} />
            </>
          )}
          {(v === 'long' || v === 'mermaid' || v === 'elf') && (
            <path d="M16 28 Q12 48 18 54 L46 54 Q52 48 48 28 Z" fill={c2} opacity="0.75" />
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
            <path d="M17 30 Q18 14 32 14 Q46 14 47 30 Q36 22 32 28 Q26 22 17 30 Z" fill={c1} />
          )}
        </g>
      )}

      {item.category === 'hairColor' && (
        <g>
          <path
            d="M18 46 C14 28 24 14 36 16 C48 18 50 34 42 46 C36 38 26 40 18 46 Z"
            fill={c1}
            stroke={c2}
            strokeWidth="2.5"
          />
          <circle cx="41" cy="22" r="4" fill="#fff" opacity="0.65" />
          <circle cx="24" cy="28" r="2.2" fill={c2} opacity="0.8" />
        </g>
      )}

      {item.category === 'headAccessory' && (
        <g>
          {v === 'none' ? (
            <circle cx="32" cy="32" r="10" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
          ) : v === 'new_year_crown' ? (
            <>
              <path d="M12 44 Q32 22 52 44" fill="none" stroke="#e0f2fe" strokeWidth="4" strokeLinecap="round" />
              <g transform="translate(32, 22)">
                <line x1="0" y1="-10" x2="0" y2="10" stroke="#f0f9ff" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="-8.5" y1="-5" x2="8.5" y2="5" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
                <line x1="-8.5" y1="5" x2="8.5" y2="-5" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
                <circle cx="0" cy="0" r="3" fill="#fde047" />
              </g>
              <circle cx="19" cy="34" r="2.8" fill="#fb7185" />
              <circle cx="45" cy="34" r="2.8" fill="#fde047" />
              <circle cx="25" cy="29" r="2" fill="#34d399" />
              <circle cx="39" cy="29" r="2" fill="#38bdf8" />
            </>
          ) : ['crystal_crown', 'snow_crown', 'star_tiara'].includes(v) ? (
            <>
              <polygon points="14,44 20,20 28,36 32,14 36,36 44,20 50,44" fill={c1} stroke="#0f172a" strokeWidth="2" />
              <circle cx="32" cy="34" r="4" fill={c2} />
            </>
          ) : v === 'cat_ears' || v === 'fox_ears' ? (
            <>
              <path d="M16 42 Q32 24 48 42" fill="none" stroke="#1e1b4b" strokeWidth="4" />
              <polygon points="16,36 18,16 30,30" fill={c1} stroke="#451a03" strokeWidth="2" />
              <polygon points="48,36 46,16 34,30" fill={c1} stroke="#451a03" strokeWidth="2" />
            </>
          ) : v === 'bunny_ears' ? (
            <>
              <ellipse cx="24" cy="28" rx="6" ry="16" fill={c1} stroke={c2} strokeWidth="2" />
              <ellipse cx="40" cy="28" rx="6" ry="16" fill={c1} stroke={c2} strokeWidth="2" />
            </>
          ) : v === 'flower_wreath' ? (
            <>
              <circle cx="20" cy="36" r="6" fill={c1} />
              <circle cx="32" cy="26" r="6" fill="#fde047" />
              <circle cx="44" cy="36" r="6" fill="#38bdf8" />
              <circle cx="32" cy="40" r="5" fill={c2} />
            </>
          ) : v === 'pixel_glasses' || v === 'heart_glasses' ? (
            <>
              <rect x="12" y="24" width="17" height="14" rx={v === 'heart_glasses' ? '7' : '2'} fill={c1} stroke={c2} strokeWidth="2.5" />
              <rect x="35" y="24" width="17" height="14" rx={v === 'heart_glasses' ? '7' : '2'} fill={c1} stroke={c2} strokeWidth="2.5" />
              <rect x="29" y="28" width="6" height="4" fill={c2} />
            </>
          ) : v === 'wizard_hat' || v === 'pirate' ? (
            <>
              <ellipse cx="32" cy="44" rx="22" ry="5" fill={c1} stroke="#0f172a" strokeWidth="2" />
              <polygon points="18,42 32,12 46,42" fill={c1} stroke="#0f172a" strokeWidth="2" />
              <circle cx="32" cy="31" r="4" fill={c2} />
            </>
          ) : v === 'halo' ? (
            <ellipse cx="32" cy="32" rx="18" ry="8" fill="none" stroke={c1} strokeWidth="5" />
          ) : v === 'mushroom' ? (
            <>
              <path d="M12 40 C14 14 50 14 52 40 Z" fill={c1} stroke="#7f1d1d" strokeWidth="2" />
              <circle cx="24" cy="28" r="4" fill={c2} />
              <circle cx="38" cy="24" r="5" fill={c2} />
            </>
          ) : v === 'sprout' ? (
            <>
              <path d="M32 48 Q32 28 42 20" fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="40" cy="22" rx="9" ry="5" transform="rotate(-25 40 22)" fill={c1} />
            </>
          ) : (
            <>
              <rect x="16" y="20" width="32" height="24" rx="12" fill={c1} stroke={c2} strokeWidth="2.5" />
              <circle cx="24" cy="26" r="4" fill={c2} />
              <circle cx="40" cy="26" r="4" fill={c2} />
            </>
          )}
        </g>
      )}

      {item.category === 'backItem' && (
        <g>
          {v === 'none' ? (
            <circle cx="32" cy="32" r="10" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
          ) : ['fairy_wings', 'bee_wings', 'butterfly', 'angel', 'ice_wings'].includes(v) ? (
            <>
              <path d="M31 32 C12 12 8 30 20 38 C12 46 22 54 31 40 Z" fill={c1} />
              <path d="M33 32 C52 12 56 30 44 38 C52 46 42 54 33 40 Z" fill={c2} />
            </>
          ) : ['pixel_wings', 'dragon', 'bat'].includes(v) ? (
            <>
              <polygon points="30,30 10,16 14,36 22,48 30,42" fill={c1} />
              <polygon points="34,30 54,16 50,36 42,48 34,42" fill={c2} />
            </>
          ) : ['frog_bag', 'cat_pack', 'panda_pack'].includes(v) ? (
            <>
              <rect x="16" y="22" width="32" height="26" rx="8" fill={c1} stroke={c2} strokeWidth="2" />
              <circle cx="22" cy="20" r="5" fill={c1} />
              <circle cx="42" cy="20" r="5" fill={c1} />
            </>
          ) : v === 'sun_halo' ? (
            <circle cx="32" cy="32" r="16" fill="none" stroke={c1} strokeWidth="5" strokeDasharray="6 4" />
          ) : v === 'jetpack' ? (
            <>
              <rect x="18" y="16" width="11" height="28" rx="4" fill={c1} />
              <rect x="35" y="16" width="11" height="28" rx="4" fill={c1} />
              <polygon points="20,44 27,44 23,54" fill={c2} />
              <polygon points="37,44 44,44 41,54" fill={c2} />
            </>
          ) : (
            <path d="M22 14 L14 50 Q32 56 50 50 L42 14 Z" fill={c1} stroke={c2} strokeWidth="2" />
          )}
        </g>
      )}

      {item.category === 'weapon' && (
        <g>
          {['diamond_sword', 'ruby_sword', 'dawn_blade'].includes(v) ? (
            <g transform="rotate(35 32 32)">
              <rect x="29" y="42" width="6" height="12" fill="#78350f" />
              <rect x="22" y="38" width="20" height="5" fill={c2} />
              <polygon points="32,8 38,16 36,38 28,38 26,16" fill={c1} stroke="#ffffff" strokeWidth="1.5" />
            </g>
          ) : v === 'pickaxe' || v === 'emerald_axe' ? (
            <g transform="rotate(25 32 32)">
              <rect x="29" y="20" width="6" height="32" fill="#78350f" />
              <path d="M14 24 Q32 10 50 24 L45 30 Q32 20 19 30 Z" fill={c1} stroke={c2} strokeWidth="2" />
            </g>
          ) : v === 'lantern' || v === 'torch' ? (
            <g>
              <path d="M24 22 Q32 12 40 22" fill="none" stroke="#fb923c" strokeWidth="3" />
              <polygon points="22,22 42,22 46,48 18,48" fill={c2} stroke="#9a3412" strokeWidth="2.5" />
              <circle cx="32" cy="35" r="6" fill={c1} />
            </g>
          ) : v === 'book' ? (
            <>
              <rect x="18" y="14" width="28" height="36" rx="4" fill={c1} stroke={c2} strokeWidth="2" />
              <circle cx="32" cy="32" r="5" fill={c2} />
            </>
          ) : v === 'compass' ? (
            <>
              <circle cx="32" cy="32" r="16" fill={c1} stroke={c2} strokeWidth="3" />
              <polygon points="32,20 36,32 32,44 28,32" fill="#ef4444" />
            </>
          ) : v === 'bow' ? (
            <>
              <path d="M24 14 Q46 32 24 50" fill="none" stroke={c1} strokeWidth="4" strokeLinecap="round" />
              <line x1="24" y1="14" x2="24" y2="50" stroke="#fff" strokeWidth="1.5" />
              <line x1="16" y1="32" x2="46" y2="32" stroke={c2} strokeWidth="2.5" />
            </>
          ) : v === 'bard_guitar' ? (
            <g transform="rotate(28 32 32)">
              <rect x="29.5" y="10" width="5" height="22" rx="1.8" fill="#451a03" />
              <rect x="27.5" y="7" width="9" height="6" rx="2" fill={c2} stroke="#1e1b4b" strokeWidth="1.5" />
              <ellipse cx="32" cy="34" rx="9" ry="7.5" fill={c1} stroke="#451a03" strokeWidth="2" />
              <ellipse cx="32" cy="44" rx="11.5" ry="9" fill={c1} stroke="#451a03" strokeWidth="2" />
              <circle cx="32" cy="39" r="3.8" fill="#312e81" stroke="#fde047" strokeWidth="1.2" />
              <polygon
                points="32,36 32.9,38.1 35.1,38.3 33.4,39.8 33.9,41.9 32,40.7 30.1,41.9 30.6,39.8 28.9,38.3 31.1,38.1"
                fill="#fef08a"
              />
              <line x1="30.5" y1="11" x2="30.5" y2="48" stroke="#fff7ed" strokeWidth="1" opacity="0.9" />
              <line x1="33.5" y1="11" x2="33.5" y2="48" stroke="#fff7ed" strokeWidth="1" opacity="0.9" />
            </g>
          ) : (
            <g transform="rotate(25 32 32)">
              <rect x="29" y="24" width="6" height="28" rx="2" fill={c1} />
              <polygon
                points="32,8 36,16 44,17 38,22 39,30 32,26 25,30 26,22 20,17 28,16"
                fill={c2}
              />
            </g>
          )}
        </g>
      )}

      {item.category === 'faceExpr' && (
        <g>
          <circle cx="32" cy="32" r="18" fill="#ffe0cc" />
          {v === 'heart_eyes' ? (
            <>
              <circle cx="25" cy="29" r="3.8" fill="#e11d48" />
              <circle cx="39" cy="29" r="3.8" fill="#e11d48" />
            </>
          ) : v === 'wink' || v === 'smirk' ? (
            <>
              <circle cx="25" cy="29" r="3.5" fill="#1e1b4b" />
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
              <circle cx="39" cy="29" r="3.5" fill={c2} />
            </>
          )}
          <path d="M26 39 Q32 44 38 39" fill="none" stroke="#be185d" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {item.category === 'skinTone' && (
        <g>
          <rect x="16" y="14" width="32" height="36" rx="14" fill={c1} stroke={c2} strokeWidth="3" />
          <ellipse cx="24" cy="36" rx="4" ry="2.2" fill="#fb7185" opacity="0.45" />
          <ellipse cx="40" cy="36" rx="4" ry="2.2" fill="#fb7185" opacity="0.45" />
          <circle cx="26" cy="29" r="2.2" fill="#1e1b4b" />
          <circle cx="38" cy="29" r="2.2" fill="#1e1b4b" />
          <path d="M28 38 Q32 41 36 38" fill="none" stroke="#831843" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
