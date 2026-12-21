import React from 'react';
import {BookOpen, Flame, Heart, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import type {SavedAnimalInfo} from '../../data/savedFriends';
import {PetSprite} from '../avatar/PetSprite';

interface FriendUnlockModalProps {
  friend: SavedAnimalInfo;
  isSeatedAtCampfire: boolean;
  campfireFull: boolean;
  onReadStory: (friend: SavedAnimalInfo) => void;
  onInviteToCampfire: (friend: SavedAnimalInfo) => void;
  onClose: () => void;
}

const RARITY_STYLES: Record<
  SavedAnimalInfo['rarity'],
  {label: string; badge: string; ring: string}
> = {
  common: {
    label: 'Обычный друг',
    badge: 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/40',
    ring: 'border-emerald-300/60',
  },
  rare: {
    label: 'Редкий друг',
    badge: 'bg-sky-400/25 text-sky-200 border border-sky-300/45',
    ring: 'border-sky-300/65',
  },
  epic: {
    label: 'Эпический друг',
    badge: 'bg-violet-400/25 text-violet-200 border border-violet-300/50',
    ring: 'border-violet-300/70',
  },
  legendary: {
    label: 'Легендарный друг',
    badge: 'bg-amber-400/25 text-amber-200 border border-amber-300/60',
    ring: 'border-amber-300/80',
  },
};

export const FriendUnlockModal: React.FC<FriendUnlockModalProps> = ({
  friend,
  isSeatedAtCampfire,
  campfireFull,
  onReadStory,
  onInviteToCampfire,
  onClose,
}) => {
  const rarity = RARITY_STYLES[friend.rarity];
  const greeting = friend.quotes[0] ?? friend.lifeLesson;

  return (
    <div
      data-testid="friend-unlock-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Новый друг спасён: ${friend.name}`}
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/82 p-4"
    >
      <div
        className={`relative w-full max-w-sm overflow-hidden rounded-3xl border-2 ${rarity.ring} bg-gradient-to-b from-[#2f235f] via-[#1c1646] to-[#131032] p-5 text-center shadow-[0_0_48px_rgba(251,191,36,0.38)] space-y-4`}
      >
        {/* Celebratory confetti & floating hearts */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {[
            {l: '10%', d: '0s', c: 'bg-amber-300'},
            {l: '24%', d: '0.25s', c: 'bg-pink-400'},
            {l: '40%', d: '0.12s', c: 'bg-emerald-300'},
            {l: '58%', d: '0.35s', c: 'bg-sky-300'},
            {l: '76%', d: '0.18s', c: 'bg-yellow-200'},
            {l: '88%', d: '0.4s', c: 'bg-violet-300'},
          ].map((p, idx) => (
            <span
              key={idx}
              style={{left: p.l, top: '8%', animationDelay: p.d}}
              className={`animate-confetti-fall absolute h-2.5 w-2 rounded-sm ${p.c} opacity-90`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('tap');
            onClose();
          }}
          aria-label="Закрыть поздравление"
          className="game-btn absolute right-3 top-3 z-20 rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 space-y-1 pt-1">
          <div className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/45 px-3 py-0.5 text-[10.5px] font-black uppercase tracking-wider text-amber-200">
            <Sparkles className="w-3 h-3" />
            <span>УРА! НОВЫЙ ДРУГ СПАСЁН!</span>
          </div>
          <h3 className="font-display text-2xl font-black text-white leading-tight pt-1">
            {friend.name}
          </h3>
          <div className="flex items-center justify-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${rarity.badge}`}>
              {rarity.label}
            </span>
          </div>
        </div>

        {/* Glowing jumping PetSprite */}
        <div className="relative z-10 mx-auto flex h-28 w-28 items-center justify-center">
          <div
            className="pointer-events-none absolute inset-0 rounded-full bg-amber-300/30 blur-xl animate-pulse"
            aria-hidden="true"
          />
          <Heart
            className="animate-heart-float pointer-events-none absolute -top-1 left-2 w-4 h-4 text-pink-400 fill-pink-400"
            aria-hidden="true"
          />
          <Heart
            className="animate-heart-float pointer-events-none absolute -top-2 right-2 w-4 h-4 text-amber-300 fill-amber-300"
            style={{animationDelay: '0.35s'}}
            aria-hidden="true"
          />
          <div className="relative rounded-3xl border border-amber-300/45 bg-indigo-950/70 p-2.5 shadow-lg">
            <PetSprite petId={friend.petId} className="w-20 h-20 animate-pet-hop" />
          </div>
        </div>

        {/* Greeting quote */}
        <div className="relative z-10 rounded-2xl border border-white/12 bg-black/25 px-3.5 py-2.5 text-xs font-extrabold text-amber-100 leading-snug">
          «{greeting}»
        </div>

        <div className="relative z-10 flex flex-col gap-2 pt-0.5">
          <button
            type="button"
            data-testid="friend-unlock-story-btn"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              onReadStory(friend);
            }}
            className="game-btn flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
          >
            <BookOpen className="w-4 h-4" />
            <span>Читать историю!</span>
          </button>

          <button
            type="button"
            data-testid="friend-unlock-invite-btn"
            onClick={() => {
              audioEngine.playSfx('pet');
              onInviteToCampfire(friend);
            }}
            className="game-btn flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-orange-300/50 bg-orange-500/25 px-4 py-2.5 text-xs font-black text-amber-100 hover:bg-orange-500/35 active:scale-95 transition"
          >
            <Flame className="w-4 h-4 text-orange-300" />
            <span>
              {isSeatedAtCampfire
                ? '⭐ Уже у костра!'
                : campfireFull
                  ? 'Позвать к костру (заменить)'
                  : 'Позвать к костру'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
