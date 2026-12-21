import React, {useMemo, useState} from 'react';
import {
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Gem,
  Lock,
  PawPrint,
  ScrollText,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  SAVED_ANIMALS_INFO,
  type SavedAnimalInfo,
  computeUnlockedFriends,
} from '../../data/campfireProgress';
import {
  MAX_CAMPFIRE_SEATED_FRIENDS,
  resolveCampfireFriendIds,
} from '../../data/savedFriends';
import {
  FOREST_CHRONICLE_CHAPTERS,
  type ForestChronicleChapter,
  computeUnlockedChronicles,
} from '../../data/forestChronicle';
import {
  BOSS_MONSTERS,
  MONSTER_ANIM_LABELS,
  MONSTER_TRAITS,
  REGULAR_MONSTERS,
  type MonsterDef,
} from '../../games/math-forest/content/biomesAndMonsters';
import {getMonsterStatusMeta} from '../../games/math-forest/combatLogic';
import {BossDossierModal} from '../../games/math-forest/BossDossierModal';
import type {PlayerState} from '../../types/game';
import {PetSprite} from '../avatar/PetSprite';
import {MonsterSprite} from '../monsters/MonsterSprite';
import {
  GEM_MASTER_BONUS_DIAMONDS,
  GEM_MASTER_TITLE,
  GEM_RARITY_LABELS,
  GEM_RARITY_STYLES,
  GEM_SET_BONUS_DIAMONDS,
  GEM_SET_BONUS_WOOD,
  GEM_SET_MILESTONES,
  URAL_GEMS,
  type UralGemDef,
} from '../../data/uralGems';
import {UralGemIcon} from '../gems/UralGemIcon';
import {FriendStoryModal} from './FriendStoryModal';
import {
  evaluateAchievements,
  getTotalMedalsCount,
} from '../../data/achievements';

export type CollectionTab = 'animals' | 'medals' | 'chronicle' | 'monsters' | 'bosses' | 'gems';

