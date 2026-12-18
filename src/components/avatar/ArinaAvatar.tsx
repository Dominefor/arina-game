import React from 'react';
import type {AvatarConfig} from '../../types/game';

const SKIN_PALETTE: Record<string, {fill: string; shadow: string}> = {
  skin_fair: {fill: '#ffe0cc', shadow: '#f4bfa1'},
  skin_warm: {fill: '#f1c27d', shadow: '#d99b52'},
  skin_tan: {fill: '#c68642', shadow: '#9b6027'},
  skin_berry: {fill: '#fff0e6', shadow: '#e9c4b8'},
};

const HAIR_PALETTE: Record<string, {main: string; accent: string; dark: string}> = {
  hcol_chestnut: {main: '#7c3f23', accent: '#9c5635', dark: '#4b2312'},
  hcol_pink: {main: '#f472b6', accent: '#fbcfe8', dark: '#be185d'},
  hcol_lavender: {main: '#c084fc', accent: '#e9d5ff', dark: '#7e22ce'},
  hcol_sky: {main: '#38bdf8', accent: '#bae6fd', dark: '#0369a1'},
  hcol_gold: {main: '#fde047', accent: '#fef9c3', dark: '#ca8a04'},
  hcol_neon: {main: '#22d3ee', accent: '#f472b6', dark: '#7e22ce'},
};

export const PetSprite: React.FC<{petId: string; className?: string}> = ({petId, className = 'w-12 h-12'}) => {
  switch (petId) {
    case 'pet_cube_cat':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Cube cat ears */}
          <polygon points="14,22 20,8 28,20" fill="#f472b6" stroke="#831843" strokeWidth="2.5" />
          <polygon points="50,22 44,8 36,20" fill="#f472b6" stroke="#831843" strokeWidth="2.5" />
          {/* Tail */}
          <path d="M48 44 Q59 38 56 26" fill="none" stroke="#f9a8d4" strokeWidth="6" strokeLinecap="round" />
          {/* Cube body */}
          <rect x="14" y="18" width="36" height="34" rx="8" fill="#fbcfe8" stroke="#831843" strokeWidth="2.5" />
          <circle cx="24" cy="33" r="3.5" fill="#1e1b4b" />
          <circle cx="40" cy="33" r="3.5" fill="#1e1b4b" />
          <circle cx="25" cy="32" r="1.2" fill="#fff" />
          <circle cx="41" cy="32" r="1.2" fill="#fff" />
          <polygon points="30,38 34,38 32,41" fill="#ec4899" />
          <path d="M28 43 Q32 46 36 43" fill="none" stroke="#831843" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'pet_bee':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="24" cy="20" rx="10" ry="7" fill="#e0f2fe" opacity="0.9" stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="40" cy="20" rx="10" ry="7" fill="#e0f2fe" opacity="0.9" stroke="#38bdf8" strokeWidth="2" />
          <rect x="16" y="24" width="32" height="24" rx="12" fill="#fde047" stroke="#451a03" strokeWidth="2.5" />
          <rect x="27" y="24" width="6" height="24" fill="#451a03" />
          <rect x="37" y="25" width="5" height="22" fill="#451a03" />
          <circle cx="22" cy="34" r="3" fill="#1e1b4b" />
          <circle cx="23" cy="33" r="1" fill="#fff" />
          <circle cx="22" cy="39" r="2.2" fill="#fb7185" opacity="0.7" />
        </svg>
      );
    case 'pet_fire_fox':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Glowing tail */}
          <path d="M44 46 Q60 40 54 22 Q46 28 42 36 Z" fill="#fb923c" stroke="#9a3412" strokeWidth="2" />
          <circle cx="53" cy="25" r="4" fill="#fef08a" />
          <polygon points="15,24 19,9 28,20" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
          <polygon points="45,24 41,9 32,20" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
          <ellipse cx="30" cy="34" rx="16" ry="15" fill="#fb923c" stroke="#7c2d12" strokeWidth="2.5" />
          <ellipse cx="30" cy="39" rx="10" ry="8" fill="#ffedd5" />
          <circle cx="24" cy="32" r="3" fill="#1e1b4b" />
          <circle cx="36" cy="32" r="3" fill="#1e1b4b" />
          <circle cx="30" cy="37" r="2.2" fill="#1e1b4b" />
        </svg>
      );
    case 'pet_dragon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="14,32 4,20 18,24" fill="#a78bfa" stroke="#312e81" strokeWidth="2" />
          <polygon points="50,32 60,20 46,24" fill="#a78bfa" stroke="#312e81" strokeWidth="2" />
          <polygon points="22,18 20,7 28,15" fill="#fde047" />
          <polygon points="42,18 44,7 36,15" fill="#fde047" />
          <rect x="16" y="16" width="32" height="34" rx="13" fill="#34d399" stroke="#064e3b" strokeWidth="2.5" />
          <ellipse cx="32" cy="40" rx="10" ry="8" fill="#a7f3d0" />
          <circle cx="25" cy="29" r="3.2" fill="#1e1b4b" />
          <circle cx="39" cy="29" r="3.2" fill="#1e1b4b" />
          <circle cx="26" cy="28" r="1.2" fill="#fef08a" />
          <circle cx="40" cy="28" r="1.2" fill="#fef08a" />
          <path d="M27 36 Q32 39 37 36" fill="none" stroke="#064e3b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'pet_fawn':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="17" cy="20" rx="6" ry="4" transform="rotate(-25 17 20)" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <ellipse cx="47" cy="20" rx="6" ry="4" transform="rotate(25 47 20)" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <rect x="17" y="18" width="30" height="30" rx="13" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
          <ellipse cx="32" cy="37" rx="10" ry="8" fill="#fef3c7" />
          <circle cx="25" cy="30" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="30" r="3" fill="#1e1b4b" />
          <circle cx="26" cy="29" r="1" fill="#fff" />
          <circle cx="40" cy="29" r="1" fill="#fff" />
          <circle cx="32" cy="36" r="2.5" fill="#78350f" />
          <circle cx="24" cy="22" r="2" fill="#fef3c7" />
          <circle cx="39" cy="21" r="1.8" fill="#fef3c7" />
        </svg>
      );
  }
};

