import React, {useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../../audio/AudioEngine';
import {WindowCatSvg, WiseOwlSvg} from './TowerRoomSvgs';

interface WordTowerOnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

const SLIDES = [
  {
    id: 'wind-took-words',
    title: 'Ветер Сумерек унёс слова',
    text: 'Когда лес уснул, озорной ветер выдул буквы из сказочной библиотеки Совы — и этажи Башни осыпались!',
  },
  {
    id: 'build-to-stars',
    title: 'Строй Башню до звёзд!',
    text: 'Каждый твой верный ответ опускает новый этаж! Ошибаться не страшно — Сова мягко подскажет правило!',
  },
  {
    id: 'decor-and-gusts',
    title: 'Украшай комнаты и лови Порывы Ветра!',
    text: 'Каждые 3–5 этажей открываются уютный декор и новое небо: закат, звёзды, полярное сияние и сказочный космос!',
  },
];

const SKY_PREVIEW = [
  {label: 'Закат', bg: 'linear-gradient(180deg, #321b54 0%, #c96f6b 65%, #f4b26a 100%)'},
  {label: 'Звёзды', bg: 'linear-gradient(180deg, #0d1236 0%, #1d2260 60%, #4c3b8a 100%)'},
  {label: 'Сияние', bg: 'linear-gradient(180deg, #07192b 0%, #1d5762 60%, #2e2f6e 100%)'},
  {label: 'Космос', bg: 'linear-gradient(180deg, #050516 0%, #2b1457 70%, #451e6e 100%)'},
];

export const WordTowerOnboarding: React.FC<WordTowerOnboardingProps> = ({
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState(0);
  const [skyIdx, setSkyIdx] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const current = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    }
    el.scrollTop = 0;
  }, [step]);

  useEffect(() => {
    if (step !== 2) return;
    const t = window.setInterval(() => {
      setSkyIdx((i) => (i + 1) % SKY_PREVIEW.length);
    }, 1500);
    return () => window.clearInterval(t);
  }, [step]);

  return (
    <div
      data-testid="wt-onboarding"
      data-step={step + 1}
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#23123c] via-[#3c1f57] to-[#1e1233] px-4 pt-safe pb-safe"
    >
      {/* Top progress dots + Skip */}
      <div className="flex items-center justify-between gap-2 pt-1 shrink-0">
        <div className="flex items-center gap-1.5">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Экран ${idx + 1} из ${SLIDES.length}`}
              onClick={() => {
                audioEngine.playSfx(idx === 1 ? 'owlHoot' : 'pageFlip');
                setStep(idx);
              }}
              className={`h-2 rounded-full transition-all ${
                idx === step
                  ? 'w-7 bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.75)]'
                  : idx < step
                  ? 'w-2.5 bg-emerald-400'
                  : 'w-2.5 bg-violet-200/35'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          data-testid="wt-onboarding-skip-btn"
          onClick={() => {
            audioEngine.playSfx('tap');
            onSkip();
          }}
          className="game-btn inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-extrabold text-amber-100"
        >
          <span>Пропустить</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main Slide Content */}
      <div
        ref={scrollRef}
        className="my-auto mx-auto flex w-full max-w-sm flex-col items-center gap-4 py-2 overflow-y-auto no-scrollbar min-h-0"
      >
        <div
          className="relative h-52 sm:h-56 w-full overflow-hidden rounded-3xl border border-amber-200/35 shadow-2xl transition-all duration-700"
          style={{
            background:
              step === 2
                ? SKY_PREVIEW[skyIdx].bg
                : 'linear-gradient(180deg, #2d184d 0%, #6d3670 58%, #f0a462 100%)',
          }}
        >
          {/* Scene 1: Wind blowing glowing pages from Owl Tower */}
          {step === 0 && (
            <div className="relative flex h-full w-full items-end justify-center overflow-hidden">
              {/* Wind ribbons */}
              <div className="animate-wt-wind-drift pointer-events-none absolute top-[22%] h-1.5 w-32 rounded-full bg-gradient-to-r from-transparent via-white/55 to-transparent" />
              <div
                className="animate-wt-wind-drift pointer-events-none absolute top-[44%] h-1 w-28 rounded-full bg-gradient-to-r from-transparent via-amber-100/50 to-transparent"
                style={{animationDelay: '0.8s'}}
              />
              {/* Blowing glowing book pages */}
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    left: `${46 + i * 5}%`,
                    top: `${32 + i * 11}%`,
                    animationDelay: `${i * 0.75}s`,
                  }}
                  className="animate-wt-page-blow pointer-events-none absolute flex h-8 w-6 items-center justify-center rounded-sm border border-amber-300/70 bg-amber-50 text-[10px] font-black text-amber-900 shadow-lg"
                >
                  {['А', 'О', 'Я'][i]}
                </div>
              ))}
              {/* Tower silhouette with sad Owl on roof */}
              <div className="relative flex flex-col items-center pb-0">
                <div className="-mb-3 z-10">
                  <WiseOwlSvg mood="sad" className="w-12 h-12 drop-shadow-lg" />
                </div>
                <svg viewBox="0 0 120 44" className="w-28 h-10 -mb-1" aria-hidden="true">
                  <polygon points="60,4 8,42 112,42" fill="#6d28d9" stroke="#3b0764" strokeWidth="2.5" />
                </svg>
                <div className="h-20 w-24 rounded-t-md border-2 border-amber-950/60 bg-gradient-to-b from-[#f0c59c] to-[#c98b63] flex items-center justify-center">
                  <div className="h-10 w-10 rounded-t-full border-2 border-amber-900/70 bg-amber-100/80" />
                </div>
              </div>
            </div>
          )}

          {/* Scene 2: Letter flies into brick, brick drops with glowing garland & cat */}
          {step === 1 && (
            <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden pb-2">
              {/* Floating letter arcing into brick */}
              <div className="animate-wt-letter-fly absolute top-4 left-[28%] z-20 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-amber-200 bg-amber-300 font-display text-lg font-black text-slate-950 shadow-lg">
                О
              </div>
              {/* Cloud with rope + brick */}
              <div className="animate-float-slow flex flex-col items-center mb-1">
                <div className="rounded-full bg-white/90 px-3 py-0.5 text-xs font-black text-violet-900 shadow">
                  ☁️ пОляна
                </div>
                <div className="h-5 w-0.5 bg-amber-200/80" />
                <div className="animate-wt-squash-land rounded-lg border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-orange-400 px-4 py-1 text-xs font-black text-slate-950 shadow-lg">
                  +2 💎
                </div>
              </div>
              {/* Lit floor with garland & cozy SVG cat */}
              <div className="relative flex h-20 w-36 items-center justify-around rounded-t-xl border-2 border-amber-900/70 bg-gradient-to-b from-[#f6d5b0] to-[#db9e6e] px-2 pt-3 shadow-xl">
                <div className="absolute -top-2 inset-x-1 flex justify-around text-xs">
                  <span className="animate-twinkle">✨</span>
                  <span className="animate-twinkle" style={{animationDelay: '0.4s'}}>⭐</span>
                  <span className="animate-twinkle" style={{animationDelay: '0.8s'}}>✨</span>
                </div>
                <div className="h-12 w-12 overflow-hidden rounded-t-full border-2 border-amber-800/80 bg-gradient-to-b from-amber-100 to-amber-300">
                  <WindowCatSvg />
                </div>
                <WiseOwlSvg mood="cheer" className="w-12 h-12" />
              </div>
            </div>
          )}

          {/* Scene 3: Cycling Sky Biomes + Decor milestone pills */}
          {step === 2 && (
            <div className="relative flex h-full w-full flex-col items-center justify-between p-4">
              <div className="flex items-center gap-1.5 rounded-full border border-white/25 bg-black/30 px-3 py-1 text-xs font-black text-amber-100">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{SKY_PREVIEW[skyIdx].label}</span>
              </div>

              <div className="flex items-center justify-center gap-2">
                {SKY_PREVIEW.map((sk, idx) => (
                  <span
                    key={sk.label}
                    className={`h-2.5 w-2.5 rounded-full transition-all ${
                      idx === skyIdx ? 'bg-amber-300 scale-125' : 'bg-white/35'
                    }`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 w-full">
                {[
                  {floor: 'Эт. 3', label: 'Гирлянда', emoji: '✨'},
                  {floor: 'Эт. 5', label: 'Порыв!', emoji: '🌬️'},
                  {floor: 'Эт. 8', label: 'Котёнок', emoji: '🐱'},
                ].map((b) => (
                  <div
                    key={b.floor}
                    className="rounded-2xl border border-amber-200/35 bg-black/35 px-2 py-2 text-center backdrop-blur-sm"
                  >
                    <div className="text-xl leading-none">{b.emoji}</div>
                    <div className="mt-1 text-[10px] font-black text-amber-200">{b.floor}</div>
                    <div className="text-[10px] font-bold text-white">{b.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="text-center space-y-1.5 px-1">
          <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
            История Башни • {step + 1}/{SLIDES.length}
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-black text-white leading-tight">
            {current.title}
          </h2>
          <p className="text-[13px] sm:text-sm font-bold text-violet-100/92 leading-snug">
            {current.text}
          </p>
        </div>
      </div>

      {/* Bottom buttons */}
      <div className="mx-auto flex w-full max-w-sm items-center gap-2.5 shrink-0 pb-1">
        {step > 0 && (
          <button
            type="button"
            aria-label="Назад"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              setStep((s) => Math.max(0, s - 1));
            }}
            className="game-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-200/25 bg-black/25 text-amber-100"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
        <button
          type="button"
          data-testid="wt-onboarding-next-btn"
          onClick={() => {
            if (isLast) {
              audioEngine.playSfx('portal');
              onComplete();
            } else {
              audioEngine.playSfx(step === 0 ? 'owlHoot' : 'pageFlip');
              setStep((s) => s + 1);
            }
          }}
          className={`game-btn flex flex-1 min-h-[52px] items-center justify-center gap-2 rounded-3xl border-b-4 px-5 font-display text-base font-black text-slate-950 shadow-lg active:translate-y-0.5 ${
            isLast
              ? 'border-emerald-600 bg-gradient-to-r from-emerald-400 to-teal-300'
              : 'border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400'
          }`}
        >
          <span>{isLast ? 'Построить первый этаж!' : 'Дальше'}</span>
          {!isLast && <ChevronRight className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
};