interface CollectionModalProps {
  state: PlayerState;
  initialTab?: CollectionTab;
  onToggleCampfireFriend?: (friendId: string) => void;
  onClaimAchievement?: (achievementId: string) => void;
  onOpenPostcard?: () => void;
  onReadStory?: () => void;
  onClose: () => void;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  state,
  initialTab = 'animals',
  onToggleCampfireFriend,
  onClaimAchievement,
  onOpenPostcard,
  onReadStory,
  onClose,
}) => {
  const [tab, setTab] = useState<CollectionTab>(initialTab);
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked'>('all');
  const [activeFriend, setActiveFriend] = useState<SavedAnimalInfo | null>(null);
  const [activeMonster, setActiveMonster] = useState<MonsterDef | null>(null);
  const [activeChapter, setActiveChapter] = useState<ForestChronicleChapter | null>(null);
  const [activeGem, setActiveGem] = useState<UralGemDef | null>(null);

  const discoveredGemIds = useMemo(
    () => new Set(state.uralGems?.discoveredIds ?? []),
    [state.uralGems?.discoveredIds]
  );
  const visibleGems = useMemo(
    () =>
      filterMode === 'unlocked'
        ? URAL_GEMS.filter((g) => discoveredGemIds.has(g.id))
        : URAL_GEMS,
    [filterMode, discoveredGemIds]
  );

  const unlockedFriendsList = useMemo(
    () =>
      computeUnlockedFriends(
        Math.max(1, state.campfireLevel ?? 1),
        state.nightsSurvived,
        state.savedAnimals
      ),
    [state.campfireLevel, state.nightsSurvived, state.savedAnimals]
  );
  const unlockedFriendsSet = useMemo(
    () => new Set(unlockedFriendsList),
    [unlockedFriendsList]
  );
  const seatedFriendsSet = useMemo(
    () =>
      new Set(
        resolveCampfireFriendIds(unlockedFriendsList, state.campfireFriends)
      ),
    [unlockedFriendsList, state.campfireFriends]
  );

  const metIds = useMemo(
    () => new Set(state.encounteredMonsters ?? []),
    [state.encounteredMonsters]
  );

  const visibleFriends = useMemo(
    () =>
      filterMode === 'unlocked'
        ? SAVED_ANIMALS_INFO.filter((a) => unlockedFriendsSet.has(a.id))
        : SAVED_ANIMALS_INFO,
    [filterMode, unlockedFriendsSet]
  );

  const visibleMonsters = useMemo(
    () =>
      filterMode === 'unlocked'
        ? REGULAR_MONSTERS.filter((m) => metIds.has(m.id))
        : REGULAR_MONSTERS,
    [filterMode, metIds]
  );

  const visibleBosses = useMemo(
    () =>
      filterMode === 'unlocked'
        ? BOSS_MONSTERS.filter((b) => metIds.has(b.id))
        : BOSS_MONSTERS,
    [filterMode, metIds]
  );

  const unlockedChroniclesSet = useMemo(() => {
    const nights = computeUnlockedChronicles(
      state.nightsSurvived,
      state.unlockedChronicles ?? []
    );
    return new Set(nights);
  }, [state.nightsSurvived, state.unlockedChronicles]);

  const visibleChapters = useMemo(
    () =>
      filterMode === 'unlocked'
        ? FOREST_CHRONICLE_CHAPTERS.filter((ch) => unlockedChroniclesSet.has(ch.night))
        : FOREST_CHRONICLE_CHAPTERS,
    [filterMode, unlockedChroniclesSet]
  );

  const metRegularCount = useMemo(
    () => REGULAR_MONSTERS.filter((m) => metIds.has(m.id)).length,
    [metIds]
  );
  const metBossCount = useMemo(
    () => BOSS_MONSTERS.filter((b) => metIds.has(b.id)).length,
    [metIds]
  );

  const achievementsList = useMemo(() => evaluateAchievements(state), [state]);
  const unlockedMedalsCount = useMemo(
    () => achievementsList.filter((a) => a.unlocked).length,
    [achievementsList]
  );
  const unclaimedMedalsCount = useMemo(
    () => achievementsList.filter((a) => a.unlocked && !a.claimed).length,
    [achievementsList]
  );
  const visibleMedals = useMemo(
    () =>
      filterMode === 'unlocked'
        ? achievementsList.filter((a) => a.unlocked)
        : achievementsList,
    [filterMode, achievementsList]
  );

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Коллекция — Дневник зверят и монстров"
      >
        <div className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-3xl border border-indigo-400/40 bg-[#19153d] p-4 sm:p-5 shadow-2xl">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/20 text-amber-300">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-black text-white leading-tight truncate">
                  Коллекция Леса
                </h2>
                <p className="text-[11px] text-indigo-200 truncate">
                  {FOREST_CHRONICLE_CHAPTERS.length} глав, {SAVED_ANIMALS_INFO.length} друзей, {URAL_GEMS.length} самоцветов, {REGULAR_MONSTERS.length} монстров
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть коллекцию"
              className="game-btn shrink-0 rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Section Tabs (6 compact scrollable tabs for 375px comfort) */}
          <div
            className="flex items-stretch gap-1 mt-3 overflow-x-auto no-scrollbar pb-0.5"
            role="tablist"
            aria-label="Разделы коллекции"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'medals'}
              data-testid="collection-tab-medals"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTab('medals');
              }}
              className={`game-btn relative shrink-0 min-w-[60px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 px-1.5 text-[9.5px] font-extrabold leading-tight ${
                tab === 'medals'
                  ? 'bg-gradient-to-b from-amber-300 to-yellow-400 text-slate-950'
                  : 'bg-indigo-950 text-amber-200'
              }`}
            >
              {unclaimedMedalsCount > 0 && (
                <span className="absolute -top-1 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white shadow">
                  {unclaimedMedalsCount}
                </span>
              )}
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Медали</span>
              <span className="text-[8.5px] tabular-nums opacity-85">
                {unlockedMedalsCount}/{getTotalMedalsCount()}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'animals'}
              data-testid="collection-tab-animals"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTab('animals');
              }}
              className={`game-btn shrink-0 min-w-[58px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 px-1 text-[9.5px] font-extrabold leading-tight ${
                tab === 'animals'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-indigo-950 text-indigo-200'
              }`}
            >
              <PawPrint className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Друзья</span>
              <span className="text-[8.5px] tabular-nums opacity-85">
                {unlockedFriendsSet.size}/{SAVED_ANIMALS_INFO.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'chronicle'}
              data-testid="collection-tab-chronicle"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTab('chronicle');
              }}
              className={`game-btn shrink-0 min-w-[58px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 px-1 text-[9.5px] font-extrabold leading-tight ${
                tab === 'chronicle'
                  ? 'bg-violet-400 text-slate-950'
                  : 'bg-indigo-950 text-indigo-200'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Хроника</span>
              <span className="text-[8.5px] tabular-nums opacity-85">
                {unlockedChroniclesSet.size}/{FOREST_CHRONICLE_CHAPTERS.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'gems'}
              data-testid="collection-tab-gems"
              onClick={() => {
                audioEngine.playSfx('gemFind');
                setTab('gems');
              }}
              className={`game-btn shrink-0 min-w-[58px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 px-1 text-[9.5px] font-extrabold leading-tight ${
                tab === 'gems'
                  ? 'bg-cyan-300 text-slate-950'
                  : 'bg-indigo-950 text-indigo-200'
              }`}
            >
              <Gem className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Камни</span>
              <span className="text-[8.5px] tabular-nums opacity-85">
                {discoveredGemIds.size}/{URAL_GEMS.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'monsters'}
              data-testid="collection-tab-monsters"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTab('monsters');
              }}
              className={`game-btn shrink-0 min-w-[58px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 px-1 text-[9.5px] font-extrabold leading-tight ${
                tab === 'monsters'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-indigo-950 text-indigo-200'
              }`}
            >
              <Skull className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Монстры</span>
              <span className="text-[8.5px] tabular-nums opacity-85">
                {metRegularCount}/{REGULAR_MONSTERS.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'bosses'}
              data-testid="collection-tab-bosses"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTab('bosses');
              }}
              className={`game-btn shrink-0 min-w-[54px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 px-1 text-[9.5px] font-extrabold leading-tight ${
                tab === 'bosses'
                  ? 'bg-pink-500 text-white'
                  : 'bg-indigo-950 text-indigo-200'
              }`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Боссы</span>
              <span className="text-[8.5px] tabular-nums opacity-85">
                {metBossCount}/{BOSS_MONSTERS.length}
              </span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center justify-between gap-2 my-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="collection-filter-all"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setFilterMode('all');
                }}
                className={`game-btn rounded-xl px-3 py-1 text-[11px] font-extrabold transition ${
                  filterMode === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-950/70 text-indigo-300 hover:bg-indigo-900/70'
                }`}
              >
                Все
              </button>
              <button
                type="button"
                data-testid="collection-filter-unlocked"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setFilterMode('unlocked');
                }}
                className={`game-btn rounded-xl px-3 py-1 text-[11px] font-extrabold transition ${
                  filterMode === 'unlocked'
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-950/70 text-indigo-300 hover:bg-indigo-900/70'
                }`}
              >
                {tab === 'animals' || tab === 'chronicle' || tab === 'medals'
                  ? 'Открытые'
                  : tab === 'gems'
                  ? 'Найденные'
                  : 'Встреченные'}
              </button>
            </div>
            <span className="text-[10px] font-bold text-indigo-300">
              {tab === 'medals'
                ? `Медали Хранительницы · ${unlockedMedalsCount}/${getTotalMedalsCount()}`
                : tab === 'animals'
                ? `У костра ${seatedFriendsSet.size}/${MAX_CAMPFIRE_SEATED_FRIENDS} · тап — история`
                : tab === 'chronicle'
                ? 'Тапни — перечитать главу'
                : tab === 'gems'
                ? 'Тапни — факты о камне'
                : 'Тапни — досье врага'}
            </span>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5">
            {tab === 'animals' && (
              visibleFriends.length === 0 ? (
                <div className="rounded-2xl bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
                  {filterMode === 'unlocked'
                    ? 'Спасай лесных друзей в Кристальной Шахте и у Костра — они появятся здесь!'
                    : 'Пока ни один друг не открыт в этом фильтре.'}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {visibleFriends.map((animal) => {
                    const unlocked = unlockedFriendsSet.has(animal.id);
                    const isSeated = unlocked && seatedFriendsSet.has(animal.id);
                    return (
                      <div
                        key={animal.id}
                        className={`rounded-2xl border p-2.5 flex flex-col items-center justify-between text-center transition ${
                          unlocked
                            ? isSeated
                              ? 'border-amber-300/70 bg-amber-500/12'
                              : 'border-amber-400/40 bg-indigo-950/80'
                            : 'border-white/10 bg-slate-950/60 opacity-60'
                        }`}
                      >
                        <button
                          type="button"
                          data-testid={`collection-friend-${animal.id}`}
                          disabled={!unlocked}
                          onClick={() => {
                            if (!unlocked) return;
                            audioEngine.playSfx('tap');
                            onReadStory?.();
                            setActiveFriend(animal);
                          }}
                          className="game-btn w-full flex flex-col items-center text-center disabled:cursor-default"
                        >
                          <div className={unlocked ? '' : 'grayscale brightness-50'}>
                            <PetSprite petId={animal.petId} className="w-14 h-14" />
                          </div>
                          <div className="mt-1 text-xs font-black text-white leading-tight">
                            {unlocked ? animal.name : '???'}
                          </div>
                          <div className="mt-0.5 text-[10px] font-semibold text-indigo-200 line-clamp-2">
                            {unlocked ? animal.title : animal.unlockDesc}
                          </div>
                          {unlocked && (
                            <div className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-indigo-800/70 px-2 py-0.5 text-[9.5px] font-black text-amber-200">
                              <Sparkles className="w-2.5 h-2.5" />
                              <span>История</span>
                            </div>
                          )}
                        </button>
                        {unlocked && onToggleCampfireFriend && (
                          <button
                            type="button"
                            data-testid={`collection-seat-toggle-${animal.id}`}
                            onClick={() => {
                              audioEngine.playSfx('tap');
                              onToggleCampfireFriend(animal.id);
                            }}
                            className={`game-btn mt-2 w-full rounded-xl py-1.5 text-[10.5px] font-black transition ${
                              isSeated
                                ? 'bg-amber-300 text-slate-950 shadow'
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
              )
            )}

            {tab === 'chronicle' && (
              visibleChapters.length === 0 ? (
                <div className="rounded-2xl bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
                  Пройди свою первую ночь в Кристальном Лесу — откроется Глава 1 Лесной Хроники!
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="rounded-2xl border border-violet-400/25 bg-gradient-to-r from-violet-950/80 to-indigo-950/80 px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-amber-200">
                        Лесная Хроника: 99 Ночей
                      </div>
                      <div className="text-[10.5px] font-semibold text-indigo-200">
                        История о погасшем костре, Теневом Олене и возвращении рассвета
                      </div>
                    </div>
                    <span className="shrink-0 rounded-xl bg-violet-400/20 border border-violet-300/35 px-2.5 py-1 text-[11px] font-black text-violet-200 tabular-nums">
                      {unlockedChroniclesSet.size}/{FOREST_CHRONICLE_CHAPTERS.length}
                    </span>
                  </div>

                  {visibleChapters.map((ch) => {
                    const unlocked = unlockedChroniclesSet.has(ch.night);
                    return unlocked ? (
                      <button
                        key={ch.night}
                        type="button"
                        data-testid={`chronicle-chapter-${ch.night}`}
                        data-unlocked="true"
                        onClick={() => {
                          audioEngine.playSfx('pageFlip');
                          setActiveChapter(ch);
                        }}
                        className="game-btn w-full rounded-2xl border border-violet-300/40 bg-gradient-to-br from-[#281f55] to-[#19153c] p-3.5 text-left hover:border-amber-300/70 transition"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-400/15 border border-violet-300/30 text-2xl">
                            {ch.emoji}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                                Глава {ch.chapter} · Ночь {ch.night}
                              </span>
                              <span className="text-[10px] font-bold text-violet-200 shrink-0">
                                Читать →
                              </span>
                            </div>
                            <h3 className="mt-0.5 text-sm font-black text-white leading-snug">
                              {ch.title}
                            </h3>
                            <p className="mt-1 text-[11px] text-indigo-100/85 leading-relaxed line-clamp-2">
                              {ch.text}
                            </p>
                          </div>
                        </div>
                      </button>
                    ) : (
                      <div
                        key={ch.night}
                        data-testid={`chronicle-chapter-${ch.night}`}
                        data-unlocked="false"
                        className="w-full rounded-2xl border border-white/10 bg-[#120f2b]/90 p-3.5 opacity-80"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900/90 border border-white/10 text-2xl">
                            <span className="brightness-0 opacity-65 select-none" aria-hidden="true">
                              {ch.emoji}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>Глава {ch.chapter} · Откроется на Ночи {ch.night}…</span>
                            </div>
                            <div className="mt-0.5 text-xs font-extrabold text-slate-300 leading-snug">
                              {ch.teaser}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}

            {tab === 'monsters' && (
              visibleMonsters.length === 0 ? (
                <div className="rounded-2xl bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
                  Встречай монстров в Кристальной Шахте — они появятся здесь!
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {visibleMonsters.map((m) => {
                    const seen = metIds.has(m.id);
                    const trait = MONSTER_TRAITS[m.trait];
                    return (
                      <button
                        key={m.id}
                        type="button"
                        data-testid={`collection-monster-${m.id}`}
                        disabled={!seen}
                        onClick={() => {
                          if (!seen) return;
                          audioEngine.playSfx('tap');
                          setActiveMonster(m);
                        }}
                        className={`game-btn rounded-2xl border p-2.5 flex flex-col items-center text-center transition ${
                          seen
                            ? 'border-emerald-400/35 bg-indigo-950/80 hover:border-emerald-300'
                            : 'border-white/10 bg-slate-950/65 opacity-60 cursor-default'
                        }`}
                      >
                        <div className={seen ? '' : 'brightness-0 opacity-65'}>
                          <MonsterSprite monster={m} className="w-16 h-16" />
                        </div>
                        <div className="mt-1 text-[10.5px] font-black text-white leading-tight line-clamp-2">
                          {seen ? m.name : 'Неизвестный монстр'}
                        </div>
                        {seen ? (
                          <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                            <span
                              className={`inline-flex items-center gap-0.5 rounded-lg border px-1.5 py-0.5 text-[9px] font-black ${trait.badgeClass}`}
                            >
                              {trait.icon} {trait.shortBadge}
                            </span>
                            <span className="text-[9px] font-bold text-indigo-300">
                              HP {m.baseHp}
                            </span>
                          </div>
                        ) : (
                          <div className="text-[9.5px] text-indigo-300 mt-0.5">
                            Встретится в шахте
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )
            )}

            {tab === 'bosses' && (
              visibleBosses.length === 0 ? (
                <div className="rounded-2xl bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
                  Побеждай боссов в конце экспедиции — они появятся в коллекции!
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {visibleBosses.map((b) => {
                    const seen = metIds.has(b.id);
                    const trait = MONSTER_TRAITS[b.trait];
                    return (
                      <button
                        key={b.id}
                        type="button"
                        data-testid={`collection-boss-${b.id}`}
                        disabled={!seen}
                        onClick={() => {
                          if (!seen) return;
                          audioEngine.playSfx('tap');
                          setActiveMonster(b);
                        }}
                        className={`game-btn rounded-2xl border p-3 flex flex-col items-center text-center transition ${
                          seen
                            ? 'border-pink-400/45 bg-gradient-to-b from-fuchsia-950/60 to-indigo-950/85 hover:border-pink-300'
                            : 'border-white/10 bg-slate-950/65 opacity-60 cursor-default'
                        }`}
                      >
                        <div className={seen ? '' : 'brightness-0 opacity-65'}>
                          <MonsterSprite monster={b} className="w-20 h-20" />
                        </div>
                        <div className="mt-1 text-xs font-black text-amber-200 leading-tight">
                          {seen ? b.name : 'Таинственный Босс'}
                        </div>
                        {seen ? (
                          <>
                            <span
                              className={`mt-1 inline-flex items-center gap-0.5 rounded-lg border px-1.5 py-0.5 text-[9.5px] font-black ${trait.badgeClass}`}
                            >
                              {trait.icon} {trait.label}
                            </span>
                            <div className="mt-1 text-[10px] font-semibold text-indigo-200">
                              HP {b.baseHp} · {MONSTER_ANIM_LABELS[b.animStyle]}
                            </div>
                          </>
                        ) : (
                          <div className="mt-0.5 text-[10px] font-semibold text-indigo-300">
                            Ждёт в конце экспедиции
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )
            )}
            {tab === 'gems' && (
              <div className="space-y-3" data-testid="ural-gems-box">
                {/* Velvet Jewel Box Header & Set Milestones */}
                <div className="rounded-2xl border border-amber-300/35 bg-gradient-to-br from-[#2b103f] via-[#1c1033] to-[#111936] p-3 space-y-2.5 shadow-inner">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                        <Gem className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Шкатулка Уральских Самоцветов</span>
                      </div>
                      <div className="text-[10.5px] font-semibold text-indigo-200/90 mt-0.5">
                        {state.uralGems?.masterTitleUnlocked
                          ? `Титул: «${GEM_MASTER_TITLE}»! Все 12 собраны!`
                          : `Каждые 3 новых камня → +${GEM_SET_BONUS_DIAMONDS} 💎 и +${GEM_SET_BONUS_WOOD} 🪵`}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-xl bg-cyan-400/20 border border-cyan-300/40 px-2.5 py-1 text-[11px] font-black text-cyan-200 tabular-nums">
                      {discoveredGemIds.size}/{URAL_GEMS.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {GEM_SET_MILESTONES.map((m) => {
                      const claimed = (state.uralGems?.claimedMilestones ?? []).includes(m) || discoveredGemIds.size >= m;
                      return (
                        <div
                          key={m}
                          className={`rounded-xl border px-1.5 py-1.5 text-center text-[9.5px] font-black tabular-nums ${
                            claimed
                              ? 'border-amber-300/60 bg-amber-400/20 text-amber-200'
                              : 'border-white/10 bg-black/30 text-indigo-300'
                          }`}
                        >
                          <div>{m}/12</div>
                          <div className="text-[8.5px] opacity-90">
                            {m === 12 ? `+${GEM_SET_BONUS_DIAMONDS + GEM_MASTER_BONUS_DIAMONDS}💎` : `+${GEM_SET_BONUS_DIAMONDS}💎`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {visibleGems.length === 0 ? (
                  <div className="rounded-2xl bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
                    Побеждай в Кристальных Шахтах — в шкатулке засияют первые уральские самоцветы!
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {visibleGems.map((gem) => {
                      const found = discoveredGemIds.has(gem.id);
                      const count = state.uralGems?.counts?.[gem.id] ?? 0;
                      const style = GEM_RARITY_STYLES[gem.rarity];
                      return (
                        <button
                          key={gem.id}
                          type="button"
                          data-testid={`collection-gem-${gem.id}`}
                          disabled={!found}
                          onClick={() => {
                            if (!found) return;
                            audioEngine.playSfx('gemFind');
                            setActiveGem(gem);
                          }}
                          className={`game-btn relative rounded-2xl border p-2.5 flex flex-col items-center text-center transition ${
                            found
                              ? `bg-gradient-to-b from-[#2f1747] to-[#170f2e] ${style.ring} ${style.glow} hover:scale-[1.03]`
                              : 'border-white/10 bg-[#120b22]/85 opacity-70 cursor-default'
                          }`}
                        >
                          {found && count > 1 && (
                            <span className="absolute top-1.5 right-1.5 rounded-md bg-black/50 px-1 text-[8.5px] font-black text-amber-200 tabular-nums">
                              ×{count}
                            </span>
                          )}
                          <UralGemIcon gem={gem} locked={!found} className="w-13 h-13" />
                          <div className="mt-1 text-[10.5px] font-black text-white leading-tight line-clamp-2">
                            {found ? gem.name : '???'}
                          </div>
                          <div
                            className={`mt-1 rounded-md border px-1.5 py-0.5 text-[8.5px] font-black ${
                              found ? style.badge : 'border-white/10 bg-black/30 text-slate-400'
                            }`}
                          >
                            {GEM_RARITY_LABELS[gem.rarity]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'medals' && (
              <div className="space-y-2.5" data-testid="collection-medals-panel">
                {onOpenPostcard && (
                  <button
                    type="button"
                    data-testid="medals-postcard-btn"
                    onClick={() => {
                      audioEngine.playSfx('tap');
                      onOpenPostcard();
                    }}
                    className="game-btn flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/50 bg-gradient-to-r from-amber-500/22 via-yellow-400/18 to-pink-500/22 px-3 py-2.5 text-xs font-black text-amber-100 hover:brightness-110"
                  >
                    <Camera className="w-4 h-4 text-amber-300" />
                    <span>📸 Открытка Хранительницы</span>
                  </button>
                )}

                {visibleMedals.length === 0 ? (
                  <div className="rounded-2xl bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
                    Продолжай приключения — скоро откроешь свою первую медаль!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {visibleMedals.map((item) => {
                      const readyToClaim = item.unlocked && !item.claimed;
                      return (
                        <div
                          key={item.def.id}
                          data-testid={`medal-card-${item.def.id}`}
                          className={`rounded-2xl border p-3 transition ${
                            readyToClaim
                              ? 'border-amber-300 bg-gradient-to-r from-[#34265d] to-[#231d4c] shadow-lg'
                              : item.claimed
                              ? 'border-emerald-400/35 bg-emerald-950/25'
                              : 'border-white/10 bg-indigo-950/65 opacity-85'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl border ${
                                  item.unlocked
                                    ? 'border-amber-300/60 bg-amber-400/20'
                                    : 'border-white/10 bg-black/30 grayscale opacity-60'
                                }`}
                              >
                                {item.def.icon}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-black text-white leading-tight">
                                  {item.def.title}
                                </div>
                                <div className="mt-0.5 text-[10.5px] font-semibold text-indigo-200 leading-snug">
                                  {item.def.description}
                                </div>
                              </div>
                            </div>

                            {item.claimed ? (
                              <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-2 py-1 text-[10px] font-black text-emerald-300">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Получена
                              </span>
                            ) : readyToClaim && onClaimAchievement ? (
                              <button
                                type="button"
                                data-testid={`claim-medal-${item.def.id}`}
                                onClick={() => {
                                  audioEngine.playSfx('victory');
                                  onClaimAchievement(item.def.id);
                                }}
                                className="game-btn shrink-0 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 px-2.5 py-1.5 text-[10.5px] font-black text-slate-950 shadow"
                              >
                                +{item.def.rewardDiamonds} 💎
                              </button>
                            ) : (
                              <span className="shrink-0 rounded-xl border border-amber-300/25 bg-black/25 px-2 py-1 text-[10px] font-black text-amber-200 tabular-nums">
                                +{item.def.rewardDiamonds} 💎
                              </span>
                            )}
                          </div>

                          <div className="mt-2 flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/35">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${item.pct}%`,
                                  backgroundColor: item.claimed
                                    ? '#34d399'
                                    : item.unlocked
                                    ? '#fbbf24'
                                    : '#818cf8',
                                }}
                              />
                            </div>
                            <span className="text-[10px] font-mono-nums font-bold text-indigo-200">
                              {item.current}/{item.target}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Friend Multi-Screen Story Modal */}
      {activeFriend && (
        <FriendStoryModal
          friend={activeFriend}
          onClose={() => setActiveFriend(null)}
        />
      )}

      {/* Forest Chronicle Chapter Reader Modal */}
      {activeChapter && (() => {
        const unlockedList = FOREST_CHRONICLE_CHAPTERS.filter((c) =>
          unlockedChroniclesSet.has(c.night)
        );
        const curIdx = unlockedList.findIndex((c) => c.night === activeChapter.night);
        const prevChapter = curIdx > 0 ? unlockedList[curIdx - 1] : null;
        const nextChapter =
          curIdx >= 0 && curIdx < unlockedList.length - 1 ? unlockedList[curIdx + 1] : null;

        return (
          <div
            data-testid="chronicle-reader-modal"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/84 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Глава ${activeChapter.chapter}: ${activeChapter.title}`}
          >
            <div className="w-full max-w-sm rounded-3xl border border-violet-300/50 bg-gradient-to-b from-[#2a1f5c] via-[#1d1743] to-[#130f30] p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-xl bg-amber-400/15 border border-amber-300/35 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-300">
                  Глава {activeChapter.chapter} · Ночь {activeChapter.night}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveChapter(null)}
                  aria-label="Закрыть главу"
                  className="game-btn rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center space-y-1.5">
                <div className="text-5xl leading-none">{activeChapter.emoji}</div>
                <h3 className="font-display text-xl font-black text-white leading-snug pt-1">
                  {activeChapter.title}
                </h3>
              </div>

              <div className="rounded-2xl border border-violet-300/25 bg-[#120e2c]/75 p-4 text-[13px] font-semibold text-indigo-50 leading-relaxed">
                {activeChapter.text}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!prevChapter}
                  aria-label="Предыдущая глава"
                  onClick={() => {
                    if (!prevChapter) return;
                    audioEngine.playSfx('pageFlip');
                    setActiveChapter(prevChapter);
                  }}
                  className="game-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-950 border border-white/10 text-indigo-200 disabled:opacity-35"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveChapter(null)}
                  className="game-btn flex-1 rounded-2xl bg-amber-400 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
                >
                  К списку глав
                </button>
                <button
                  type="button"
                  disabled={!nextChapter}
                  aria-label="Следующая глава"
                  onClick={() => {
                    if (!nextChapter) return;
                    audioEngine.playSfx('pageFlip');
                    setActiveChapter(nextChapter);
                  }}
                  className="game-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-950 border border-white/10 text-indigo-200 disabled:opacity-35"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Monster / Boss Dossier Modal */}
      {activeMonster && activeMonster.isBoss && (
        <BossDossierModal
          boss={activeMonster}
          ctaLabel="Закрыть"
          onConfirm={() => setActiveMonster(null)}
          onClose={() => setActiveMonster(null)}
        />
      )}
      {activeMonster && !activeMonster.isBoss && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/82 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Досье: ${activeMonster.name}`}
        >
          <div className="w-full max-w-xs rounded-3xl border border-indigo-400/45 bg-gradient-to-b from-[#231b4d] to-[#141030] p-5 text-center shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span
                className={`rounded-xl px-2.5 py-0.5 text-[10px] font-black ${
                  activeMonster.isBoss
                    ? 'bg-pink-500/25 text-pink-200 border border-pink-400/40'
                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                }`}
              >
                {activeMonster.isBoss ? '👑 БОСС' : 'Монстр'}
              </span>
              <button
                type="button"
                onClick={() => setActiveMonster(null)}
                aria-label="Закрыть досье"
                className="game-btn rounded-xl p-1 text-indigo-200 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center py-2">
              <MonsterSprite monster={activeMonster} className="w-28 h-28" />
            </div>

            <div>
              <h3 className="font-display text-lg font-black text-white leading-tight">
                {activeMonster.name}
              </h3>
              <p className="mt-1 text-xs font-bold text-amber-200 italic">
                «{activeMonster.taunt}»
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-xl bg-indigo-950/90 p-2">
                <div className="text-[10px] text-indigo-300">Здоровье</div>
                <div className="font-mono-nums font-black text-emerald-300">
                  {activeMonster.baseHp} HP
                </div>
              </div>
              <div className="rounded-xl bg-indigo-950/90 p-2">
                <div className="text-[10px] text-indigo-300">Движение</div>
                <div className="font-black text-sky-200">
                  {MONSTER_ANIM_LABELS[activeMonster.animStyle]}
                </div>
              </div>
            </div>

            {(() => {
              const statusMeta = getMonsterStatusMeta(activeMonster.trait);
              return (
                <div
                  className={`rounded-2xl border p-3 text-left ${
                    MONSTER_TRAITS[activeMonster.trait].badgeClass
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-black">
                    <span>
                      {MONSTER_TRAITS[activeMonster.trait].icon}{' '}
                      {MONSTER_TRAITS[activeMonster.trait].label}
                    </span>
                    <span className="rounded-md bg-black/25 px-1.5 py-0.5 text-[10px]">
                      {statusMeta.icon} {statusMeta.shortBadge}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold leading-snug opacity-95">
                    {statusMeta.battleTooltip}
                  </p>
                </div>
              );
            })()}

            <button
              type="button"
              onClick={() => setActiveMonster(null)}
              className="game-btn w-full rounded-2xl bg-indigo-700 py-2.5 text-xs font-black text-white hover:bg-indigo-600"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
      {/* Ural Gem Fact Detail Modal */}
      {activeGem && (
        <div
          data-testid="gem-detail-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/82 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Самоцвет: ${activeGem.name}`}
        >
          <div className={`w-full max-w-xs rounded-3xl border ${GEM_RARITY_STYLES[activeGem.rarity].ring} bg-gradient-to-b from-[#2f1747] via-[#1c1033] to-[#110c24] p-5 text-center shadow-2xl space-y-3`}>
            <div className="flex items-center justify-between">
              <span className={`rounded-xl border px-2.5 py-0.5 text-[10px] font-black ${GEM_RARITY_STYLES[activeGem.rarity].badge}`}>
                {GEM_RARITY_LABELS[activeGem.rarity]}
              </span>
              <button
                type="button"
                onClick={() => setActiveGem(null)}
                aria-label="Закрыть карточку самоцвета"
                className="game-btn rounded-xl p-1 text-indigo-200 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center py-1">
              <UralGemIcon gem={activeGem} className="w-28 h-28" />
            </div>

            <div>
              <h3 className="font-display text-xl font-black text-amber-200">
                {activeGem.name}
              </h3>
              <div className="text-xs font-bold text-indigo-200 mt-0.5">
                {activeGem.colorName}
                {(state.uralGems?.counts?.[activeGem.id] ?? 0) > 0 && (
                  <span> · Найдено: {state.uralGems?.counts?.[activeGem.id]} шт.</span>
                )}
              </div>
            </div>

            <div className="space-y-2 text-left">
              {activeGem.facts.map((fact, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-[11.5px] font-semibold text-indigo-50 leading-relaxed"
                >
                  ✨ {fact}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveGem(null)}
              className="game-btn w-full rounded-2xl bg-amber-400 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
            >
              Обратно в шкатулку
            </button>
          </div>
        </div>
      )}
    </>
  );
};