export interface ArinaAvatarProps {
  avatar: AvatarConfig;
  className?: string;
  showPet?: boolean;
  animated?: boolean;
}

export const ArinaAvatar: React.FC<ArinaAvatarProps> = ({
  avatar,
  className = 'w-40 h-44',
  showPet = true,
  animated = true,
}) => {
  const skin = SKIN_PALETTE[avatar.skinTone] || SKIN_PALETTE.skin_fair;
  const hair = HAIR_PALETTE[avatar.hairColor] || HAIR_PALETTE.hcol_pink;

  return (
    <div className={`relative inline-flex items-end justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 180 200"
        className={`w-full h-full overflow-visible ${animated ? 'animate-breathe' : ''}`}
        aria-label="Персонаж Арина"
      >
        {/* Soft ground shadow */}
        <ellipse cx="90" cy="186" rx="42" ry="9" fill="#09071a" opacity="0.55" />

        {/* Back layer: Wings / Cape / Backpack */}
        {avatar.backItem === 'back_fairy_wings' && (
          <g opacity="0.9">
            <path d="M72 106 C30 70 18 108 42 126 C26 142 46 164 74 134 Z" fill="#f0abfc" stroke="#a21caf" strokeWidth="2.5" />
            <path d="M108 106 C150 70 162 108 138 126 C154 142 134 164 106 134 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
          </g>
        )}
        {avatar.backItem === 'back_pixel_wings' && (
          <g>
            <polygon points="72,110 22,82 28,118 46,120 34,144 72,134" fill="#22d3ee" stroke="#1e1b4b" strokeWidth="3" />
            <polygon points="108,110 158,82 152,118 134,120 146,144 108,134" fill="#c084fc" stroke="#1e1b4b" strokeWidth="3" />
          </g>
        )}
        {avatar.backItem === 'back_night_cape' && (
          <path d="M56 104 L38 174 Q90 184 142 174 L124 104 Z" fill="#312e81" stroke="#1e1b4b" strokeWidth="3" />
        )}
        {avatar.backItem === 'back_frog_bag' && (
          <g>
            <rect x="52" y="102" width="76" height="44" rx="14" fill="#4ade80" stroke="#14532d" strokeWidth="3" />
            <circle cx="62" cy="100" r="8" fill="#4ade80" stroke="#14532d" strokeWidth="2.5" />
            <circle cx="118" cy="100" r="8" fill="#4ade80" stroke="#14532d" strokeWidth="2.5" />
          </g>
        )}

        {/* Back Hair Layer */}
        {avatar.hairStyle === 'hair_long' && (
          <path d="M44 58 Q36 112 46 132 L134 132 Q144 112 136 58 Z" fill={hair.dark} />
        )}
        {avatar.hairStyle === 'hair_twin' && (
          <g>
            <path d="M48 56 Q22 72 28 114 Q42 114 48 88 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            <path d="M132 56 Q158 72 152 114 Q138 114 132 88 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
          </g>
        )}
        {avatar.hairStyle === 'hair_buns' && (
          <g>
            <circle cx="48" cy="36" r="17" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            <circle cx="132" cy="36" r="17" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
          </g>
        )}

        {/* Legs & Boots */}
        <rect x="68" y="148" width="16" height="32" rx="6" fill={skin.shadow} />
        <rect x="96" y="148" width="16" height="32" rx="6" fill={skin.shadow} />
        <rect x="65" y="166" width="21" height="16" rx="7" fill="#312e81" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="94" y="166" width="21" height="16" rx="7" fill="#312e81" stroke="#0f172a" strokeWidth="2.5" />

        {/* Torso / Outfit */}
        {avatar.outfit === 'outfit_star_dress' ? (
          <g>
            <path d="M62 104 L118 104 L132 158 Q90 168 48 158 Z" fill="#6366f1" stroke="#1e1b4b" strokeWidth="3" />
            <path d="M68 104 L112 104 L116 124 L64 124 Z" fill="#818cf8" />
            <circle cx="90" cy="142" r="5" fill="#fde047" />
            <circle cx="72" cy="148" r="3" fill="#fde047" />
            <circle cx="108" cy="148" r="3" fill="#fde047" />
          </g>
        ) : avatar.outfit === 'outfit_diamond_armor' ? (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="10" fill="#22d3ee" stroke="#083344" strokeWidth="3" />
            <rect x="70" y="112" width="40" height="22" rx="4" fill="#06b6d4" stroke="#cffafe" strokeWidth="2" />
            <rect x="62" y="142" width="56" height="10" fill="#0e7490" />
          </g>
        ) : avatar.outfit === 'outfit_cat_hoodie' ? (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="16" fill="#f472b6" stroke="#831843" strokeWidth="3" />
            <circle cx="90" cy="128" r="9" fill="#fbcfe8" />
            <circle cx="84" cy="120" r="3" fill="#fbcfe8" />
            <circle cx="90" cy="117" r="3" fill="#fbcfe8" />
            <circle cx="96" cy="120" r="3" fill="#fbcfe8" />
          </g>
        ) : avatar.outfit === 'outfit_unicorn' ? (
          <g>
            <rect x="58" y="102" width="64" height="54" rx="16" fill="#e9d5ff" stroke="#6b21a8" strokeWidth="3" />
            <ellipse cx="90" cy="130" rx="16" ry="18" fill="#fbcfe8" />
            <path d="M74 120 Q90 112 106 120" fill="none" stroke="#38bdf8" strokeWidth="3" />
            <path d="M74 126 Q90 118 106 126" fill="none" stroke="#fde047" strokeWidth="3" />
          </g>
        ) : avatar.outfit === 'outfit_gamer' ? (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="12" fill="#1e1b4b" stroke="#06b6d4" strokeWidth="3" />
            <rect x="85" y="104" width="10" height="50" fill="#ec4899" />
            <circle cx="72" cy="120" r="5" fill="#22d3ee" />
          </g>
        ) : (
          // Default ranger outfit
          <g>
            <rect x="60" y="102" width="60" height="52" rx="12" fill="#10b981" stroke="#064e3b" strokeWidth="3" />
            <rect x="60" y="134" width="60" height="8" fill="#78350f" />
            <rect x="84" y="132" width="12" height="12" rx="2" fill="#fbbf24" />
          </g>
        )}

        {/* Left & Right Arms */}
        <rect x="44" y="106" width="16" height="36" rx="8" fill={skin.fill} stroke="#1e1b4b" strokeWidth="2.5" />
        <rect x="120" y="106" width="16" height="36" rx="8" fill={skin.fill} stroke="#1e1b4b" strokeWidth="2.5" />

        {/* Weapon / Tool in Right Hand */}
        {avatar.weapon === 'weapon_diamond_sword' && (
          <g transform="translate(132, 74) rotate(18)">
            <rect x="4" y="42" width="8" height="16" rx="2" fill="#78350f" stroke="#1e1b4b" strokeWidth="2" />
            <rect x="-4" y="38" width="24" height="7" rx="2" fill="#0e7490" stroke="#1e1b4b" strokeWidth="2" />
            <polygon points="8,0 16,10 14,38 2,38 0,10" fill="#22d3ee" stroke="#083344" strokeWidth="2.5" />
            <line x1="8" y1="8" x2="8" y2="34" stroke="#cffafe" strokeWidth="2" />
          </g>
        )}
        {avatar.weapon === 'weapon_pickaxe' && (
          <g transform="translate(130, 80) rotate(22)">
            <rect x="6" y="16" width="7" height="44" rx="2" fill="#78350f" stroke="#1e1b4b" strokeWidth="2" />
            <path d="M-10 18 Q10 4 28 18 L22 25 Q10 15 -4 25 Z" fill="#a78bfa" stroke="#312e81" strokeWidth="2.5" />
          </g>
        )}
        {avatar.weapon === 'weapon_lantern' && (
          <g transform="translate(128, 108)">
            <path d="M4 12 L16 12 L18 28 L2 28 Z" fill="#fde047" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="10" cy="20" r="14" fill="#fb923c" opacity="0.28" />
            <path d="M5 12 Q10 4 15 12" fill="none" stroke="#92400e" strokeWidth="2.5" />
          </g>
        )}
        {avatar.weapon === 'weapon_wand' && (
          <g transform="translate(130, 82) rotate(20)">
            <rect x="6" y="18" width="6" height="42" rx="3" fill="#f472b6" stroke="#831843" strokeWidth="2" />
            <polygon
              points="9,0 12,8 20,9 14,14 15,22 9,18 3,22 4,14 -2,9 6,8"
              fill="#fde047"
              stroke="#b45309"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Chibi Roblox-inspired Head */}
        <rect
          x="52"
          y="34"
          width="76"
          height="68"
          rx="28"
          fill={skin.fill}
          stroke="#1e1b4b"
          strokeWidth="3"
        />

        {/* Rosy cheeks */}
        <ellipse cx="66" cy="76" rx="6" ry="3.5" fill="#fb7185" opacity="0.45" />
        <ellipse cx="114" cy="76" rx="6" ry="3.5" fill="#fb7185" opacity="0.45" />

        {/* Facial Expression */}
        {avatar.faceExpr === 'face_starry' ? (
          <g>
            <circle cx="74" cy="66" r="7" fill="#1e1b4b" />
            <circle cx="106" cy="66" r="7" fill="#1e1b4b" />
            <polygon points="74,60 76,65 81,66 76,67 74,72 72,67 67,66 72,65" fill="#fef08a" />
            <polygon points="106,60 108,65 113,66 108,67 106,72 104,67 99,66 104,65" fill="#fef08a" />
            <path d="M82 82 Q90 88 98 82" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        ) : avatar.faceExpr === 'face_brave' ? (
          <g>
            <line x1="65" y1="56" x2="80" y2="60" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <line x1="115" y1="56" x2="100" y2="60" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="74" cy="67" r="6" fill="#1e1b4b" />
            <circle cx="106" cy="67" r="6" fill="#1e1b4b" />
            <circle cx="76" cy="65" r="2" fill="#fff" />
            <circle cx="108" cy="65" r="2" fill="#fff" />
            <path d="M83 82 Q90 86 98 80" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        ) : avatar.faceExpr === 'face_wink' ? (
          <g>
            <circle cx="74" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="76" cy="64" r="2.2" fill="#fff" />
            <path d="M99 66 Q106 60 113 66" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M83 81 Q90 88 98 81" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        ) : (
          // Default smile
          <g>
            <circle cx="74" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="106" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="76" cy="64" r="2.2" fill="#fff" />
            <circle cx="108" cy="64" r="2.2" fill="#fff" />
            <path d="M83 82 Q90 88 97 82" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}

        {/* Front Hair / Bangs */}
        <path
          d="M50 56 Q52 26 90 26 Q128 26 130 56 Q116 42 98 52 Q84 40 72 52 Q58 42 50 56 Z"
          fill={hair.main}
          stroke={hair.dark}
          strokeWidth="2.5"
        />
        <path d="M72 34 Q90 29 108 34" fill="none" stroke={hair.accent} strokeWidth="4" strokeLinecap="round" opacity="0.65" />

        {/* Head Accessories */}
        {avatar.headAccessory === 'head_cat_ears' && (
          <g>
            <polygon points="54,38 58,14 74,30" fill="#fb7185" stroke="#881337" strokeWidth="2.5" />
            <polygon points="126,38 122,14 106,30" fill="#fb7185" stroke="#881337" strokeWidth="2.5" />
          </g>
        )}
        {avatar.headAccessory === 'head_crystal_crown' && (
          <g>
            <polygon points="62,33 70,12 82,28 90,7 98,28 110,12 118,33" fill="#34d399" stroke="#064e3b" strokeWidth="2.5" />
            <circle cx="90" cy="24" r="4" fill="#fde047" />
          </g>
        )}
        {avatar.headAccessory === 'head_flower_wreath' && (
          <g>
            <circle cx="66" cy="33" r="6" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
            <circle cx="82" cy="29" r="6" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
            <circle cx="98" cy="29" r="6" fill="#38bdf8" stroke="#075985" strokeWidth="1.5" />
            <circle cx="114" cy="33" r="6" fill="#f472b6" stroke="#831843" strokeWidth="1.5" />
          </g>
        )}
        {avatar.headAccessory === 'head_pixel_glasses' && (
          <g>
            <rect x="61" y="59" width="24" height="14" rx="2" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.5" />
            <rect x="95" y="59" width="24" height="14" rx="2" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.5" />
            <rect x="85" y="63" width="10" height="4" fill="#22d3ee" />
            <line x1="65" y1="63" x2="72" y2="63" stroke="#fff" strokeWidth="2" />
            <line x1="99" y1="63" x2="106" y2="63" stroke="#fff" strokeWidth="2" />
          </g>
        )}
      </svg>

      {showPet && (
        <div className="absolute -left-3 bottom-1 w-12 h-12 animate-float-slow pointer-events-none">
          <PetSprite petId={avatar.pet} className="w-full h-full drop-shadow-lg" />
        </div>
      )}
    </div>
  );
};
