import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, ChevronLeft, ChevronRight, Flame, Gem, Gift, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import type {AvatarConfig} from '../../types/game';
import {HeroOathPickerModal} from './HeroOathPickerModal';
import {
  FEATURED_OATH_IDS,
  HERO_OATHS,
  PROLOGUE_CHAPTERS,
  formatHeroOathValue,
} from './prologueData';
import {
  SceneDawnOathBackdrop,
  SceneFriendsCircle,
  SceneIgniteCampfire,
  SceneOwlWisdom,
  SceneShadowDeerMystery,
  SceneSparkChoosesArina,
  SceneTwilightForest,
  SceneTwoPortals,
} from './PrologueScenes';

import {
  NEW_YEAR_STORY_PARAGRAPH_END,
  NEW_YEAR_STORY_PARAGRAPH_START,
  type ActiveSeasonalTheme,
} from '../../theme/seasons';

interface StoryOnboardingProps {
  avatar: AvatarConfig;
  initialOath?: string;
  isReplay: boolean;
  canClaimGift: boolean;
  seasonalTheme?: ActiveSeasonalTheme;
  onComplete: (claimGift: boolean, heroOath?: string) => void;
  onSkip: () => void;
}

const CONFETTI_COLORS = ['#fde047', '#f472b6', '#34d399', '#38bdf8', '#fb923c', '#c084fc'];

const AMBIENT_STARS = [
  {left: '8%', top: '12%', size: 2.5, delay: '0s'},
  {left: '22%', top: '8%', size: 1.8, delay: '0.8s'},
  {left: '44%', top: '5%', size: 2.2, delay: '1.5s'},
  {left: '68%', top: '9%', size: 1.8, delay: '0.4s'},
  {left: '88%', top: '14%', size: 2.5, delay: '1.2s'},
  {left: '14%', top: '86%', size: 2, delay: '0.6s'},
  {left: '82%', top: '88%', size: 2.2, delay: '1.8s'},
  {left: '52%', top: '94%', size: 1.8, delay: '0.9s'},
  {left: '6%', top: '52%', size: 1.8, delay: '2.1s'},
  {left: '94%', top: '48%', size: 2, delay: '0.2s'},
];

