import React from 'react';
import {Palette, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {getPortalChargesStatus} from '../../data/dailyLimits';
import {getLocalDateKey} from '../../quests/questGenerator';
import {isArtStudioUnlocked} from '../../state/ftue';
import type {PlayerState, ScreenId} from '../../types/game';

interface WorldPickerModalProps {
  state: PlayerState;
  onSelectWorld: (screen: ScreenId) => void;
  onClose: () => void;
}

export const WorldPickerModal: React.FC<WorldPickerModalProps> = ({
  state,
  onSelectWorld,
  onClose,
}) => {
  const charges = getPortalChargesStatus(state, getLocalDateKey());
  const artUnlocked = isArtStudioUnlocked(state);

  const worlds = [
    {
      id: 'expedition-setup' as const,
      icon: '⚔️',
      title: 'Кристальные Шахты',
      subtitle: 'Математика и Оборона Костра',
      remaining: charges.math.remainingFull,
      max: charges.math.maxFull,
      accent: 'from-emerald-950/95 via-[#113135] to-[#13112c] border-emerald-300/45',
      badgeCls: charges.math.hasFullCharge
        ? 'bg-emerald-400/20 text-emerald-200 border-emerald-300/45'
        : 'bg-white/10 text-indigo-200 border-white/15',
    },
    {
      id: 'word-tower' as const,
      icon: '🗼',
      title: 'Башня Слов',
      subtitle: 'Русский язык и стройка',
      remaining: charges.word.remainingFull,
      max: charges.word.maxFull,
      accent: 'from-violet-950/95 via-[#2e1e47] to-[#13112c] border-violet-300/45',
      badgeCls: charges.word.hasFullCharge
        ? 'bg-amber-400/20 text-amber-200 border-amber-300/45'
        : 'bg-white/10 text-indigo-200 border-white/15',
    },
    {
      id: 'focus-labyrinth' as const,
      icon: '🎢',
      title: 'Парк Приключений',
      subtitle: 'Внимание, горки и мосты',
      remaining: charges.focus.remainingFull,
      max: charges.focus.maxFull,
      accent: 'from-sky-950/95 via-[#0c3547] to-[#13112c] border-sky-300/45',
      badgeCls: charges.focus.hasFullCharge
        ? 'bg-sky-400/20 text-sky-200 border-sky-300/45'
        : 'bg-white/10 text-indigo-200 border-white/15',
    },
  ];

  return (
    <div
      data-testid="world-picker-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Куда пойдём?"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          audioEngine.playSfx('tap');
          onClose();
        }
      }}
      className="fixed inset-0 z-[72] flex items-end sm:items-center justify-center bg-black/72 backdrop-blur-[2px] p-3 pb-nav-safe"
    >
      <div className="screen-enter w-full max-w-md rounded-3xl border border-amber-300/45 bg-[#19153d]/98 p-4 sm:p-5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
            <h2 className="font-display text-lg font-black text-white leading-tight">
              Куда пойдём?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onClose();
            }}
            aria-label="Закрыть выбор мира"
            className="game-btn flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-indigo-200 hover:bg-white/15"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {worlds.map((w) => (
            <button
              key={w.id}
              type="button"
              data-testid={`world-picker-${w.id}`}
              onClick={() => {
                audioEngine.playSfx('portal');
                onSelectWorld(w.id);
              }}
              className={`game-btn w-full flex items-center justify-between gap-3 rounded-2xl border bg-gradient-to-r p-3.5 text-left transition active:scale-[0.98] ${w.accent}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black/25 text-2xl">
                  {w.icon}
                </span>
                <div className="min-w-0">
                  <div className="font-display text-base font-black text-white leading-tight">
                    {w.title}
                  </div>
                  <div className="text-[11.5px] font-bold text-indigo-100/85 mt-0.5 leading-snug">
                    {w.subtitle}
                  </div>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-xl border px-2 py-1 text-[10.5px] font-black tabular-nums whitespace-nowrap ${w.badgeCls}`}
              >
                🔥 {w.remaining}/{w.max}
              </span>
            </button>
          ))}
        </div>

        {artUnlocked && (
          <button
            type="button"
            data-testid="world-picker-art-studio"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              onSelectWorld('art-studio');
            }}
            className="game-btn w-full flex items-center justify-center gap-2 rounded-2xl border border-pink-300/35 bg-pink-500/15 px-3.5 py-2.5 text-xs font-extrabold text-pink-100 hover:bg-pink-500/25 text-center leading-tight"
          >
            <Palette className="w-4 h-4 shrink-0" />
            <span>Творческая Мастерская (раскраски и гитара) →</span>
          </button>
        )}
      </div>
    </div>
  );
};
