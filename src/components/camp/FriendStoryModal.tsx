import React, {useEffect, useRef, useState} from 'react';
import {BookOpen, ChevronLeft, ChevronRight, Heart, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import type {SavedAnimalInfo} from '../../data/savedFriends';
import {PetSprite} from '../avatar/PetSprite';

interface FriendStoryModalProps {
  friend: SavedAnimalInfo;
  onClose: () => void;
}

const RARITY_BADGE: Record<SavedAnimalInfo['rarity'], {label: string; cls: string}> = {
  common: {label: 'Обычный друг', cls: 'bg-slate-700/80 text-slate-100'},
  rare: {label: 'Редкий друг', cls: 'bg-sky-500/25 text-sky-200 border border-sky-400/40'},
  epic: {label: 'Эпический друг', cls: 'bg-violet-500/25 text-violet-200 border border-violet-400/40'},
  legendary: {label: 'Легендарный', cls: 'bg-amber-400/25 text-amber-200 border border-amber-300/50'},
};

export const FriendStoryModal: React.FC<FriendStoryModalProps> = ({friend, onClose}) => {
  const totalScreens = friend.storyPages.length + 1; // story pages + final life lesson & advice card
  const [pageIdx, setPageIdx] = useState(0);
  const [heartSent, setHeartSent] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    }
    el.scrollTop = 0;
  }, [pageIdx]);

  const isAdvicePage = pageIdx >= friend.storyPages.length;
  const currentStory = !isAdvicePage ? friend.storyPages[pageIdx] : null;
  const rarity = RARITY_BADGE[friend.rarity];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/82 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`История друга: ${friend.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          audioEngine.playSfx('tap');
          onClose();
        }
      }}
    >
      <div className="w-full max-w-sm rounded-3xl border border-amber-400/45 bg-gradient-to-b from-[#231b4d] to-[#151133] p-5 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 rounded-2xl border border-amber-300/35 bg-indigo-950/80 p-1.5">
              <PetSprite petId={friend.petId} className="w-12 h-12 animate-pet-hop" />
            </div>
            <div className="min-w-0">
              <div className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-black ${rarity.cls}`}>
                {rarity.label}
              </div>
              <h2 className="mt-0.5 font-display text-lg font-black text-white leading-tight truncate">
                {friend.name}
              </h2>
              <p className="text-[11px] font-semibold text-amber-200/90 truncate">
                {friend.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onClose();
            }}
            aria-label="Закрыть историю"
            className="game-btn shrink-0 rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Page Indicator Dots */}
        <div className="flex items-center justify-center gap-2" aria-label={`Экран ${pageIdx + 1} из ${totalScreens}`}>
          {Array.from({length: totalScreens}).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                setPageIdx(idx);
              }}
              aria-label={`Перейти к экрану ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === pageIdx ? 'w-7 bg-amber-300' : 'w-2 bg-white/25 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        {/* Story / Advice Card */}
        <div
          ref={scrollRef}
          className="max-h-[48dvh] overflow-y-auto no-scrollbar"
        >
        {!isAdvicePage && currentStory ? (
          <div className="min-h-[190px] rounded-2xl border border-indigo-400/25 bg-indigo-950/75 p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1 rounded-xl bg-indigo-800/70 px-2.5 py-0.5 text-[10px] font-black text-amber-200">
                <BookOpen className="w-3 h-3" />
                <span>{currentStory.badge}</span>
              </div>
              <h3 className="font-display text-base font-black text-white leading-snug">
                {currentStory.title}
              </h3>
              <p className="text-sm font-semibold text-indigo-100 leading-relaxed">
                {currentStory.text}
              </p>
            </div>
            <div className="text-right text-[10px] font-bold text-indigo-300">
              Страница {pageIdx + 1} из {friend.storyPages.length}
            </div>
          </div>
        ) : (
          <div className="min-h-[190px] rounded-2xl border border-amber-300/45 bg-gradient-to-b from-amber-500/15 to-indigo-950/85 p-4 space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-black text-amber-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Мудрый совет для Арины</span>
            </div>

            <div className="rounded-xl bg-black/25 p-3 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wide text-emerald-300">
                Главный вывод
              </div>
              <p className="text-sm font-black text-white leading-snug">
                {friend.lifeLesson}
              </p>
            </div>

            <div className="rounded-xl bg-indigo-900/55 p-3 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wide text-amber-300">
                Совет друга
              </div>
              <p className="text-xs font-bold text-amber-100 leading-relaxed">
                {friend.advice}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('pet');
                setHeartSent(true);
              }}
              className={`game-btn w-full flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition ${
                heartSent
                  ? 'bg-pink-500/30 text-pink-200 border border-pink-400/50'
                  : 'bg-pink-500/20 text-pink-200 hover:bg-pink-500/35 border border-pink-400/30'
              }`}
            >
              <Heart className={`w-4 h-4 ${heartSent ? 'fill-pink-400 text-pink-300' : ''}`} />
              <span>{heartSent ? 'Обнимашки переданы!' : 'Обнять друга'}</span>
            </button>
          </div>
        )}
        </div>

        {/* Navigation Controls */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => {
              audioEngine.playSfx('tap');
              setPageIdx((p) => Math.max(0, p - 1));
            }}
            className="game-btn flex items-center justify-center gap-1 rounded-2xl bg-indigo-900/80 py-2.5 text-xs font-extrabold text-indigo-100 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Назад</span>
          </button>

          {pageIdx < totalScreens - 1 ? (
            <button
              type="button"
              data-testid="friend-story-next-btn"
              onClick={() => {
                audioEngine.playSfx('tap');
                setPageIdx((p) => Math.min(totalScreens - 1, p + 1));
              }}
              className="game-btn flex items-center justify-center gap-1 rounded-2xl bg-amber-400 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
            >
              <span>{pageIdx === friend.storyPages.length - 1 ? 'К совету ✨' : 'Дальше'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              data-testid="friend-story-done-btn"
              onClick={() => {
                audioEngine.playSfx('diamond');
                onClose();
              }}
              className="game-btn rounded-2xl bg-emerald-400 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-300"
            >
              Спасибо, друг!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