export const StoryOnboarding: React.FC<StoryOnboardingProps> = ({
  avatar,
  initialOath,
  isReplay,
  canClaimGift,
  seasonalTheme = 'default',
  onComplete,
  onSkip,
}) => {
  const isNewYear = seasonalTheme === 'new_year';
  const [step, setStep] = useState(0);
  const [ignitionProgress, setIgnitionProgress] = useState(0);
  const [isIgnited, setIsIgnited] = useState(false);
  const [showGoldFlash, setShowGoldFlash] = useState(false);
  const [selectedOath, setSelectedOath] = useState<string>(
    initialOath || formatHeroOathValue(HERO_OATHS[0])
  );
  const [oathPickerOpen, setOathPickerOpen] = useState(false);
  const [showGiftBanner, setShowGiftBanner] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const ignitedRef = useRef(false);
  const textScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = textScrollRef.current;
    if (!el) return;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    }
    el.scrollTop = 0;
  }, [step, showGiftBanner]);

  const featuredOaths = useMemo(
    () =>
      FEATURED_OATH_IDS.map((id) => HERO_OATHS.find((o) => o.id === id)).filter(
        (o): o is (typeof HERO_OATHS)[number] => Boolean(o)
      ),
    []
  );

  const confettiPieces = useMemo(
    () =>
      Array.from({length: 28}, (_, i) => ({
        id: i,
        left: `${6 + ((i * 37) % 88)}%`,
        delay: `${(i % 7) * 0.07}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotate: (i * 41) % 360,
        size: 7 + (i % 4) * 2,
      })),
    []
  );

  const current = PROLOGUE_CHAPTERS[step];
  const isLast = step === PROLOGUE_CHAPTERS.length - 1;
  const isIgniteStep = step === 2;
  const visibleParagraphs =
    isIgniteStep && isIgnited && current.litParagraphs
      ? current.litParagraphs
      : current.paragraphs;

  const triggerIgnitionBurst = () => {
    if (ignitedRef.current) return;
    ignitedRef.current = true;
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIgnitionProgress(100);
    setIsIgnited(true);
    setShowGoldFlash(true);
    audioEngine.unlockAudio();
    audioEngine.playSfx('campfireWood');
    window.setTimeout(() => {
      setShowGoldFlash(false);
    }, 950);
  };

  const handleIgniteTap = () => {
    if (isIgnited) return;
    audioEngine.unlockAudio();
    setIgnitionProgress((prev) => {
      const next = Math.min(100, prev + 34);
      if (next >= 100) {
        triggerIgnitionBurst();
      } else {
        audioEngine.playSfx('diamond', next > 50 ? 3 : 1);
      }
      return next;
    });
  };

  const handleIgniteHoldStart = () => {
    if (isIgnited || holdTimerRef.current) return;
    audioEngine.unlockAudio();
    holdTimerRef.current = window.setInterval(() => {
      setIgnitionProgress((prev) => {
        const next = Math.min(100, prev + 6);
        if (next >= 100) {
          triggerIgnitionBurst();
        }
        return next;
      });
    }, 65);
  };

  const handleIgniteHoldEnd = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleNext = () => {
    if (isIgniteStep && !isIgnited) {
      handleIgniteTap();
      return;
    }
    if (!isLast) {
      audioEngine.playSfx('pageFlip');
      setStep((s) => s + 1);
      return;
    }
    audioEngine.playSfx('tap');
    if (!isReplay && canClaimGift) {
      audioEngine.playSfx('diamond');
      setShowGiftBanner(true);
      return;
    }
    onComplete(false, selectedOath);
  };

  if (showGiftBanner) {
    return (
      <div
        data-testid="story-gift-modal"
        className="fixed inset-0 z-50 flex h-[100dvh] items-center justify-center overflow-hidden bg-gradient-to-b from-[#131032] via-[#1b1647] to-[#0f242c] p-5 pt-safe pb-nav-safe"
        role="dialog"
        aria-modal="true"
        aria-label="Подарок в дорогу"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {confettiPieces.map((p) => (
            <span
              key={p.id}
              style={{
                left: p.left,
                top: '4%',
                width: p.size,
                height: p.size * 1.4,
                backgroundColor: p.color,
                animationDelay: p.delay,
                transform: `rotate(${p.rotate}deg)`,
              }}
              className="animate-confetti-fall absolute rounded-sm"
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-sm rounded-3xl border border-amber-300/50 bg-[#1a1540]/95 p-6 text-center shadow-2xl space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300/30 to-pink-400/20 border border-amber-300/40">
            <Gift className="w-9 h-9 text-amber-300" />
          </div>
          <h2 className="font-display text-2xl font-black text-amber-300">
            Подарок в дорогу!
          </h2>
          <p className="text-xs font-bold text-indigo-100/95 leading-relaxed">
            Клятва принята: <span className="text-amber-200">{selectedOath}</span>
          </p>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl border border-amber-300/35 bg-amber-400/10 p-3">
              <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-black text-amber-300 tabular-nums">
                <Gem className="w-6 h-6" />
                <span>+30</span>
              </div>
              <div className="text-[11px] font-bold text-amber-100/90 mt-0.5">Алмазов</div>
            </div>
            <div className="rounded-2xl border border-orange-300/35 bg-orange-400/10 p-3">
              <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-black text-orange-300 tabular-nums">
                <Flame className="w-6 h-6" />
                <span>+1</span>
              </div>
              <div className="text-[11px] font-bold text-orange-100/90 mt-0.5">Дрова 🪵</div>
            </div>
          </div>

          <button
            type="button"
            data-testid="story-gift-claim-btn"
            onClick={() => {
              audioEngine.playSfx('portal');
              onComplete(true, selectedOath);
            }}
            className="game-btn w-full rounded-3xl border-b-4 border-emerald-600 bg-gradient-to-r from-emerald-400 to-teal-300 py-3.5 font-display text-base font-black text-slate-950 shadow-lg hover:brightness-105 active:translate-y-0.5 transition"
          >
            Открыть врата Лагеря! ✨
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="story-onboarding"
      data-step={step + 1}
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_18%,#2b1f63_0%,#151034_55%,#0d1f26_100%)] px-4 pt-safe pb-nav-safe"
      role="dialog"
      aria-modal="true"
      aria-label={`Глава ${current.chapter}: ${current.title}`}
    >
      {/* Ambient twinkling starfield covering the whole backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {AMBIENT_STARS.map((star, idx) => (
          <span
            key={idx}
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
            }}
            className="animate-twinkle absolute rounded-full bg-amber-100/80 shadow-[0_0_8px_#fde68a]"
          />
        ))}
        <div className="absolute -top-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full bg-violet-500/18 blur-3xl" />
        <div className="absolute -bottom-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full bg-amber-400/12 blur-3xl" />
      </div>

      {/* Full-screen Golden Flash on Campfire Ignition */}
      {showGoldFlash && (
        <div
          className="animate-gold-flash pointer-events-none fixed inset-0 z-[70] bg-gradient-to-b from-amber-200 via-yellow-300 to-orange-400"
          aria-hidden="true"
        />
      )}

      {/* Top Bar: 8 Chapter Dots + Skip */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between gap-2 pt-1 shrink-0">
        <div
          className="flex items-center gap-1"
          aria-label={`Глава ${step + 1} из ${PROLOGUE_CHAPTERS.length}`}
        >
          {PROLOGUE_CHAPTERS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Перейти к главе ${idx + 1}`}
              onClick={() => {
                audioEngine.playSfx('pageFlip');
                setStep(idx);
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === step
                  ? 'w-6 bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.75)]'
                  : idx < step
                  ? 'w-2 bg-emerald-400'
                  : 'w-2 bg-indigo-300/35 hover:bg-indigo-300/60'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          data-testid="story-skip-btn"
          onClick={() => {
            audioEngine.playSfx('tap');
            onSkip();
          }}
          className="game-btn inline-flex items-center gap-1 rounded-xl border border-white/15 bg-indigo-950/80 px-2.5 py-1.5 text-xs font-extrabold text-indigo-100 hover:bg-indigo-900"
        >
          <span>Пропустить</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Full-Height Storybook Stage */}
      <div className="relative z-10 mx-auto my-2 flex w-full max-w-md flex-1 min-h-0 flex-col gap-3">
        {/* Large Expressive Illustrated Frame (~34-38% of screen height) */}
        <div
          className={`relative w-full shrink-0 overflow-hidden rounded-[26px] border-2 border-amber-200/45 bg-[#120e30] shadow-[0_12px_36px_rgba(0,0,0,0.48),0_0_24px_rgba(167,139,250,0.18)] ${
            isLast
              ? 'h-[26dvh] min-h-[146px] max-h-[210px]'
              : 'h-[35dvh] min-h-[196px] max-h-[300px]'
          }`}
        >
          {step === 0 && <SceneTwilightForest />}
          {step === 1 && <SceneSparkChoosesArina avatar={avatar} />}
          {step === 2 && (
            <SceneIgniteCampfire
              ignitionProgress={ignitionProgress}
              isIgnited={isIgnited}
              onTapIgnite={handleIgniteTap}
              onHoldStart={handleIgniteHoldStart}
              onHoldEnd={handleIgniteHoldEnd}
            />
          )}
          {step === 3 && <SceneShadowDeerMystery />}
          {step === 4 && <SceneTwoPortals />}
          {step === 5 && <SceneFriendsCircle />}
          {step === 6 && <SceneOwlWisdom />}
          {step === 7 && <SceneDawnOathBackdrop avatar={avatar} />}

          {/* Soft golden-indigo vignette inside frame border */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[24px] shadow-[inset_0_0_26px_rgba(13,10,38,0.5)]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-amber-200/80 shadow-[0_0_8px_#fde047]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-2 left-2.5 h-1.5 w-1.5 rounded-full bg-indigo-200/70"
            aria-hidden="true"
          />
        </div>

        {/* Storybook Page Card (comfortably readable, scrolls silently only on tiny screens) */}
        <div className="flex flex-1 min-h-0 flex-col rounded-3xl border border-amber-200/25 bg-gradient-to-b from-[#231b52]/82 to-[#17123a]/88 px-4 py-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.34)] backdrop-blur-md">
          <div className="shrink-0 text-center pb-2 border-b border-amber-200/15">
            <div className="text-[10.5px] font-black uppercase tracking-[0.14em] text-amber-300">
              Глава {current.chapter} из {PROLOGUE_CHAPTERS.length}
            </div>
            <h2 className="mt-0.5 font-display text-lg sm:text-xl font-black text-white leading-tight">
              {current.title}
            </h2>
          </div>

          <div
            ref={textScrollRef}
            className="flex-1 min-h-0 overflow-y-auto no-scrollbar pt-2.5 space-y-2.5"
          >
            {visibleParagraphs.map((para, idx) => (
              <p
                key={idx}
                className="text-[13.5px] sm:text-[14.5px] font-semibold text-indigo-50/95 leading-[1.48] tracking-[0.005em]"
              >
                {para}
              </p>
            ))}

            {isNewYear && (step === 0 || isLast) && (
              <p
                data-testid="story-new-year-paragraph"
                className="rounded-2xl border border-sky-300/40 bg-gradient-to-r from-sky-500/18 via-indigo-500/15 to-amber-400/15 px-3 py-2 text-[13px] font-bold text-sky-50 leading-snug"
              >
                {step === 0 ? NEW_YEAR_STORY_PARAGRAPH_START : NEW_YEAR_STORY_PARAGRAPH_END}
              </p>
            )}

            {current.quote && (!isIgniteStep || isIgnited) && (
              <blockquote className="rounded-2xl border-l-[3px] border-amber-300 bg-amber-300/10 px-3 py-2 text-[13px] italic font-bold text-amber-100 leading-snug">
                <span>{current.quote}</span>
                {current.quoteSpeaker && (
                  <footer className="mt-1 not-italic text-[10.5px] font-black uppercase tracking-wider text-amber-300/90">
                    — {current.quoteSpeaker}
                  </footer>
                )}
              </blockquote>
            )}

            {/* Chapter 8: Oath Selection */}
            {isLast && (
              <div className="space-y-2 pt-1">
                <div className="space-y-1.5" role="radiogroup" aria-label="Девиз приключения">
                  {featuredOaths.map((oath) => {
                    const formatted = formatHeroOathValue(oath);
                    const selected = selectedOath === formatted;
                    return (
                      <button
                        key={oath.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-testid={`oath-option-${oath.id}`}
                        onClick={() => {
                          audioEngine.playSfx('diamond', 2);
                          setSelectedOath(formatted);
                        }}
                        className={`game-btn flex w-full items-center justify-between gap-2 rounded-2xl border bg-gradient-to-r px-3 py-2 text-left transition ${
                          selected
                            ? `${oath.accent} shadow-[0_0_16px_rgba(251,191,36,0.28)]`
                            : 'border-white/12 from-indigo-950/85 to-[#17133a] hover:border-indigo-300/40'
                        }`}
                      >
                        <span className="text-[12.5px] font-extrabold text-white leading-snug">
                          {oath.emoji} «{oath.text}»
                        </span>
                        {selected && (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-300 text-slate-950">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Display custom / non-featured oath when picked */}
                {!featuredOaths.some((o) => formatHeroOathValue(o) === selectedOath) && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300/60 bg-amber-400/15 px-3 py-2 text-[12.5px] font-extrabold text-amber-100">
                    <span className="truncate">{selectedOath}</span>
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-300 text-slate-950">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  data-testid="open-all-oaths-btn"
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    setOathPickerOpen(true);
                  }}
                  className="game-btn flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-300/40 bg-indigo-950/90 px-3 py-2 text-xs font-extrabold text-amber-200 hover:bg-indigo-900 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Выбрать из 15 девизов или свой…</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation Controls */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center gap-2.5 shrink-0">
        {step > 0 && (
          <button
            type="button"
            data-testid="story-prev-btn"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              setStep((s) => Math.max(0, s - 1));
            }}
            aria-label="Назад"
            className="game-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-950/90 text-indigo-100 hover:bg-indigo-900"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <button
          type="button"
          data-testid="story-next-btn"
          onClick={handleNext}
          className={`game-btn flex flex-1 items-center justify-center gap-2 rounded-3xl border-b-4 py-3.5 px-5 font-display text-base font-black shadow-lg hover:brightness-105 active:translate-y-0.5 transition ${
            isLast
              ? 'border-emerald-600 bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950'
              : 'border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950'
          }`}
        >
          <span>
            {isLast
              ? 'Открыть врата Лагеря!'
              : isIgniteStep && !isIgnited
              ? 'Зажечь Искру! 🔥'
              : 'Дальше'}
          </span>
          {!isLast && (!isIgniteStep || isIgnited) && <ChevronRight className="w-5 h-5" />}
        </button>
      </div>

      {oathPickerOpen && (
        <HeroOathPickerModal
          currentOath={selectedOath}
          onSelect={(value) => setSelectedOath(value)}
          onClose={() => setOathPickerOpen(false)}
        />
      )}
    </div>
  );
};
