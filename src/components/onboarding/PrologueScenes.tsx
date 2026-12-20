import React from 'react';
import {Flame, Sparkles} from 'lucide-react';
import type {AvatarConfig} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../avatar/ArinaAvatar';
import {PROLOGUE_FRIENDS_PETS} from './prologueData';

export const SceneTwilightForest: React.FC = () => (
  <svg viewBox="0 0 360 228" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="daySkyP1" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="58%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#fb923c" />
      </linearGradient>
      <linearGradient id="duskVeilP1" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0f0a2b" />
        <stop offset="68%" stopColor="#2e1065" />
        <stop offset="100%" stopColor="#1e1b4b" />
      </linearGradient>
      <radialGradient id="campGlowP1" cx="50%" cy="72%" r="44%">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Bright Golden Day Sky */}
    <rect width="360" height="228" fill="url(#daySkyP1)" />

    {/* Setting Sun */}
    <g transform="translate(180, 68)">
      <g className="animate-sun-sink">
        <circle cx="0" cy="0" r="46" fill="#fde047" opacity="0.26" />
        <circle cx="0" cy="0" r="29" fill="#fef08a" opacity="0.94" />
      </g>
    </g>

    {/* Distant golden pine hills */}
    <path d="M0,156 Q90,122 180,152 Q270,118 360,154 L360,228 L0,228 Z" fill="#15803d" />

    {/* Layered pine silhouettes */}
    <polygon points="4,208 42,76 80,208" fill="#166534" />
    <polygon points="54,214 94,102 134,214" fill="#14532d" />
    <polygon points="226,214 266,100 306,214" fill="#14532d" />
    <polygon points="280,208 318,74 356,208" fill="#166534" />
    <ellipse cx="180" cy="222" rx="220" ry="44" fill="#14532d" />

    {/* Cute animals peeking out from trees */}
    <g className="animate-animal-hide">
      <g transform="translate(94, 158)">
        <ellipse cx="-4.2" cy="-9" rx="2.6" ry="6.2" fill="#fde68a" />
        <ellipse cx="4.2" cy="-9" rx="2.6" ry="6.2" fill="#fde68a" />
        <circle cx="0" cy="0" r="8.2" fill="#fde68a" />
        <circle cx="-3" cy="-1" r="1.4" fill="#1e1b4b" />
        <circle cx="3" cy="-1" r="1.4" fill="#1e1b4b" />
      </g>
      <g transform="translate(262, 156)">
        <polygon points="-7,-6 -4,-14 0,-7" fill="#fbcfe8" />
        <polygon points="7,-6 4,-14 0,-7" fill="#fbcfe8" />
        <circle cx="0" cy="0" r="8.8" fill="#fbcfe8" />
        <circle cx="-3" cy="-1" r="1.4" fill="#1e1b4b" />
        <circle cx="3" cy="-1" r="1.4" fill="#1e1b4b" />
      </g>
    </g>

    {/* Twilight Veil fading over the sunlit forest */}
    <rect width="360" height="228" fill="url(#duskVeilP1)" className="animate-twilight-veil" />

    {/* Twinkling stars */}
    <g className="animate-twinkle">
      <circle cx="48" cy="34" r="2.2" fill="#fef08a" />
      <circle cx="114" cy="24" r="1.7" fill="#c4b5fd" />
      <circle cx="228" cy="46" r="1.9" fill="#fef08a" />
      <circle cx="298" cy="30" r="2.4" fill="#e0f2fe" />
      <circle cx="164" cy="28" r="1.4" fill="#fff" />
      <circle cx="328" cy="64" r="1.6" fill="#fde68a" />
    </g>

    {/* Dimming Great Campfire */}
    <ellipse cx="180" cy="182" rx="86" ry="30" fill="url(#campGlowP1)" className="animate-pulse" />
    <ellipse cx="180" cy="189" rx="46" ry="9" fill="#1c1917" opacity="0.48" />
    <rect x="148" y="177" width="64" height="11" rx="5.5" transform="rotate(-10 180 182)" fill="#5c2d16" />
    <rect x="148" y="177" width="64" height="11" rx="5.5" transform="rotate(10 180 182)" fill="#78350f" />
    <g transform="translate(180, 178)">
      <g className="animate-flame" style={{transformBox: 'fill-box', transformOrigin: 'bottom center'}}>
        <path d="M0 -34 C15 -18 13 -1 0 2 C-13 -1 -15 -18 0 -34 Z" fill="#f97316" opacity="0.9" />
        <path d="M0 -20 C8 -11 7 -1 0 2 C-7 -1 -8 -11 0 -20 Z" fill="#fde047" />
      </g>
    </g>
    <circle cx="178" cy="132" r="6.5" fill="#e2e8f0" opacity="0.24" className="animate-spark-rise" />
    <circle cx="192" cy="144" r="3" fill="#fde68a" opacity="0.65" className="animate-spark-rise" style={{animationDelay: '0.7s'}} />
  </svg>
);

