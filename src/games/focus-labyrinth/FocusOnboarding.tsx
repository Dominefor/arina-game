import React, {useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {BG_AQUA_TRACK, BG_AQUA_TWILIGHT, BG_ROPE_PARK} from '../../assets/backgrounds';
import {audioEngine} from '../../audio/AudioEngine';
import {InflatableTubeSvg} from './FocusVisuals';

interface FocusOnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

const SLIDES = [
  {
    title: 'Солнечная Долина Приключений',
    badge: 'Глава 1 из 4',
    text: 'За Кристальной Шахтой раскинулась тёплая Солнечная Долина! Здесь шумят бирюзовые горки Аква-Трассы и качаются канатные мосты Небесного Верёвочного Парка.',
    bg: 'from-[#0284c7] via-[#0ea5e9] to-[#134e4a]',
    emoji: '🌊',
  },
  {
    title: 'Ловушки-обманки тумана',
    badge: 'Глава 2 из 4',
    text: 'Озорной лесной туман развесил над воротами хитрые вывески: слово «СИНИЙ» может быть покрашено в красный цвет, а вместо круга мелькнёт треугольник. Не дай себя запутать!',
    bg: 'from-[#4c1d95] via-[#2563eb] to-[#0f172a]',
    emoji: '🎨',
  },
  {
    title: 'Читай правило у каждых ворот',
    badge: 'Глава 3 из 4',
    text: 'Сверху всегда висит яркая табличка с правилом! Каждые 2–3 ворот звучит колокольчик и правило может смениться. Ошибёшься — не страшно: будет мягкий всплеск и шанс на РЕВАНШ!',
    bg: 'from-[#0f766e] via-[#0891b2] to-[#1e1b4b]',
    emoji: '🔔',
  },
  {
    title: 'Два аттракциона и призовые ватрушки',
    badge: 'Глава 4 из 4',
    text: 'Этапы чередуются: нечётные — стремительная Аква-Трасса, чётные — солнечный Верёвочный Парк! Проходи этапы и открывай классные надувные ватрушки, фламинго и даже Кристального Дракона.',
    bg: 'from-[#b45309] via-[#db2777] to-[#312e81]',
    emoji: '🦩',
  },
];

export const FocusOnboarding: React.FC<FocusOnboardingProps> = ({onComplete, onSkip}) => {
  const [idx, setIdx] = useState(0);
  const textRef = useRef<HTMLDivElement | null>(null);
  const slide = SLIDES[idx];
  const isLast = idx === SLIDES.length - 1;

  useEffect(() => {
    textRef.current?.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, [idx]);

  return (
    <div
      data-testid="focus-onboarding"
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-gradient-to-b ${slide.bg} pt-safe pb-nav-safe px-4 py-4`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-black/30 px-3 py-1 text-[11px] font-black text-amber-200 border border-white/15">
          {slide.badge}
        </span>
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('tap');
            onSkip();
          }}
          className="game-btn rounded-xl bg-black/30 px-3 py-1.5 text-xs font-bold text-white/85"
        >
          Пропустить
        </button>
      </div>

      {/* Illustration */}
      <div className="relative overflow-hidden my-2 flex flex-col items-center justify-center rounded-3xl border-2 border-amber-200/55 bg-[#13112c]/40 p-5 shadow-2xl min-h-[35dvh]">
        {(idx === 0 ? BG_AQUA_TRACK : idx === 1 ? BG_AQUA_TWILIGHT : idx === 2 ? BG_ROPE_PARK : BG_AQUA_TRACK) && (
          <>
            <img
              src={idx === 0 ? BG_AQUA_TRACK : idx === 1 ? BG_AQUA_TWILIGHT : idx === 2 ? BG_ROPE_PARK : BG_AQUA_TRACK}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13112c]/72 via-black/15 to-[#13112c]/28" />
          </>
        )}
        <div className="relative z-10 flex flex-col items-center justify-center text-center">
          <div className="text-5xl drop-shadow-lg animate-float-slow">{slide.emoji}</div>
          {idx === 0 && (
            <div className="mt-4 flex items-center gap-2">
              <span className="rounded-xl bg-[#13112c]/80 border border-sky-200/50 px-3 py-1 text-xs font-black text-sky-100 shadow">
                Аква-Трасса
              </span>
              <span className="rounded-xl bg-[#13112c]/80 border border-amber-200/50 px-3 py-1 text-xs font-black text-amber-100 shadow">
                Верёвочный Парк
              </span>
            </div>
          )}
          {idx === 1 && (
            <div className="mt-4 flex gap-3">
              <span
                className="rounded-2xl bg-white px-4 py-2 text-lg font-black shadow-lg"
                style={{color: '#ef4444'}}
              >
                СИНИЙ
              </span>
              <span
                className="rounded-2xl bg-white px-4 py-2 text-lg font-black shadow-lg"
                style={{color: '#2563eb'}}
              >
                ЗЕЛЁНЫЙ
              </span>
            </div>
          )}
          {idx === 2 && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-[#13112c]/88 px-4 py-2 text-xs font-black text-amber-200 shadow-lg">
              <span>⚡</span>
              <span>Смена правила каждые 2–3 ворот!</span>
            </div>
          )}
          {idx === 3 && (
            <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-[#13112c]/45 px-3 py-2 backdrop-blur-[2px]">
              <InflatableTubeSvg tubeId="pink_flamingo" className="w-16 h-13 drop-shadow" />
              <InflatableTubeSvg tubeId="star_donut" className="w-16 h-13 drop-shadow" />
              <InflatableTubeSvg tubeId="crystal_dragon" className="w-16 h-13 drop-shadow" />
            </div>
          )}
        </div>
      </div>

      {/* Text Card */}
      <div
        ref={textRef}
        className="max-h-[30dvh] overflow-y-auto no-scrollbar rounded-3xl border border-white/20 bg-[#13112c]/90 p-5 text-center space-y-2 shadow-xl"
      >
        <h2 className="font-display text-xl font-black text-amber-200">{slide.title}</h2>
        <p className="text-sm font-semibold text-indigo-50/95 leading-relaxed">{slide.text}</p>
      </div>

      {/* Navigation */}
      <div className="pt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => {
            audioEngine.playSfx('pageFlip');
            setIdx((v) => Math.max(0, v - 1));
          }}
          className="game-btn flex h-13 w-13 items-center justify-center rounded-2xl bg-black/35 text-white disabled:opacity-35"
          aria-label="Назад"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-1.5">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all ${
                i === idx ? 'w-6 bg-amber-300' : 'w-2 bg-white/35'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          data-testid="focus-onboarding-next"
          onClick={() => {
            if (isLast) {
              audioEngine.playSfx('splash');
              onComplete();
            } else {
              audioEngine.playSfx('pageFlip');
              setIdx((v) => v + 1);
            }
          }}
          className="game-btn inline-flex h-13 items-center justify-center gap-1 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 px-5 text-sm font-black text-slate-950 shadow-lg whitespace-nowrap"
        >
          {isLast ? 'Погнали на горку!' : 'Дальше'}
          {!isLast && <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};
