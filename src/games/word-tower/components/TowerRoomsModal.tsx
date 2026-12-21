import React from 'react';
import {Check, Lock, Paintbrush, X} from 'lucide-react';
import {audioEngine} from '../../../audio/AudioEngine';
import {TOWER_DECOR_CATALOG} from '../content/decorCatalog';
import {getColoringPageById} from '../../../data/coloringPages';
import {ColoringCanvasSvg} from '../../../components/art/ColoringCanvasSvg';
import type {ArtStudioState} from '../../../types/game';

interface TowerRoomsModalProps {
  highestFloor: number;
  decorUnlocked: string[];
  decorEnabled: string[];
  artStudio?: ArtStudioState;
  onOpenArtStudio?: () => void;
  onToggleDecor: (decorId: string) => void;
  onClose: () => void;
}

export const TowerRoomsModal: React.FC<TowerRoomsModalProps> = ({
  highestFloor,
  decorUnlocked,
  decorEnabled,
  artStudio,
  onOpenArtStudio,
  onToggleDecor,
  onClose,
}) => {
  const unlockedCount = TOWER_DECOR_CATALOG.filter((d) =>
    decorUnlocked.includes(d.id)
  ).length;
  const framedPage = getColoringPageById(artStudio?.framedPageId);
  const framedArtwork = framedPage ? artStudio?.artworks[framedPage.id] : undefined;

  return (
    <div
      data-testid="wt-rooms-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Комнаты Башни"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3"
    >
      <div className="flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-amber-200/45 bg-gradient-to-b from-[#331d52] to-[#1e1233] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h2 className="font-display text-lg font-black text-amber-100">
              Комнаты Башни
            </h2>
            <div className="text-[11px] font-bold text-violet-200/90 tabular-nums">
              Открыто декора: {unlockedCount}/{TOWER_DECOR_CATALOG.length} · Высший этаж: {highestFloor}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onClose();
            }}
            aria-label="Закрыть комнаты Башни"
            className="game-btn flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-amber-100 hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-2.5">
          <div
            data-testid="wt-rooms-framed-art"
            className="flex items-center gap-3 rounded-2xl border-2 border-amber-300/60 bg-gradient-to-r from-[#452468] via-[#341c54] to-[#261642] p-3 shadow-lg"
          >
            <div className="w-16 shrink-0 aspect-[360/440] rounded-xl overflow-hidden border-2 border-amber-300 bg-[#fffdf7] shadow-[0_0_12px_rgba(251,191,36,0.35)] flex items-center justify-center">
              {framedPage ? (
                <ColoringCanvasSvg
                  page={framedPage}
                  artwork={framedArtwork}
                  gradPrefix="wt-room-frame"
                  className="w-full h-full block"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-b from-amber-50 to-amber-100 text-amber-700/80 p-1 text-center">
                  <Paintbrush className="h-5 w-5" />
                  <span className="text-[8px] font-black leading-tight">Пусто</span>
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                🖼️ Картина на стене Башни
              </div>
              <div className="text-xs font-black text-white leading-tight line-clamp-2">
                {framedPage ? framedPage.title : 'Здесь пока пустая рама'}
              </div>
              <div className="text-[10px] font-semibold text-violet-200/85 leading-snug">
                {framedPage
                  ? 'Эта картина украшает окно твоей Башни!'
                  : 'Раскрась картину и повесь её прямо в Башню!'}
              </div>
              {onOpenArtStudio && (
                <button
                  type="button"
                  data-testid="wt-rooms-open-gallery-btn"
                  onClick={() => {
                    audioEngine.playSfx('pageFlip');
                    onClose();
                    onOpenArtStudio();
                  }}
                  className="game-btn mt-1 inline-flex items-center gap-1.5 rounded-xl border border-amber-200/70 bg-amber-300 px-3 py-1.5 text-[11px] font-black text-slate-950 shadow-sm hover:bg-amber-200"
                >
                  <Paintbrush className="h-3.5 w-3.5" />
                  <span>Выбрать из Галереи</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
          {TOWER_DECOR_CATALOG.map((item) => {
            const unlocked = decorUnlocked.includes(item.id);
            const active = decorEnabled.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={!unlocked}
                data-testid={`wt-decor-item-${item.id}`}
                onClick={() => {
                  if (!unlocked) return;
                  audioEngine.playSfx(active ? 'tap' : 'pet');
                  onToggleDecor(item.id);
                }}
                className={`game-btn relative flex min-h-[108px] flex-col items-start justify-between rounded-2xl border p-3 text-left transition ${
                  unlocked
                    ? active
                      ? 'border-amber-300 bg-amber-300/15 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                      : 'border-white/15 bg-white/5 hover:bg-white/10'
                    : 'border-white/10 bg-black/25 opacity-65 cursor-not-allowed'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-2xl leading-none" aria-hidden="true">
                    {item.emoji}
                  </span>
                  {unlocked ? (
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        active
                          ? 'bg-amber-300 text-slate-950'
                          : 'border border-white/25 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-black/35 px-1.5 py-0.5 text-[10px] font-bold text-violet-200 tabular-nums">
                      <Lock className="h-3 w-3" />
                      Эт. {item.unlockFloor}
                    </span>
                  )}
                </div>

                <div className="mt-2 space-y-0.5">
                  <div className="text-xs font-black text-white leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[10.5px] font-semibold text-violet-200/85 leading-snug">
                    {item.description}
                  </div>
                </div>
              </button>
            );
          })}
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onClose();
            }}
            className="game-btn w-full min-h-[48px] rounded-2xl bg-amber-300 text-sm font-black text-slate-950 hover:bg-amber-200"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
