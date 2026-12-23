import React, {useState} from 'react';
import {Clock, Gem, Lock, Settings} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {formatMinutesRu, getDailyLimitStatus, normalizeDailyUsage} from '../../data/dailyLimits';
import {getLocalDateKey} from '../../quests/questGenerator';
import type {PlayerState} from '../../types/game';
import {ParentPasswordModal} from '../parent/ParentPasswordModal';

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

        {/* Warm "Today you grew stronger by:" summary card */}
        <div
          data-testid="daily-strength-summary-card"
          className="rounded-2xl border border-amber-300/25 bg-indigo-950/85 p-3.5 text-left space-y-2.5"
        >
          <div className="text-center text-xs font-black text-amber-200">
            ✨ Сегодня ты стала сильнее на:
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <div className="font-mono-nums text-base font-black text-emerald-300">
                {usage.todayProblemsSolved ?? 0}
              </div>
              <div className="text-[10px] font-bold text-indigo-200 leading-tight mt-0.5">
                примеров
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <div className="font-mono-nums text-base font-black text-violet-300">
                {usage.wordFloorsToday ?? 0}
              </div>
              <div className="text-[10px] font-bold text-indigo-200 leading-tight mt-0.5">
                этажей
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <div className="font-mono-nums text-base font-black text-sky-300">
                {usage.focusRunsToday ?? 0}
              </div>
              <div className="text-[10px] font-bold text-indigo-200 leading-tight mt-0.5">
                трасс
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 pt-0.5 text-xs font-black tabular-nums">
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Gem className="w-3.5 h-3.5" />
              +{usage.todayEarnedDiamonds} алмазов
            </span>
            <span className="inline-flex items-center gap-1 text-orange-300">
              🪵 +{usage.todayEarnedWood ?? 0} дров
            </span>
          </div>
        </div>

        {/* Unified Parent Password Gate */}
        {!parentUnlocked && (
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

      <ParentPasswordModal
        isOpen={gateOpen && !parentUnlocked}
        state={state}
        subtitle="Введите пароль, чтобы добавить время на сегодня"
        onSuccess={() => {
          setGateOpen(false);
          setParentUnlocked(true);
        }}
        onCancel={() => setGateOpen(false)}
      />
    </div>
  );
};
