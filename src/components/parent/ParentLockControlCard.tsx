import React, {useState} from 'react';
import {Lock} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  PARENT_LOCK_DURATION_OPTIONS,
  type ParentLockDurationPreset,
  applyDisableParentLock,
  applyEnableParentLock,
  computeParentLockUntil,
  formatParentLockUntilRu,
  isParentLockActive,
} from '../../state/parentLock';
import type {PlayerState} from '../../types/game';

interface ParentLockControlCardProps {
  state: PlayerState;
  onUpdateState: (updater: (prev: PlayerState) => PlayerState) => void;
  onStatus: (message: string) => void;
}

export const ParentLockControlCard: React.FC<ParentLockControlCardProps> = ({
  state,
  onUpdateState,
  onStatus,
}) => {
  const locked = isParentLockActive(state);
  const [duration, setDuration] = useState<ParentLockDurationPreset>('manual');

  const autoUnlockLabel = locked ? formatParentLockUntilRu(state.parentLockUntil) : null;

  const handleEnablePause = () => {
    audioEngine.playSfx('tap');
    const untilMs = computeParentLockUntil(duration);
    const label = formatParentLockUntilRu(untilMs);
    onUpdateState((prev) =>
      applyEnableParentLock(prev, {
        duration,
      })
    );
    onStatus(
      label
        ? `Перерыв включён (автоматически откроется: ${label}).`
        : 'Перерыв включён до снятия вручную.'
    );
  };

  const handleDisablePause = () => {
    audioEngine.playSfx('victory');
    onUpdateState((prev) => applyDisableParentLock(prev));
    onStatus('Перерыв снят — Лес снова открыт!');
  };

  const handleSelectDuration = (next: ParentLockDurationPreset) => {
    audioEngine.playSfx('tap');
    setDuration(next);
    if (locked) {
      const nextUntil = computeParentLockUntil(next);
      const label = formatParentLockUntilRu(nextUntil);
      onUpdateState((prev) => ({
        ...prev,
        parentLockUntil: nextUntil,
      }));
      onStatus(
        label
          ? `Время авто-открытия обновлено: ${label}.`
          : 'Пауза переведена в режим «До снятия вручную».'
      );
    }
  };

  return (
    <div
      data-testid="parent-lock-control-card"
      className={`rounded-3xl border p-4 space-y-3.5 transition ${
        locked
          ? 'border-indigo-300/50 bg-gradient-to-br from-[#2a2154] via-[#1f1a46] to-[#1a1740]'
          : 'border-amber-300/35 bg-gradient-to-br from-[#281b47] via-[#1c1842] to-[#1a1740]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="font-display text-sm font-black text-amber-100 flex items-center gap-1.5">
            <span>🌙</span>
            <span>Техническая пауза</span>
          </h2>
          {locked && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span
                data-testid="parent-lock-active-badge"
                className="inline-flex items-center gap-1 rounded-full bg-indigo-500/85 px-2.5 py-0.5 text-[11px] font-black text-white shadow"
              >
                Сейчас включён перерыв
              </span>
              {autoUnlockLabel && (
                <span className="text-[11px] font-bold text-amber-200">
                  · откроется {autoUnlockLabel}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main status toggle button */}
      {!locked ? (
        <button
          type="button"
          data-testid="parent-lock-enable-btn"
          onClick={handleEnablePause}
          className="game-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 py-3 text-sm font-black text-slate-950 shadow-md hover:brightness-105"
        >
          <Lock className="w-4 h-4 shrink-0" />
          <span>Поставить игру на паузу</span>
        </button>
      ) : (
        <button
          type="button"
          data-testid="parent-lock-disable-btn"
          onClick={handleDisablePause}
          className="game-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 py-3 text-sm font-black text-slate-950 shadow-md hover:brightness-105"
        >
          <span>🟢 Снять паузу сейчас</span>
        </button>
      )}

      {/* Duration selector chips */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-extrabold text-indigo-200">Длительность перерыва:</div>
        <div className="grid grid-cols-2 gap-1.5">
          {PARENT_LOCK_DURATION_OPTIONS.map((opt) => {
            const active = duration === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`parent-lock-duration-${opt.id}`}
                onClick={() => handleSelectDuration(opt.id)}
                className={`game-btn rounded-xl px-2.5 py-2 text-[11.5px] font-black transition leading-snug ${
                  active
                    ? 'bg-amber-300 text-slate-950 shadow'
                    : 'bg-indigo-950/85 text-indigo-100 border border-white/10 hover:bg-indigo-900/80'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Neutral explanatory note */}
      <p className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-[11px] font-semibold text-indigo-200/90 leading-relaxed">
        Во время перерыва дневной таймер не идёт, звук выключен, а весь прогресс сохранён.
      </p>
    </div>
  );
};