export const SceneSparkChoosesArina: React.FC<{avatar: AvatarConfig}> = ({avatar}) => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_18%,#453289_0%,#1b1542_55%,#0e222a_100%)]">
    {/* Soft feathered radial light beam & twinkling night backdrop (NO sharp rectangle!) */}
    <svg
      viewBox="0 0 360 228"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="arinaSoftHaloP2" cx="50%" cy="54%" r="48%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="beamTopP2" cx="50%" cy="0%" r="72%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.46" />
          <stop offset="42%" stopColor="#fde047" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
        <filter id="softBlurP2" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>

      {/* Soft top-down diffused glow cone blurred smoothly */}
      <ellipse cx="180" cy="48" rx="120" ry="118" fill="url(#beamTopP2)" filter="url(#softBlurP2)" />
      <path d="M135,-8 Q180,2 225,-8 L272,226 Q180,204 88,226 Z" fill="url(#beamTopP2)" opacity="0.55" filter="url(#softBlurP2)" />
      <circle cx="180" cy="126" r="102" fill="url(#arinaSoftHaloP2)" />

      {/* Grounded mossy clearing disc */}
      <ellipse cx="180" cy="204" rx="132" ry="26" fill="#0d2e29" opacity="0.88" />
      <ellipse cx="180" cy="196" rx="68" ry="13" fill="#fbbf24" opacity="0.22" filter="url(#softBlurP2)" />

      {/* Subtle pine silhouettes flanking the clearing */}
      <polygon points="-4,228 32,96 68,228" fill="#13193e" opacity="0.72" />
      <polygon points="292,228 328,92 364,228" fill="#13193e" opacity="0.72" />

      {/* Stars */}
      <g className="animate-twinkle">
        <circle cx="62" cy="38" r="2" fill="#fef08a" />
        <circle cx="98" cy="70" r="1.4" fill="#c4b5fd" />
        <circle cx="294" cy="42" r="2.2" fill="#e0f2fe" />
        <circle cx="262" cy="76" r="1.5" fill="#fde68a" />
      </g>

      {/* Floating silver owl feather drifting down on the left */}
      <g transform="translate(86, 66)">
        <g className="animate-feather-drift">
          <path
            d="M0,-14 C10,-8 12,8 0,16 C-6,8 -6,-6 0,-14 Z"
            fill="#e2e8f0"
            stroke="#94a3b8"
            strokeWidth="1"
            opacity="0.92"
          />
          <line x1="0" y1="-12" x2="0" y2="21" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </g>
    </svg>

    {/* Arina grounded nicely on the warm clearing */}
    <div className="relative z-10 mt-3 flex flex-col items-center">
      <ArinaAvatar
        avatar={avatar}
        showPet
        animated
        className="w-36 h-40 drop-shadow-[0_0_24px_rgba(253,224,71,0.45)]"
      />
    </div>

    {/* Golden Spark floating clearly right beside Arina's hand/wand (never behind her hair!) */}
    <div
      className="pointer-events-none absolute right-[16%] sm:right-[21%] top-[44%] z-20 animate-float-slow"
      aria-hidden="true"
    >
      <div className="relative flex h-10 w-10 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-amber-300/45 blur-md animate-pulse" />
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-yellow-100 via-amber-200 to-orange-300 shadow-[0_0_18px_#fde047]">
          <Sparkles className="w-4 h-4 text-amber-800" />
        </span>
      </div>
    </div>
  </div>
);

interface SceneIgniteCampfireProps {
  ignitionProgress: number; // 0..100
  isIgnited: boolean;
  onTapIgnite: () => void;
  onHoldStart: () => void;
  onHoldEnd: () => void;
}

