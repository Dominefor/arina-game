import React, {useId} from 'react';
import {getItemById} from '../../data/wardrobeCatalog';
import type {AvatarConfig} from '../../types/game';
import {PetSprite} from './PetSprite';
import {
  AvatarPartGradientDefs,
  getWeaponHandTransform,
  renderBackItemBackSvg,
  renderBackItemFrontStrapsSvg,
  renderBackItemFrontSvg,
  renderHeadAccessorySvg,
  renderOutfitBackSvg,
  renderOutfitFrontSvg,
  renderOutfitSleevesSvg,
  renderWeaponLocalSvg,
  sanitizeSvgUid,
} from './avatarPartRenderers';

export {PetSprite} from './PetSprite';

export interface ArinaAvatarProps {
  avatar: AvatarConfig;
  className?: string;
  showPet?: boolean;
  petClassName?: string;
  animated?: boolean;
  view?: 'front' | 'back';
}

export const ArinaAvatar: React.FC<ArinaAvatarProps> = ({
  avatar,
  className = 'w-40 h-44',
  showPet = true,
  petClassName = 'absolute -left-3 bottom-1 w-12 h-12',
  animated = true,
  view = 'front',
}) => {
  const rawUid = useId();
  const baseUid = sanitizeSvgUid(rawUid);
  const ofUid = `${baseUid}_of`;
  const bkUid = `${baseUid}_bk`;
  const hdUid = `${baseUid}_hd`;
  const wpUid = `${baseUid}_wp`;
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

  const renderBackItem = () => renderBackItemFrontSvg(backVar, bc1, bc2, bkUid);

  const renderFrontBackItemStraps = () => renderBackItemFrontStrapsSvg(backVar, bc1, bc2);

  const renderBackItemBack = () => renderBackItemBackSvg(backVar, bc1, bc2, bkUid);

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

  const renderOutfit = () =>
    renderOutfitFrontSvg(outfitVar, oc1, oc2, skin.fill, skin.shadow, ofUid);

  const renderBackOutfit = () =>
    renderOutfitBackSvg(outfitVar, oc1, oc2, skin.shadow, ofUid);

  const renderWeapon = () => (
    <g transform={getWeaponHandTransform(weaponVar)}>
      {renderWeaponLocalSvg(weaponVar, wc1, wc2, wpUid)}
    </g>
  );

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

  const renderHeadAccessory = () =>
    renderHeadAccessorySvg(headVar, hc1, hc2, view, hdUid);

  return (
    <div className={`relative inline-flex items-end justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 180 200"
        className={`w-full h-full overflow-visible ${animated ? 'animate-breathe' : ''}`}
        aria-label={view === 'back' ? 'Персонаж Арина (вид сзади)' : 'Персонаж Арина'}
      >
        <AvatarPartGradientDefs uid={ofUid} c1={oc1} c2={oc2} />
        <AvatarPartGradientDefs uid={bkUid} c1={bc1} c2={bc2} />
        <AvatarPartGradientDefs uid={hdUid} c1={hc1} c2={hc2} />
        <AvatarPartGradientDefs uid={wpUid} c1={wc1} c2={wc2} />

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
        {/* Outfit Sleeves / Pauldrons */}
        {renderOutfitSleevesSvg(outfitVar, oc1, oc2, ofUid)}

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
        <div className={`${petClassName} animate-float-slow pointer-events-none`}>
          <PetSprite petId={avatar.pet} className="w-full h-full drop-shadow-lg" />
        </div>
      )}
    </div>
  );
};
