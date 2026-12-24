import React from 'react';
import {BookOpen, CloudDownload, Play} from 'lucide-react';
import {BG_SPLASH} from '../../assets/backgrounds';
import {audioEngine} from '../../audio/AudioEngine';
import type {AvatarConfig} from '../../types/game';
import {ArinaAvatar} from '../avatar/ArinaAvatar';
import {SnowfallOverlay, WarmGarland} from '../../theme/SeasonalDecor';
import type {ActiveSeasonalTheme} from '../../theme/seasons';

interface SplashScreenProps {
  avatar: AvatarConfig;
  nightsSurvived: number;
  isReturning: boolean;
  seasonalTheme?: ActiveSeasonalTheme;
  onStartOrContinue: () => void;
  onOpenStory: () => void;
  onOpenCloudRestore?: () => void;
}

const STARS = [
  {top: '6%', left: '10%', size: 2.0, delay: '0s'},
  {top: '9%', left: '26%', size: 1.7, delay: '0.7s'},
  {top: '5%', left: '46%', size: 2.2, delay: '1.1s'},
  {top: '11%', left: '62%', size: 1.8, delay: '0.3s'},
  {top: '16%', left: '18%', size: 1.5, delay: '1.6s'},
  {top: '14%', left: '84%', size: 2.0, delay: '0.9s'},
  {top: '23%', left: '7%', size: 1.7, delay: '2.0s'},
  {top: '20%', left: '38%', size: 1.6, delay: '1.4s'},
  {top: '25%', left: '54%', size: 1.9, delay: '0.5s'},
  {top: '28%', left: '73%', size: 1.6, delay: '1.9s'},
  {top: '31%', left: '91%', size: 2.0, delay: '0.2s'},
];

const FIREFLIES = [
  {bottom: '34%', left: '14%', delay: '0s', size: 6},
  {bottom: '28%', left: '79%', delay: '1.1s', size: 5.5},
  {bottom: '44%', left: '28%', delay: '2.2s', size: 5},
  {bottom: '38%', left: '68%', delay: '0.7s', size: 6},
  {bottom: '24%', left: '22%', delay: '1.7s', size: 4.5},
  {bottom: '47%', left: '86%', delay: '2.8s', size: 5},
  {bottom: '31%', left: '48%', delay: '1.4s', size: 4.5},
];

