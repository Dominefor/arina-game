import React, {useEffect, useRef} from 'react';
import {Shield, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';

interface BossDefenseOnboardingProps {
  onClose: () => void;
  buttonLabel?: string;
}

export const BossDefenseOnboarding: React.FC<BossDefenseOnboardingProps> = ({
  onClose,
  buttonLabel = 'Понятно, в бой!',
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  return (
    <div
      data-testid="boss-defense-onboarding"
      role="dialog"
      aria-modal="true"
      aria-label="Как защищать Костёр от босса"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-3 sm:p-4"
    >
      <div
        ref={scrollRef}
        className="w-full max-w-sm max-h-[90dvh] overflow-y-auto no-scrollbar rounded-3xl border border-amber-300/50 bg-gradient-to-b from-[#2c1747] via-[#1c133b] to-[#120d28] p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1 rounded-full border border-rose-300/40 bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-black text-rose-200">
              🔥 Оборона Костра
            </div>
            <h2 className="mt-1.5 font-display text-xl font-black text-amber-200 leading-tight">
              Как прогнать босса?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onClose();
            }}
            aria-label="Закрыть подсказку"
            className="game-btn rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs font-semibold text-indigo-100 leading-relaxed">
          Босс пытается подобраться к твоему Костру! Следи за тонкой шкалой дистанции в самом низу экрана боя — она показывает, где он сейчас.
        </p>

        {/* Mini Visual 5-Step Distance Bar */}
        <div className="rounded-2xl border border-white/15 bg-black/35 p-2.5 space-y-2">
          <div className="text-[10.5px] font-black text-amber-200 text-center">
            Дистанция босса (5 шагов):
          </div>
          <div className="grid grid-cols-5 gap-1 text-[9px] font-extrabold text-center">
            <div className="rounded-xl border border-rose-400/55 bg-rose-500/20 px-0.5 py-1.5 text-rose-100">
              <div className="text-sm leading-none mb-0.5">🔥</div>
              <div>У огня!</div>
            </div>
            <div className="rounded-xl border border-orange-400/45 bg-orange-500/15 px-0.5 py-1.5 text-orange-100">
              <div className="text-sm leading-none mb-0.5">⚠️</div>
              <div>Близко</div>
            </div>
            <div className="rounded-xl border border-amber-300/80 bg-amber-400/25 px-0.5 py-1.5 text-amber-100 ring-1 ring-amber-300/50">
              <div className="text-sm leading-none mb-0.5">🪨</div>
              <div>Середина</div>
              <div className="text-[7.5px] font-black text-amber-200">СТАРТ</div>
            </div>
            <div className="rounded-xl border border-lime-400/40 bg-lime-500/15 px-0.5 py-1.5 text-lime-100">
              <div className="text-sm leading-none mb-0.5">🌿</div>
              <div>Далеко</div>
            </div>
            <div className="rounded-xl border border-emerald-400/55 bg-emerald-500/20 px-0.5 py-1.5 text-emerald-100">
              <div className="text-sm leading-none mb-0.5">🌲</div>
              <div>В чаще!</div>
              <div className="text-[7.5px] font-black text-emerald-200">+2 💎</div>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs font-semibold text-indigo-50">
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-2.5">
            <span className="text-lg leading-none shrink-0">✅</span>
            <span>
              <strong className="text-emerald-200">Верный ответ</strong> — отбрасывает босса на <strong className="text-white">+1 шаг вправо</strong> к чаще! Если добить его <strong className="text-emerald-200">В чаще!</strong> — бонус <strong className="text-amber-200">+2 💎</strong>!
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-2.5">
            <span className="text-lg leading-none shrink-0">⚠️</span>
            <span>
              <strong className="text-rose-200">Ярость и Рывок</strong> — на 50% HP босс ставит <strong className="text-sky-200">Щит Ярости (50 HP)</strong> и иногда готовит <strong className="text-amber-200">Рывок</strong> (ответь до 10 с — собьёшь!). На зоне <strong className="text-rose-200">🔥 У огня</strong> ошибка бьёт напрямую по ❤️!
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/35 bg-amber-400/12 p-2.5">
            <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <span>
              <strong className="text-amber-200">Супер-Удар</strong> — мощно отталкивает босса на <strong className="text-white">+2 шага вправо</strong> и даёт <strong className="text-sky-200">+1 <Shield className="inline w-3.5 h-3.5 -mt-0.5" /> щит</strong> (макс. 3)!
            </span>
          </div>
        </div>

        <button
          type="button"
          data-testid="boss-defense-onboarding-confirm"
          onClick={() => {
            audioEngine.playSfx('victory');
            onClose();
          }}
          className="game-btn w-full min-h-[48px] rounded-2xl bg-[#10b981] text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-[0.98] transition"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
};
