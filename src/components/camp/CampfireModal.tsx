import React, {useMemo, useState} from 'react';
import {BookOpen, Flame, Gem, Lock, Pencil, ScrollText, Sparkles, TreePine, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  CAMPFIRE_TIERS,
  NIGHT_MILESTONE_ROADMAP,
  SAVED_ANIMALS_INFO,
  type SavedAnimalInfo,
  computeUnlockedFriends,
  getNextLockedFriend,
} from '../../data/campfireProgress';
import {
  MAX_CAMPFIRE_SEATED_FRIENDS,
  resolveCampfireFriendIds,
} from '../../data/savedFriends';
import type {PlayerState} from '../../types/game';
import {PetSprite} from '../avatar/PetSprite';
import {HeroOathPickerModal} from '../onboarding/HeroOathPickerModal';
import {FriendStoryModal} from './FriendStoryModal';

interface CampfireModalProps {
  state: PlayerState;
  onClose: () => void;
  onStokeWood: () => void;
  onToggleCampfireFriend?: (friendId: string) => void;
  onUpdateHeroOath?: (oath: string) => void;
  onOpenCollection: () => void;
  onOpenChronicle?: () => void;
  onOpenStory?: () => void;
  onOpenPostcard?: () => void;
  onOpenPetCare?: () => void;
  onReadStory?: () => void;
}

