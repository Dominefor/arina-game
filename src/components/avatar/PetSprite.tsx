import React from 'react';
import {getItemById} from '../../data/wardrobeCatalog';

export const PetSprite: React.FC<{
  petId: string;
  className?: string;
  santaHat?: boolean;
}> = ({
  petId,
  className = 'w-12 h-12',
  santaHat = false,
}) => {
  const item = getItemById(petId);
  const species = item?.variant || 'fawn';
  const [c1, c2] = item?.previewColors || ['#f59e0b', '#fef3c7'];
  const hasCrown = petId.includes('crown') || petId.includes('gold_bee') || petId.includes('dawn');

  return (
    <svg viewBox="0 0 64 72" className={`${className} animate-pet-hop overflow-visible`} aria-hidden="true">
      <ellipse cx="32" cy="66" rx="16" ry="4" fill="#09071a" opacity="0.45" />

      {species === 'cat' && (
        <g>
          <path d="M44 55 Q58 49 55 34" fill="none" stroke={c2} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="20" y="38" width="24" height="22" rx="10" fill={c1} stroke="#4c0519" strokeWidth="2.3" />
          <ellipse cx="32" cy="50" rx="7" ry="6" fill={c2} opacity="0.7" />
          <rect x="22" y="55" width="7" height="9" rx="3.5" fill={c1} stroke="#4c0519" strokeWidth="2" />
          <rect x="35" y="55" width="7" height="9" rx="3.5" fill={c1} stroke="#4c0519" strokeWidth="2" />
          <polygon points="15,20 20,6 28,18" fill={c2} stroke="#4c0519" strokeWidth="2.3" />
          <polygon points="49,20 44,6 36,18" fill={c2} stroke="#4c0519" strokeWidth="2.3" />
          <rect x="16" y="16" width="32" height="26" rx="10" fill={c1} stroke="#4c0519" strokeWidth="2.3" />
          <circle cx="25" cy="28" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="28" r="3" fill="#1e1b4b" />
          <circle cx="26" cy="27" r="1.1" fill="#fff" />
          <circle cx="40" cy="27" r="1.1" fill="#fff" />
          <polygon points="30,32 34,32 32,35" fill={c2} />
          <path d="M27 36 Q32 39 37 36" fill="none" stroke="#4c0519" strokeWidth="1.9" strokeLinecap="round" />
          {petId === 'pet_star_cat' && (
            <polygon points="32,18 33.3,21 36.5,21.5 34.2,23.5 34.7,26.5 32,24.8 29.3,26.5 29.8,23.5 27.5,21.5 30.7,21" fill={c2} />
          )}
        </g>
      )}

      {species === 'bee' && (
        <g>
          <ellipse cx="22" cy="18" rx="10" ry="7" fill="#e0f2fe" opacity="0.92" stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="42" cy="18" rx="10" ry="7" fill="#e0f2fe" opacity="0.92" stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="32" cy="40" rx="17" ry="15" fill={c1} stroke={c2} strokeWidth="2.4" />
          <rect x="26" y="25" width="5.5" height="30" rx="2" fill={c2} />
          <rect x="36" y="26" width="5" height="28" rx="2" fill={c2} />
          <ellipse cx="24" cy="56" rx="3.5" ry="4.5" fill={c2} />
          <ellipse cx="40" cy="56" rx="3.5" ry="4.5" fill={c2} />
          <circle cx="21" cy="36" r="3" fill="#1e1b4b" />
          <circle cx="22" cy="35" r="1" fill="#fff" />
          <circle cx="20" cy="42" r="2.5" fill="#fb7185" opacity="0.75" />
        </g>
      )}

      {species === 'fox' && (
        <g>
          <path d="M40 54 Q60 48 54 27 Q44 33 40 44 Z" fill={c1} stroke="#7c2d12" strokeWidth="2" />
          <circle cx="53" cy="30" r="4.2" fill={c2} />
          <rect x="19" y="38" width="24" height="22" rx="11" fill={c1} stroke="#7c2d12" strokeWidth="2.2" />
          <ellipse cx="31" cy="49" rx="7" ry="8" fill={c2} />
          <rect x="21" y="55" width="6.5" height="9" rx="3" fill="#451a03" />
          <rect x="35" y="55" width="6.5" height="9" rx="3" fill="#451a03" />
          <polygon points="16,22 19,7 28,18" fill={c1} stroke="#7c2d12" strokeWidth="2" />
          <polygon points="46,22 43,7 34,18" fill={c1} stroke="#7c2d12" strokeWidth="2" />
          <ellipse cx="31" cy="29" rx="15" ry="13" fill={c1} stroke="#7c2d12" strokeWidth="2.3" />
          <ellipse cx="31" cy="34" rx="10" ry="7" fill={c2} />
          <circle cx="25" cy="27" r="2.8" fill="#1e1b4b" />
          <circle cx="37" cy="27" r="2.8" fill="#1e1b4b" />
          <circle cx="31" cy="33" r="2.2" fill="#1e1b4b" />
        </g>
      )}

      {species === 'dragon' && (
        <g>
          <polygon points="18,44 4,28 16,32" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <polygon points="46,44 60,28 48,32" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <path d="M42 56 Q56 58 55 44" fill="none" stroke={c1} strokeWidth="5" strokeLinecap="round" />
          <rect x="19" y="36" width="26" height="24" rx="11" fill={c1} stroke="#0f172a" strokeWidth="2.3" />
          <ellipse cx="32" cy="48" rx="8" ry="8" fill={c2} opacity="0.75" />
          <rect x="21" y="55" width="7" height="9" rx="3.5" fill={c1} stroke="#0f172a" strokeWidth="2" />
          <rect x="36" y="55" width="7" height="9" rx="3.5" fill={c1} stroke="#0f172a" strokeWidth="2" />
          <polygon points="22,16 20,6 28,14" fill="#fde047" />
          <polygon points="42,16 44,6 36,14" fill="#fde047" />
          <rect x="17" y="14" width="30" height="25" rx="11" fill={c1} stroke="#0f172a" strokeWidth="2.3" />
          <circle cx="25" cy="25" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="25" r="3" fill="#1e1b4b" />
          <circle cx="26" cy="24" r="1.2" fill="#fef08a" />
          <circle cx="40" cy="24" r="1.2" fill="#fef08a" />
          <path d="M27 32 Q32 35 37 32" fill="none" stroke="#0f172a" strokeWidth="1.9" strokeLinecap="round" />
        </g>
      )}

      {species === 'fawn' && (
        <g>
          <ellipse cx="47" cy="46" rx="4" ry="3" fill={c2} />
          <rect x="19" y="39" width="26" height="20" rx="10" fill={c1} stroke="#451a03" strokeWidth="2.2" />
          <circle cx="26" cy="46" r="2.2" fill={c2} />
          <circle cx="38" cy="48" r="2" fill={c2} />
          <rect x="21" y="55" width="5.5" height="9" rx="2.5" fill={c1} stroke="#451a03" strokeWidth="2" />
          <rect x="37" y="55" width="5.5" height="9" rx="2.5" fill={c1} stroke="#451a03" strokeWidth="2" />
          <ellipse cx="17" cy="18" rx="6" ry="4" transform="rotate(-25 17 18)" fill={c1} stroke="#451a03" strokeWidth="2" />
          <ellipse cx="47" cy="18" rx="6" ry="4" transform="rotate(25 47 18)" fill={c1} stroke="#451a03" strokeWidth="2" />
          <rect x="18" y="16" width="28" height="25" rx="12" fill={c1} stroke="#451a03" strokeWidth="2.3" />
          <ellipse cx="32" cy="33" rx="9" ry="6.5" fill={c2} />
          <circle cx="25" cy="26" r="2.9" fill="#1e1b4b" />
          <circle cx="39" cy="26" r="2.9" fill="#1e1b4b" />
          <circle cx="26" cy="25" r="1" fill="#fff" />
          <circle cx="40" cy="25" r="1" fill="#fff" />
          <circle cx="32" cy="31" r="2.3" fill="#451a03" />
        </g>
      )}

      {species === 'bunny' && (
        <g>
          <circle cx="46" cy="52" r="4.5" fill="#fff" stroke="#4c0519" strokeWidth="1.6" />
          <ellipse cx="32" cy="49" rx="13" ry="12" fill={c1} stroke="#4c0519" strokeWidth="2.2" />
          <ellipse cx="32" cy="51" rx="7" ry="7" fill={c2} opacity="0.65" />
          <ellipse cx="24" cy="61" rx="5" ry="3.5" fill={c1} stroke="#4c0519" strokeWidth="2" />
          <ellipse cx="40" cy="61" rx="5" ry="3.5" fill={c1} stroke="#4c0519" strokeWidth="2" />
          <ellipse cx="24" cy="13" rx="5" ry="11" fill={c1} stroke="#4c0519" strokeWidth="2" />
          <ellipse cx="40" cy="13" rx="5" ry="11" fill={c1} stroke="#4c0519" strokeWidth="2" />
          <ellipse cx="24" cy="14" rx="2.5" ry="7.5" fill={c2} />
          <ellipse cx="40" cy="14" rx="2.5" ry="7.5" fill={c2} />
          <rect x="17" y="21" width="30" height="22" rx="11" fill={c1} stroke="#4c0519" strokeWidth="2.2" />
          <circle cx="26" cy="31" r="2.9" fill="#1e1b4b" />
          <circle cx="38" cy="31" r="2.9" fill="#1e1b4b" />
          <ellipse cx="32" cy="35" rx="2.4" ry="1.6" fill={c2} />
        </g>
      )}

      {species === 'owl' && (
        <g>
          <ellipse cx="14" cy="43" rx="6" ry="11" transform="rotate(14 14 43)" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="50" cy="43" rx="6" ry="11" transform="rotate(-14 50 43)" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <polygon points="18,20 15,10 26,16" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <polygon points="46,20 49,10 38,16" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="32" cy="38" rx="17" ry="20" fill={c1} stroke="#1e1b4b" strokeWidth="2.3" />
          <ellipse cx="32" cy="46" rx="11" ry="10" fill={c2} opacity="0.85" />
          <circle cx="25" cy="29" r="6" fill={c2} stroke="#1e1b4b" strokeWidth="1.6" />
          <circle cx="39" cy="29" r="6" fill={c2} stroke="#1e1b4b" strokeWidth="1.6" />
          <circle cx="25" cy="29" r="2.6" fill="#1e1b4b" />
          <circle cx="39" cy="29" r="2.6" fill="#1e1b4b" />
          <polygon points="29,33 35,33 32,38" fill="#f59e0b" />
          <path d="M23 58 L20 63 M25 58 L25 63 M39 58 L39 63 M41 58 L44 63" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {species === 'panda' && (
        <g>
          <rect x="19" y="38" width="26" height="22" rx="11" fill={c1} stroke={c2} strokeWidth="2.3" />
          <rect x="18" y="39" width="28" height="7" rx="3" fill={c2} />
          <rect x="21" y="55" width="7" height="9" rx="3.5" fill={c2} />
          <rect x="36" y="55" width="7" height="9" rx="3.5" fill={c2} />
          <circle cx="18" cy="17" r="5.5" fill={c2} />
          <circle cx="46" cy="17" r="5.5" fill={c2} />
          <rect x="17" y="16" width="30" height="25" rx="12" fill={c1} stroke={c2} strokeWidth="2.3" />
          <ellipse cx="25" cy="27" rx="4.5" ry="5.5" transform="rotate(-15 25 27)" fill={c2} />
          <ellipse cx="39" cy="27" rx="4.5" ry="5.5" transform="rotate(15 39 27)" fill={c2} />
          <circle cx="25.5" cy="26.5" r="1.8" fill="#fff" />
          <circle cx="38.5" cy="26.5" r="1.8" fill="#fff" />
          <ellipse cx="32" cy="34" rx="2.8" ry="1.8" fill={c2} />
        </g>
      )}

      {species === 'unicorn' && (
        <g>
          <path d="M44 48 Q58 46 53 60" fill="none" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="19" y="38" width="26" height="21" rx="10" fill="#fff" stroke="#6b21a8" strokeWidth="2.2" />
          <rect x="21" y="55" width="6" height="9" rx="3" fill="#fff" stroke="#6b21a8" strokeWidth="2" />
          <rect x="37" y="55" width="6" height="9" rx="3" fill="#fff" stroke="#6b21a8" strokeWidth="2" />
          <polygon points="29,17 32,3 35,17" fill={c2} stroke="#854d0e" strokeWidth="1.6" />
          <polygon points="17,21 19,10 26,18" fill={c1} stroke="#6b21a8" strokeWidth="2" />
          <polygon points="47,21 45,10 38,18" fill={c1} stroke="#6b21a8" strokeWidth="2" />
          <rect x="18" y="16" width="28" height="24" rx="11" fill="#fff" stroke="#6b21a8" strokeWidth="2.2" />
          <ellipse cx="32" cy="34" rx="9" ry="5.5" fill={c1} opacity="0.7" />
          <circle cx="25" cy="26" r="2.8" fill="#1e1b4b" />
          <circle cx="39" cy="26" r="2.8" fill="#1e1b4b" />
          <path d="M29 35 Q32 37.5 35 35" fill="none" stroke="#6b21a8" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {species === 'frog' && (
        <g>
          <ellipse cx="20" cy="56" rx="7" ry="5" fill={c1} stroke="#14532d" strokeWidth="2" />
          <ellipse cx="44" cy="56" rx="7" ry="5" fill={c1} stroke="#14532d" strokeWidth="2" />
          <ellipse cx="32" cy="44" rx="18" ry="15" fill={c1} stroke="#14532d" strokeWidth="2.3" />
          <ellipse cx="32" cy="47" rx="11" ry="9" fill={c2} opacity="0.75" />
          <circle cx="22" cy="23" r="6.5" fill={c1} stroke="#14532d" strokeWidth="2.2" />
          <circle cx="42" cy="23" r="6.5" fill={c1} stroke="#14532d" strokeWidth="2.2" />
          <circle cx="22" cy="23" r="2.8" fill="#0f172a" />
          <circle cx="42" cy="23" r="2.8" fill="#0f172a" />
          <path d="M22 38 Q32 45 42 38" fill="none" stroke="#14532d" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}

      {species === 'wolf' && (
        <g>
          <path d="M44 52 Q59 44 53 28" fill="none" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <rect x="19" y="38" width="26" height="21" rx="10" fill={c1} stroke="#0f172a" strokeWidth="2.2" />
          <ellipse cx="32" cy="49" rx="7" ry="7" fill="#f1f5f9" />
          <rect x="21" y="55" width="6.5" height="9" rx="3" fill={c2} stroke="#0f172a" strokeWidth="1.8" />
          <rect x="36.5" y="55" width="6.5" height="9" rx="3" fill={c2} stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="16,22 20,7 28,17" fill={c2} stroke="#0f172a" strokeWidth="2" />
          <polygon points="48,22 44,7 36,17" fill={c2} stroke="#0f172a" strokeWidth="2" />
          <rect x="17" y="16" width="30" height="25" rx="10" fill={c1} stroke="#0f172a" strokeWidth="2.3" />
          <ellipse cx="32" cy="34" rx="10" ry="6.5" fill="#f1f5f9" />
          <circle cx="25" cy="26" r="3" fill={c2 === '#22d3ee' ? '#22d3ee' : '#fde047'} stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="39" cy="26" r="3" fill={c2 === '#22d3ee' ? '#22d3ee' : '#fde047'} stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="29.5,32 34.5,32 32,35.5" fill="#0f172a" />
        </g>
      )}

      {species === 'hedgehog' && (
        <g>
          <polygon points="12,48 6,36 16,32 10,20 22,20 24,9 32,16 40,9 42,20 54,20 48,32 58,36 52,48" fill="#57534e" stroke="#292524" strokeWidth="2" />
          <ellipse cx="32" cy="44" rx="17" ry="15" fill={c2} stroke="#451a03" strokeWidth="2.2" />
          <ellipse cx="24" cy="60" rx="4.5" ry="3" fill="#7c2d12" />
          <ellipse cx="40" cy="60" rx="4.5" ry="3" fill="#7c2d12" />
          <circle cx="26" cy="39" r="2.7" fill="#1e1b4b" />
          <circle cx="38" cy="39" r="2.7" fill="#1e1b4b" />
          <circle cx="32" cy="44" r="2.4" fill="#7c2d12" />
        </g>
      )}

      {species === 'penguin' && (
        <g>
          <ellipse cx="14" cy="44" rx="5" ry="11" transform="rotate(18 14 44)" fill={c1} stroke="#0f172a" strokeWidth="2" />
          <ellipse cx="50" cy="44" rx="5" ry="11" transform="rotate(-18 50 44)" fill={c1} stroke="#0f172a" strokeWidth="2" />
          <ellipse cx="32" cy="40" rx="17" ry="20" fill={c1} stroke="#0f172a" strokeWidth="2.3" />
          <ellipse cx="32" cy="44" rx="11.5" ry="13.5" fill={c2} />
          <circle cx="26" cy="29" r="2.9" fill="#0f172a" />
          <circle cx="38" cy="29" r="2.9" fill="#0f172a" />
          <polygon points="28,34 36,34 32,39" fill="#f59e0b" />
          <ellipse cx="24" cy="61" rx="5.5" ry="3" fill="#f59e0b" stroke="#92400e" strokeWidth="1.4" />
          <ellipse cx="40" cy="61" rx="5.5" ry="3" fill="#f59e0b" stroke="#92400e" strokeWidth="1.4" />
        </g>
      )}

      {species === 'axolotl' && (
        <g>
          <path d="M44 54 Q58 55 56 42" fill="none" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <rect x="20" y="38" width="24" height="21" rx="10" fill={c1} stroke="#831843" strokeWidth="2.2" />
          <rect x="22" y="55" width="6" height="8" rx="3" fill={c1} stroke="#831843" strokeWidth="1.8" />
          <rect x="36" y="55" width="6" height="8" rx="3" fill={c1} stroke="#831843" strokeWidth="1.8" />
          <path d="M17 22 L7 16 M16 28 L6 28 M17 34 L8 38" stroke={c2} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M47 22 L57 16 M48 28 L58 28 M47 34 L56 38" stroke={c2} strokeWidth="3.8" strokeLinecap="round" />
          <rect x="17" y="18" width="30" height="23" rx="11" fill={c1} stroke="#831843" strokeWidth="2.2" />
          <circle cx="25" cy="29" r="2.8" fill="#1e1b4b" />
          <circle cx="39" cy="29" r="2.8" fill="#1e1b4b" />
          <path d="M27 35 Q32 38 37 35" fill="none" stroke="#831843" strokeWidth="1.9" strokeLinecap="round" />
        </g>
      )}

      {species === 'butterfly' && (
        <g>
          <ellipse cx="19" cy="30" rx="12" ry="15" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="45" cy="30" rx="12" ry="15" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="22" cy="48" rx="8.5" ry="9" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="42" cy="48" rx="8.5" ry="9" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <rect x="29" y="20" width="6" height="36" rx="3" fill="#1e1b4b" />
          <path d="M30 20 Q25 11 21 12 M34 20 Q39 11 43 12" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {species === 'capybara' && (
        <g>
          <ellipse cx="32" cy="48" rx="16" ry="12" fill={c1} stroke="#451a03" strokeWidth="2.2" />
          <rect x="20" y="55" width="6.5" height="9" rx="3" fill={c1} stroke="#451a03" strokeWidth="1.8" />
          <rect x="37" y="55" width="6.5" height="9" rx="3" fill={c1} stroke="#451a03" strokeWidth="1.8" />
          <ellipse cx="20" cy="20" rx="4" ry="5" fill={c1} stroke="#451a03" strokeWidth="2" />
          <ellipse cx="44" cy="20" rx="4" ry="5" fill={c1} stroke="#451a03" strokeWidth="2" />
          <rect x="16" y="19" width="32" height="24" rx="10" fill={c1} stroke="#451a03" strokeWidth="2.3" />
          <line x1="22" y1="28" x2="27" y2="28" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="37" y1="28" x2="42" y2="28" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="32" cy="35" rx="6.5" ry="4.5" fill={c2} opacity="0.65" />
          <circle cx="32" cy="13" r="5" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
        </g>
      )}

      {species === 'slime' && (
        <g>
          <rect x="14" y="24" width="36" height="36" rx="11" fill={c1} stroke="#0f172a" strokeWidth="2.4" />
          <rect x="20" y="31" width="24" height="20" rx="6" fill={c2} opacity="0.65" />
          <rect x="22" y="37" width="5" height="5" rx="1" fill="#0f172a" />
          <rect x="37" y="37" width="5" height="5" rx="1" fill="#0f172a" />
          <path d="M27 48 Q32 51 37 48" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {species === 'phoenix' && (
        <g>
          <path d="M16 40 L4 22 L20 30" fill={c1} stroke="#9a3412" strokeWidth="2" />
          <path d="M48 40 L60 22 L44 30" fill={c1} stroke="#9a3412" strokeWidth="2" />
          <polygon points="27,16 32,4 37,16" fill={c2} />
          <ellipse cx="32" cy="39" rx="14" ry="19" fill={c1} stroke="#7c2d12" strokeWidth="2.3" />
          <ellipse cx="32" cy="46" rx="8.5" ry="9.5" fill={c2} />
          <circle cx="26" cy="29" r="2.7" fill="#1e1b4b" />
          <circle cx="38" cy="29" r="2.7" fill="#1e1b4b" />
          <polygon points="29,34 35,34 32,39" fill="#fef08a" />
          <path d="M25 58 L23 64 M39 58 L41 64" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {hasCrown && !santaHat && (
        <polygon
          points="24,12 27,4 32,10 37,4 40,12"
          fill="#fde047"
          stroke="#92400e"
          strokeWidth="1.5"
        />
      )}

      {santaHat && (
        <g data-testid="pet-santa-hat" transform="translate(17, -4) scale(0.92)">
          <path
            d="M5 20 Q12 4 24 6 Q28 7 30 12 Q24 12 20 20 Z"
            fill="#e11d48"
            stroke="#881337"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="4" y="18" width="22" height="6" rx="3" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="30" cy="13" r="3.6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};
