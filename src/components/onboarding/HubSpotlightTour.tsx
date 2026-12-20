import React, {useEffect, useState} from 'react';
import {Flame, Shirt, Sparkles, Swords} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';

interface HubSpotlightTourProps {
  onComplete: () => void;
}

interface TourStep {
  selector: string;
  title: string;
  body: string;
  icon: React.ComponentType<{className?: string}>;
  accent: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    selector: '[data-testid="hub-campfire-btn"]',
    title: 'Костёр 99 Ночей',
    body: 'Здесь живёт тёплый огонь! Подбрасывай дрова после побед, повышай уровень костра и читай истории спасённых зверят.',
    icon: Flame,
    accent: 'text-orange-300',
  },
  {
    selector: '[data-testid="hub-crystal-portal"]',
    title: 'Кристальная Шахта',
    body: 'Главный портал в приключения! Решай примеры, побеждай боссов и добывай алмазы, дрова и ключи для сундука.',
    icon: Swords,
    accent: 'text-emerald-300',
  },
  {
    selector: '[data-testid="hub-style-tent"]',
    title: 'Домик Стиля',
    body: 'Твой модный бутик! Меняй наряды, выбирай питомцев с бонусами и открывай Сундук Удачи.',
    icon: Shirt,
    accent: 'text-pink-300',
  },
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const HubSpotlightTour: React.FC<HubSpotlightTourProps> = ({onComplete}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);

  const step = TOUR_STEPS[stepIdx];
  const isLast = stepIdx === TOUR_STEPS.length - 1;
  const Icon = step.icon;

  useEffect(() => {
    const updateRect = () => {
      const el = document.querySelector(step.selector) as HTMLElement | null;
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      const pad = 8;
      setRect({
        top: Math.max(8, r.top - pad),
        left: Math.max(8, r.left - pad),
        width: r.width + pad * 2,
        height: r.height + pad * 2,
      });
    };

    const raf = window.requestAnimationFrame(updateRect);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);
    const t = window.setTimeout(updateRect, 180);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
      window.clearTimeout(t);
    };
  }, [step.selector]);

  const placeBelow = rect ? rect.top < window.innerHeight * 0.48 : false;
  const tooltipStyle: React.CSSProperties = rect
    ? placeBelow
      ? {top: Math.min(window.innerHeight - 255, rect.top + rect.height + 16)}
      : {bottom: Math.min(window.innerHeight - 200, window.innerHeight - rect.top + 16)}
    : {top: '35%'};

  return (
    <div
      data-testid="hub-spotlight-tour"
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`Подсказка: ${step.title}`}
    >
      {/* Dimmed Backdrop with Spotlight Cutout */}
      {rect ? (
        <div
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: '0 0 0 9999px rgba(9, 8, 26, 0.76)',
          }}
          className="pointer-events-none fixed rounded-3xl animate-spotlight-pulse border-2 border-amber-300 transition-all duration-300"
        />
      ) : (
        <div className="pointer-events-none fixed inset-0 bg-[#09081a]/75" />
      )}

      {/* Floating Tooltip Speech Card */}
      <div
        style={tooltipStyle}
        className="fixed left-4 right-4 z-50 mx-auto max-w-sm rounded-3xl border border-amber-300/50 bg-[#1a1542] p-4 shadow-2xl space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/10 ${step.accent}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wide text-amber-300">
                Гид по лагерю · {stepIdx + 1}/{TOUR_STEPS.length}
              </div>
              <h3 className="font-display text-base font-black text-white leading-tight">
                {step.title}
              </h3>
            </div>
          </div>

          <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-1" />
        </div>

        <p className="text-xs sm:text-sm font-bold text-indigo-100 leading-relaxed">
          {step.body}
        </p>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            data-testid="tour-skip-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              onComplete();
            }}
            className="game-btn rounded-xl px-3 py-2 text-xs font-extrabold text-indigo-200 hover:bg-white/10"
          >
            Пропустить
          </button>

          <button
            type="button"
            data-testid="tour-next-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              if (isLast) {
                onComplete();
              } else {
                setStepIdx((i) => i + 1);
              }
            }}
            className="game-btn rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 px-5 py-2.5 text-xs font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 transition"
          >
            {isLast ? 'Понятно!' : 'Дальше'}
          </button>
        </div>
      </div>
    </div>
  );
};
