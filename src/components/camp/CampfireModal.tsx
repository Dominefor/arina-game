import React from 'react';
import {BookOpen, Flame, Gem, Sparkles, TreePine, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  CAMPFIRE_TIERS,
  NIGHT_MILESTONE_ROADMAP,
  SAVED_ANIMALS_INFO,
} from '../../data/campfireProgress';
import type {PlayerState} from '../../types/game';
import {PetSprite} from '../avatar/PetSprite';

interface CampfireModalProps {
  state: PlayerState;
  onClose: () => void;
  onStokeWood: () => void;
  onOpenCollection: () => void;
}

export const CampfireModal: React.FC<CampfireModalProps> = ({
  state,
  onClose,
  onStokeWood,
  onOpenCollection,
}) => {
  const level = Math.max(1, state.campfireLevel ?? 1);
  const woodSpent = state.campfireWoodSpent ?? 0;
  const currentTier =
    CAMPFIRE_TIERS.find((t) => t.level === level) || CAMPFIRE_TIERS[0];
  const nextTier = CAMPFIRE_TIERS.find((t) => t.level === level + 1) ?? null;
  const woodIntoLevel = Math.max(0, woodSpent - currentTier.totalWoodRequired);
  const woodNeededForNext = nextTier
    ? Math.max(1, nextTier.totalWoodRequired - currentTier.totalWoodRequired)
    : 1;
  const progressPct = nextTier
    ? Math.min(100, Math.round((woodIntoLevel / woodNeededForNext) * 100))
    : 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Костёр 99 Ночей"
    >
      <div className="w-full max-w-md max-h-[88dvh] overflow-y-auto no-scrollbar rounded-3xl border border-orange-400/45 bg-[#19153d] p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-300">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-black text-amber-300 leading-tight">
                Костёр 99 Ночей
              </h2>
              <div className="text-xs font-bold text-indigo-200">
                Уровень {level}: {currentTier.title}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно костра"
            className="game-btn rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Campfire Upgrade & Wood Stoking Card */}
        <div className="rounded-2xl border border-orange-400/30 bg-gradient-to-b from-[#2b1d45] to-[#1d173d] p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-orange-200">Запас дров: 🪵 {state.wood}</span>
            <span className="text-amber-300 tabular-nums">
              {nextTier
                ? `До ур. ${nextTier.level}: ${woodIntoLevel}/${woodNeededForNext} 🪵`
                : 'Максимальный огонь! 🔥'}
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-900/90 border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 transition-all duration-300"
              style={{width: `${progressPct}%`}}
            />
          </div>

          <div className="flex items-center justify-between gap-2.5">
            <div className="text-[11px] text-indigo-200 leading-snug">
              {nextTier
                ? `Подбрасывай дрова: +2 💎 за полено, а на ${nextTier.level} уровне — бонус +${nextTier.rewardDiamonds} 💎 и новый зверёк!`
                : 'Все лесные друзья согреты у твоего великого костра!'}
            </div>
            <button
              type="button"
              data-testid="campfire-stoke-btn"
              disabled={state.wood <= 0}
              onClick={() => {
                audioEngine.playSfx('diamond');
                onStokeWood();
              }}
              className="game-btn shrink-0 rounded-2xl bg-gradient-to-r from-orange-400 to-amber-300 px-3.5 py-2.5 text-xs font-black text-slate-950 shadow-md hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 transition"
            >
              Подбросить 🪵
            </button>
          </div>
        </div>

        {/* Rescued Animals Around the Fire */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-white">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              Спасённые друзья ({state.savedAnimals.length}/{SAVED_ANIMALS_INFO.length})
            </span>
            <button
              type="button"
              data-testid="campfire-open-collection-btn"
              onClick={() => {
                audioEngine.playSfx('tap');
                onOpenCollection();
              }}
              className="game-btn inline-flex items-center gap-1 rounded-xl bg-indigo-800/80 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-indigo-700"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Коллекция
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {SAVED_ANIMALS_INFO.map((animal) => {
              const unlocked = state.savedAnimals.includes(animal.id);
              return (
                <div
                  key={animal.id}
                  className={`flex flex-col items-center rounded-2xl border p-2 text-center ${
                    unlocked
                      ? 'border-amber-400/35 bg-indigo-950/75'
                      : 'border-white/10 bg-slate-950/60 opacity-55'
                  }`}
                >
                  <div className={unlocked ? '' : 'grayscale brightness-50'}>
                    <PetSprite petId={animal.petId} className="w-10 h-10" />
                  </div>
                  <div className="mt-1 text-[10px] font-extrabold text-white leading-tight line-clamp-2">
                    {unlocked ? animal.name.split(' ')[0] : `Ур. ${animal.unlockLevel}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 99 Nights Progress & Milestone Roadmap */}
        <div className="rounded-2xl bg-indigo-950/80 border border-indigo-400/20 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-black text-white">
            <span className="inline-flex items-center gap-1.5">
              <TreePine className="w-4 h-4 text-emerald-300" />
              Дорога к 99 Ночи
            </span>
            <span className="text-amber-300 tabular-nums">
              Ночь {state.nightsSurvived} / 99
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 transition-all"
              style={{
                width: `${Math.min(100, Math.round((state.nightsSurvived / 99) * 100))}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            {NIGHT_MILESTONE_ROADMAP.map((m) => {
              const reached = state.nightsSurvived >= m.night;
              return (
                <div
                  key={m.night}
                  className={`rounded-xl border px-2.5 py-1.5 text-[11px] ${
                    reached
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                      : 'border-white/10 bg-indigo-950/60 text-indigo-200/85'
                  }`}
                >
                  <div className="font-black text-amber-300">
                    Ночь {m.night} {reached ? '✓' : ''}
                  </div>
                  <div className="font-bold text-white">{m.title}</div>
                  <div className="text-[10px] opacity-85 flex items-center gap-0.5">
                    <Gem className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                    <span>{m.reward}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="game-btn w-full rounded-2xl bg-amber-400 py-3 text-sm font-black text-slate-950 hover:bg-amber-300 active:scale-95 transition"
        >
          Понятно, к приключениям!
        </button>
      </div>
    </div>
  );
};