export const SplashScreen: React.FC<SplashScreenProps> = ({
  avatar,
  nightsSurvived,
  isReturning,
  seasonalTheme = 'default',
  onStartOrContinue,
  onOpenStory,
  onOpenCloudRestore,
}) => {
  const isNewYear = seasonalTheme === 'new_year';
  const handleMainAction = () => {
    audioEngine.unlockAudio();
    audioEngine.playTrack('hub');
    audioEngine.playSfx('portal');
    onStartOrContinue();
  };

  const handleStoryAction = () => {
    audioEngine.unlockAudio();
    audioEngine.playTrack('hub');
    audioEngine.playSfx('tap');
    onOpenStory();
  };

  return (
    <div
      data-testid="splash-screen"
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#090820] via-[#171242] to-[#0f2428] px-4 pt-safe pb-nav-safe select-none"
    >
      {isNewYear && (
        <>
          <SnowfallOverlay intensity="cozy" className="absolute inset-0 z-20" />
          <WarmGarland className="absolute top-0 left-0 right-0 z-20 pt-safe opacity-90" />
        </>
      )}
      {/* Layer 1: Illustrated Splash Background with soft readability vignette (fallback: CSS gradient) */}
      {BG_SPLASH && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={BG_SPLASH}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#090820]/50 via-indigo-950/15 to-[#0b1b22]/45" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(8,7,28,0.42)_100%)]" />
        </div>
      )}

      {/* Layer 2: Subtle Live Twinkling Stars, Shooting Stars & Moon Halo (fallback SVG sky if image missing) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {!BG_SPLASH && (
          <svg
            viewBox="0 0 390 360"
            className="absolute inset-x-0 top-0 w-full h-[46%] opacity-45"
            preserveAspectRatio="xMidYMin slice"
          >
            <g stroke="#bae6fd" strokeWidth="0.9" strokeDasharray="2 3" opacity="0.55">
              <line x1="40" y1="54" x2="88" y2="38" />
              <line x1="88" y1="38" x2="124" y2="66" />
              <line x1="124" y1="66" x2="168" y2="48" />
              <line x1="252" y1="84" x2="294" y2="64" />
              <line x1="294" y1="64" x2="338" y2="92" />
              <line x1="294" y1="64" x2="306" y2="118" />
            </g>
            <g fill="#fef9c3">
              <circle cx="40" cy="54" r="1.8" />
              <circle cx="88" cy="38" r="2.2" />
              <circle cx="124" cy="66" r="1.6" />
              <circle cx="168" cy="48" r="2" />
              <circle cx="252" cy="84" r="1.8" />
              <circle cx="294" cy="64" r="2.3" />
              <circle cx="338" cy="92" r="1.7" />
              <circle cx="306" cy="118" r="1.9" />
            </g>
          </svg>
        )}

        {STARS.map((s, idx) => (
          <span
            key={idx}
            style={{
              top: s.top,
              left: s.left,
              width: s.size * 2,
              height: s.size * 2,
              animationDelay: s.delay,
              opacity: BG_SPLASH ? 0.72 : 1,
            }}
            className="animate-twinkle absolute rounded-full bg-amber-100 shadow-[0_0_8px_rgba(254,243,199,0.9)]"
          />
        ))}

        {/* Shooting Stars */}
        <span
          style={{top: '12%', right: '8%', animationDelay: '0.8s'}}
          className="animate-shooting-star absolute h-0.5 w-16 rounded-full bg-gradient-to-r from-amber-100 via-sky-200 to-transparent -rotate-[29deg] shadow-[0_0_10px_#fef9c3]"
        />
        <span
          style={{top: '22%', right: '26%', animationDelay: '3.6s'}}
          className="animate-shooting-star absolute h-0.5 w-12 rounded-full bg-gradient-to-r from-yellow-100 via-violet-200 to-transparent -rotate-[29deg]"
        />

        {!BG_SPLASH && (
          <>
            <div className="absolute right-[7%] top-[6%] h-28 w-28 rounded-full bg-amber-200/12 blur-2xl" />
            <div className="absolute right-[10%] top-[8.5%] h-18 w-18 rounded-full bg-amber-100/15 blur-lg" />
            <svg
              viewBox="0 0 64 64"
              className="absolute right-[11%] top-[8.5%] h-14 w-14 drop-shadow-[0_0_20px_rgba(253,224,71,0.65)]"
            >
              <path d="M37 8 A22 22 0 1 0 54 43 A17 17 0 1 1 37 8 Z" fill="#fef08a" />
            </svg>
          </>
        )}
      </div>

      {/* Layer 3: Live Floating Crystals & Drifting Fireflies (no primitive mountains/pines) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%]" aria-hidden="true">
        {!BG_SPLASH && (
          <div className="absolute inset-x-0 bottom-[34%] h-44 bg-gradient-to-t from-violet-900/40 via-indigo-900/20 to-transparent" />
        )}

        <svg
          viewBox="0 0 400 320"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <radialGradient id="firePool" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#f97316" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Warm Campfire Light Pool */}
          <ellipse cx="200" cy="236" rx="145" ry="34" fill="url(#firePool)" />
          <ellipse cx="200" cy="236" rx="76" ry="16" fill="#fde047" opacity="0.18" />

          {/* Foreground Floating Crystals */}
          <g className="animate-crystal-spin">
            <polygon points="58,214 69,232 58,250 47,232" fill="#34d399" stroke="#a7f3d0" strokeWidth="1.4" opacity="0.92" />
            <polygon points="58,220 64,232 58,244 52,232" fill="#6ee7b7" opacity="0.7" />
          </g>
          <g className="animate-crystal-spin" style={{animationDelay: '1.2s'}}>
            <polygon points="342,214 352,231 342,248 332,231" fill="#a78bfa" stroke="#e9d5ff" strokeWidth="1.4" opacity="0.92" />
            <polygon points="342,220 348,231 342,242 336,231" fill="#ddd6fe" opacity="0.7" />
          </g>
        </svg>

        {/* Drifting Golden Fireflies */}
        {FIREFLIES.map((f, idx) => (
          <span
            key={idx}
            style={{
              bottom: f.bottom,
              left: f.left,
              width: f.size,
              height: f.size,
              animationDelay: f.delay,
            }}
            className="animate-firefly-drift absolute rounded-full bg-amber-300 shadow-[0_0_12px_rgba(253,224,71,0.95)]"
          />
        ))}
      </div>

      {/* Top Dramatic Logo dropping in from above with golden shimmer */}
      <div className="relative z-10 mt-6 sm:mt-8 flex flex-col items-center text-center animate-logo-drop">
        <h1 className="font-display text-[44px] sm:text-5xl font-black tracking-tight leading-[1.02] drop-shadow-[0_8px_22px_rgba(0,0,0,0.68)]">
          <span className="block bg-gradient-to-r from-amber-100 via-yellow-300 to-amber-100 bg-clip-text text-transparent animate-shimmer-title">
            ЛЕС АРИНЫ
          </span>
        </h1>

        <div className="relative mt-2 inline-flex items-center justify-center rounded-2xl border border-amber-200/70 bg-gradient-to-r from-orange-600/90 via-amber-500/95 to-orange-600/90 px-5 py-1 shadow-[0_0_24px_rgba(251,191,36,0.55)]">
          <span className="font-display text-lg sm:text-xl font-black tracking-[0.14em] text-[#1a1135]">
            99 НОЧЕЙ
          </span>
        </div>

        <p className="mt-3 max-w-[290px] text-[13px] font-bold text-white leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.88)]">
          Зажги Большой Костёр, спаси 24 зверёнка и раскрой тайну Теневого Оленя
        </p>
      </div>

      {/* Center Stage: Arina & Pet standing solidly on the warm lit clearing beside the Living Campfire */}
      <div className="relative z-10 mt-auto mb-10 flex w-full max-w-xs items-end justify-center gap-0">
        {/* Warm ground contact glow directly beneath Arina & Campfire */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 left-1/2 h-9 w-[270px] -translate-x-1/2 rounded-[100%] bg-amber-300/26 blur-md"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-0.5 left-1/2 h-4 w-[210px] -translate-x-1/2 rounded-[100%] bg-amber-200/22"
        />

        {/* Arina looking softly up toward the logo in her real equipped look & pet */}
        <div className="relative z-10 -mr-2 -mb-1 shrink-0 drop-shadow-[0_8px_20px_rgba(251,191,36,0.28)]">
          <ArinaAvatar
            avatar={avatar}
            showPet
            animated
            className="w-32 h-36 sm:w-36 sm:h-40"
          />
        </div>

        {/* Living Layered Campfire with spiraling sparks */}
        <div className="relative z-10 flex h-32 w-28 shrink-0 items-end justify-center -mb-2">
          <div className="pointer-events-none absolute inset-x-0 bottom-2 h-24 rounded-full bg-orange-500/40 blur-2xl animate-pulse" />
          <span
            style={{left: '40%', bottom: '42%', animationDelay: '0s'}}
            className="animate-spiral-spark pointer-events-none absolute h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]"
          />
          <span
            style={{left: '54%', bottom: '46%', animationDelay: '0.7s'}}
            className="animate-spiral-spark pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-orange-300 shadow-[0_0_8px_#fb923c]"
          />
          <span
            style={{left: '47%', bottom: '50%', animationDelay: '1.4s'}}
            className="animate-spiral-spark pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-yellow-100"
          />

          <svg viewBox="0 0 100 96" className="h-28 w-28 overflow-visible drop-shadow-[0_8px_26px_rgba(249,115,22,0.62)]">
            <rect x="14" y="66" width="72" height="13" rx="6.5" transform="rotate(-11 50 72)" fill="#78350f" stroke="#451a03" strokeWidth="1.8" />
            <rect x="14" y="66" width="72" height="13" rx="6.5" transform="rotate(11 50 72)" fill="#92400e" stroke="#451a03" strokeWidth="1.8" />
            {/* Outer orange flame */}
            <g className="animate-flame">
              <path d="M50 8 C76 33 74 62 50 68 C26 62 24 33 50 8 Z" fill="#ea580c" />
            </g>
            {/* Mid amber flame */}
            <g className="animate-flame" style={{animationDelay: '0.25s'}}>
              <path d="M50 20 C68 38 66 59 50 65 C34 59 32 38 50 20 Z" fill="#f59e0b" />
            </g>
            {/* Inner yellow core */}
            <g className="animate-flame" style={{animationDelay: '0.5s'}}>
              <path d="M50 32 C61 44 60 58 50 62 C40 58 39 44 50 32 Z" fill="#fef08a" />
              <path d="M50 43 C55 49 54 57 50 59 C46 57 45 49 50 43 Z" fill="#fefce8" />
            </g>
          </svg>
        </div>
      </div>

      {/* Bottom CTA Controls */}
      <div className="relative z-10 w-full max-w-sm flex flex-col gap-2.5">
        <button
          type="button"
          data-testid="splash-start-btn"
          onClick={handleMainAction}
          className="game-btn flex w-full items-center justify-center gap-2 rounded-3xl border-b-4 border-amber-600 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 py-4 px-6 font-display text-lg font-black text-slate-950 shadow-[0_12px_32px_rgba(251,191,36,0.45)] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
        >
          <Play className="w-5 h-5 fill-slate-950 shrink-0" />
          <span>
            {isReturning
              ? `Продолжить • Ночь ${nightsSurvived}`
              : 'Начать приключение!'}
          </span>
        </button>

        {isReturning && (
          <button
            type="button"
            data-testid="splash-story-btn"
            onClick={handleStoryAction}
            className="game-btn flex w-full items-center justify-center gap-2 rounded-2xl border border-indigo-300/35 bg-[#1b1742]/82 py-2.5 px-4 text-sm font-extrabold text-amber-100 backdrop-blur-sm hover:bg-indigo-900/90 active:scale-[0.99] transition"
          >
            <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Смотреть историю</span>
          </button>
        )}

        {!isReturning && onOpenCloudRestore && (
          <button
            type="button"
            data-testid="splash-cloud-restore-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              onOpenCloudRestore();
            }}
            className="game-btn flex w-full items-center justify-center gap-1.5 rounded-2xl border border-indigo-300/25 bg-[#151238]/72 py-2 px-3 text-xs font-bold text-indigo-200/95 backdrop-blur-sm hover:bg-indigo-900/80 hover:text-white active:scale-[0.99] transition"
          >
            <CloudDownload className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>Для родителей · Восстановить из облака</span>
          </button>
        )}
      </div>
    </div>
  );
};