export const SceneIgniteCampfire: React.FC<SceneIgniteCampfireProps> = ({
  ignitionProgress,
  isIgnited,
  onTapIgnite,
  onHoldStart,
  onHoldEnd,
}) => {
  const emberOpacity = Math.min(1, 0.14 + (ignitionProgress / 100) * 0.86);
  const ringCircumference = 2 * Math.PI * 52;
  const strokeDashoffset =
    ringCircumference - (Math.min(100, ignitionProgress) / 100) * ringCircumference;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_62%,#3c234d_0%,#1d1438_58%,#130f2a_100%)]">
      {/* Subtle pine silhouettes framing hearth */}
      <svg
        viewBox="0 0 360 228"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        aria-hidden="true"
      >
        <polygon points="-8,228 28,74 64,228" fill="#11102a" />
        <polygon points="296,228 332,72 368,228" fill="#11102a" />
        <g className="animate-twinkle">
          <circle cx="72" cy="36" r="1.8" fill="#fde68a" />
          <circle cx="286" cy="40" r="2" fill="#e0f2fe" />
          <circle cx="144" cy="24" r="1.5" fill="#c4b5fd" />
        </g>
      </svg>

      {/* Warm expanding fire glow */}
      <div
        className="pointer-events-none absolute h-56 w-56 rounded-full bg-orange-400 blur-3xl transition-opacity duration-300"
        style={{opacity: isIgnited ? 0.56 : (ignitionProgress / 100) * 0.36}}
      />

      {/* Interactive Ring + Campfire Logs */}
      <button
        type="button"
        data-testid="ignite-campfire-btn"
        aria-label={isIgnited ? 'Костёр горит!' : 'Удерживай или нажми 3 раза, чтобы зажечь костёр'}
        onClick={onTapIgnite}
        onPointerDown={onHoldStart}
        onPointerUp={onHoldEnd}
        onPointerLeave={onHoldEnd}
        onPointerCancel={onHoldEnd}
        className={`game-btn relative flex h-40 w-40 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
          !isIgnited ? 'cursor-pointer active:scale-95' : 'cursor-default'
        }`}
      >
        {!isIgnited && (
          <span
            className="animate-ignite-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 border-amber-300/60"
            aria-hidden="true"
          />
        )}

        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={isIgnited ? '#fde047' : '#fb923c'}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-150"
          />
        </svg>

        <svg viewBox="0 0 100 94" className="relative z-10 h-28 w-28 overflow-visible" aria-hidden="true">
          {/* Hearth stones */}
          <ellipse cx="26" cy="72" rx="7" ry="4.2" fill="#475569" stroke="#1e293b" strokeWidth="1.2" />
          <ellipse cx="74" cy="72" rx="7" ry="4.2" fill="#475569" stroke="#1e293b" strokeWidth="1.2" />
          <ellipse cx="50" cy="76" rx="9" ry="4" fill="#64748b" stroke="#1e293b" strokeWidth="1.2" />

          <rect
            x="16"
            y="60"
            width="68"
            height="13"
            rx="6.5"
            transform="rotate(-11 50 66)"
            fill={ignitionProgress > 30 || isIgnited ? '#9a3412' : '#57301b'}
            stroke="#3a1706"
            strokeWidth="1.8"
          />
          <rect
            x="16"
            y="60"
            width="68"
            height="13"
            rx="6.5"
            transform="rotate(11 50 66)"
            fill={ignitionProgress > 30 || isIgnited ? '#c2410c' : '#6c3b20'}
            stroke="#3a1706"
            strokeWidth="1.8"
          />
          <ellipse cx="50" cy="63" rx="18" ry="6" fill="#fb923c" opacity={emberOpacity} />

          {(ignitionProgress > 15 || isIgnited) && (
            <g
              style={{
                transformOrigin: '50px 62px',
                transform: `scale(${isIgnited ? 1.18 : 0.45 + (ignitionProgress / 100) * 0.55})`,
                transition: 'transform 180ms ease-out',
              }}
            >
              <g className="animate-flame" style={{transformBox: 'fill-box', transformOrigin: 'bottom center'}}>
                <path d="M50 8 C75 32 73 59 50 64 C27 59 25 32 50 8 Z" fill="#f97316" />
                <path d="M50 22 C66 37 64 56 50 61 C36 56 34 37 50 22 Z" fill="#fde047" />
                <path d="M50 36 C58 45 57 55 50 58 C43 55 42 45 50 36 Z" fill="#fefce8" />
              </g>
            </g>
          )}
        </svg>

        {(ignitionProgress > 20 || isIgnited) && (
          <>
            <span
              style={{left: '32%', bottom: '44%'}}
              className="animate-spiral-spark pointer-events-none absolute h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]"
            />
            <span
              style={{left: '62%', bottom: '48%', animationDelay: '0.45s'}}
              className="animate-spiral-spark pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-orange-300"
            />
          </>
        )}
      </button>

      <div className="relative z-10 mt-2 flex items-center gap-1.5 text-xs font-black">
        {isIgnited ? (
          <span className="inline-flex items-center gap-1.5 text-amber-200">
            <Flame className="w-4 h-4 text-orange-400" />
            Костёр пахнет хвоей и мёдом!
          </span>
        ) : (
          <span className="text-amber-300">
            {ignitionProgress > 0
              ? `Ещё чуть-чуть… ${Math.round(ignitionProgress)}%`
              : 'Удерживай или нажми 3 раза!'}
          </span>
        )}
      </div>
    </div>
  );
};