export const CampfireModal: React.FC<CampfireModalProps> = ({
  state,
  onClose,
  onStokeWood,
  onToggleCampfireFriend,
  onUpdateHeroOath,
  onOpenCollection,
  onOpenChronicle,
  onOpenStory,
  onOpenPostcard,
  onOpenPetCare,
  onReadStory,
}) => {
  const [selectedFriend, setSelectedFriend] = useState<SavedAnimalInfo | null>(null);
  const [oathPickerOpen, setOathPickerOpen] = useState(false);
  const [oathSparkKey, setOathSparkKey] = useState(0);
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

  const unlockedIds = useMemo(
    () => computeUnlockedFriends(level, state.nightsSurvived, state.savedAnimals),
    [level, state.nightsSurvived, state.savedAnimals]
  );
  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);
  const seatedSet = useMemo(
    () => new Set(resolveCampfireFriendIds(unlockedIds, state.campfireFriends)),
    [unlockedIds, state.campfireFriends]
  );
  const nextLockedFriend = useMemo(() => getNextLockedFriend(unlockedIds), [unlockedIds]);

  const sortedFriends = useMemo(() => {
    const unlocked: SavedAnimalInfo[] = [];
    const locked: SavedAnimalInfo[] = [];
    for (const animal of SAVED_ANIMALS_INFO) {
      if (unlockedSet.has(animal.id)) unlocked.push(animal);
      else locked.push(animal);
    }
    const getUnlockOrder = (a: SavedAnimalInfo): number => {
      if (a.unlockNight !== undefined) return a.unlockNight;
      if (a.unlockLevel !== undefined) return a.unlockLevel * 3 - 0.5;
      return 999;
    };
    locked.sort((a, b) => getUnlockOrder(a) - getUnlockOrder(b));
    return [...unlocked, ...locked];
  }, [unlockedSet]);

  return (
    <>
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

          <button
            type="button"
            data-testid="campfire-hero-oath"
            onClick={() => {
              audioEngine.playSfx('tap');
              setOathPickerOpen(true);
            }}
            className="game-btn relative w-full overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-r from-amber-500/18 via-violet-500/18 to-amber-500/18 px-3.5 py-2.5 text-center hover:border-amber-300/70 active:scale-[0.99] transition"
          >
            {oathSparkKey > 0 && (
              <span
                key={oathSparkKey}
                className="animate-oath-spark pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/70 blur-sm"
                aria-hidden="true"
              />
            )}
            <div className="relative flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                Девиз Хранительницы
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-200">
                <Pencil className="w-2.5 h-2.5" />
                Поменять
              </span>
            </div>
            <div className="relative mt-1 text-xs font-extrabold text-amber-50 leading-snug">
              {state.heroOath || '✨ Нажми, чтобы выбрать свой девиз!'}
            </div>
          </button>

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
              <div className="text-[11px] text-indigo-200 leading-snug space-y-1">
                {currentTier.perkLabel && (
                  <div className="text-emerald-300 font-extrabold">
                    Активный бонус ур. {level}: {currentTier.perkLabel}
                  </div>
                )}
                <div>
                  {nextTier
                    ? `Подбрасывай дрова: +2 💎 за полено, а на ур. ${nextTier.level} — +${nextTier.rewardDiamonds} 💎${
                        nextTier.perkLabel ? ` · ${nextTier.perkLabel}` : ''
                      }!`
                    : 'Костёр сияет на максимум! Открывай оставшихся друзей в экспедициях!'}
                </div>
              </div>
              <button
                type="button"
                data-testid="campfire-stoke-btn"
                disabled={state.wood <= 0}
                onClick={() => {
                  audioEngine.playSfx('campfireWood');
                  onStokeWood();
                }}
                className="game-btn shrink-0 rounded-2xl bg-gradient-to-r from-orange-400 to-amber-300 px-3.5 py-2.5 text-xs font-black text-slate-950 shadow-md hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 transition"
              >
                Подбросить 🪵
              </button>
            </div>
          </div>

          {/* Next Friend Preview */}
          {nextLockedFriend && (
            <div className="flex items-center gap-3 rounded-2xl border border-amber-300/30 bg-indigo-950/75 p-2.5">
              <div className="shrink-0 rounded-xl bg-slate-900/70 p-1 grayscale brightness-75">
                <PetSprite petId={nextLockedFriend.petId} className="w-10 h-10" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-black uppercase tracking-wide text-amber-300">
                  Следующий друг на спасение
                </div>
                <div className="text-xs font-black text-white leading-tight break-words">
                  {nextLockedFriend.name}
                </div>
                <div className="text-[10.5px] font-semibold text-indigo-200">
                  {nextLockedFriend.unlockDesc}
                </div>
              </div>
            </div>
          )}

          {/* Rescued Animals Around the Fire (All 24!) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-white">
              <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Друзья ({unlockedSet.size}/{SAVED_ANIMALS_INFO.length})</span>
                <span className="text-amber-200/90 tabular-nums">
                  ⭐ {seatedSet.size}/{MAX_CAMPFIRE_SEATED_FRIENDS}
                </span>
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {onOpenChronicle && (
                  <button
                    type="button"
                    data-testid="campfire-open-chronicle-btn"
                    onClick={() => {
                      audioEngine.playSfx('pageFlip');
                      onOpenChronicle();
                    }}
                    className="game-btn inline-flex items-center gap-1 rounded-xl bg-violet-700/80 px-2.5 py-1 text-[11px] font-bold text-violet-100 hover:bg-violet-600"
                  >
                    <ScrollText className="w-3.5 h-3.5" />
                    Хроника
                  </button>
                )}
                <button
                  type="button"
                  data-testid="campfire-open-collection-btn"
                  onClick={() => {
                    audioEngine.playSfx('pageFlip');
                    onOpenCollection();
                  }}
                  className="game-btn inline-flex items-center gap-1 rounded-xl bg-indigo-800/80 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-indigo-700"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Коллекция
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 max-h-[268px] overflow-y-auto no-scrollbar pr-0.5">
              {sortedFriends.map((animal) => {
                const unlocked = unlockedSet.has(animal.id);
                const isSeated = unlocked && seatedSet.has(animal.id);
                return (
                  <div
                    key={animal.id}
                    className={`flex flex-col justify-between rounded-2xl border p-1.5 text-center transition ${
                      unlocked
                        ? isSeated
                          ? 'border-amber-300/70 bg-amber-500/12'
                          : 'border-amber-400/35 bg-indigo-950/75'
                        : 'border-white/10 bg-slate-950/60 opacity-55'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (!unlocked) return;
                        audioEngine.playSfx('tap');
                        setSelectedFriend(animal);
                      }}
                      className="game-btn flex flex-1 flex-col items-center justify-start px-0.5 py-1 text-center disabled:cursor-default"
                    >
                      <div className={unlocked ? 'shrink-0' : 'shrink-0 grayscale brightness-50'}>
                        <PetSprite petId={animal.petId} className="w-10 h-10" />
                      </div>
                      <div className="mt-1 w-full text-[10.5px] font-extrabold text-white leading-[1.15] break-words">
                        {unlocked
                          ? animal.name
                          : animal.unlockLevel
                          ? `Ур. ${animal.unlockLevel}`
                          : `Н. ${animal.unlockNight}`}
                      </div>
                    </button>
                    {unlocked && onToggleCampfireFriend && (
                      <button
                        type="button"
                        data-testid={`campfire-seat-toggle-${animal.id}`}
                        onClick={() => {
                          audioEngine.playSfx('tap');
                          onToggleCampfireFriend(animal.id);
                        }}
                        className={`game-btn mt-1 w-full rounded-xl py-1 text-[9.5px] font-black transition ${
                          isSeated
                            ? 'bg-amber-300 text-slate-950 shadow-sm'
                            : 'bg-white/10 text-indigo-100 hover:bg-white/20'
                        }`}
                      >
                        {isSeated ? '⭐ У костра' : '+ К костру'}
                      </button>
                    )}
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
                const defeated =
                  state.nightsSurvived > m.night ||
                  (state.unlockedChronicles ?? []).includes(m.night);
                const rewardLabel = defeated ? m.reward : m.hiddenReward ?? 'Страж: ???';
                return (
                  <div
                    key={m.night}
                    data-testid={`roadmap-milestone-${m.night}`}
                    className={`rounded-xl border px-2.5 py-1.5 text-[11px] ${
                      defeated
                        ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                        : 'border-white/10 bg-indigo-950/60 text-indigo-200/85'
                    }`}
                  >
                    <div className="font-black text-amber-300">
                      Ночь {m.night} {defeated ? '✓' : ''}
                    </div>
                    <div className="font-bold text-white leading-tight">{m.title}</div>
                    <div className="mt-0.5 text-[10px] opacity-90 flex items-center gap-1 leading-tight">
                      {defeated ? (
                        <Gem className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                      ) : (
                        <Lock className="w-2.5 h-2.5 text-indigo-300 shrink-0" />
                      )}
                      <span>{rewardLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {(onOpenPostcard || onOpenPetCare) && (
            <div className="grid grid-cols-2 gap-2">
              {onOpenPostcard && (
                <button
                  type="button"
                  data-testid="campfire-postcard-btn"
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    onOpenPostcard();
                  }}
                  className="game-btn rounded-2xl border border-amber-300/45 bg-amber-500/18 px-3 py-2.5 text-xs font-black text-amber-100 hover:bg-amber-500/26"
                >
                  📸 Открытка
                </button>
              )}
              {onOpenPetCare && (
                <button
                  type="button"
                  data-testid="campfire-petcare-btn"
                  onClick={() => {
                    audioEngine.playSfx('pet');
                    onOpenPetCare();
                  }}
                  className="game-btn rounded-2xl border border-pink-300/45 bg-pink-500/18 px-3 py-2.5 text-xs font-black text-pink-100 hover:bg-pink-500/26"
                >
                  🐾 Питомец
                </button>
              )}
            </div>
          )}

          <div className="flex gap-2">
            {onOpenStory && (
              <button
                type="button"
                data-testid="campfire-story-btn"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  onReadStory?.();
                  onOpenStory();
                }}
                className="game-btn shrink-0 rounded-2xl border border-indigo-400/30 bg-indigo-950/90 px-3.5 py-3 text-xs font-extrabold text-amber-200 hover:bg-indigo-900"
              >
                История игры
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="game-btn flex-1 rounded-2xl bg-amber-400 py-3 text-sm font-black text-slate-950 hover:bg-amber-300 active:scale-95 transition"
            >
              Понятно, к приключениям!
            </button>
          </div>
        </div>
      </div>

      {selectedFriend && (
        <FriendStoryModal
          friend={selectedFriend}
          onClose={() => setSelectedFriend(null)}
        />
      )}

      {oathPickerOpen && (
        <HeroOathPickerModal
          currentOath={state.heroOath}
          onSelect={(nextOath) => {
            onUpdateHeroOath?.(nextOath);
            setOathSparkKey((k) => k + 1);
          }}
          onClose={() => setOathPickerOpen(false)}
        />
      )}
    </>
  );
};
