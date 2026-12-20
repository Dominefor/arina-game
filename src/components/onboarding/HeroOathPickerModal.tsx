import React, {useEffect, useState} from 'react';
import {Check, PenLine, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  HERO_OATH_GROUPS,
  HERO_OATH_MAX_CUSTOM_LENGTH,
  HERO_OATHS,
  formatCustomHeroOath,
  formatHeroOathValue,
  isKnownPresetHeroOath,
  stripHeroOathDecorations,
} from './prologueData';

interface HeroOathPickerModalProps {
  currentOath?: string;
  onSelect: (oath: string) => void;
  onClose: () => void;
}

export const HeroOathPickerModal: React.FC<HeroOathPickerModalProps> = ({
  currentOath,
  onSelect,
  onClose,
}) => {
  const [customText, setCustomText] = useState<string>(() => {
    if (currentOath && !isKnownPresetHeroOath(currentOath)) {
      return stripHeroOathDecorations(currentOath).slice(0, HERO_OATH_MAX_CUSTOM_LENGTH);
    }
    return '';
  });
  const [sparkTick, setSparkTick] = useState(0);
  const [justSelected, setJustSelected] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const commitOath = (value: string) => {
    if (!value.trim()) return;
    audioEngine.unlockAudio();
    audioEngine.playSfx('diamond', 3);
    setJustSelected(value);
    setSparkTick((t) => t + 1);
    onSelect(value);
    window.setTimeout(() => {
      onClose();
    }, 340);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = formatCustomHeroOath(customText);
    if (!formatted) return;
    commitOath(formatted);
  };

  const trimmedCustom = customText.trim();

  return (
    <div
      data-testid="oath-picker-modal"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Выбор девиза Хранительницы"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex w-full max-w-md max-h-[88dvh] flex-col overflow-hidden rounded-3xl border border-amber-300/50 bg-gradient-to-b from-[#231b52] via-[#1a1540] to-[#141133] shadow-[0_0_40px_rgba(251,191,36,0.25)]">
        {/* Mini-spark burst on selection */}
        {sparkTick > 0 && (
          <div
            key={sparkTick}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            {Array.from({length: 10}, (_, i) => {
              const angle = i * 36;
              return (
                <span
                  key={i}
                  style={{
                    transform: `rotate(${angle}deg) translateY(-48px)`,
                    animationDelay: `${(i % 3) * 0.03}s`,
                  }}
                  className="animate-oath-spark absolute h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_#fde047]"
                />
              );
            })}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-black text-amber-200 leading-tight truncate">
                Девиз Хранительницы
              </h3>
              <p className="text-[11px] font-bold text-indigo-200/85 truncate">
                15 готовых девизов или напиши свой
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="oath-picker-close-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              onClose();
            }}
            aria-label="Закрыть выбор девиза"
            className="game-btn rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3.5 space-y-4">
          {/* Custom Oath Form */}
          <form
            onSubmit={handleSaveCustom}
            className="rounded-2xl border border-amber-300/35 bg-gradient-to-br from-amber-500/12 via-violet-500/10 to-indigo-950/80 p-3 space-y-2"
          >
            <label
              htmlFor="custom-oath-input"
              className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-amber-300"
            >
              <span className="inline-flex items-center gap-1.5">
                <PenLine className="w-3.5 h-3.5" />
                Написать свой девиз
              </span>
              <span className="tabular-nums text-amber-200/80">
                {customText.length}/{HERO_OATH_MAX_CUSTOM_LENGTH}
              </span>
            </label>
            <div className="flex gap-2">
              <input
                id="custom-oath-input"
                data-testid="custom-oath-input"
                type="text"
                maxLength={HERO_OATH_MAX_CUSTOM_LENGTH}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Например: Я открываю мир каждый день!"
                className="min-w-0 flex-1 rounded-xl border border-indigo-300/30 bg-[#120e30]/90 px-3 py-2 text-xs font-bold text-white placeholder:text-indigo-300/45 focus:border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-300/60"
              />
              <button
                type="submit"
                data-testid="custom-oath-save-btn"
                disabled={!trimmedCustom}
                className="game-btn shrink-0 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 shadow hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition"
              >
                Сохранить
              </button>
            </div>
          </form>

          {/* Grouped Preset Oaths */}
          {HERO_OATH_GROUPS.map((group) => {
            const items = HERO_OATHS.filter((o) => o.group === group.id);
            return (
              <section key={group.id} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2 px-0.5">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-amber-300/95">
                    {group.title}
                  </h4>
                  <span className="text-[10px] font-bold text-indigo-300/75 truncate">
                    {group.subtitle}
                  </span>
                </div>
                <div className="space-y-1.5" role="radiogroup" aria-label={group.title}>
                  {items.map((oath) => {
                    const formatted = formatHeroOathValue(oath);
                    const isSelected = (justSelected ?? currentOath) === formatted;
                    return (
                      <button
                        key={oath.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        data-testid={`picker-oath-${oath.id}`}
                        onClick={() => commitOath(formatted)}
                        className={`game-btn flex w-full items-center justify-between gap-2 rounded-2xl border bg-gradient-to-r px-3.5 py-2.5 text-left transition active:scale-[0.985] ${
                          isSelected
                            ? `${oath.accent} shadow-[0_0_16px_rgba(251,191,36,0.3)]`
                            : 'border-white/10 from-indigo-950/80 to-[#161238] hover:border-indigo-300/40'
                        }`}
                      >
                        <span className="text-[12.5px] font-extrabold text-white leading-snug">
                          {oath.emoji} «{oath.text}»
                        </span>
                        {isSelected && (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-300 text-slate-950">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
