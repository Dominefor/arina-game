import React, {useEffect, useRef, useState} from 'react';
import {Clock, Gem, Lock, Settings, Sparkles} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {formatMinutesRu, getDailyLimitStatus, normalizeDailyUsage} from '../../data/dailyLimits';
import {getLocalDateKey} from '../../quests/questGenerator';
import type {PlayerState} from '../../types/game';

interface DailyLimitModalProps {
  state: PlayerState;
  onAddBonusMinutes: (minutes: number) => void;
  onOpenParentDashboard: () => void;
}

export const DailyLimitModal: React.FC<DailyLimitModalProps> = ({
  state,
  onAddBonusMinutes,
  onOpenParentDashboard,
}) => {
  const todayKey = getLocalDateKey();
  const status = getDailyLimitStatus(state, todayKey);
  const usage = normalizeDailyUsage(state.dailyUsage, todayKey);

  const [gateOpen, setGateOpen] = useState(false);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [answerInput, setAnswerInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearInterval(holdTimerRef.current);
      }
    };
  }, []);

  const stopHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(0);
  };

  const startHold = () => {
    stopHold();
    holdStartRef.current = performance.now();
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - holdStartRef.current;
      const pct = Math.min(100, (elapsed / 1500) * 100);
      setHoldProgress(pct);
      if (elapsed >= 1500) {
        stopHold();
        audioEngine.playSfx('equipItem');
        setParentUnlocked(true);
      }
    }, 50);
  };

  const handleCheckMathGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(answerInput.trim()) === 84) {
      audioEngine.playSfx('equipItem');
      setGateError(false);
      setParentUnlocked(true);
    } else {
      audioEngine.playSfx('miss');
      setGateError(true);
    }
  };

  return (
    <div
      data-testid="daily-limit-modal"
      role="dialog"
      aria-modal="true"
      aria-label="На сегодня приключение завершено"
      className="fixed inset-0 z-[80] flex flex-col justify-between overflow-y-auto no-scrollbar bg-gradient-to-b from-[#0d102c] via-[#1c1646] to-[#24163d] pt-safe pb-nav-safe px-4 py-6"
    >
      {/* Subtle twinkling stars */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[
          {l: '12%', t: '10%', d: '0s'},
          {l: '82%', t: '14%', d: '0.6s'},
          {l: '26%', t: '24%', d: '1.2s'},
          {l: '72%', t: '32%', d: '0.4s'},
          {l: '18%', t: '72%', d: '0.9s'},
          {l: '86%', t: '78%', d: '1.5s'},
        ].map((s, idx) => (
          <span
            key={idx}
            style={{left: s.l, top: s.t, animationDelay: s.d}}
            className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#fde68a]"
          />
        ))}
      </div>

      <div className="relative mx-auto my-auto w-full max-w-sm rounded-3xl border-2 border-amber-300/45 bg-[#1b1642]/95 p-6 text-center shadow-[0_18px_50px_rgba(0,0,0,0.55)] space-y-5">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-300/30 via-orange-400/20 to-violet-500/30 border border-amber-300/50 text-4xl shadow-lg">
          🌟
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1 rounded-full bg-indigo-950/85 border border-amber-300/30 px-3 py-1 text-[11px] font-black text-amber-200">
            <Clock className="w-3.5 h-3.5" />
            <span>
              Сегодня: {formatMinutesRu(status.usedSeconds)} / {status.totalMinutes} мин
            </span>
          </div>
          <h1 className="font-display text-2xl font-black text-white leading-tight">
            На сегодня приключение завершено! 🌟
          </h1>
          <p className="text-sm font-semibold text-indigo-100/90 leading-relaxed">
            Ты отлично поиграла и потренировала ум сегодня! Глазки заслужили отдых. До встречи завтра!
          </p>
        </div>

        {/* Today summary */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-indigo-950/85 border border-white/10 p-3">
            <div className="text-[11px] font-bold text-indigo-300">Забегов сегодня</div>
            <div className="font-mono-nums text-xl font-black text-emerald-300 mt-0.5 flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4" />
              {usage.todayRuns}
            </div>
          </div>
          <div className="rounded-2xl bg-indigo-950/85 border border-white/10 p-3">
            <div className="text-[11px] font-bold text-indigo-300">Собрано алмазов</div>
            <div className="font-mono-nums text-xl font-black text-amber-300 mt-0.5 flex items-center justify-center gap-1">
              <Gem className="w-4 h-4" />
              +{usage.todayEarnedDiamonds}
            </div>
          </div>
        </div>

        {/* Parent Gate */}
        {!gateOpen && !parentUnlocked && (
          <button
            type="button"
            data-testid="daily-limit-parent-gate-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              setGateOpen(true);
            }}
            className="game-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-indigo-300/35 bg-indigo-900/70 py-3 text-xs font-extrabold text-indigo-100 hover:bg-indigo-800/80"
          >
            <Lock className="w-4 h-4 text-amber-300" />
            Папе: добавить время (+15 / +30 мин)
          </button>
        )}

        {gateOpen && !parentUnlocked && (
          <div className="rounded-2xl border border-indigo-400/30 bg-indigo-950/90 p-3.5 text-left space-y-3">
            <div className="text-xs font-black text-amber-200 text-center">
              Вход для родителей
            </div>
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              className="relative overflow-hidden w-full rounded-xl bg-violet-700/85 py-2.5 text-xs font-black text-white select-none"
            >
              <span
                className="absolute inset-y-0 left-0 bg-amber-400/40 transition-all"
                style={{width: `${holdProgress}%`}}
              />
              <span className="relative">Удерживай 1.5 сек, чтобы открыть</span>
            </button>
            <form onSubmit={handleCheckMathGate} className="flex items-center gap-2">
              <label className="text-xs font-bold text-indigo-200 whitespace-nowrap">
                14 × 6 =
              </label>
              <input
                type="number"
                inputMode="numeric"
                value={answerInput}
                onChange={(e) => {
                  setAnswerInput(e.target.value);
                  setGateError(false);
                }}
                placeholder="?"
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-1.5 text-sm font-black text-white focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
              <button
                type="submit"
                className="game-btn rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950"
              >
                OK
              </button>
            </form>
            {gateError && (
              <div className="text-[11px] font-bold text-rose-300 text-center">
                Неверно — попробуй ещё раз!
              </div>
            )}
          </div>
        )}

        {parentUnlocked && (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/50 p-3.5 space-y-2.5">
            <div className="text-xs font-black text-emerald-200">
              Использовано сегодня: {status.usedMinutes} / {status.totalMinutes} мин
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="daily-limit-add-15"
                onClick={() => {
                  audioEngine.playSfx('diamond');
                  onAddBonusMinutes(15);
                }}
                className="game-btn rounded-2xl bg-emerald-400 py-3 text-sm font-black text-slate-950 shadow-md"
              >
                +15 мин
              </button>
              <button
                type="button"
                data-testid="daily-limit-add-30"
                onClick={() => {
                  audioEngine.playSfx('diamond');
                  onAddBonusMinutes(30);
                }}
                className="game-btn rounded-2xl bg-amber-400 py-3 text-sm font-black text-slate-950 shadow-md"
              >
                +30 мин
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                onOpenParentDashboard();
              }}
              className="game-btn w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-900/90 py-2 text-xs font-extrabold text-indigo-100"
            >
              <Settings className="w-3.5 h-3.5" />
              Настройки лимита
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