export const SceneShadowDeerMystery: React.FC = () => (
  <svg viewBox="0 0 360 228" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="deerSkyP4" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0e0a2a" />
        <stop offset="56%" stopColor="#261957" />
        <stop offset="100%" stopColor="#132e3b" />
      </linearGradient>
      <radialGradient id="moonHaloDeerP4" cx="50%" cy="38%" r="36%">
        <stop offset="0%" stopColor="#e0e7ff" stopOpacity="0.44" />
        <stop offset="55%" stopColor="#a78bfa" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mistBandP4" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0" />
        <stop offset="50%" stopColor="#c4b5fd" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0" />
      </linearGradient>
      <filter id="deerGlowP4" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <rect width="360" height="228" fill="url(#deerSkyP4)" />

    {/* Large misty moon */}
    <circle cx="180" cy="88" r="98" fill="url(#moonHaloDeerP4)" />
    <circle cx="180" cy="84" r="44" fill="#eef2ff" opacity="0.22" />
    <circle cx="180" cy="84" r="34" fill="#e0e7ff" opacity="0.72" />

    {/* Stars & Forest Chronicle runes */}
    <g className="animate-twinkle">
      <circle cx="52" cy="36" r="2" fill="#fde68a" />
      <circle cx="96" cy="24" r="1.4" fill="#c4b5fd" />
      <circle cx="272" cy="30" r="2.2" fill="#fde68a" />
      <circle cx="312" cy="56" r="1.6" fill="#e0f2fe" />
      <circle cx="122" cy="58" r="1.4" fill="#fff" />
      <circle cx="242" cy="60" r="1.6" fill="#a78bfa" />
    </g>

    {/* Distant misty pine ridges */}
    <polygon points="0,206 38,88 76,206" fill="#181642" />
    <polygon points="56,214 96,108 136,214" fill="#1e1b4b" />
    <polygon points="228,214 268,106 308,214" fill="#1e1b4b" />
    <polygon points="286,208 326,86 366,208" fill="#181642" />

    {/* Enchanted Shadow Deer silhouette centered in the moonlight */}
    <g transform="translate(180, 138)">
      <g className="animate-float-slow">
        {/* Glowing enchanted antlers */}
        <g
          stroke="#fde68a"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          filter="url(#deerGlowP4)"
        >
          <path d="M-9,-38 C-18,-56 -32,-60 -42,-72 M-22,-54 L-24,-68 M-31,-61 L-38,-56" />
          <path d="M9,-38 C18,-56 32,-60 42,-72 M22,-54 L24,-68 M31,-61 L38,-56" />
        </g>

        {/* Soft star-buds at antler tips */}
        <circle cx="-42" cy="-72" r="3" fill="#fef08a" className="animate-twinkle" />
        <circle cx="-24" cy="-68" r="2.2" fill="#c4b5fd" className="animate-twinkle" />
        <circle cx="42" cy="-72" r="3" fill="#fef08a" className="animate-twinkle" />
        <circle cx="24" cy="-68" r="2.2" fill="#c4b5fd" className="animate-twinkle" />

        {/* Regal neck, head & body */}
        <path
          d="M-38,26 C-34,2 -14,-10 -8,-28 L-14,-35 L-4,-38 L6,-42 C14,-41 20,-34 22,-30 L12,-24 C10,-16 8,-4 22,6 C34,14 40,26 42,46 L32,46 L28,28 L12,30 L10,50 L2,50 L-2,30 L-18,30 L-24,50 L-33,50 L-30,30 C-36,28 -40,28 -38,26 Z"
          fill="#100b29"
          stroke="#a78bfa"
          strokeWidth="1.8"
        />
        {/* Kind luminous eyes */}
        <circle cx="10" cy="-33" r="2.2" fill="#fef08a" />
        {/* Faint glowing Forest Rune on shoulder */}
        <polygon points="0,4 5,11 0,18 -5,11" fill="#fde047" opacity="0.65" />
      </g>
    </g>

    {/* Ground hill & drifting mist ribbons */}
    <ellipse cx="180" cy="222" rx="220" ry="38" fill="#0f202c" />
    <ellipse cx="180" cy="196" rx="170" ry="14" fill="url(#mistBandP4)" className="animate-pulse" />
    <ellipse cx="145" cy="186" rx="115" ry="9" fill="url(#mistBandP4)" opacity="0.8" />

    {/* Floating fireflies hinting at awakening */}
    <g className="animate-firefly-drift">
      <circle cx="116" cy="112" r="2.8" fill="#fde047" />
      <circle cx="246" cy="126" r="2.5" fill="#fef08a" />
    </g>
  </svg>
);

