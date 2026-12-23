import React, {useMemo, useState} from 'react';
import {
  Award,
  Camera,
  Flame,
  Gem,
  Lock,
  PawPrint,
  Pencil,
  ScrollText,
  TreePine,
  X,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  CAMPFIRE_TIERS,
  NIGHT_MILESTONE_ROADMAP,
  SAVED_ANIMALS_INFO,
  computeUnlockedFriends,
} from '../../data/campfireProgress';
import {
  MAX_CAMPFIRE_SEATED_FRIENDS,
  resolveCampfireFriendIds,
} from '../../data/savedFriends';
import {
  FOREST_CHRONICLE_CHAPTERS,
  computeUnlockedChronicles,
} from '../../data/forestChronicle';
import {
  evaluateAchievements,
  getTotalMedalsCount,
} from '../../data/achievements';
import {URAL_GEMS} from '../../data/uralGems';
import {pickNextCompliment} from '../../data/compliments';
import type {PlayerState} from '../../types/game';
import {HeroOathPickerModal} from '../onboarding/HeroOathPickerModal';
import type {CollectionTab} from './CollectionModal';

interface CampfireModalProps {
  state: PlayerState;
  onClose: () => void;
  onStokeWood: () => void;
  onToggleCampfireFriend?: (friendId: string) => void;
  onUpdateHeroOath?: (oath: string) => void;
  onOpenCollection: () => void;
  onOpenChronicle?: () => void;
  onOpenCollectionTab?: (tab: CollectionTab) => void;
  onOpenStory?: () => void;
  onOpenPostcard?: () => void;
  onOpenPetCare?: () => void;
  onReadStory?: () => void;
}

