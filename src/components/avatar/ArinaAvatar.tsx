import React from 'react';
import {getItemById} from '../../data/wardrobeCatalog';
import type {AvatarConfig} from '../../types/game';
import {PetSprite} from './PetSprite';

export {PetSprite} from './PetSprite';

export interface ArinaAvatarProps {
  avatar: AvatarConfig;
  className?: string;
  showPet?: boolean;
  animated?: boolean;
  view?: 'front' | 'back';
}

export const ArinaAvatar: React.FC<ArinaAvatarProps> = ({
  avatar,
  className = 'w-40 h-44',
  showPet = true,
  animated = true,
  view = 'front',
}) => {
  const skinItem = getItemById(avatar.skinTone);
  const skin = {
    fill: skinItem?.previewColors[0] || '#ffe0cc',
    shadow: skinItem?.previewColors[1] || '#f4bfa1',
  };

  const hairColorItem = getItemById(avatar.hairColor);
  const hair = {
    main: hairColorItem?.previewColors[0] || '#f472b6',
    dark: hairColorItem?.previewColors[1] || '#be185d',
    accent: hairColorItem?.id === 'color_light_blonde' ? '#ebd3a8' : '#ffffff',
  };

  const faceVar = getItemById(avatar.faceExpr)?.variant || 'smile';
  const hairVar = getItemById(avatar.hairStyle)?.variant || 'long';
  const outfitItem = getItemById(avatar.outfit);
  const outfitVar = outfitItem?.variant || 'ranger';
  const [oc1, oc2] = outfitItem?.previewColors || ['#10b981', '#065f46'];

  const backItem = getItemById(avatar.backItem);
  const backVar = backItem?.variant || 'none';
  const [bc1, bc2] = backItem?.previewColors || ['#f0abfc', '#38bdf8'];

  const headItem = getItemById(avatar.headAccessory);
  const headVar = headItem?.variant || 'none';
  const [hc1, hc2] = headItem?.previewColors || ['#fb7185', '#f43f5e'];

  const weaponItem = getItemById(avatar.weapon);
  const weaponVar = weaponItem?.variant || 'wand';
  const [wc1, wc2] = weaponItem?.previewColors || ['#f472b6', '#fde047'];

  const renderBackItem = () => {
    switch (backVar) {
      case 'none':
        return null;
      case 'fairy_wings':
      case 'bee_wings':
        return (
          <g opacity="0.9">
            <path d="M72 106 C30 70 18 108 42 126 C26 142 46 164 74 134 Z" fill={bc1} stroke={bc2} strokeWidth="2.5" />
            <path d="M108 106 C150 70 162 108 138 126 C154 142 134 164 106 134 Z" fill={bc2} stroke={bc1} strokeWidth="2.5" />
          </g>
        );
      case 'pixel_wings':
        return (
          <g>
            <polygon points="72,110 22,82 28,118 46,120 34,144 72,134" fill={bc1} stroke="#1e1b4b" strokeWidth="3" />
            <polygon points="108,110 158,82 152,118 134,120 146,144 108,134" fill={bc2} stroke="#1e1b4b" strokeWidth="3" />
          </g>
        );
      case 'butterfly':
        return (
          <g opacity="0.95">
            <ellipse cx="44" cy="110" rx="26" ry="20" fill={bc1} stroke="#451a03" strokeWidth="2.5" />
            <ellipse cx="136" cy="110" rx="26" ry="20" fill={bc1} stroke="#451a03" strokeWidth="2.5" />
            <ellipse cx="52" cy="142" rx="18" ry="15" fill={bc2} stroke="#451a03" strokeWidth="2.5" />
            <ellipse cx="128" cy="142" rx="18" ry="15" fill={bc2} stroke="#451a03" strokeWidth="2.5" />
          </g>
        );
      case 'angel':
      case 'ice_wings':
        return (
          <g>
            <path d="M72 106 C26 66 16 116 34 146 C48 144 60 134 72 130 Z" fill={bc1} stroke={bc2} strokeWidth="2.5" />
            <path d="M108 106 C154 66 164 116 146 146 C132 144 120 134 108 130 Z" fill={bc1} stroke={bc2} strokeWidth="2.5" />
          </g>
        );
      case 'dragon':
      case 'bat':
        return (
          <g>
            <path d="M72 108 L18 76 L32 114 L22 138 L46 132 L72 142 Z" fill={bc1} stroke={bc2} strokeWidth="2.5" />
            <path d="M108 108 L162 76 L148 114 L158 138 L134 132 L108 142 Z" fill={bc1} stroke={bc2} strokeWidth="2.5" />
          </g>
        );
      case 'night_cape':
      case 'star_cape':
      case 'leaf_cloak':
        return (
          <g>
            <path d="M48 100 L30 174 Q90 188 150 174 L132 100 Z" fill={bc1} stroke={bc2} strokeWidth="3" />
            {backVar === 'star_cape' && (
              <>
                <circle cx="52" cy="150" r="3" fill="#fff" />
                <circle cx="128" cy="152" r="3" fill="#fff" />
              </>
            )}
          </g>
        );
      case 'frog_bag':
        return (
          <g>
            {/* Rounded frog pack peeking past arms & shoulders */}
            <rect x="40" y="100" width="100" height="50" rx="16" fill={bc1} stroke={bc2} strokeWidth="3" />
            {/* Bulging frog eyes peeking above shoulders */}
            <circle cx="52" cy="93" r="9.5" fill={bc1} stroke={bc2} strokeWidth="2.5" />
            <circle cx="128" cy="93" r="9.5" fill={bc1} stroke={bc2} strokeWidth="2.5" />
            <circle cx="52" cy="92" r="5" fill="#fefce8" />
            <circle cx="128" cy="92" r="5" fill="#fefce8" />
            <circle cx="52.5" cy="92" r="2.5" fill="#0f172a" />
            <circle cx="127.5" cy="92" r="2.5" fill="#0f172a" />
          </g>
        );
      case 'cat_pack':
        return (
          <g>
            {/* Cat pack body peeking behind arms */}
            <rect x="40" y="100" width="100" height="50" rx="16" fill={bc1} stroke="#9d174d" strokeWidth="3" />
            {/* Pointed kitty ears peeking above shoulders */}
            <polygon points="44,104 49,82 63,97" fill={bc1} stroke="#9d174d" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="136,104 131,82 117,97" fill={bc1} stroke="#9d174d" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="48,101 51,88 59,97" fill={bc2} />
            <polygon points="132,101 129,88 121,97" fill={bc2} />
          </g>
        );
      case 'panda_pack':
        return (
          <g>
            {/* Panda pack body peeking behind arms */}
            <rect x="40" y="100" width="100" height="50" rx="16" fill={bc1} stroke={bc2} strokeWidth="3" />
            {/* Round black panda ears peeking above shoulders */}
            <circle cx="51" cy="92" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="129" cy="92" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="51" cy="92" r="4" fill="#475569" opacity="0.55" />
            <circle cx="129" cy="92" r="4" fill="#475569" opacity="0.55" />
          </g>
        );
      case 'rainbow_ribbon':
        return (
          <g>
            <path d="M72 116 L24 94 L32 144 Z" fill={bc1} stroke="#831843" strokeWidth="2.5" />
            <path d="M108 116 L156 94 L148 144 Z" fill={bc2} stroke="#075985" strokeWidth="2.5" />
            <path d="M74 128 L56 172 L72 166 Z" fill="#fde047" />
            <path d="M106 128 L124 172 L108 166 Z" fill="#34d399" />
          </g>
        );
      case 'jetpack':
        return (
          <g>
            <rect x="38" y="102" width="19" height="44" rx="6" fill={bc1} stroke="#0f172a" strokeWidth="2.5" />
            <rect x="123" y="102" width="19" height="44" rx="6" fill={bc1} stroke="#0f172a" strokeWidth="2.5" />
            <polygon points="42,146 53,146 47.5,166" fill={bc2} />
            <polygon points="127,146 138,146 132.5,166" fill={bc2} />
          </g>
        );
      case 'fox_tail':
        return (
          <g>
            <path d="M114 146 Q164 134 156 96 Q136 108 118 134 Z" fill={bc1} stroke="#7c2d12" strokeWidth="2.5" />
            <circle cx="152" cy="104" r="9" fill={bc2} />
          </g>
        );
      case 'scarf':
        return (
          <g>
            <path d="M62 102 Q24 126 30 162 Q48 166 56 136 Z" fill={bc1} stroke={bc2} strokeWidth="2.5" />
            <path d="M118 102 Q156 126 150 162 Q132 166 124 136 Z" fill={bc2} stroke={bc1} strokeWidth="2.5" />
          </g>
        );
      case 'sun_halo':
        return (
          <g opacity="0.9">
            <circle cx="90" cy="106" r="56" fill="none" stroke={bc1} strokeWidth="5" strokeDasharray="10 7" />
            <circle cx="90" cy="106" r="44" fill={bc2} opacity="0.18" />
          </g>
        );
      default:
        return null;
    }
  };

  // Front torso shoulder straps & cloak clasps so backpacks/cloaks read clearly from the front
  const renderFrontBackItemStraps = () => {
    if (backVar === 'frog_bag' || backVar === 'cat_pack' || backVar === 'panda_pack' || backVar === 'jetpack') {
      const strapFill =
        backVar === 'frog_bag'
          ? '#15803d'
          : backVar === 'cat_pack'
          ? '#db2777'
          : backVar === 'panda_pack'
          ? '#1e293b'
          : '#0369a1';
      const strapStroke =
        backVar === 'panda_pack' ? '#94a3b8' : '#0f172a';
      const buckleFill =
        backVar === 'panda_pack'
          ? '#e2e8f0'
          : backVar === 'cat_pack'
          ? '#fef08a'
          : '#fbbf24';
      return (
        <g>
          {/* Left shoulder strap curving across torso */}
          <path
            d="M65 102 Q68 122 63 141 L69 143 Q74 123 72 102 Z"
            fill={strapFill}
            stroke={strapStroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Right shoulder strap curving across torso */}
          <path
            d="M115 102 Q112 122 117 141 L111 143 Q106 123 108 102 Z"
            fill={strapFill}
            stroke={strapStroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Chest sternum mini-clasp for jetpack */}
          {backVar === 'jetpack' && (
            <path d="M69 120 Q90 123 111 120" fill="none" stroke={strapFill} strokeWidth="3" strokeLinecap="round" />
          )}
          {/* Metallic strap buckles */}
          <rect x="64" y="124" width="7.5" height="5.5" rx="1.5" fill={buckleFill} stroke="#1e1b4b" strokeWidth="1.2" />
          <rect x="108.5" y="124" width="7.5" height="5.5" rx="1.5" fill={buckleFill} stroke="#1e1b4b" strokeWidth="1.2" />
        </g>
      );
    }
    if (backVar === 'night_cape' || backVar === 'star_cape' || backVar === 'leaf_cloak') {
      const claspFill = backVar === 'leaf_cloak' ? '#4ade80' : '#fde047';
      return (
        <g>
          <path
            d="M62 103 Q90 113 118 103"
            fill="none"
            stroke={bc2}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="90" cy="108" r="4.2" fill={claspFill} stroke="#1e1b4b" strokeWidth="1.5" />
        </g>
      );
    }
    if (backVar === 'scarf') {
      return (
        <path
          d="M63 103 Q90 112 117 103 Q115 111 90 114 Q65 111 63 103 Z"
          fill={bc1}
          stroke={bc2}
          strokeWidth="1.8"
        />
      );
    }
    return null;
  };

  // Detailed back-view layer rendered ON TOP of back outfit & back hair
  const renderBackItemBack = () => {
    switch (backVar) {
      case 'none':
        return null;
      case 'frog_bag':
        return (
          <g>
            {/* Shoulder straps wrapping over top of shoulders */}
            <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#15803d" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#15803d" strokeWidth="5.5" strokeLinecap="round" />
            {/* Top carry loop */}
            <path d="M84 104 Q90 95 96 104" fill="none" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
            {/* Bulging frog eyes */}
            <circle cx="71" cy="102" r="9.5" fill={bc1} stroke={bc2} strokeWidth="2.6" />
            <circle cx="109" cy="102" r="9.5" fill={bc1} stroke={bc2} strokeWidth="2.6" />
            <circle cx="71" cy="101" r="5.3" fill="#fefce8" />
            <circle cx="109" cy="101" r="5.3" fill="#fefce8" />
            <circle cx="71" cy="101" r="2.7" fill="#0f172a" />
            <circle cx="109" cy="101" r="2.7" fill="#0f172a" />
            <circle cx="72.2" cy="99.8" r="1" fill="#fff" />
            <circle cx="110.2" cy="99.8" r="1" fill="#fff" />
            {/* Backpack main body */}
            <rect x="56" y="105" width="68" height="49" rx="17" fill={bc1} stroke={bc2} strokeWidth="2.8" />
            {/* Rosy frog cheeks & happy smile */}
            <ellipse cx="69" cy="117" rx="4.5" ry="2.6" fill="#fb7185" opacity="0.65" />
            <ellipse cx="111" cy="117" rx="4.5" ry="2.6" fill="#fb7185" opacity="0.65" />
            <path d="M77 117 Q90 126 103 117" fill="none" stroke="#14532d" strokeWidth="2.5" strokeLinecap="round" />
            {/* Front pocket & zipper */}
            <rect x="66" y="128" width="48" height="19" rx="8" fill={bc2} opacity="0.88" stroke="#14532d" strokeWidth="2" />
            <line x1="71" y1="130" x2="109" y2="130" stroke="#dcfce7" strokeWidth="1.6" strokeDasharray="3 2" />
            <circle cx="90" cy="130.5" r="2.8" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
          </g>
        );
      case 'cat_pack':
        return (
          <g>
            {/* Shoulder straps */}
            <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#9d174d" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#9d174d" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M84 104 Q90 95 96 104" fill="none" stroke="#9d174d" strokeWidth="3.5" strokeLinecap="round" />
            {/* Pointed kitty ears */}
            <polygon points="60,111 65,89 80,105" fill={bc1} stroke="#9d174d" strokeWidth="2.6" strokeLinejoin="round" />
            <polygon points="120,111 115,89 100,105" fill={bc1} stroke="#9d174d" strokeWidth="2.6" strokeLinejoin="round" />
            <polygon points="64,107 67,95 76,105" fill={bc2} />
            <polygon points="116,107 113,95 104,105" fill={bc2} />
            {/* Backpack main body */}
            <rect x="56" y="105" width="68" height="49" rx="18" fill={bc1} stroke="#9d174d" strokeWidth="2.8" />
            {/* Kitty face */}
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
            {/* Lower pocket + heart zipper pull */}
            <rect x="67" y="131" width="46" height="17" rx="8" fill={bc2} stroke="#9d174d" strokeWidth="1.8" />
            <line x1="72" y1="133" x2="108" y2="133" stroke="#db2777" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.7" />
            <circle cx="90" cy="133.5" r="2.8" fill="#fbbf24" stroke="#831843" strokeWidth="1.2" />
          </g>
        );
      case 'panda_pack':
        return (
          <g>
            {/* Shoulder straps */}
            <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#1e293b" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#1e293b" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M84 104 Q90 95 96 104" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            {/* Round black panda ears */}
            <circle cx="67" cy="101" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="113" cy="101" r="9.5" fill={bc2} stroke="#0f172a" strokeWidth="2.2" />
            {/* Backpack main body */}
            <rect x="56" y="105" width="68" height="49" rx="18" fill={bc1} stroke={bc2} strokeWidth="2.8" />
            {/* Panda dark eye patches + eyes */}
            <ellipse cx="75" cy="119" rx="7.2" ry="5.5" transform="rotate(-16 75 119)" fill={bc2} />
            <ellipse cx="105" cy="119" rx="7.2" ry="5.5" transform="rotate(16 105 119)" fill={bc2} />
            <circle cx="76" cy="118.5" r="2.1" fill="#fff" />
            <circle cx="104" cy="118.5" r="2.1" fill="#fff" />
            <ellipse cx="90" cy="124" rx="3.5" ry="2.2" fill={bc2} />
            <path d="M85 127 Q90 130 95 127" fill="none" stroke={bc2} strokeWidth="1.8" strokeLinecap="round" />
            {/* Dark lower pocket + silver zipper pull */}
            <rect x="67" y="132" width="46" height="16" rx="7.5" fill={bc2} stroke="#0f172a" strokeWidth="1.8" />
            <line x1="72" y1="134" x2="108" y2="134" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
            <circle cx="90" cy="134" r="2.6" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.1" />
          </g>
        );
      case 'jetpack':
        return (
          <g>
            {/* Shoulder straps */}
            <path d="M62 106 C58 97 68 97 70 107" fill="none" stroke="#0369a1" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M118 106 C122 97 112 97 110 107" fill="none" stroke="#0369a1" strokeWidth="5.5" strokeLinecap="round" />
            {/* Center back plate & power core */}
            <rect x="66" y="108" width="48" height="36" rx="9" fill="#334155" stroke="#0f172a" strokeWidth="2.4" />
            <circle cx="90" cy="126" r="8" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
            <circle cx="90" cy="126" r="3.5" fill="#e0f2fe" />
            {/* Twin crystal thrusters */}
            <rect x="52" y="103" width="20" height="45" rx="7" fill={bc1} stroke="#0f172a" strokeWidth="2.5" />
            <rect x="108" y="103" width="20" height="45" rx="7" fill={bc1} stroke="#0f172a" strokeWidth="2.5" />
            <rect x="55" y="112" width="14" height="5" rx="2" fill="#e0f2fe" opacity="0.7" />
            <rect x="111" y="112" width="14" height="5" rx="2" fill="#e0f2fe" opacity="0.7" />
            {/* Thruster flames */}
            <polygon points="56,148 68,148 62,169" fill={bc2} />
            <polygon points="112,148 124,148 118,169" fill={bc2} />
            <polygon points="59,148 65,148 62,161" fill="#fef08a" />
            <polygon points="115,148 121,148 118,161" fill="#fef08a" />
          </g>
        );
      case 'night_cape':
      case 'star_cape':
      case 'leaf_cloak':
        return (
          <g>
            {/* Full draped mantle anchored at shoulders over back & hair */}
            <path d="M56 101 Q90 107 124 101 L148 174 Q90 188 32 174 Z" fill={bc1} stroke={bc2} strokeWidth="3" strokeLinejoin="round" />
            {/* Soft cloak vertical folds */}
            <path d="M72 110 Q66 144 60 176" fill="none" stroke={bc2} strokeWidth="2.2" opacity="0.45" strokeLinecap="round" />
            <path d="M108 110 Q114 144 120 176" fill="none" stroke={bc2} strokeWidth="2.2" opacity="0.45" strokeLinecap="round" />
            <path d="M90 108 L90 178" fill="none" stroke={bc2} strokeWidth="1.8" opacity="0.32" strokeLinecap="round" />
            {/* Decorative collar band */}
            <path d="M58 102 Q90 109 122 102" fill="none" stroke={bc2} strokeWidth="4" strokeLinecap="round" />
            {(backVar === 'star_cape' || backVar === 'night_cape') && (
              <>
                <circle cx="72" cy="134" r="2.8" fill="#fef08a" />
                <circle cx="106" cy="140" r="2.5" fill="#fef08a" />
                <circle cx="90" cy="156" r="3.4" fill="#fff" />
                <circle cx="62" cy="158" r="2.2" fill="#fde047" />
                <circle cx="118" cy="160" r="2.2" fill="#fde047" />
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
            {/* Fluffy curved fox tail anchored cleanly at lower back */}
            <path
              d="M86 144 Q142 156 152 106 Q130 106 112 128 Q98 136 86 138 Z"
              fill={bc1}
              stroke="#7c2d12"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M140 122 Q151 114 152 106 Q139 107 132 115 Q138 119 140 122 Z"
              fill={bc2}
            />
          </g>
        );
      case 'scarf':
        return (
          <g>
            {/* Wrap around collar + two flowing tails down the back */}
            <path d="M62 99 Q90 108 118 99 Q120 108 90 112 Q60 108 62 99 Z" fill={bc1} stroke={bc2} strokeWidth="2.2" />
            <path d="M70 108 Q50 132 54 162 Q68 164 76 132 Z" fill={bc1} stroke={bc2} strokeWidth="2.4" />
            <path d="M110 108 Q130 132 126 162 Q112 164 104 132 Z" fill={bc2} stroke={bc1} strokeWidth="2.4" />
          </g>
        );
      case 'rainbow_ribbon':
        return (
          <g>
            <path d="M88 118 L40 94 L46 142 Z" fill={bc1} stroke="#831843" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M92 118 L140 94 L134 142 Z" fill={bc2} stroke="#075985" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M84 126 L64 172 L80 166 Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
            <path d="M96 126 L116 172 L100 166 Z" fill="#34d399" stroke="#065f46" strokeWidth="1.5" />
            <circle cx="90" cy="118" r="9" fill="#f472b6" stroke="#831843" strokeWidth="2.5" />
          </g>
        );
      case 'sun_halo':
        return (
          <g opacity="0.88">
            <circle cx="90" cy="108" r="54" fill="none" stroke={bc1} strokeWidth="5" strokeDasharray="10 7" />
            <circle cx="90" cy="108" r="42" fill={bc2} opacity="0.16" />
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
            {renderBackItem()}
            {/* Central wing mount anchor on upper back */}
            <ellipse cx="90" cy="120" rx="10" ry="7" fill={bc2} stroke="#1e1b4b" strokeWidth="2" opacity="0.9" />
          </g>
        );
      default:
        return renderBackItem();
    }
  };

  const renderBackHair = () => {
    switch (hairVar) {
      case 'long':
      case 'mermaid':
      case 'elf':
        return (
          <g>
            <path
              d={
                hairVar === 'mermaid'
                  ? 'M40 56 Q30 124 44 154 L136 154 Q150 124 140 56 Z'
                  : 'M44 58 Q36 112 46 134 L134 134 Q144 112 136 58 Z'
              }
              fill={hair.dark}
            />
            {hairVar === 'elf' && (
              <>
                <rect x="46" y="72" width="7" height="36" rx="3" fill={hair.main} stroke={hair.dark} strokeWidth="1.5" />
                <rect x="127" y="72" width="7" height="36" rx="3" fill={hair.main} stroke={hair.dark} strokeWidth="1.5" />
              </>
            )}
          </g>
        );
      case 'twin':
      case 'ribbon_tails':
        return (
          <g>
            <path d="M48 56 Q20 72 26 118 Q42 118 48 88 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            <path d="M132 56 Q160 72 154 118 Q138 118 132 88 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            {hairVar === 'ribbon_tails' && (
              <>
                <circle cx="44" cy="56" r="5" fill="#fb7185" />
                <circle cx="136" cy="56" r="5" fill="#fb7185" />
              </>
            )}
          </g>
        );
      case 'buns':
      case 'star_queen':
        return (
          <g>
            <circle cx="46" cy="36" r="17" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            <circle cx="134" cy="36" r="17" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            {hairVar === 'star_queen' && (
              <path d="M42 64 Q34 118 46 146 L134 146 Q146 118 138 64 Z" fill={hair.dark} opacity="0.9" />
            )}
          </g>
        );
      case 'bob':
      case 'wavy_bob':
      case 'fluffy':
        return (
          <path
            d={
              hairVar === 'fluffy'
                ? 'M38 56 Q34 94 50 104 L130 104 Q146 94 142 56 Z'
                : 'M44 58 Q40 94 52 102 L128 102 Q140 94 136 58 Z'
            }
            fill={hair.dark}
          />
        );
      case 'braid':
      case 'side_tail':
        return (
          <g>
            <path d="M126 62 Q154 78 144 136 Q128 130 124 94 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            {hairVar === 'braid' && (
              <>
                <circle cx="140" cy="96" r="8" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
                <circle cx="142" cy="112" r="7" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
                <circle cx="140" cy="126" r="5" fill="#fbbf24" />
              </>
            )}
          </g>
        );
      case 'twin_braids':
        return (
          <g>
            <circle cx="44" cy="84" r="9" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="42" cy="100" r="8" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="41" cy="114" r="6" fill="#f472b6" />
            <circle cx="136" cy="84" r="9" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="138" cy="100" r="8" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="139" cy="114" r="6" fill="#f472b6" />
          </g>
        );
      case 'ponytail':
      case 'princess_half':
        return (
          <g>
            <path d="M90 22 Q146 28 152 88 Q134 84 126 48 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            {hairVar === 'princess_half' && (
              <>
                <circle cx="90" cy="24" r="14" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
                <path d="M44 62 Q38 114 48 136 L132 136 Q142 114 136 62 Z" fill={hair.dark} />
              </>
            )}
          </g>
        );
      case 'curly':
        return (
          <g>
            <circle cx="44" cy="64" r="15" fill={hair.dark} />
            <circle cx="42" cy="90" r="16" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="46" cy="112" r="13" fill={hair.dark} />
            <circle cx="136" cy="64" r="15" fill={hair.dark} />
            <circle cx="138" cy="90" r="16" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="134" cy="112" r="13" fill={hair.dark} />
          </g>
        );
      case 'drill_curls':
        return (
          <g>
            <path d="M46 60 C22 72 22 100 42 112 C24 120 26 140 46 142" fill={hair.main} stroke={hair.dark} strokeWidth="3" />
            <path d="M134 60 C158 72 158 100 138 112 C156 120 154 140 134 142" fill={hair.main} stroke={hair.dark} strokeWidth="3" />
          </g>
        );
      case 'crown_braid':
        return (
          <g>
            <path d="M44 60 Q40 94 52 106 L128 106 Q140 94 136 60 Z" fill={hair.dark} />
            <path d="M50 38 Q90 14 130 38" fill="none" stroke={hair.main} strokeWidth="10" strokeLinecap="round" />
          </g>
        );
      case 'spiky':
        return (
          <g>
            <polygon points="48,54 28,44 46,72 30,84 52,92" fill={hair.dark} />
            <polygon points="132,54 152,44 134,72 150,84 128,92" fill={hair.dark} />
          </g>
        );
      case 'arina_bun':
        return (
          <g>
            {/* Gathered low-mid bun tucked behind head with soft texture */}
            <circle cx="90" cy="24" r="14" fill={hair.main} stroke={hair.dark} strokeWidth="2.2" />
            <path d="M80 22 Q90 14 100 22" fill="none" stroke={hair.accent} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
            <path d="M77 32 Q90 27 103 32" fill="none" stroke="#8f724d" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
            {/* Subtle nape volume peeking behind ears */}
            <ellipse cx="52" cy="64" rx="5.5" ry="12" fill={hair.dark} opacity="0.9" />
            <ellipse cx="128" cy="64" rx="5.5" ry="12" fill={hair.dark} opacity="0.9" />
          </g>
        );
      case 'pixie':
      default:
        return null;
    }
  };

  // Full back-of-head hairstyle coverage for view === 'back' (with buns, tails, braids & highlights)
  const renderBackFullHair = () => {
    const baseHeadCap = (
      <g>
        <path
          d="M50 66 Q49 26 90 25 Q131 26 130 66 Q128 99 90 101 Q52 99 50 66 Z"
          fill={hair.main}
          stroke={hair.dark}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M68 38 Q90 31 112 38" fill="none" stroke={hair.accent} strokeWidth="3.6" strokeLinecap="round" opacity="0.45" />
      </g>
    );

    switch (hairVar) {
      case 'arina_bun':
        return (
          <g>
            {/* Soft ear peeks */}
            <ellipse cx="50" cy="68" rx="4.5" ry="6.5" fill={skin.shadow} stroke="#1e1b4b" strokeWidth="1.8" />
            <ellipse cx="130" cy="68" rx="4.5" ry="6.5" fill={skin.shadow} stroke="#1e1b4b" strokeWidth="1.8" />
            {/* Gathered updo crown */}
            <path
              d="M51 64 Q50 26 90 25 Q130 26 129 64 Q124 96 90 98 Q56 96 51 64 Z"
              fill={hair.main}
              stroke={hair.dark}
              strokeWidth="2.3"
            />
            {/* Upward sweep lines toward bun */}
            <path d="M66 84 Q78 56 86 35" fill="none" stroke={hair.dark} strokeWidth="1.6" opacity="0.45" strokeLinecap="round" />
            <path d="M114 84 Q102 56 94 35" fill="none" stroke={hair.dark} strokeWidth="1.6" opacity="0.45" strokeLinecap="round" />
            <path d="M90 92 L90 38" fill="none" stroke={hair.accent} strokeWidth="2.4" opacity="0.5" strokeLinecap="round" />
            {/* Signature top-back bun + hair tie */}
            <circle cx="90" cy="23" r="15" fill={hair.main} stroke={hair.dark} strokeWidth="2.4" />
            <path d="M80 20 Q90 12 100 20" fill="none" stroke={hair.accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.72" />
            <path d="M77 32 Q90 27 103 32" fill="none" stroke="#8f724d" strokeWidth="3.2" strokeLinecap="round" />
            {/* Wispy loose curls at nape */}
            <path d="M72 95 Q68 103 73 107" fill="none" stroke={hair.main} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M108 95 Q112 103 107 107" fill="none" stroke={hair.main} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );
      case 'long':
      case 'mermaid':
      case 'elf':
        return (
          <g>
            {hairVar === 'elf' && (
              <>
                <polygon points="52,66 36,56 49,76" fill={skin.fill} stroke="#1e1b4b" strokeWidth="2" />
                <polygon points="128,66 144,56 131,76" fill={skin.fill} stroke="#1e1b4b" strokeWidth="2" />
              </>
            )}
            <path
              d={
                hairVar === 'mermaid'
                  ? 'M49 62 Q48 26 90 25 Q132 26 131 62 Q144 114 134 154 L46 154 Q36 114 49 62 Z'
                  : 'M50 62 Q49 26 90 25 Q131 26 130 62 Q140 108 132 136 L48 136 Q40 108 50 62 Z'
              }
              fill={hair.main}
              stroke={hair.dark}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M68 38 Q90 31 112 38" fill="none" stroke={hair.accent} strokeWidth="3.8" strokeLinecap="round" opacity="0.5" />
            <path d="M68 78 Q72 110 66 132" fill="none" stroke={hair.dark} strokeWidth="2" opacity="0.45" strokeLinecap="round" />
            <path d="M112 78 Q108 110 114 132" fill="none" stroke={hair.dark} strokeWidth="2" opacity="0.45" strokeLinecap="round" />
            {hairVar === 'mermaid' && (
              <path d="M58 106 Q74 114 90 106 Q106 98 122 106" fill="none" stroke={hair.accent} strokeWidth="2.2" opacity="0.42" strokeLinecap="round" />
            )}
          </g>
        );
      case 'bob':
      case 'wavy_bob':
      case 'fluffy':
        return (
          <g>
            <path
              d={
                hairVar === 'fluffy'
                  ? 'M44 66 Q45 25 90 24 Q135 25 136 66 Q142 96 126 105 L54 105 Q38 96 44 66 Z'
                  : 'M48 64 Q49 26 90 25 Q131 26 132 64 Q136 96 124 102 L56 102 Q44 96 48 64 Z'
              }
              fill={hair.main}
              stroke={hair.dark}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M68 38 Q90 31 112 38" fill="none" stroke={hair.accent} strokeWidth="3.8" strokeLinecap="round" opacity="0.5" />
            {hairVar === 'wavy_bob' && (
              <path d="M60 82 Q75 88 90 82 Q105 76 120 82" fill="none" stroke={hair.dark} strokeWidth="2" opacity="0.45" strokeLinecap="round" />
            )}
          </g>
        );
      case 'ponytail':
      case 'princess_half':
        return (
          <g>
            <ellipse cx="50" cy="68" rx="4.5" ry="6.5" fill={skin.shadow} stroke="#1e1b4b" strokeWidth="1.8" />
            <ellipse cx="130" cy="68" rx="4.5" ry="6.5" fill={skin.shadow} stroke="#1e1b4b" strokeWidth="1.8" />
            {hairVar === 'princess_half' && (
              <path d="M49 62 Q40 110 49 136 L131 136 Q140 110 131 62 Z" fill={hair.dark} stroke={hair.dark} strokeWidth="2" />
            )}
            {baseHeadCap}
            {/* Hair tie + cascading ponytail down center back */}
            {hairVar === 'princess_half' ? (
              <>
                <circle cx="90" cy="24" r="14" fill={hair.main} stroke={hair.dark} strokeWidth="2.4" />
                <path d="M78 34 Q90 29 102 34" fill="none" stroke="#fb7185" strokeWidth="3.2" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M90 52 Q120 56 122 108 Q106 118 90 112 Q74 118 58 108 Q60 56 90 52 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.4" />
                <ellipse cx="90" cy="51" rx="9" ry="4.5" fill="#fb7185" stroke="#9f1239" strokeWidth="1.6" />
              </>
            )}
          </g>
        );
      case 'twin':
      case 'ribbon_tails':
        return (
          <g>
            <path d="M48 56 Q20 72 26 118 Q42 118 48 88 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            <path d="M132 56 Q160 72 154 118 Q138 118 132 88 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            {baseHeadCap}
            <line x1="90" y1="28" x2="90" y2="96" stroke={hair.dark} strokeWidth="1.8" opacity="0.55" />
            <circle cx="48" cy="56" r="5.5" fill="#fb7185" stroke="#9f1239" strokeWidth="1.4" />
            <circle cx="132" cy="56" r="5.5" fill="#fb7185" stroke="#9f1239" strokeWidth="1.4" />
          </g>
        );
      case 'buns':
      case 'star_queen':
        return (
          <g>
            {hairVar === 'star_queen' && (
              <path d="M45 64 Q36 118 48 146 L132 146 Q144 118 135 64 Z" fill={hair.dark} stroke={hair.dark} strokeWidth="2" />
            )}
            <circle cx="46" cy="36" r="17" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            <circle cx="134" cy="36" r="17" fill={hair.main} stroke={hair.dark} strokeWidth="2.5" />
            {baseHeadCap}
            <line x1="90" y1="28" x2="90" y2="94" stroke={hair.dark} strokeWidth="1.8" opacity="0.55" />
          </g>
        );
      case 'braid':
      case 'side_tail':
        return (
          <g>
            {baseHeadCap}
            <path d="M116 64 Q146 80 138 134 Q122 128 114 96 Z" fill={hair.main} stroke={hair.dark} strokeWidth="2.4" />
            {hairVar === 'braid' && (
              <>
                <circle cx="134" cy="96" r="8" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
                <circle cx="136" cy="112" r="7" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
                <circle cx="134" cy="126" r="5" fill="#fbbf24" />
              </>
            )}
          </g>
        );
      case 'twin_braids':
        return (
          <g>
            {baseHeadCap}
            <line x1="90" y1="28" x2="90" y2="96" stroke={hair.dark} strokeWidth="1.8" opacity="0.55" />
            <circle cx="48" cy="84" r="9" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="46" cy="100" r="8" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="45" cy="114" r="6" fill="#f472b6" />
            <circle cx="132" cy="84" r="9" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="134" cy="100" r="8" fill={hair.main} stroke={hair.dark} strokeWidth="2" />
            <circle cx="135" cy="114" r="6" fill="#f472b6" />
          </g>
        );
      case 'curly':
      case 'drill_curls':
        return (
          <g>
            {renderBackHair()}
            {baseHeadCap}
            <circle cx="66" cy="88" r="10" fill={hair.dark} opacity="0.55" />
            <circle cx="90" cy="91" r="11" fill={hair.dark} opacity="0.55" />
            <circle cx="114" cy="88" r="10" fill={hair.dark} opacity="0.55" />
          </g>
        );
      case 'crown_braid':
        return (
          <g>
            <path d="M46 62 Q42 96 54 106 L126 106 Q138 96 134 62 Z" fill={hair.dark} />
            {baseHeadCap}
            <path d="M52 44 Q90 22 128 44" fill="none" stroke={hair.main} strokeWidth="10" strokeLinecap="round" />
            <path d="M58 42 Q90 24 122 42" fill="none" stroke={hair.dark} strokeWidth="2" strokeDasharray="5 5" opacity="0.65" />
          </g>
        );
      case 'spiky':
        return (
          <g>
            {renderBackHair()}
            {baseHeadCap}
            <polygon points="62,92 52,106 72,96 86,108 98,96 114,106 118,92" fill={hair.main} stroke={hair.dark} strokeWidth="2" strokeLinejoin="round" />
          </g>
        );
      case 'pixie':
      default:
        return (
          <g>
            <ellipse cx="50" cy="68" rx="4.5" ry="6.5" fill={skin.shadow} stroke="#1e1b4b" strokeWidth="1.8" />
            <ellipse cx="130" cy="68" rx="4.5" ry="6.5" fill={skin.shadow} stroke="#1e1b4b" strokeWidth="1.8" />
            {baseHeadCap}
            <path d="M62 92 Q76 100 90 94 Q104 100 118 92" fill="none" stroke={hair.dark} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          </g>
        );
    }
  };

  const renderOutfit = () => {
    switch (outfitVar) {
      case 'star_dress':
      case 'fairy_gown':
      case 'ice_queen':
      case 'dawn':
      case 'strawberry':
        return (
          <g>
            <path d="M62 104 L118 104 L134 160 Q90 170 46 160 Z" fill={oc1} stroke="#1e1b4b" strokeWidth="3" />
            <path d="M68 104 L112 104 L116 124 L64 124 Z" fill={oc2} opacity="0.85" />
            <circle cx="90" cy="142" r="5" fill="#fde047" />
            <circle cx="72" cy="148" r="3" fill="#fde047" />
            <circle cx="108" cy="148" r="3" fill="#fde047" />
          </g>
        );
      case 'diamond_armor':
      case 'knight':
      case 'astro':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="10" fill={oc1} stroke="#0f172a" strokeWidth="3" />
            <rect x="70" y="112" width="40" height="22" rx="5" fill={oc2} stroke="#fff" strokeWidth="1.8" />
            <rect x="62" y="140" width="56" height="10" fill="#1e1b4b" opacity="0.55" />
          </g>
        );
      case 'cat_hoodie':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="16" fill={oc1} stroke="#831843" strokeWidth="3" />
            <circle cx="90" cy="128" r="9" fill="#fbcfe8" />
            <circle cx="84" cy="120" r="3" fill="#fbcfe8" />
            <circle cx="90" cy="117" r="3" fill="#fbcfe8" />
            <circle cx="96" cy="120" r="3" fill="#fbcfe8" />
          </g>
        );
      case 'unicorn':
        return (
          <g>
            <rect x="58" y="102" width="64" height="54" rx="16" fill={oc1} stroke="#6b21a8" strokeWidth="3" />
            <ellipse cx="90" cy="130" rx="16" ry="18" fill={oc2} opacity="0.7" />
            <path d="M74 120 Q90 112 106 120" fill="none" stroke="#38bdf8" strokeWidth="3" />
            <path d="M74 126 Q90 118 106 126" fill="none" stroke="#fde047" strokeWidth="3" />
          </g>
        );
      case 'gamer':
      case 'cyber':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="12" fill="#1e1b4b" stroke={oc2} strokeWidth="3" />
            <rect x="85" y="104" width="10" height="50" fill={oc1} />
            <circle cx="72" cy="120" r="5" fill={oc2} />
          </g>
        );
      case 'bee_sweater':
        return (
          <g>
            <rect x="60" y="102" width="60" height="52" rx="12" fill={oc1} stroke={oc2} strokeWidth="3" />
            <rect x="62" y="116" width="56" height="8" fill={oc2} />
            <rect x="62" y="132" width="56" height="8" fill={oc2} />
          </g>
        );
      case 'sailor':
      case 'cherry':
        return (
          <g>
            <rect x="60" y="102" width="60" height="52" rx="10" fill={oc2} stroke="#1e1b4b" strokeWidth="3" />
            <polygon points="62,102 118,102 90,126" fill={oc1} />
            <polygon points="82,122 98,122 90,132" fill="#fb7185" />
            <rect x="60" y="134" width="60" height="20" rx="4" fill={oc1} />
          </g>
        );
      case 'kimono':
      case 'witch':
      case 'pirate':
      case 'sport':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="12" fill={oc1} stroke="#0f172a" strokeWidth="3" />
            <path d="M68 102 L106 152" stroke={oc2} strokeWidth="5" />
            <rect x="60" y="130" width="60" height="10" fill={oc2} />
          </g>
        );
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
            {/* Soft collarbone neckline */}
            <path d="M77 102 Q90 111 103 102" fill={skin.fill} stroke="#64748b" strokeWidth="1.8" />
            {/* Subtle chest drape shadows */}
            <path d="M68 127 Q84 131 104 128" fill="none" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
            {/* Faint soft pink script hint on shirt */}
            <path
              d="M73 117 Q77 115 81 117 Q85 119 89 116 Q93 114 97 117 Q101 119 105 116"
              fill="none"
              stroke="#f472b6"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* Tiny hint of warm belly above joggers when cropped lightly */}
            <rect x="66" y="135" width="48" height="4" rx="1.5" fill={skin.shadow} opacity="0.7" />
          </g>
        );
      case 'ranger':
      default:
        return (
          <g>
            <rect x="60" y="102" width="60" height="52" rx="12" fill={oc1} stroke={oc2} strokeWidth="3" />
            <rect x="60" y="134" width="60" height="8" fill="#78350f" />
            <rect x="84" y="132" width="12" height="12" rx="2" fill="#fbbf24" />
          </g>
        );
    }
  };

  // Clean outfit back view (no front neckline, chest prints, or front belt buckle)
  const renderBackOutfit = () => {
    switch (outfitVar) {
      case 'star_dress':
      case 'fairy_gown':
      case 'ice_queen':
      case 'dawn':
      case 'strawberry':
        return (
          <g>
            <path d="M62 104 L118 104 L134 160 Q90 170 46 160 Z" fill={oc1} stroke="#1e1b4b" strokeWidth="3" />
            <path d="M66 124 L114 124 L116 130 L64 130 Z" fill={oc2} opacity="0.85" />
            {/* Small back sash bow */}
            <circle cx="90" cy="127" r="4" fill={oc2} stroke="#1e1b4b" strokeWidth="1.4" />
          </g>
        );
      case 'diamond_armor':
      case 'knight':
      case 'astro':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="10" fill={oc1} stroke="#0f172a" strokeWidth="3" />
            <path d="M64 114 L116 114" stroke={oc2} strokeWidth="4" strokeLinecap="round" opacity="0.75" />
            <rect x="62" y="140" width="56" height="9" fill="#1e1b4b" opacity="0.55" />
          </g>
        );
      case 'cat_hoodie':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="16" fill={oc1} stroke="#831843" strokeWidth="3" />
            {/* Cute folded hoodie cowl on upper back */}
            <path d="M66 102 Q90 120 114 102 Z" fill={oc2} stroke="#831843" strokeWidth="2" opacity="0.85" />
          </g>
        );
      case 'unicorn':
        return (
          <g>
            <rect x="58" y="102" width="64" height="54" rx="16" fill={oc1} stroke="#6b21a8" strokeWidth="3" />
            <path d="M66 116 Q90 124 114 116" fill="none" stroke={oc2} strokeWidth="3" opacity="0.7" strokeLinecap="round" />
          </g>
        );
      case 'gamer':
      case 'cyber':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="12" fill="#1e1b4b" stroke={oc2} strokeWidth="3" />
            <path d="M66 102 Q90 116 114 102" fill={oc1} opacity="0.75" />
          </g>
        );
      case 'bee_sweater':
        return (
          <g>
            <rect x="60" y="102" width="60" height="52" rx="12" fill={oc1} stroke={oc2} strokeWidth="3" />
            <rect x="62" y="116" width="56" height="8" fill={oc2} />
            <rect x="62" y="132" width="56" height="8" fill={oc2} />
          </g>
        );
      case 'sailor':
      case 'cherry':
        return (
          <g>
            <rect x="60" y="102" width="60" height="52" rx="10" fill={oc2} stroke="#1e1b4b" strokeWidth="3" />
            {/* Classic sailor square collar flap on back */}
            <rect x="64" y="102" width="52" height="22" rx="4" fill={oc1} stroke="#1e1b4b" strokeWidth="1.8" />
            <rect x="68" y="118" width="44" height="2.5" fill="#fff" opacity="0.85" />
            <rect x="60" y="134" width="60" height="20" rx="4" fill={oc1} />
          </g>
        );
      case 'kimono':
      case 'witch':
      case 'pirate':
      case 'sport':
        return (
          <g>
            <rect x="59" y="102" width="62" height="52" rx="12" fill={oc1} stroke="#0f172a" strokeWidth="3" />
            <rect x="60" y="130" width="60" height="10" fill={oc2} />
            {outfitVar === 'kimono' && (
              <rect x="81" y="127" width="18" height="16" rx="4" fill={oc2} stroke="#0f172a" strokeWidth="1.8" />
            )}
          </g>
        );
      case 'arina_classic':
        return (
          <g>
            {/* Clean white tee back without front script or collarbone dip */}
            <path
              d="M60 102 L120 102 Q122 122 121 135 Q96 141 60 136 Q58 122 60 102 Z"
              fill="#f8fafc"
              stroke="#64748b"
              strokeWidth="2.3"
            />
            <path d="M77 102 Q90 106 103 102" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M68 128 Q88 132 110 128" fill="none" stroke="#cbd5e1" strokeWidth="1.7" strokeLinecap="round" opacity="0.75" />
            <rect x="66" y="135" width="48" height="4" rx="1.5" fill={skin.shadow} opacity="0.65" />
          </g>
        );
      case 'ranger':
      default:
        return (
          <g>
            <rect x="60" y="102" width="60" height="52" rx="12" fill={oc1} stroke={oc2} strokeWidth="3" />
            <rect x="60" y="134" width="60" height="8" fill="#78350f" />
          </g>
        );
    }
  };

  const renderWeapon = () => {
    switch (weaponVar) {
      case 'diamond_sword':
      case 'ruby_sword':
      case 'dawn_blade':
        return (
          <g transform="translate(132, 74) rotate(18)">
            <rect x="4" y="42" width="8" height="16" rx="2" fill="#78350f" stroke="#1e1b4b" strokeWidth="2" />
            <rect x="-4" y="38" width="24" height="7" rx="2" fill={wc2} stroke="#1e1b4b" strokeWidth="2" />
            <polygon points="8,0 16,10 14,38 2,38 0,10" fill={wc1} stroke="#0f172a" strokeWidth="2.5" />
            <line x1="8" y1="8" x2="8" y2="34" stroke="#ffffff" strokeWidth="2" opacity="0.8" />
          </g>
        );
      case 'pickaxe':
      case 'emerald_axe':
        return (
          <g transform="translate(130, 80) rotate(22)">
            <rect x="6" y="16" width="7" height="44" rx="2" fill="#78350f" stroke="#1e1b4b" strokeWidth="2" />
            {weaponVar === 'emerald_axe' ? (
              <path d="M8 10 L26 6 L28 28 L8 24 Z" fill={wc1} stroke={wc2} strokeWidth="2.5" />
            ) : (
              <path d="M-10 18 Q10 4 28 18 L22 25 Q10 15 -4 25 Z" fill={wc1} stroke={wc2} strokeWidth="2.5" />
            )}
          </g>
        );
      case 'lantern':
        return (
          <g transform="translate(128, 108)">
            <path d="M4 12 L16 12 L18 28 L2 28 Z" fill={wc2} stroke="#78350f" strokeWidth="2.5" />
            <circle cx="10" cy="20" r="14" fill={wc1} opacity="0.28" />
            <path d="M5 12 Q10 4 15 12" fill="none" stroke="#92400e" strokeWidth="2.5" />
          </g>
        );
      case 'torch':
        return (
          <g transform="translate(132, 86) rotate(18)">
            <rect x="6" y="18" width="7" height="40" rx="2" fill={wc2} stroke="#1e1b4b" strokeWidth="2" />
            <path d="M9 2 C17 10 16 20 9 20 C2 20 1 10 9 2 Z" fill={wc1} />
            <circle cx="9" cy="13" r="4" fill="#fde047" />
          </g>
        );
      case 'book':
        return (
          <g transform="translate(126, 106) rotate(-10)">
            <rect x="0" y="0" width="24" height="30" rx="4" fill={wc1} stroke="#1e1b4b" strokeWidth="2.5" />
            <rect x="4" y="4" width="16" height="22" rx="2" fill="#fef3c7" opacity="0.3" />
            <circle cx="12" cy="15" r="4" fill={wc2} />
          </g>
        );
      case 'lollipop':
      case 'bubble':
        return (
          <g transform="translate(130, 82) rotate(18)">
            <rect x="7" y="22" width="5" height="38" rx="2" fill="#f8fafc" stroke="#1e1b4b" strokeWidth="2" />
            <circle cx="9.5" cy="14" r="11" fill={wc1} stroke={wc2} strokeWidth="3" />
            <circle cx="9.5" cy="14" r="5" fill={wc2} />
          </g>
        );
      case 'umbrella':
        return (
          <g transform="translate(128, 76) rotate(16)">
            <line x1="10" y1="14" x2="10" y2="56" stroke="#831843" strokeWidth="3" />
            <path d="M-8 20 Q10 -2 28 20 Z" fill={wc1} stroke={wc2} strokeWidth="2" />
          </g>
        );
      case 'compass':
        return (
          <g transform="translate(126, 108)">
            <circle cx="12" cy="14" r="13" fill={wc1} stroke={wc2} strokeWidth="2.5" />
            <polygon points="12,5 15,14 12,23 9,14" fill="#ef4444" />
          </g>
        );
      case 'bow':
        return (
          <g transform="translate(128, 78)">
            <path d="M6 4 Q28 30 6 56" fill="none" stroke={wc1} strokeWidth="4.5" strokeLinecap="round" />
            <line x1="6" y1="4" x2="6" y2="56" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="-2" y1="30" x2="22" y2="30" stroke={wc2} strokeWidth="2.5" />
          </g>
        );
      case 'harp':
        return (
          <g transform="translate(124, 92)">
            <path d="M4 4 C22 4 24 38 4 38 Z" fill="none" stroke={wc1} strokeWidth="4" />
            <line x1="8" y1="8" x2="8" y2="34" stroke="#fff" strokeWidth="1.5" />
            <line x1="13" y1="10" x2="13" y2="32" stroke="#fff" strokeWidth="1.5" />
          </g>
        );
      case 'bard_guitar':
        return (
          <g transform="translate(122, 82) rotate(18)">
            <rect x="11" y="-2" width="5" height="28" rx="2" fill="#451a03" stroke="#1e1b4b" strokeWidth="1.5" />
            <rect x="9" y="-5" width="9" height="6" rx="2" fill={wc2} stroke="#1e1b4b" strokeWidth="1.5" />
            <ellipse cx="13.5" cy="30" rx="9" ry="7.5" fill={wc1} stroke="#451a03" strokeWidth="2" />
            <ellipse cx="13.5" cy="40" rx="11.5" ry="9.5" fill={wc1} stroke="#451a03" strokeWidth="2" />
            <circle cx="13.5" cy="35" r="3.6" fill="#312e81" stroke="#fde047" strokeWidth="1" />
            <polygon
              points="13.5,32.5 14.3,34.4 16.3,34.5 14.8,35.8 15.2,37.7 13.5,36.6 11.8,37.7 12.2,35.8 10.7,34.5 12.7,34.4"
              fill="#fef08a"
            />
            <line x1="12" y1="-1" x2="12" y2="43" stroke="#fff7ed" strokeWidth="0.9" opacity="0.9" />
            <line x1="15" y1="-1" x2="15" y2="43" stroke="#fff7ed" strokeWidth="0.9" opacity="0.9" />
          </g>
        );
      case 'laser':
        return (
          <g transform="translate(124, 102) rotate(-8)">
            <rect x="0" y="6" width="28" height="14" rx="5" fill={wc1} stroke="#0f172a" strokeWidth="2.5" />
            <rect x="4" y="18" width="8" height="12" rx="2" fill={wc2} />
            <circle cx="25" cy="13" r="4" fill={wc2} />
          </g>
        );
      case 'feather':
      case 'brush':
        return (
          <g transform="translate(130, 82) rotate(22)">
            <rect x="7" y="22" width="5" height="36" rx="2" fill={wc2} />
            <path d="M9 2 Q19 14 9 28 Q-1 14 9 2 Z" fill={wc1} stroke="#451a03" strokeWidth="1.5" />
          </g>
        );
      case 'star_staff':
      case 'ice_wand':
      case 'wand':
      default:
        return (
          <g transform="translate(130, 82) rotate(20)">
            <rect x="6" y="18" width="6" height="42" rx="3" fill={wc1} stroke="#1e1b4b" strokeWidth="2" />
            <polygon
              points="9,0 12,8 20,9 14,14 15,22 9,18 3,22 4,14 -2,9 6,8"
              fill={wc2}
              stroke="#854d0e"
              strokeWidth="1.8"
            />
          </g>
        );
    }
  };

  const renderFace = () => {
    switch (faceVar) {
      case 'starry':
      case 'legend_glow':
        return (
          <g>
            <circle cx="74" cy="66" r="7" fill="#1e1b4b" />
            <circle cx="106" cy="66" r="7" fill="#1e1b4b" />
            <polygon points="74,60 76,65 81,66 76,67 74,72 72,67 67,66 72,65" fill="#fef08a" />
            <polygon points="106,60 108,65 113,66 108,67 106,72 104,67 99,66 104,65" fill="#fef08a" />
            <path d="M82 82 Q90 88 98 82" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'brave':
      case 'focus':
        return (
          <g>
            <line x1="65" y1="56" x2="80" y2="60" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <line x1="115" y1="56" x2="100" y2="60" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="74" cy="67" r="6" fill={faceVar === 'focus' ? '#065f46' : '#1e1b4b'} />
            <circle cx="106" cy="67" r="6" fill={faceVar === 'focus' ? '#065f46' : '#1e1b4b'} />
            <circle cx="76" cy="65" r="2" fill="#fff" />
            <circle cx="108" cy="65" r="2" fill="#fff" />
            <path d="M83 82 Q90 86 98 80" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'wink':
      case 'smirk':
        return (
          <g>
            <circle cx="74" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="76" cy="64" r="2.2" fill="#fff" />
            <path d="M99 66 Q106 60 113 66" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M83 81 Q91 88 98 80" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'laugh':
      case 'excited':
        return (
          <g>
            <path d="M67 66 Q74 59 81 66" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M99 66 Q106 59 113 66" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M80 79 Q90 92 100 79 Z" fill="#fb7185" stroke="#831843" strokeWidth="2" />
          </g>
        );
      case 'cat_mouth':
        return (
          <g>
            <circle cx="74" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="106" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="76" cy="64" r="2.2" fill="#fff" />
            <circle cx="108" cy="64" r="2.2" fill="#fff" />
            <path d="M82 81 Q86 86 90 81 Q94 86 98 81" fill="none" stroke="#831843" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      case 'heart_eyes':
        return (
          <g>
            <path d="M74 71 C67 66 67 60 72 60 C74 60 74 63 74 63 C74 63 74 60 76 60 C81 60 81 66 74 71 Z" fill="#e11d48" />
            <path d="M106 71 C99 66 99 60 104 60 C106 60 106 63 106 63 C106 63 106 60 108 60 C113 60 113 66 106 71 Z" fill="#e11d48" />
            <path d="M83 82 Q90 88 97 82" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'tongue':
        return (
          <g>
            <circle cx="74" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="106" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="76" cy="64" r="2.2" fill="#fff" />
            <circle cx="108" cy="64" r="2.2" fill="#fff" />
            <path d="M83 81 Q90 86 97 81" fill="none" stroke="#831843" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M87 83 Q90 92 93 83 Z" fill="#fb7185" stroke="#831843" strokeWidth="1.5" />
          </g>
        );
      case 'sleepy':
      case 'calm':
        return (
          <g>
            <path d="M67 67 Q74 72 81 67" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M99 67 Q106 72 113 67" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M84 82 Q90 86 96 82" fill="none" stroke="#831843" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'rainbow':
      case 'crystal':
      case 'sparkle_big':
        return (
          <g>
            <circle cx="74" cy="66" r="7.2" fill={faceVar === 'crystal' ? '#0d9488' : '#7e22ce'} />
            <circle cx="106" cy="66" r="7.2" fill={faceVar === 'rainbow' ? '#0284c7' : faceVar === 'crystal' ? '#0d9488' : '#7e22ce'} />
            <circle cx="76" cy="63" r="2.8" fill="#fff" />
            <circle cx="108" cy="63" r="2.8" fill="#fff" />
            <circle cx="72" cy="69" r="1.5" fill="#fde047" />
            <circle cx="104" cy="69" r="1.5" fill="#fde047" />
            <path d="M83 82 Q90 88 97 82" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'arina_smile':
        return (
          <g>
            {/* Soft natural light-brown brows */}
            <path d="M66 57 Q73 54 80 57" fill="none" stroke="#8a6c4c" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M100 57 Q107 54 114 57" fill="none" stroke="#8a6c4c" strokeWidth="2.1" strokeLinecap="round" />
            {/* Lively warm hazel/light-brown eyes */}
            <ellipse cx="74" cy="66.5" rx="6.2" ry="6.6" fill="#fefefe" stroke="#5b3e2b" strokeWidth="1.2" />
            <circle cx="74.4" cy="66.8" r="4.9" fill="#6f4e37" />
            <circle cx="74.5" cy="66.9" r="2.7" fill="#2e1f14" />
            <circle cx="76.4" cy="64.5" r="2" fill="#ffffff" />
            <circle cx="72.6" cy="69" r="0.9" fill="#f3dfc4" opacity="0.85" />
            <path d="M67.5 63.5 Q74 58.8 80.5 63.5" fill="none" stroke="#4a3222" strokeWidth="2" strokeLinecap="round" />

            <ellipse cx="106" cy="66.5" rx="6.2" ry="6.6" fill="#fefefe" stroke="#5b3e2b" strokeWidth="1.2" />
            <circle cx="105.6" cy="66.8" r="4.9" fill="#6f4e37" />
            <circle cx="105.5" cy="66.9" r="2.7" fill="#2e1f14" />
            <circle cx="107.6" cy="64.5" r="2" fill="#ffffff" />
            <circle cx="103.8" cy="69" r="0.9" fill="#f3dfc4" opacity="0.85" />
            <path d="M99.5 63.5 Q106 58.8 112.5 63.5" fill="none" stroke="#4a3222" strokeWidth="2" strokeLinecap="round" />

            {/* Subtle tiny nose hint */}
            <path d="M88.5 74.5 Q90 76 91.5 74.5" fill="none" stroke="#cf9d7f" strokeWidth="1.6" strokeLinecap="round" />

            {/* Warm playful slightly upturned smile */}
            <path d="M82.5 81.5 Q90 86.2 98.5 80.4" fill="none" stroke="#b96d68" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M97.4 79.4 Q99.3 80.2 98.8 81.8" fill="none" stroke="#b96d68" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );
      case 'genius':
      case 'dreamy':
      case 'shy':
      case 'smile':
      default:
        return (
          <g>
            <circle cx="74" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="106" cy="66" r="6" fill="#1e1b4b" />
            <circle cx="76" cy="64" r="2.2" fill="#fff" />
            <circle cx="108" cy="64" r="2.2" fill="#fff" />
            {faceVar === 'dreamy' && (
              <>
                <line x1="66" y1="60" x2="69" y2="63" stroke="#1e1b4b" strokeWidth="2" />
                <line x1="114" y1="60" x2="111" y2="63" stroke="#1e1b4b" strokeWidth="2" />
              </>
            )}
            {faceVar === 'genius' && (
              <>
                <line x1="66" y1="57" x2="80" y2="57" stroke="#1e1b4b" strokeWidth="2.5" />
                <line x1="100" y1="55" x2="114" y2="58" stroke="#1e1b4b" strokeWidth="2.5" />
              </>
            )}
            {faceVar === 'shy' && (
              <>
                <ellipse cx="66" cy="76" rx="8" ry="4.5" fill="#fb7185" opacity="0.6" />
                <ellipse cx="114" cy="76" rx="8" ry="4.5" fill="#fb7185" opacity="0.6" />
              </>
            )}
            <path d="M83 82 Q90 88 97 82" fill="none" stroke="#831843" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderHeadAccessory = () => {
    switch (headVar) {
      case 'none':
        return null;
      case 'cat_ears':
      case 'fox_ears':
        return (
          <g>
            <polygon points="54,38 58,12 74,30" fill={hc1} stroke="#451a03" strokeWidth="2.5" />
            <polygon points="126,38 122,12 106,30" fill={hc1} stroke="#451a03" strokeWidth="2.5" />
            <polygon points="58,34 61,19 70,30" fill={hc2} />
            <polygon points="122,34 119,19 110,30" fill={hc2} />
          </g>
        );
      case 'bunny_ears':
        return (
          <g>
            <ellipse cx="68" cy="14" rx="8" ry="18" fill={hc1} stroke="#831843" strokeWidth="2.4" />
            <ellipse cx="112" cy="14" rx="8" ry="18" fill={hc1} stroke="#831843" strokeWidth="2.4" />
            <ellipse cx="68" cy="15" rx="4" ry="12" fill={hc2} />
            <ellipse cx="112" cy="15" rx="4" ry="12" fill={hc2} />
          </g>
        );
      case 'new_year_crown':
        return (
          <g transform="translate(0, -4)">
            {/* Silver winter headband arch gently framing hair_arina_bun */}
            <path
              d="M56 39 Q90 10 124 39"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <path
              d="M58 38 Q90 12 122 38"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeDasharray="3 5"
            />
            {/* Three sparkling snowflakes */}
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
            {/* Tiny warm festive fairy lights along the band */}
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
            <polygon points="62,33 70,12 82,28 90,7 98,28 110,12 118,33" fill={hc1} stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="90" cy="24" r="4" fill={hc2} />
          </g>
        );
      case 'flower_wreath':
        return (
          <g>
            <circle cx="66" cy="33" r="6" fill={hc1} stroke="#831843" strokeWidth="1.5" />
            <circle cx="82" cy="29" r="6" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
            <circle cx="98" cy="29" r="6" fill="#38bdf8" stroke="#075985" strokeWidth="1.5" />
            <circle cx="114" cy="33" r="6" fill={hc2} stroke="#14532d" strokeWidth="1.5" />
          </g>
        );
      case 'pixel_glasses':
      case 'heart_glasses':
        if (view === 'back') return null;
        return (
          <g>
            <rect x="61" y="59" width="24" height="14" rx={headVar === 'heart_glasses' ? '7' : '2'} fill={hc1} stroke={hc2} strokeWidth="2.5" />
            <rect x="95" y="59" width="24" height="14" rx={headVar === 'heart_glasses' ? '7' : '2'} fill={hc1} stroke={hc2} strokeWidth="2.5" />
            <rect x="85" y="63" width="10" height="4" fill={hc2} />
            <line x1="65" y1="63" x2="72" y2="63" stroke="#fff" strokeWidth="2" />
            <line x1="99" y1="63" x2="106" y2="63" stroke="#fff" strokeWidth="2" />
          </g>
        );
      case 'wizard_hat':
        return (
          <g>
            <ellipse cx="90" cy="31" rx="46" ry="8" fill={hc1} stroke="#1e1b4b" strokeWidth="2.5" />
            <polygon points="64,30 92,-4 116,30" fill={hc1} stroke="#1e1b4b" strokeWidth="2.5" />
            <circle cx="90" cy="18" r="4" fill={hc2} />
          </g>
        );
      case 'pirate':
        return (
          <g>
            <path d="M46 32 Q90 8 134 32 L126 38 L54 38 Z" fill={hc1} stroke={hc2} strokeWidth="2.5" />
            <circle cx="90" cy="24" r="5" fill={hc2} />
          </g>
        );
      case 'frog_hat':
        return (
          <g>
            <path d="M52 38 Q90 12 128 38 Z" fill={hc1} stroke={hc2} strokeWidth="2.5" />
            <circle cx="68" cy="20" r="8" fill={hc1} stroke={hc2} strokeWidth="2" />
            <circle cx="112" cy="20" r="8" fill={hc1} stroke={hc2} strokeWidth="2" />
            <circle cx="68" cy="20" r="3" fill="#0f172a" />
            <circle cx="112" cy="20" r="3" fill="#0f172a" />
          </g>
        );
      case 'headset':
        return (
          <g>
            <path d="M48 64 C48 18 132 18 132 64" fill="none" stroke={hc1} strokeWidth="6" />
            <rect x="40" y="54" width="12" height="24" rx="5" fill={hc2} stroke="#0f172a" strokeWidth="2" />
            <rect x="128" y="54" width="12" height="24" rx="5" fill={hc2} stroke="#0f172a" strokeWidth="2" />
          </g>
        );
      case 'beret':
        return (
          <g>
            <ellipse cx="96" cy="26" rx="34" ry="12" transform="rotate(-10 96 26)" fill={hc1} stroke={hc2} strokeWidth="2.5" />
            <line x1="96" y1="12" x2="98" y2="16" stroke={hc2} strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'halo':
        return (
          <ellipse cx="90" cy="14" rx="28" ry="6" fill="none" stroke={hc1} strokeWidth="4.5" />
        );
      case 'unicorn_horn':
        return (
          <g>
            <polygon points="84,30 90,2 96,30" fill={hc1} stroke="#854d0e" strokeWidth="2" />
            <polygon points="56,36 62,18 72,30" fill={hc2} stroke="#6b21a8" strokeWidth="2" />
            <polygon points="124,36 118,18 108,30" fill={hc2} stroke="#6b21a8" strokeWidth="2" />
          </g>
        );
      case 'big_bow':
        return (
          <g>
            <polygon points="90,26 62,14 66,34" fill={hc1} stroke={hc2} strokeWidth="2" />
            <polygon points="90,26 118,14 114,34" fill={hc1} stroke={hc2} strokeWidth="2" />
            <circle cx="90" cy="26" r="6" fill={hc2} />
          </g>
        );
      case 'mushroom':
        return (
          <g>
            <path d="M44 36 C48 6 132 6 136 36 Z" fill={hc1} stroke="#7f1d1d" strokeWidth="2.5" />
            <circle cx="72" cy="22" r="5" fill={hc2} />
            <circle cx="94" cy="16" r="6" fill={hc2} />
            <circle cx="112" cy="26" r="4" fill={hc2} />
          </g>
        );
      case 'sprout':
        return (
          <g>
            <path d="M90 28 Q90 12 104 8" fill="none" stroke={hc2} strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="105" cy="10" rx="9" ry="5" transform="rotate(-20 105 10)" fill={hc1} stroke={hc2} strokeWidth="2" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`relative inline-flex items-end justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 180 200"
        className={`w-full h-full overflow-visible ${animated ? 'animate-breathe' : ''}`}
        aria-label={view === 'back' ? 'Персонаж Арина (вид сзади)' : 'Персонаж Арина'}
      >
        {/* Soft ground shadow */}
        <ellipse cx="90" cy="186" rx="42" ry="9" fill="#09071a" opacity="0.55" />

        {view === 'front' ? (
          <>
            {/* Back layer */}
            {renderBackItem()}

            {/* Back Hair Layer */}
            {renderBackHair()}
          </>
        ) : (
          /* Weapon held naturally in Arina's right hand (mirrored on back view) */
          <g transform="translate(180, 0) scale(-1, 1)">{renderWeapon()}</g>
        )}

        {/* Legs & Boots (or Wide-Leg Grey Joggers & Dark Sneakers for Classic Arina) */}
        {outfitVar === 'arina_classic' ? (
          <g>
            {/* Dark charcoal sneakers with cream/white midsole & accents */}
            <g>
              <rect x="61" y="169" width="25" height="13" rx="6" fill="#1f252c" stroke="#0f172a" strokeWidth="2.1" />
              <path d="M62 178 Q73.5 182 85 178" fill="none" stroke="#f1f5f9" strokeWidth="3.2" strokeLinecap="round" />
              {view === 'front' ? (
                <>
                  <line x1="69" y1="171.5" x2="77" y2="171.5" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M64 175 Q68 173 72 175" fill="none" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
                </>
              ) : (
                <line x1="73.5" y1="170" x2="73.5" y2="176" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
              )}

              <rect x="94" y="169" width="25" height="13" rx="6" fill="#1f252c" stroke="#0f172a" strokeWidth="2.1" />
              <path d="M95 178 Q106.5 182 118 178" fill="none" stroke="#f1f5f9" strokeWidth="3.2" strokeLinecap="round" />
              {view === 'front' ? (
                <>
                  <line x1="103" y1="171.5" x2="111" y2="171.5" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M108 175 Q112 173 116 175" fill="none" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
                </>
              ) : (
                <line x1="106.5" y1="170" x2="106.5" y2="176" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
              )}
            </g>
            {/* Loose wide-leg light-grey joggers with waistband, drawstring (front) & soft folds */}
            <path
              d="M61 138 L119 138 L124 170 Q110 174 96 170 L93 152 L87 152 L84 170 Q70 174 56 170 Z"
              fill="#cfd4dc"
              stroke="#64748b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M68 148 Q66 159 68 168" fill="none" stroke="#9aa3b2" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <path d="M112 148 Q114 159 112 168" fill="none" stroke="#9aa3b2" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <path d="M60 166 Q71 169 82 166" fill="none" stroke="#9aa3b2" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
            <path d="M98 166 Q109 169 120 166" fill="none" stroke="#9aa3b2" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
            <rect x="61" y="137" width="58" height="8" rx="3.5" fill="#bfc6d1" stroke="#64748b" strokeWidth="1.8" />
            <line x1="72" y1="138.5" x2="72" y2="143.5" stroke="#94a3b8" strokeWidth="1.2" />
            <line x1="108" y1="138.5" x2="108" y2="143.5" stroke="#94a3b8" strokeWidth="1.2" />
            {view === 'front' && (
              <>
                <path d="M88 141 Q90 144 92 141" fill="none" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
                <path d="M89 142 Q86 149 85 153" fill="none" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M91 142 Q94 148 95 152" fill="none" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
          </g>
        ) : (
          <>
            <rect x="68" y="148" width="16" height="32" rx="6" fill={skin.shadow} />
            <rect x="96" y="148" width="16" height="32" rx="6" fill={skin.shadow} />
            <rect x="65" y="166" width="21" height="16" rx="7" fill="#312e81" stroke="#0f172a" strokeWidth="2.5" />
            <rect x="94" y="166" width="21" height="16" rx="7" fill="#312e81" stroke="#0f172a" strokeWidth="2.5" />
          </>
        )}

        {/* Torso / Outfit */}
        {view === 'front' ? renderOutfit() : renderBackOutfit()}

        {/* Left & Right Arms */}
        <rect x="44" y="106" width="16" height="36" rx="8" fill={skin.fill} stroke="#1e1b4b" strokeWidth="2.5" />
        <rect x="120" y="106" width="16" height="36" rx="8" fill={skin.fill} stroke="#1e1b4b" strokeWidth="2.5" />
        {/* Crisp white short sleeves for Classic Arina sport tee */}
        {outfitVar === 'arina_classic' && (
          <g>
            <path
              d="M44 109 Q52 100 61 103 L60 119 Q51 121 43 118 Z"
              fill="#f8fafc"
              stroke="#64748b"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M136 109 Q128 100 119 103 L120 119 Q129 121 137 118 Z"
              fill="#f8fafc"
              stroke="#64748b"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </g>
        )}

        {view === 'front' ? (
          <>
            {/* Front Backpack Straps / Cloak Clasp on Torso */}
            {renderFrontBackItemStraps()}

            {/* Weapon / Tool in Right Hand */}
            {renderWeapon()}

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
            {renderFace()}

            {/* Front Hair / Bangs */}
            {hairVar === 'arina_bun' ? (
              <g>
                {/* Soft natural parted crown — no heavy helmet bangs */}
                <path
                  d="M50 62 Q48 27 90 25 Q132 27 130 62 Q123 44 108 38 Q96 34 89 39 Q81 34 69 39 Q56 46 50 62 Z"
                  fill={hair.main}
                  stroke={hair.dark}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                {/* Delicate parting line & natural wheat-blonde highlights */}
                <path d="M89 26 Q88 33 89 39" fill="none" stroke={hair.dark} strokeWidth="1.5" opacity="0.65" />
                <path d="M62 38 Q75 29 86 32" fill="none" stroke={hair.accent} strokeWidth="3.2" strokeLinecap="round" opacity="0.72" />
                <path d="M94 31 Q107 30 119 39" fill="none" stroke={hair.accent} strokeWidth="3.2" strokeLinecap="round" opacity="0.68" />
                {/* Soft wispy wavy side strands framing both sides of Arina's face */}
                <path
                  d="M52 54 Q45 68 51 82 Q47 90 54 95"
                  fill="none"
                  stroke={hair.main}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d="M51 55 Q46 69 51 82"
                  fill="none"
                  stroke={hair.accent}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                <path
                  d="M128 54 Q135 68 129 82 Q133 90 126 95"
                  fill="none"
                  stroke={hair.main}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d="M129 55 Q134 69 129 82"
                  fill="none"
                  stroke={hair.accent}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                {/* Tiny wispy hair strands tucked gently near temples */}
                <path d="M58 46 Q53 56 56 66" fill="none" stroke={hair.dark} strokeWidth="1.3" opacity="0.5" />
                <path d="M122 46 Q127 56 124 66" fill="none" stroke={hair.dark} strokeWidth="1.3" opacity="0.5" />
              </g>
            ) : (
              <>
                <path
                  d="M50 56 Q52 26 90 26 Q128 26 130 56 Q116 42 98 52 Q84 40 72 52 Q58 42 50 56 Z"
                  fill={hair.main}
                  stroke={hair.dark}
                  strokeWidth="2.5"
                />
                <path d="M72 34 Q90 29 108 34" fill="none" stroke={hair.accent} strokeWidth="4" strokeLinecap="round" opacity="0.5" />
              </>
            )}

            {/* Head Accessories */}
            {renderHeadAccessory()}
          </>
        ) : (
          <>
            {/* Back-of-head full hair (no facial features) */}
            {renderBackFullHair()}

            {/* Back Item layered ON TOP of back & hair */}
            {renderBackItemBack()}

            {/* Head Accessories (excluding face glasses) */}
            {renderHeadAccessory()}
          </>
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
