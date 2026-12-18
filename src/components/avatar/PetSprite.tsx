import React from 'react';
import {getItemById} from '../../data/wardrobeCatalog';

export const PetSprite: React.FC<{petId: string; className?: string}> = ({
  petId,
  className = 'w-12 h-12',
}) => {
  const item = getItemById(petId);
  const species = item?.variant || 'fawn';
  const [c1, c2] = item?.previewColors || ['#f59e0b', '#fef3c7'];
  const hasCrown = petId.includes('crown') || petId.includes('gold_bee') || petId.includes('dawn');

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {species === 'cat' && (
        <g>
          <polygon points="14,22 20,8 28,20" fill={c2} stroke="#4c0519" strokeWidth="2.4" />
          <polygon points="50,22 44,8 36,20" fill={c2} stroke="#4c0519" strokeWidth="2.4" />
          <path d="M48 44 Q59 38 56 26" fill="none" stroke={c2} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="14" y="18" width="36" height="34" rx="9" fill={c1} stroke="#4c0519" strokeWidth="2.4" />
          <circle cx="24" cy="33" r="3.4" fill="#1e1b4b" />
          <circle cx="40" cy="33" r="3.4" fill="#1e1b4b" />
          <circle cx="25" cy="32" r="1.2" fill="#fff" />
          <circle cx="41" cy="32" r="1.2" fill="#fff" />
          <polygon points="30,38 34,38 32,41" fill={c2} />
          <path d="M27 43 Q32 46 37 43" fill="none" stroke="#4c0519" strokeWidth="2" strokeLinecap="round" />
          {petId === 'pet_star_cat' && (
            <polygon points="32,21 33.5,24.5 37,25 34.5,27 35,30 32,28 29,30 29.5,27 27,25 30.5,24.5" fill={c2} />
          )}
        </g>
      )}

      {species === 'bee' && (
        <g>
          <ellipse cx="23" cy="19" rx="10" ry="7" fill="#e0f2fe" opacity="0.92" stroke="#38bdf8" strokeWidth="2" />
          <ellipse cx="41" cy="19" rx="10" ry="7" fill="#e0f2fe" opacity="0.92" stroke="#38bdf8" strokeWidth="2" />
          <rect x="16" y="24" width="32" height="24" rx="12" fill={c1} stroke={c2} strokeWidth="2.5" />
          <rect x="27" y="24" width="6" height="24" fill={c2} />
          <rect x="37" y="25" width="5" height="22" fill={c2} />
          <circle cx="22" cy="34" r="3" fill="#1e1b4b" />
          <circle cx="23" cy="33" r="1" fill="#fff" />
          <circle cx="22" cy="39" r="2.2" fill="#fb7185" opacity="0.7" />
        </g>
      )}

      {species === 'fox' && (
        <g>
          <path d="M44 46 Q60 40 54 22 Q46 28 42 36 Z" fill={c1} stroke="#7c2d12" strokeWidth="2" />
          <circle cx="53" cy="25" r="4" fill={c2} />
          <polygon points="15,24 19,9 28,20" fill={c1} stroke="#7c2d12" strokeWidth="2" />
          <polygon points="45,24 41,9 32,20" fill={c1} stroke="#7c2d12" strokeWidth="2" />
          <ellipse cx="30" cy="34" rx="16" ry="15" fill={c1} stroke="#7c2d12" strokeWidth="2.4" />
          <ellipse cx="30" cy="39" rx="10" ry="8" fill={c2} />
          <circle cx="24" cy="32" r="3" fill="#1e1b4b" />
          <circle cx="36" cy="32" r="3" fill="#1e1b4b" />
          <circle cx="30" cy="37" r="2.2" fill="#1e1b4b" />
        </g>
      )}

      {species === 'dragon' && (
        <g>
          <polygon points="14,32 4,20 18,24" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <polygon points="50,32 60,20 46,24" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <polygon points="22,18 20,7 28,15" fill="#fde047" />
          <polygon points="42,18 44,7 36,15" fill="#fde047" />
          <rect x="16" y="16" width="32" height="34" rx="13" fill={c1} stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="32" cy="40" rx="10" ry="8" fill={c2} opacity="0.7" />
          <circle cx="25" cy="29" r="3.2" fill="#1e1b4b" />
          <circle cx="39" cy="29" r="3.2" fill="#1e1b4b" />
          <circle cx="26" cy="28" r="1.2" fill="#fef08a" />
          <circle cx="40" cy="28" r="1.2" fill="#fef08a" />
          <path d="M27 36 Q32 39 37 36" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {species === 'fawn' && (
        <g>
          <ellipse cx="17" cy="20" rx="6" ry="4" transform="rotate(-25 17 20)" fill={c1} stroke="#451a03" strokeWidth="2" />
          <ellipse cx="47" cy="20" rx="6" ry="4" transform="rotate(25 47 20)" fill={c1} stroke="#451a03" strokeWidth="2" />
          <rect x="17" y="18" width="30" height="30" rx="13" fill={c1} stroke="#451a03" strokeWidth="2.4" />
          <ellipse cx="32" cy="37" rx="10" ry="8" fill={c2} />
          <circle cx="25" cy="30" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="30" r="3" fill="#1e1b4b" />
          <circle cx="26" cy="29" r="1" fill="#fff" />
          <circle cx="40" cy="29" r="1" fill="#fff" />
          <circle cx="32" cy="36" r="2.5" fill="#451a03" />
          <circle cx="24" cy="22" r="2" fill={c2} />
          <circle cx="39" cy="21" r="1.8" fill={c2} />
        </g>
      )}

      {species === 'bunny' && (
        <g>
          <ellipse cx="23" cy="15" rx="5.5" ry="12" fill={c1} stroke="#4c0519" strokeWidth="2.2" />
          <ellipse cx="41" cy="15" rx="5.5" ry="12" fill={c1} stroke="#4c0519" strokeWidth="2.2" />
          <ellipse cx="23" cy="16" rx="2.8" ry="8" fill={c2} />
          <ellipse cx="41" cy="16" rx="2.8" ry="8" fill={c2} />
          <rect x="15" y="24" width="34" height="28" rx="14" fill={c1} stroke="#4c0519" strokeWidth="2.4" />
          <circle cx="25" cy="36" r="3.2" fill="#1e1b4b" />
          <circle cx="39" cy="36" r="3.2" fill="#1e1b4b" />
          <ellipse cx="32" cy="40" rx="2.5" ry="1.8" fill={c2} />
          <path d="M28 43 Q32 46 36 43" fill="none" stroke="#4c0519" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {species === 'owl' && (
        <g>
          <polygon points="16,22 14,12 24,18" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <polygon points="48,22 50,12 40,18" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="32" cy="34" rx="18" ry="18" fill={c1} stroke="#1e1b4b" strokeWidth="2.4" />
          <circle cx="24" cy="31" r="7" fill={c2} stroke="#1e1b4b" strokeWidth="1.8" />
          <circle cx="40" cy="31" r="7" fill={c2} stroke="#1e1b4b" strokeWidth="1.8" />
          <circle cx="24" cy="31" r="3" fill="#1e1b4b" />
          <circle cx="40" cy="31" r="3" fill="#1e1b4b" />
          <polygon points="29,35 35,35 32,41" fill="#f59e0b" />
        </g>
      )}

      {species === 'panda' && (
        <g>
          <circle cx="17" cy="18" r="6" fill={c2} />
          <circle cx="47" cy="18" r="6" fill={c2} />
          <rect x="15" y="18" width="34" height="32" rx="15" fill={c1} stroke={c2} strokeWidth="2.4" />
          <ellipse cx="24" cy="32" rx="5.5" ry="6.5" transform="rotate(-15 24 32)" fill={c2} />
          <ellipse cx="40" cy="32" rx="5.5" ry="6.5" transform="rotate(15 40 32)" fill={c2} />
          <circle cx="25" cy="31" r="2" fill="#fff" />
          <circle cx="39" cy="31" r="2" fill="#fff" />
          <ellipse cx="32" cy="39" rx="3" ry="2" fill={c2} />
        </g>
      )}

      {species === 'unicorn' && (
        <g>
          <polygon points="29,19 32,4 35,19" fill={c2} stroke="#854d0e" strokeWidth="1.8" />
          <polygon points="16,24 18,12 26,20" fill={c1} stroke="#6b21a8" strokeWidth="2" />
          <polygon points="48,24 46,12 38,20" fill={c1} stroke="#6b21a8" strokeWidth="2" />
          <rect x="16" y="18" width="32" height="32" rx="14" fill="#fff" stroke="#6b21a8" strokeWidth="2.4" />
          <ellipse cx="32" cy="40" rx="11" ry="8" fill={c1} opacity="0.65" />
          <circle cx="24" cy="31" r="3" fill="#1e1b4b" />
          <circle cx="40" cy="31" r="3" fill="#1e1b4b" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#6b21a8" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {species === 'frog' && (
        <g>
          <circle cx="21" cy="21" r="7" fill={c1} stroke="#14532d" strokeWidth="2.2" />
          <circle cx="43" cy="21" r="7" fill={c1} stroke="#14532d" strokeWidth="2.2" />
          <rect x="13" y="23" width="38" height="27" rx="13" fill={c1} stroke="#14532d" strokeWidth="2.4" />
          <ellipse cx="32" cy="41" rx="12" ry="7" fill={c2} opacity="0.7" />
          <circle cx="21" cy="21" r="3" fill="#0f172a" />
          <circle cx="43" cy="21" r="3" fill="#0f172a" />
          <path d="M22 36 Q32 43 42 36" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {species === 'wolf' && (
        <g>
          <polygon points="15,24 19,8 28,19" fill={c2} stroke="#0f172a" strokeWidth="2.2" />
          <polygon points="49,24 45,8 36,19" fill={c2} stroke="#0f172a" strokeWidth="2.2" />
          <rect x="15" y="18" width="34" height="32" rx="12" fill={c1} stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="32" cy="39" rx="11" ry="8" fill="#f1f5f9" />
          <circle cx="24" cy="30" r="3.2" fill={c2 === '#22d3ee' ? '#22d3ee' : '#fde047'} stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="40" cy="30" r="3.2" fill={c2 === '#22d3ee' ? '#22d3ee' : '#fde047'} stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="29,36 35,36 32,40" fill="#0f172a" />
        </g>
      )}

      {species === 'hedgehog' && (
        <g>
          <polygon points="14,34 8,24 18,22 14,12 25,16 32,8 39,16 50,12 46,22 56,24 50,34" fill="#57534e" stroke="#292524" strokeWidth="2" />
          <ellipse cx="32" cy="36" rx="16" ry="14" fill={c2} stroke="#451a03" strokeWidth="2.2" />
          <circle cx="26" cy="33" r="2.8" fill="#1e1b4b" />
          <circle cx="38" cy="33" r="2.8" fill="#1e1b4b" />
          <circle cx="32" cy="38" r="2.5" fill="#7c2d12" />
        </g>
      )}

      {species === 'penguin' && (
        <g>
          <ellipse cx="32" cy="34" rx="18" ry="19" fill={c1} stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="32" cy="38" rx="12" ry="13" fill={c2} />
          <circle cx="25" cy="29" r="3" fill="#0f172a" />
          <circle cx="39" cy="29" r="3" fill="#0f172a" />
          <polygon points="28,34 36,34 32,39" fill="#f59e0b" />
        </g>
      )}

      {species === 'axolotl' && (
        <g>
          <path d="M16 26 L6 20 M15 32 L5 32 M16 38 L7 42" stroke={c2} strokeWidth="4" strokeLinecap="round" />
          <path d="M48 26 L58 20 M49 32 L59 32 M48 38 L57 42" stroke={c2} strokeWidth="4" strokeLinecap="round" />
          <rect x="16" y="20" width="32" height="28" rx="14" fill={c1} stroke="#831843" strokeWidth="2.4" />
          <circle cx="25" cy="33" r="3" fill="#1e1b4b" />
          <circle cx="39" cy="33" r="3" fill="#1e1b4b" />
          <path d="M27 40 Q32 43 37 40" fill="none" stroke="#831843" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {species === 'butterfly' && (
        <g>
          <ellipse cx="20" cy="28" rx="12" ry="14" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="44" cy="28" rx="12" ry="14" fill={c1} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="22" cy="44" rx="8" ry="8" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <ellipse cx="42" cy="44" rx="8" ry="8" fill={c2} stroke="#1e1b4b" strokeWidth="2" />
          <rect x="29" y="18" width="6" height="32" rx="3" fill="#1e1b4b" />
        </g>
      )}

      {species === 'capybara' && (
        <g>
          <ellipse cx="20" cy="20" rx="4" ry="5" fill={c1} stroke="#451a03" strokeWidth="2" />
          <ellipse cx="44" cy="20" rx="4" ry="5" fill={c1} stroke="#451a03" strokeWidth="2" />
          <rect x="14" y="20" width="36" height="30" rx="12" fill={c1} stroke="#451a03" strokeWidth="2.4" />
          <line x1="22" y1="30" x2="28" y2="30" stroke="#1e1b4b" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="36" y1="30" x2="42" y2="30" stroke="#1e1b4b" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="32" cy="38" rx="7" ry="5" fill={c2} opacity="0.6" />
          <circle cx="32" cy="14" r="5.5" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
        </g>
      )}

      {species === 'slime' && (
        <g>
          <rect x="14" y="18" width="36" height="34" rx="10" fill={c1} stroke="#0f172a" strokeWidth="2.4" />
          <rect x="20" y="24" width="24" height="20" rx="6" fill={c2} opacity="0.65" />
          <rect x="22" y="31" width="5" height="5" rx="1" fill="#0f172a" />
          <rect x="37" y="31" width="5" height="5" rx="1" fill="#0f172a" />
          <path d="M27 42 Q32 45 37 42" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {species === 'phoenix' && (
        <g>
          <path d="M16 32 L4 16 L20 22" fill={c1} stroke="#9a3412" strokeWidth="2" />
          <path d="M48 32 L60 16 L44 22" fill={c1} stroke="#9a3412" strokeWidth="2" />
          <polygon points="27,18 32,6 37,18" fill={c2} />
          <ellipse cx="32" cy="34" rx="14" ry="16" fill={c1} stroke="#7c2d12" strokeWidth="2.4" />
          <ellipse cx="32" cy="40" rx="8" ry="8" fill={c2} />
          <circle cx="26" cy="30" r="2.8" fill="#1e1b4b" />
          <circle cx="38" cy="30" r="2.8" fill="#1e1b4b" />
          <polygon points="29,34 35,34 32,39" fill="#fef08a" />
        </g>
      )}

      {hasCrown && (
        <polygon
          points="24,14 27,6 32,12 37,6 40,14"
          fill="#fde047"
          stroke="#92400e"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
};
