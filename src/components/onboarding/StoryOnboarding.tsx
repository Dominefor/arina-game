import React, {useMemo, useRef, useState} from 'react';
import {Check, ChevronLeft, ChevronRight, Flame, Gem, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import type {AvatarConfig} from '../../types/game';
import {HeroOathPickerModal} from './HeroOathPickerModal';
import {
  FEATURED_OATH_IDS,
  HERO_OATHS,
  formatHeroOathValue,
} from './prologueData';
import {
  SceneDawnOathBackdrop,
  SceneIgniteCampfire,
  SceneSparkChoosesArina,
  SceneTwoPortals,
} from './PrologueScenes';
import type {ActiveSeasonalTheme} from '../../theme/seasons';

interface StoryOnboardingProps {
  avatar: AvatarConfig;
  initialOath?: string;
  isReplay: boolean;
  canClaimGift: boolean;
  seasonalTheme?: ActiveSeasonalTheme;
  onComplete: (claimGift: boolean, heroOath?: string) => void;
  onSkip: () => void;
}

const TOTAL_STEPS = 4;

const AMBIENT_STARS = [
  {left: '8%', top: '12%', size: 2.5, delay: '0s'},
  {left: '22%', top: '8%', size: 1.8, delay: '0.8s'},
  {left: '44%', top: '5%', size: 2.2, delay: '1.5s'},
  {left: '68%', top: '9%', size: 1.8, delay: '0.4s'},
  {left: '88%', top: '14%', size: 2.5, delay: '1.2s'},
  {left: '14%', top: '86%', size: 2, delay: '0.6s'},
  {left: '82%', top: '88%', size: 2.2, delay: '1.8s'},
];

const STEP_META = [
  {
    id: 'call',
    title: 'Звёздный Лес зовёт, Арина!',
  },
  {
    id: 'ignite',
    title: 'Зажги первую Искру!',
  },
  {
    id: 'oath',
    title: 'Выбери свой девиз!',
  },
  {
    id: 'first-trial',
    title: 'Первое испытание!',
  },
] as const;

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
  const holdTimerRef = useRef<number | null>(null);
  const ignitedRef = useRef(false);

  const featuredOaths = useMemo(
    () =>
      FEATURED_OATH_IDS.map((id) => HERO_OATHS.find((o) => o.id === id)).filter(
        (o): o is (typeof HERO_OATHS)[number] => Boolean(o)
      ),
    []
  );

  const current = STEP_META[step];
  const isLast = step === TOTAL_STEPS - 1;
  const isIgniteStep = step === 1;
  const isOathStep = step === 2;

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
    }, 900);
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
    const willGift = !isReplay && canClaimGift;
    if (willGift) {
      audioEngine.playSfx('diamond');
    }
    audioEngine.playSfx('portal');
    onComplete(willGift, selectedOath);
  };

  return (
    <div
      data-testid="story-onboarding"
      data-step={step + 1}
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_18%,#2b1f63_0%,#151034_55%,#0d1f26_100%)] px-4 pt-safe pb-nav-safe"
      role="dialog"
      aria-modal="true"
      aria-label={`Экран ${step + 1} из ${TOTAL_STEPS}: ${current.title}`}
    >
      {/* Ambient twinkling starfield */}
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

      {/* Golden Flash on Campfire Ignition */}
      {showGoldFlash && (
        <div
          className="animate-gold-flash pointer-events-none fixed inset-0 z-[70] bg-gradient-to-b from-amber-200 via-yellow-300 to-orange-400"
          aria-hidden="true"
        />
      )}

      {/* Top Bar: 4 Step Dots + Skip */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between gap-2 pt-1 shrink-0">
        <div
          className="flex items-center gap-1.5"
          aria-label={`Экран ${step + 1} из ${TOTAL_STEPS}`}
        >
          {STEP_META.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Перейти к шагу ${idx + 1}`}
              onClick={() => {
                audioEngine.playSfx('pageFlip');
                setStep(idx);
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === step
                  ? 'w-7 bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.75)]'
                  : idx < step
                  ? 'w-2.5 bg-emerald-400'
                  : 'w-2.5 bg-indigo-300/35 hover:bg-indigo-300/60'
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

      {/* Main No-Scroll Storybook Stage */}
      <div className="relative z-10 mx-auto my-2 flex w-full max-w-md flex-1 min-h-0 flex-col justify-center gap-3">
        {/* Compact Expressive Scene Frame */}
        <div
          className={`relative w-full shrink-0 overflow-hidden rounded-[26px] border-2 border-amber-200/45 bg-[#120e30] shadow-[0_12px_34px_rgba(0,0,0,0.48),0_0_22px_rgba(167,139,250,0.18)] ${
            isOathStep
              ? 'h-[22dvh] min-h-[126px] max-h-[175px]'
              : 'h-[34dvh] min-h-[180px] max-h-[270px]'
          }`}
        >
          {step === 0 && <SceneSparkChoosesArina avatar={avatar} />}
          {step === 1 && (
            <SceneIgniteCampfire
              ignitionProgress={ignitionProgress}
              isIgnited={isIgnited}
              onTapIgnite={handleIgniteTap}
              onHoldStart={handleIgniteHoldStart}
              onHoldEnd={handleIgniteHoldEnd}
            />
          )}
          {step === 2 && <SceneDawnOathBackdrop avatar={avatar} />}
          {step === 3 && <SceneTwoPortals />}

          <div
            className="pointer-events-none absolute inset-0 rounded-[24px] shadow-[inset_0_0_26px_rgba(13,10,38,0.5)]"
            aria-hidden="true"
          />
        </div>

        {/* Crisp Light Card (zero scroll) */}
        <div className="flex flex-col justify-center rounded-3xl border border-amber-200/25 bg-gradient-to-b from-[#231b52]/86 to-[#17123a]/90 px-4 py-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.34)] backdrop-blur-md space-y-2.5">
          <div className="text-center border-b border-amber-200/15 pb-2">
            <div className="text-[10.5px] font-black uppercase tracking-[0.14em] text-amber-300">
              Шаг {step + 1} из {TOTAL_STEPS}
            </div>
            <h2 className="mt-0.5 font-display text-lg sm:text-xl font-black text-white leading-tight">
              {current.title}
            </h2>
          </div>

          {step === 0 && (
            <div className="space-y-2 text-center">
              <p className="text-[14px] sm:text-[15px] font-semibold text-indigo-50/95 leading-snug">
                Костёр погас, и друзья спрятались в темноте. Золотая Искра выбрала тебя — стань Хранительницей 99 Ночей!
              </p>
              {isNewYear && (
                <p
                  data-testid="story-new-year-paragraph"
                  className="rounded-2xl border border-sky-300/40 bg-gradient-to-r from-sky-500/18 via-indigo-500/15 to-amber-400/15 px-3 py-1.5 text-[12.5px] font-bold text-sky-50 leading-snug"
                >
                  🎄 В волшебную новогоднюю ночь с 31 декабря на 1 января твой огонёк согреет весь зимний лес!
                </p>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-2 text-center">
              <p className="text-[14px] sm:text-[15px] font-semibold text-indigo-50/95 leading-snug">
                {isIgnited
                  ? 'Пламя затрещало и озарило поляну! Пока горит твой огонёк, ни одна ночь не страшна!'
                  : 'Нажми на костёр 3 раза, чтобы разбудить первый огонёк!'}
              </p>
              <div className="text-[11.5px] font-extrabold text-amber-200/90">
                {isIgnited ? '🔥 Первая Искра горит — можно идти дальше!' : 'Или нажимай кнопку «Зажечь Искру!» ниже'}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2">
              <div className="space-y-1.5" role="radiogroup" aria-label="Стартовый девиз">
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

              {!featuredOaths.some((o) => formatHeroOathValue(o) === selectedOath) && (
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300/60 bg-amber-400/15 px-3 py-1.5 text-[12px] font-extrabold text-amber-100">
                  <span className="truncate">{selectedOath}</span>
                  <Check className="w-4 h-4 shrink-0 text-amber-300" />
                </div>
              )}

              <button
                type="button"
                data-testid="open-all-oaths-btn"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setOathPickerOpen(true);
                }}
                className="game-btn flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300/30 bg-indigo-950/80 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-200 hover:bg-indigo-900 transition"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Потом в Костре будут ещё 12 и свой вариант!</span>
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2.5 text-center">
              <p className="text-[14px] sm:text-[15px] font-semibold text-indigo-50/95 leading-snug">
                Прямо сейчас открыт только один портал —{' '}
                <span className="font-black text-emerald-300">Кристальная Шахта</span>. Сделай первый шаг!
              </p>

              {!isReplay && canClaimGift && (
                <div className="mx-auto inline-flex items-center gap-3 rounded-2xl border border-amber-300/45 bg-amber-400/12 px-3.5 py-1.5 text-xs font-black text-amber-200">
                  <span className="inline-flex items-center gap-1">
                    <Gem className="w-3.5 h-3.5 text-amber-300" /> +30 💎
                  </span>
                  <span className="opacity-45">·</span>
                  <span className="inline-flex items-center gap-1 text-orange-200">
                    <Flame className="w-3.5 h-3.5 text-orange-300" /> +1 🪵 в подарок!
                  </span>
                </div>
              )}

              <div className="text-[11px] font-bold text-indigo-200/80">
                Полную историю в 8 главах всегда можно прочитать в «Лесной Хронике».
              </div>
            </div>
          )}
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
              ? 'В Лагерь!'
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