export const SceneTwoPortals: React.FC = () => (
  <div className="grid h-full w-full grid-cols-2 overflow-hidden">
    {/* Left: Glowing Stone Arch Portal to Crystal Mine + complete cute Slime */}
    <div className="relative flex items-center justify-center bg-gradient-to-b from-[#072a28] via-[#0c3f3b] to-[#081d22] border-r border-amber-200/20 p-1.5">
      <svg viewBox="0 0 164 196" preserveAspectRatio="xMidYMid meet" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="portalInnerP5" cx="50%" cy="56%" r="52%">
            <stop offset="0%" stopColor="#5eead4" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#0f766e" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#042f2e" stopOpacity="0.95" />
          </radialGradient>
          <radialGradient id="mineAmbientP5" cx="50%" cy="52%" r="50%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="82" cy="96" r="74" fill="url(#mineAmbientP5)" className="animate-pulse" />

        {/* Mossy cave ground */}
        <ellipse cx="82" cy="164" rx="76" ry="20" fill="#062825" />
        <path d="M10,162 Q82,148 154,162 L154,174 L10,174 Z" fill="#0f4c45" opacity="0.65" />

        {/* Glowing portal arch back */}
        <path d="M36,158 L36,92 A46,52 0 0 1 128,92 L128,158 Z" fill="url(#portalInnerP5)" />

        {/* Stone arch masonry frame */}
        <path
          d="M24,160 L24,90 A58,64 0 0 1 140,90 L140,160 L124,160 L124,92 A42,48 0 0 0 40,92 L40,160 Z"
          fill="#334155"
          stroke="#0f172a"
          strokeWidth="2"
        />
        {/* Arch keystone + stone seams */}
        <polygon points="72,26 92,26 88,43 76,43" fill="#475569" stroke="#0f172a" strokeWidth="1.4" />
        <line x1="25" y1="112" x2="39" y2="112" stroke="#0f172a" strokeWidth="1.6" />
        <line x1="25" y1="136" x2="39" y2="136" stroke="#0f172a" strokeWidth="1.6" />
        <line x1="125" y1="112" x2="139" y2="112" stroke="#0f172a" strokeWidth="1.6" />
        <line x1="125" y1="136" x2="139" y2="136" stroke="#0f172a" strokeWidth="1.6" />

        {/* Decorative crystals on arch pillars */}
        <g transform="translate(26, 78)">
          <g className="animate-crystal-spin">
            <polygon points="0,-16 9,0 0,14 -9,0" fill="#34d399" stroke="#a7f3d0" strokeWidth="1.4" />
          </g>
        </g>
        <g transform="translate(138, 76)">
          <g className="animate-crystal-spin" style={{animationDelay: '0.7s'}}>
            <polygon points="0,-14 8,0 0,13 -8,0" fill="#2dd4bf" stroke="#ccfbf1" strokeWidth="1.4" />
          </g>
        </g>
        {/* Small bottom crystal clusters */}
        <polygon points="16,158 24,138 33,158" fill="#10b981" stroke="#a7f3d0" strokeWidth="1" />
        <polygon points="131,158 140,134 150,158" fill="#14b8a6" stroke="#99f6e4" strokeWidth="1" />

        {/* Floating sparkle particles inside portal */}
        <circle cx="64" cy="70" r="2.2" fill="#fef08a" className="animate-twinkle" />
        <circle cx="104" cy="64" r="1.9" fill="#ccfbf1" className="animate-twinkle" />

        {/* Whole cute Slime standing firmly on the ground (never clipped!) */}
        <g transform="translate(55, 102)">
          <ellipse cx="27" cy="54" rx="22" ry="5" fill="#022c22" opacity="0.48" />
          <g className="animate-monster-bounce">
            <rect x="2" y="14" width="50" height="39" rx="14" fill="#10b981" stroke="#065f46" strokeWidth="2.4" />
            <ellipse cx="16" cy="24" rx="8" ry="4" fill="#a7f3d0" opacity="0.5" />
            <polygon points="12,14 17,2 27,11 37,2 42,14" fill="#fde047" stroke="#b45309" strokeWidth="1.3" />
            <circle cx="18" cy="31" r="3.8" fill="#022c22" />
            <circle cx="36" cy="31" r="3.8" fill="#022c22" />
            <circle cx="17" cy="29.5" r="1.3" fill="#fff" />
            <circle cx="35" cy="29.5" r="1.3" fill="#fff" />
            <path d="M21,41 Q27,46 33,41" stroke="#022c22" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        </g>

        <text x="82" y="185" textAnchor="middle" fill="#a7f3d0" fontSize="11.5" fontWeight="900">
          Кристальная Шахта
        </text>
      </svg>
    </div>

    {/* Right: Multi-story Owl Tower with shingled roof, arched windows & whole Wise Owl */}
    <div className="relative flex items-center justify-center bg-gradient-to-b from-[#3d2159] via-[#7c3e66] to-[#d97706]/85 p-1.5">
      <svg viewBox="0 0 164 196" preserveAspectRatio="xMidYMid meet" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="sunsetOwlP5" cx="50%" cy="66%" r="48%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="82" cy="118" r="68" fill="url(#sunsetOwlP5)" />
        {/* Twinkling stars above roof */}
        <g className="animate-twinkle">
          <circle cx="30" cy="32" r="1.8" fill="#fef08a" />
          <circle cx="136" cy="36" r="2" fill="#e0f2fe" />
          <circle cx="48" cy="60" r="1.3" fill="#fde68a" />
        </g>

        {/* Ground mound */}
        <ellipse cx="82" cy="164" rx="76" ry="20" fill="#431d47" />

        {/* Multi-story fairytale tower */}
        {/* Floor 1 (base) */}
        <rect x="44" y="128" width="76" height="32" rx="3" fill="#7c5646" stroke="#3e2723" strokeWidth="2" />
        <rect x="70" y="135" width="24" height="25" rx="12" fill="#fef08a" stroke="#78350f" strokeWidth="1.5" />
        <line x1="82" y1="135" x2="82" y2="160" stroke="#92400e" strokeWidth="1.2" />

        {/* Floor 2 (middle) */}
        <rect x="49" y="96" width="66" height="33" rx="3" fill="#8d6250" stroke="#3e2723" strokeWidth="2" />
        <rect x="61" y="104" width="14" height="19" rx="7" fill="#fde047" stroke="#78350f" strokeWidth="1.2" />
        <rect x="89" y="104" width="14" height="19" rx="7" fill="#fde047" stroke="#78350f" strokeWidth="1.2" />

        {/* Floor 3 (upper belfry) */}
        <rect x="54" y="68" width="56" height="30" rx="3" fill="#9c6e5b" stroke="#3e2723" strokeWidth="2" />
        <rect x="69" y="74" width="26" height="20" rx="13" fill="#fffbeb" stroke="#78350f" strokeWidth="1.5" />

        {/* Stone divider ledges */}
        <rect x="42" y="126" width="80" height="5" rx="2" fill="#5c3e32" />
        <rect x="47" y="94" width="70" height="5" rx="2" fill="#5c3e32" />
        <rect x="50" y="65" width="64" height="5" rx="2" fill="#5c3e32" />

        {/* Pointed Shingled Roof */}
        <polygon points="44,66 82,28 120,66" fill="#6b21a8" stroke="#3b0764" strokeWidth="2" strokeLinejoin="round" />
        <path d="M58,52 Q82,58 106,52" fill="none" stroke="#a855f7" strokeWidth="1.6" opacity="0.7" />
        <path d="M68,42 Q82,47 96,42" fill="none" stroke="#a855f7" strokeWidth="1.6" opacity="0.7" />
        {/* Spire finial */}
        <line x1="82" y1="28" x2="82" y2="18" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
        <circle cx="82" cy="17" r="3" fill="#fef08a" />

        {/* Complete Wise Owl perched cleanly inside the upper arched window frame */}
        <g transform="translate(124, 52)">
          <g className="animate-float-slow">
            <ellipse cx="-12" cy="2" rx="8.5" ry="4.5" fill="#d97706" className="animate-owl-wing" />
            <ellipse cx="12" cy="2" rx="8.5" ry="4.5" fill="#d97706" className="animate-owl-wing-right" />
            <ellipse cx="0" cy="3" rx="11.5" ry="12.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" />
            <polygon points="-8,-6 -11,-13 -3,-9" fill="#d97706" />
            <polygon points="8,-6 11,-13 3,-9" fill="#d97706" />
            <circle cx="-4.2" cy="0" r="3.9" fill="#fffbeb" />
            <circle cx="4.2" cy="0" r="3.9" fill="#fffbeb" />
            <circle cx="-4.2" cy="0" r="1.8" fill="#1e1b4b" />
            <circle cx="4.2" cy="0" r="1.8" fill="#1e1b4b" />
            <polygon points="-2.4,4 2.4,4 0,7.8" fill="#fb923c" />
          </g>
        </g>

        <text x="82" y="185" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="900">
          Башня Совы
        </text>
      </svg>
    </div>
  </div>
);

export const SceneFriendsCircle: React.FC = () => {
  // Pushed deeper inside the frame so tall bunny ears & top hats NEVER clip
  const positions = [
    {left: '21%', top: '28%', delay: '0s'},
    {left: '79%', top: '28%', delay: '0.35s'},
    {left: '14%', top: '57%', delay: '0.7s'},
    {left: '86%', top: '57%', delay: '1.05s'},
    {left: '28%', top: '79%', delay: '0.5s'},
    {left: '72%', top: '79%', delay: '0.9s'},
  ];

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_55%,#302169_0%,#1c1642_60%,#112a2e_100%)]">
      {/* Subtle warm campfire ring behind scroll */}
      <div className="pointer-events-none absolute h-44 w-44 rounded-full bg-amber-300/20 blur-2xl animate-pulse" />
      <div className="pointer-events-none absolute h-36 w-52 rounded-full border border-amber-200/15" />

      {/* Center glowing Forest Chronicle scroll */}
      <div className="relative z-10 flex flex-col items-center justify-center rounded-2xl border border-amber-300/65 bg-gradient-to-b from-amber-100 to-amber-200 px-5 py-3 text-center shadow-[0_0_24px_rgba(251,191,36,0.45)]">
        <span className="text-2xl leading-none">📜</span>
        <span className="mt-1 text-[10px] font-black uppercase tracking-wider text-amber-950">
          Лесная
          <br />
          Хроника
        </span>
      </div>

      {/* Ring of 6 full-body hopping PetSprites with generous top/bottom safe padding */}
      {PROLOGUE_FRIENDS_PETS.map((petId, idx) => (
        <div
          key={petId}
          style={{
            left: positions[idx].left,
            top: positions[idx].top,
            animationDelay: positions[idx].delay,
          }}
          className="animate-pet-hop absolute -translate-x-1/2 -translate-y-1/2 drop-shadow-lg"
        >
          <PetSprite petId={petId} className="w-11 h-11" />
        </div>
      ))}
    </div>
  );
};

export const SceneOwlWisdom: React.FC = () => (
  <svg viewBox="0 0 360 228" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="owlSkyP7" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#161038" />
        <stop offset="65%" stopColor="#352059" />
        <stop offset="100%" stopColor="#5b2c5b" />
      </linearGradient>
      <radialGradient id="lanternGlowP7" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.62" />
        <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="360" height="228" fill="url(#owlSkyP7)" />
    <circle cx="180" cy="112" r="102" fill="url(#lanternGlowP7)" className="animate-pulse" />

    {/* Twinkling stars */}
    <g className="animate-twinkle">
      <circle cx="48" cy="34" r="2" fill="#fef08a" />
      <circle cx="106" cy="52" r="1.4" fill="#c4b5fd" />
      <circle cx="268" cy="36" r="2.2" fill="#fef08a" />
      <circle cx="312" cy="70" r="1.6" fill="#e0f2fe" />
    </g>

    {/* Warm hanging lantern on left */}
    <g transform="translate(86, 56)">
      <line x1="0" y1="-56" x2="0" y2="8" stroke="#fde68a" strokeWidth="1.6" opacity="0.6" />
      <circle cx="0" cy="24" r="30" fill="url(#lanternGlowP7)" />
      <rect x="-11" y="10" width="22" height="26" rx="5" fill="#fef08a" stroke="#92400e" strokeWidth="2" />
      <rect x="-13" y="7" width="26" height="5" rx="2" fill="#78350f" />
      <rect x="-13" y="34" width="26" height="5" rx="2" fill="#78350f" />
    </g>

    {/* Cozy mossy oak branch */}
    <path d="M-8,176 Q140,152 246,164 Q306,170 368,158 L368,180 Q280,192 180,180 Q80,170 -8,196 Z" fill="#4e342e" stroke="#2d1b15" strokeWidth="2" />
    <ellipse cx="144" cy="158" rx="34" ry="5" fill="#15803d" opacity="0.72" />

    {/* Open glowing storybook perched on branch */}
    <g transform="translate(226, 134)">
      <path d="M-34,12 Q-16,4 0,14 Q16,4 34,12 L30,30 Q14,22 0,32 Q-14,22 -30,30 Z" fill="#fef3c7" stroke="#92400e" strokeWidth="1.8" />
      <line x1="0" y1="14" x2="0" y2="32" stroke="#b45309" strokeWidth="1.5" />
      <line x1="-22" y1="16" x2="-8" y2="18" stroke="#d97706" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="-21" y1="22" x2="-8" y2="23" stroke="#d97706" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="8" y1="18" x2="22" y2="16" stroke="#d97706" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="8" y1="23" x2="21" y2="22" stroke="#d97706" strokeWidth="1.4" strokeLinecap="round" />
    </g>

    {/* Wise Owl perched on the branch */}
    <g transform="translate(148, 120)">
      <g className="animate-breathe" style={{transformBox: 'fill-box', transformOrigin: 'bottom center'}}>
        {/* Talons */}
        <path d="M-12,38 L-12,44 M-7,38 L-7,44 M7,38 L7,44 M12,38 L12,44" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />
        {/* Wings */}
        <ellipse cx="-26" cy="14" rx="11" ry="20" transform="rotate(14 -26 14)" fill="#b45309" stroke="#78350f" strokeWidth="1.8" />
        <ellipse cx="26" cy="14" rx="11" ry="20" transform="rotate(-14 26 14)" fill="#b45309" stroke="#78350f" strokeWidth="1.8" />
        {/* Body */}
        <ellipse cx="0" cy="8" rx="25" ry="30" fill="#d97706" stroke="#78350f" strokeWidth="2" />
        <ellipse cx="0" cy="16" rx="16" ry="18" fill="#fef3c7" opacity="0.88" />
        {/* Ear tufts */}
        <polygon points="-16,-16 -22,-31 -6,-21" fill="#b45309" />
        <polygon points="16,-16 22,-31 6,-21" fill="#b45309" />
        {/* Spectacles & warm eyes */}
        <circle cx="-9" cy="-4" r="8.5" fill="#fffbeb" stroke="#78350f" strokeWidth="1.8" />
        <circle cx="9" cy="-4" r="8.5" fill="#fffbeb" stroke="#78350f" strokeWidth="1.8" />
        <line x1="-1" y1="-4" x2="1" y2="-4" stroke="#78350f" strokeWidth="2" />
        <circle cx="-8.5" cy="-4" r="3.4" fill="#1e1b4b" />
        <circle cx="9.5" cy="-4" r="3.4" fill="#1e1b4b" />
        <circle cx="-9.8" cy="-5.4" r="1.3" fill="#fff" />
        <circle cx="8.2" cy="-5.4" r="1.3" fill="#fff" />
        {/* Beak */}
        <polygon points="-4,3 4,3 0,10" fill="#fb923c" stroke="#9a3412" strokeWidth="1" />
        {/* Scholar cap */}
        <polygon points="-18,-23 0,-32 18,-23 0,-16" fill="#312e81" stroke="#fde047" strokeWidth="1.2" />
        <line x1="16" y1="-23" x2="21" y2="-11" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </g>

    {/* Firefly hints rising from the open spellbook */}
    <g className="animate-firefly-drift">
      <circle cx="222" cy="116" r="4" fill="#fef08a" />
      <circle cx="222" cy="116" r="9" fill="#fde047" opacity="0.28" />
    </g>
    <g className="animate-firefly-drift" style={{animationDelay: '1.1s'}}>
      <circle cx="256" cy="96" r="3.2" fill="#fde68a" />
      <circle cx="256" cy="96" r="7" fill="#fbbf24" opacity="0.25" />
    </g>
    <g className="animate-firefly-drift" style={{animationDelay: '2.1s'}}>
      <circle cx="196" cy="76" r="3" fill="#a7f3d0" />
    </g>
  </svg>
);

export const SceneDawnOathBackdrop: React.FC<{avatar: AvatarConfig}> = ({avatar}) => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#311b69] via-[#9d4479] to-[#f59e0b]">
    {/* Rotating Sunrise Rays */}
    <svg
      viewBox="0 0 240 240"
      className="animate-sunrise-rays pointer-events-none absolute h-72 w-72 opacity-32"
      aria-hidden="true"
    >
      {Array.from({length: 12}, (_, i) => (
        <polygon
          key={i}
          points="120,120 108,8 132,8"
          fill="#fef08a"
          transform={`rotate(${i * 30} 120 120)`}
        />
      ))}
    </svg>

    {/* Golden Sun Horizon */}
    <div className="pointer-events-none absolute bottom-0 h-20 w-52 rounded-t-full bg-amber-200/48 blur-md" />

    <div className="relative z-10 flex flex-col items-center">
      <ArinaAvatar
        avatar={avatar}
        showPet
        animated
        className="w-28 h-32 drop-shadow-[0_6px_18px_rgba(255,255,255,0.45)]"
      />
    </div>
  </div>
);