export const CampfireModal: React.FC<CampfireModalProps> = ({
  state,
  onClose,
  onStokeWood,
  onUpdateHeroOath,
  onOpenCollection,
  onOpenChronicle,
  onOpenCollectionTab,
  onOpenStory,
  onOpenPostcard,
  onOpenPetCare,
  onReadStory,
}) => {
  const [oathPickerOpen, setOathPickerOpen] = useState(false);
  const [oathSparkKey, setOathSparkKey] = useState(0);
  const [warmMessage] = useState<string>(() => pickNextCompliment());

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
  const seatedCount = useMemo(
    () => resolveCampfireFriendIds(unlockedIds, state.campfireFriends).length,
    [unlockedIds, state.campfireFriends]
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

  const unlockedChroniclesCount = useMemo(
    () =>
      computeUnlockedChronicles(
        state.nightsSurvived,
        state.unlockedChronicles ?? []
      ).length,
    [state.nightsSurvived, state.unlockedChronicles]
  );

  const hasNewOwlMail = useMemo(() => {
    const owlQuestsReady = state.quests.items.some(
      (q) => q.scope === 'owl' && !q.claimed && q.progress >= q.target
    );
    const hasActiveOwlQuest = state.quests.items.some(
      (q) => q.scope === 'owl' && !q.claimed
    );
    return owlQuestsReady || (hasActiveOwlQuest && (state.owlLettersReadCount ?? 0) === 0);
  }, [state.quests.items, state.owlLettersReadCount]);

  const discoveredGemsCount = state.uralGems?.discoveredIds?.length ?? 0;

  const openSection = (tab: CollectionTab) => {
    if (onOpenCollectionTab) {
      onOpenCollectionTab(tab);
      return;
    }
    if (tab === 'chronicle' && onOpenChronicle) {
      onOpenChronicle();
      return;
    }
    onOpenCollection();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Костёр 99 Ночей"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            audioEngine.playSfx('tap');
            onClose();
          }
        }}
      >
        <div className="w-full max-w-md max-h-[89dvh] overflow-y-auto no-scrollbar rounded-3xl border border-orange-400/45 bg-[#19153d] p-4 sm:p-5 pb-6 shadow-2xl space-y-3.5">
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-300">
                <Flame className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-black text-amber-300 leading-tight">
                  Костёр 99 Ночей
                </h2>
                <div className="text-xs font-bold text-indigo-200 leading-snug">
                  Уровень {level}: {currentTier.title}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть окно костра"
              className="game-btn shrink-0 rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cozy Flame Encouragement Banner (fresh phrase on every open) */}
          <div
            data-testid="campfire-encouragement"
            className="flex items-start gap-2.5 rounded-2xl border border-orange-300/40 bg-gradient-to-r from-orange-500/20 via-amber-500/18 to-orange-500/20 px-3.5 py-2.5 shadow-inner"
          >
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-orange-400/25 text-amber-200">
              <Flame className="h-4 w-4 animate-flame" />
            </div>
            <p className="text-xs font-extrabold leading-snug text-amber-50">
              {warmMessage}
            </p>
          </div>

          {/* Clickable Keeper Oath */}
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
              {state.heroOath || 'Нажми, чтобы выбрать свой девиз!'}
            </div>
          </button>

          {/* Wood Stoking & Upgrade Card */}
          <div className="rounded-2xl border border-orange-400/30 bg-gradient-to-b from-[#2b1d45] to-[#1d173d] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-orange-200">Запас дров: 🪵 {state.wood}</span>
              <span className="text-amber-300 tabular-nums">
                {nextTier
                  ? `До ур. ${nextTier.level}: ${woodIntoLevel}/${woodNeededForNext} 🪵`
                  : 'Максимальный огонь! 🔥'}
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/90 border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 transition-all duration-300"
                style={{width: `${progressPct}%`}}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1 text-[11px] text-indigo-200 leading-snug space-y-0.5">
                {currentTier.perkLabel && (
                  <div className="text-emerald-300 font-extrabold">
                    Бонус ур. {level}: {currentTier.perkLabel}
                  </div>
                )}
                <div>
                  {nextTier
                    ? `+2 💎 за полено, на ур. ${nextTier.level} — +${nextTier.rewardDiamonds} 💎`
                    : 'Костёр сияет на максимум!'}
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

          {/* 2x2 Navigation Hub Grid */}
          <div
            data-testid="campfire-sections-grid"
            className="grid grid-cols-2 gap-2.5"
          >
            {/* Medals */}
            <button
              type="button"
              data-testid="campfire-nav-medals"
              onClick={() => {
                audioEngine.playSfx('tap');
                openSection('medals');
              }}
              className="game-btn relative flex flex-col items-start justify-between gap-2 rounded-2xl border border-amber-300/45 bg-gradient-to-br from-[#3b295e] to-[#231a46] p-3.5 text-left hover:border-amber-200 active:scale-[0.98] transition"
            >
              {unclaimedMedalsCount > 0 && (
                <span
                  data-testid="campfire-medals-badge"
                  className="absolute -top-1.5 -right-1.5 z-10 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-black text-white shadow-md ring-2 ring-[#19153d]"
                >
                  {unclaimedMedalsCount}
                </span>
              )}
              <div className="flex w-full items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                  <Award className="w-5 h-5" />
                </span>
                <span className="rounded-lg bg-amber-400/18 px-2 py-0.5 text-[11px] font-black text-amber-200 tabular-nums">
                  {unlockedMedalsCount}/{getTotalMedalsCount()}
                </span>
              </div>
              <div>
                <div className="text-sm font-black text-white leading-tight">
                  Медали
                </div>
                <div className="mt-0.5 text-[10.5px] font-semibold text-amber-100/80 leading-tight">
                  {unclaimedMedalsCount > 0
                    ? `Ждёт наград: ${unclaimedMedalsCount}!`
                    : 'Награды и цели'}
                </div>
              </div>
            </button>

            {/* Chronicle & Owl Mail */}
            <button
              type="button"
              data-testid="campfire-nav-chronicle"
              onClick={() => {
                audioEngine.playSfx('pageFlip');
                openSection('chronicle');
              }}
              className="game-btn relative flex flex-col items-start justify-between gap-2 rounded-2xl border border-violet-300/45 bg-gradient-to-br from-[#2f235f] to-[#1e1844] p-3.5 text-left hover:border-violet-200 active:scale-[0.98] transition"
            >
              {hasNewOwlMail && (
                <span
                  data-testid="campfire-owl-badge"
                  title="Новое письмо Совы"
                  className="absolute -top-1.5 -right-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-sky-400 text-[11px] shadow-md ring-2 ring-[#19153d]"
                  aria-label="Новое письмо Совы"
                >
                  🦉
                </span>
              )}
              <div className="flex w-full items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-400/20 text-violet-200">
                  <ScrollText className="w-5 h-5" />
                </span>
                <span className="rounded-lg bg-violet-400/18 px-2 py-0.5 text-[11px] font-black text-violet-200 tabular-nums">
                  {unlockedChroniclesCount}/{FOREST_CHRONICLE_CHAPTERS.length}
                </span>
              </div>
              <div>
                <div className="text-sm font-black text-white leading-tight">
                  Хроника и Почта
                </div>
                <div className="mt-0.5 text-[10.5px] font-semibold text-violet-100/80 leading-tight">
                  Главы, Сова, пролог
                </div>
              </div>
            </button>

            {/* Friends */}
            <button
              type="button"
              data-testid="campfire-nav-friends"
              onClick={() => {
                audioEngine.playSfx('tap');
                openSection('animals');
              }}
              className="game-btn flex flex-col items-start justify-between gap-2 rounded-2xl border border-emerald-300/40 bg-gradient-to-br from-[#1f3b49] to-[#191d42] p-3.5 text-left hover:border-emerald-200 active:scale-[0.98] transition"
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                  <PawPrint className="w-5 h-5" />
                </span>
                <span className="rounded-lg bg-emerald-400/18 px-2 py-0.5 text-[11px] font-black text-emerald-200 tabular-nums">
                  {unlockedIds.length}/{SAVED_ANIMALS_INFO.length}
                </span>
              </div>
              <div>
                <div className="text-sm font-black text-white leading-tight">
                  Друзья
                </div>
                <div className="mt-0.5 text-[10.5px] font-semibold text-emerald-100/80 leading-tight">
                  У костра {seatedCount}/{MAX_CAMPFIRE_SEATED_FRIENDS} · выбор
                </div>
              </div>
            </button>

            {/* Finds & Enemies (Gems / Monsters / Bosses) */}
            <button
              type="button"
              data-testid="campfire-nav-gems"
              onClick={() => {
                audioEngine.playSfx('gemFind');
                openSection('gems');
              }}
              className="game-btn flex flex-col items-start justify-between gap-2 rounded-2xl border border-cyan-300/40 bg-gradient-to-br from-[#1d3257] to-[#231946] p-3.5 text-left hover:border-cyan-200 active:scale-[0.98] transition"
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-200">
                  <Gem className="w-5 h-5" />
                </span>
                <span className="rounded-lg bg-cyan-400/18 px-2 py-0.5 text-[11px] font-black text-cyan-200 tabular-nums">
                  {discoveredGemsCount}/{URAL_GEMS.length}
                </span>
              </div>
              <div>
                <div className="text-sm font-black text-white leading-tight">
                  Находки и Враги
                </div>
                <div className="mt-0.5 text-[10.5px] font-semibold text-cyan-100/80 leading-tight">
                  Камни, монстры, боссы
                </div>
              </div>
            </button>
          </div>

          {/* Compact Road to Night 99 */}
          <div className="rounded-2xl bg-indigo-950/80 border border-indigo-400/20 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-black text-white">
              <span className="inline-flex items-center gap-1.5">
                <TreePine className="w-4 h-4 text-emerald-300" />
                Дорога к 99 Ночи
              </span>
              <span className="text-amber-300 tabular-nums">
                Ночь {state.nightsSurvived} / 99
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 transition-all"
                style={{
                  width: `${Math.min(100, Math.round((state.nightsSurvived / 99) * 100))}%`,
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              {NIGHT_MILESTONE_ROADMAP.map((m, idx) => {
                const defeated =
                  state.nightsSurvived > m.night ||
                  (state.unlockedChronicles ?? []).includes(m.night);
                const rewardLabel = defeated ? m.reward : m.hiddenReward ?? 'Страж: ???';
                const spanFull =
                  m.night === 99 ||
                  (idx === NIGHT_MILESTONE_ROADMAP.length - 1 &&
                    NIGHT_MILESTONE_ROADMAP.length % 2 === 1);
                return (
                  <div
                    key={m.night}
                    data-testid={`roadmap-milestone-${m.night}`}
                    className={`rounded-xl border px-2.5 py-1.5 text-[10.5px] min-w-0 ${
                      spanFull ? 'col-span-2' : ''
                    } ${
                      defeated
                        ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                        : 'border-white/10 bg-indigo-950/60 text-indigo-200/85'
                    }`}
                  >
                    <div className="font-black text-amber-300">
                      Ночь {m.night} {defeated ? '✓' : ''}
                    </div>
                    <div className="font-bold text-white leading-tight">{m.title}</div>
                    <div className="mt-0.5 text-[9.5px] opacity-90 flex items-center gap-1 leading-tight">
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

          {/* Keeper Postcard (single icon, no duplicate camera emoji!) */}
          {onOpenPostcard && (
            <button
              type="button"
              data-testid="campfire-postcard-btn"
              onClick={() => {
                audioEngine.playSfx('tap');
                onOpenPostcard();
              }}
              className="game-btn flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/45 bg-amber-500/18 px-3 py-2.5 text-xs font-black text-amber-100 hover:bg-amber-500/26 active:scale-[0.99] transition"
            >
              <Camera className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Открытка Хранительницы</span>
            </button>
          )}

          {/* Bottom actions: 2-column secondary row + full-width primary button */}
          <div className="space-y-2">
            {(onOpenPetCare || onOpenStory) && (
              <div
                className={`grid gap-2 ${
                  onOpenPetCare && onOpenStory ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {onOpenPetCare && (
                  <button
                    type="button"
                    data-testid="campfire-petcare-btn"
                    onClick={() => {
                      audioEngine.playSfx('pet');
                      onOpenPetCare();
                    }}
                    className="game-btn inline-flex min-w-0 items-center justify-center gap-1.5 rounded-2xl border border-pink-300/40 bg-pink-500/18 px-3 py-2.5 text-xs font-extrabold text-pink-100 hover:bg-pink-500/28 active:scale-[0.98] transition"
                  >
                    <PawPrint className="w-4 h-4 text-fuchsia-200 shrink-0" />
                    <span className="truncate">Питомец</span>
                  </button>
                )}
                {onOpenStory && (
                  <button
                    type="button"
                    data-testid="campfire-story-btn"
                    onClick={() => {
                      audioEngine.playSfx('tap');
                      onReadStory?.();
                      onOpenStory();
                    }}
                    className="game-btn inline-flex min-w-0 items-center justify-center rounded-2xl border border-indigo-400/35 bg-indigo-950/90 px-3 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-indigo-900 active:scale-[0.98] transition"
                  >
                    <span className="truncate">История</span>
                  </button>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="game-btn w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-black text-slate-950 hover:bg-amber-300 active:scale-[0.98] transition"
            >
              К приключениям!
            </button>
          </div>
        </div>
      </div>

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
