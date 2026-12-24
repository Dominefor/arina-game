import React, {useEffect, useRef, useState} from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Gem,
  PackageOpen,
  ScrollText,
  Sparkles,
  TreePine,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  BOSS_WINS_FOR_KEY,
  CHEST_COST,
  rollLuckyChest,
} from '../../data/wardrobeCatalog';
import {CAMPFIRE_CALENDAR, getLocalDateKey} from '../../quests/questGenerator';
import {STARTER_QUEST_REWARD, getEffectiveFtueStage} from '../../state/ftue';
import type {ItemCategory, PlayerState, QuestInstance} from '../../types/game';
import {LuckyChestModal, type ChestOpenMode, type LuckyChestReward} from './LuckyChestModal';
import {getLuckyChestStatus} from './luckyChestLogic';

interface QuestsScreenProps {
  state: PlayerState;
  onClaimQuest: (questId: string) => void;
  onClaimStarterQuest?: () => void;
  onClaimLoginDay: (day: number) => void;
  onOpenCollection: () => void;
  onOpenChest: (reward: LuckyChestReward) => void;
  onEquipItem: (category: ItemCategory, itemId: string) => void;
}

/**
 * Ready-to-claim quests first, then active in progress (by descending %), then claimed at the bottom.
 */
export function sortQuestsForDisplay(list: QuestInstance[]): QuestInstance[] {
  return [...list].sort((a, b) => {
    const rank = (q: QuestInstance) => (!q.claimed && q.progress >= q.target ? 0 : !q.claimed ? 1 : 2);
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 1) {
      const pctA = a.progress / Math.max(1, a.target);
      const pctB = b.progress / Math.max(1, b.target);
      if (pctB !== pctA) return pctB - pctA;
    }
    return 0;
  });
}

export const QuestsScreen: React.FC<QuestsScreenProps> = ({
  state,
  onClaimQuest,
  onClaimStarterQuest,
  onClaimLoginDay,
  onOpenCollection,
  onOpenChest,
  onEquipItem,
}) => {
  const [claimingIds, setClaimingIds] = useState<Set<string>>(() => new Set());
  const [chestReward, setChestReward] = useState<LuckyChestReward | null>(null);
  const [chestToast, setChestToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showChestToast = (msg: string) => {
    setChestToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setChestToast(null);
    }, 4200);
  };

  const triggerClaimOnce = (key: string, fn: () => void) => {
    if (claimingIds.has(key)) return;
    setClaimingIds((prev) => new Set(prev).add(key));
    fn();
    window.setTimeout(() => {
      setClaimingIds((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }, 650);
  };
  const effectiveFtue = getEffectiveFtueStage(state);
  const showStarterQuest =
    !state.starterQuestClaimed &&
    (effectiveFtue === 'quests' || (state.stats?.expeditionsWon ?? 0) >= 1);
  const [questTab, setQuestTab] = useState<'today' | 'week' | 'calendar'>('today');
  const todayKey = getLocalDateKey();
  const chestStatus = getLuckyChestStatus(state, todayKey);

  const owlQuests = sortQuestsForDisplay(state.quests.items.filter((q) => q.scope === 'owl'));
  const dailyQuests = sortQuestsForDisplay(state.quests.items.filter((q) => q.scope === 'daily'));
  const weeklyQuests = sortQuestsForDisplay(state.quests.items.filter((q) => q.scope === 'weekly'));

  const owlHasReady = owlQuests.some((q) => !q.claimed && q.progress >= q.target);
  const dailyHasReady = dailyQuests.some((q) => !q.claimed && q.progress >= q.target);
  const todayHasReady = owlHasReady || dailyHasReady || chestStatus.showRedDot;
  const weekHasReady = weeklyQuests.some((q) => !q.claimed && q.progress >= q.target);
  const calendarHasReady = CAMPFIRE_CALENDAR.some(
    (entry) =>
      entry.day <= state.quests.loginStreak && !state.quests.claimedLoginDays.includes(entry.day)
  );

  const handleTriggerChest = (mode: ChestOpenMode) => {
    if (chestReward) return;
    if (mode === 'free' && !chestStatus.hasFreeDailyChest) return;
    if (mode === 'key' && !chestStatus.hasLuckyKeyReady) return;
    if (mode === 'diamonds') {
      if (chestStatus.paidOpenedToday) {
        audioEngine.playSfx('miss');
        showChestToast(
          'Платный сундук открывается 1 раз в день — следующий завтра или за 3 победы над боссом!'
        );
        return;
      }
      if (state.diamonds < CHEST_COST) {
        audioEngine.playSfx('miss');
        showChestToast(`Нужно ${CHEST_COST} 💎, чтобы открыть платный сундук.`);
        return;
      }
    }

    audioEngine.playSfx('chestCrack');
    const rolled = rollLuckyChest(state.ownedItems, Math.random, {
      nightsSurvived: state.nightsSurvived,
      mode,
    });
    const reward: LuckyChestReward = {
      mode,
      item: rolled.item,
      bonusDiamonds: rolled.bonusDiamonds,
    };
    setChestToast(null);
    setChestReward(reward);
    onOpenChest(reward);
  };

  const renderQuestCard = (q: QuestInstance, accent: string) => {
    const ready = q.progress >= q.target && !q.claimed;
    const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));

    return (
      <div
        key={q.id}
        className={`rounded-2xl border p-3.5 transition ${
          q.claimed
            ? 'border-emerald-500/20 bg-indigo-950/40 opacity-65'
            : ready
            ? 'border-amber-400 bg-gradient-to-r from-[#2c2252] to-[#1e1b4b] shadow-lg'
            : 'border-indigo-400/20 bg-[#1a1740]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold" style={{color: accent}}>
              {q.scope === 'owl'
                ? 'Особое задание Совы'
                : q.scope === 'weekly'
                ? 'Марафон недели'
                : 'Задание дня'}
            </div>
            <div className="text-sm font-black text-white mt-0.5">{q.title}</div>
            <div className="text-xs text-indigo-200 mt-0.5">{q.description}</div>
          </div>

          {q.claimed ? (
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-400 shrink-0">
              <CheckCircle2 className="w-4 h-4" /> Получено
            </span>
          ) : ready ? (
            <button
              type="button"
              disabled={claimingIds.has(`q:${q.id}`)}
              onClick={() =>
                triggerClaimOnce(`q:${q.id}`, () => {
                  audioEngine.playSfx('chest');
                  onClaimQuest(q.id);
                })
              }
              className="game-btn btn-shimmer shrink-0 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-60 active:scale-95 transition"
            >
              Забрать!
            </button>
          ) : (
            <div className="text-right shrink-0 text-xs font-extrabold text-amber-300 tabular-nums">
              +{q.rewardDiamonds} 💎
              <div className="text-[11px] text-orange-300">+{q.rewardWood} 🪵</div>
            </div>
          )}
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-indigo-950">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${pct}%`,
                backgroundColor: ready ? '#fbbf24' : accent,
              }}
            />
          </div>
          <span className="text-xs font-mono-nums font-bold text-indigo-200">
            {q.progress}/{q.target}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full px-3 py-3 pb-28 max-w-4xl mx-auto space-y-5 no-scrollbar">
      {showStarterQuest && onClaimStarterQuest && (
        <section
          data-testid="starter-quest-card"
          className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-[#3b2566] via-[#2c2159] to-[#1e2f4b] p-4 shadow-[0_0_28px_rgba(251,191,36,0.35)] space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                🌟 Первое задание Хранительницы · Выполнено!
              </div>
              <h2 className="font-display text-base sm:text-lg font-black text-white mt-0.5">
                Первая победа в Кристальной Шахте
              </h2>
              <p className="text-xs font-bold text-indigo-100/90 mt-0.5">
                Отличное начало! Забери стартовую награду и открой Домик Стиля.
              </p>
            </div>
            <button
              type="button"
              data-testid="claim-starter-quest-btn"
              disabled={claimingIds.has('starter-quest')}
              onClick={() =>
                triggerClaimOnce('starter-quest', () => {
                  audioEngine.playSfx('chestOpen');
                  onClaimStarterQuest();
                })
              }
              className="game-btn btn-shimmer w-full sm:w-auto shrink-0 rounded-2xl border-b-4 border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:brightness-105 disabled:opacity-60 active:translate-y-0.5 transition text-center"
            >
              Забрать (+{STARTER_QUEST_REWARD.diamonds} 💎, +{STARTER_QUEST_REWARD.wood} 🪵)
            </button>
          </div>
        </section>
      )}

      {/* Clean Quests Sub-Tabs with red unclaimed dots */}
      <div
        data-testid="quests-tabs"
        className="grid grid-cols-3 gap-1.5 sm:gap-2"
        role="tablist"
        aria-label="Разделы квестов"
      >
        {(
          [
            {id: 'today', label: 'Сегодня', badge: todayHasReady},
            {id: 'week', label: 'Неделя', badge: weekHasReady},
            {id: 'calendar', label: 'Календарь', badge: calendarHasReady},
          ] as const
        ).map((t) => {
          const active = questTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`quests-tab-${t.id}`}
              onClick={() => {
                audioEngine.playSfx('tap');
                setQuestTab(t.id);
              }}
              className={`game-btn relative flex min-w-0 items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-xs font-black transition ${
                active
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-[#1a1740] text-indigo-200 border border-white/10 hover:bg-indigo-900'
              }`}
            >
              <span className="truncate">{t.label}</span>
              {t.badge && (
                <span
                  data-testid={`quests-tab-dot-${t.id}`}
                  className={`h-2 w-2 shrink-0 rounded-full ${active ? 'bg-rose-600' : 'bg-rose-500 animate-pulse'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 7-Day Campfire Login Calendar */}
      {questTab === 'calendar' && (
      <section className="rounded-3xl border border-amber-400/30 bg-gradient-to-b from-[#251f4d] to-[#171436] p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-base sm:text-lg font-black text-white">
              Календарь Костра · День {state.quests.loginStreak} / 7
            </h2>
          </div>
          <button
            type="button"
            data-testid="quests-open-collection-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              onOpenCollection();
            }}
            className="game-btn inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-900/80 px-3 py-1.5 text-xs font-extrabold text-amber-200 hover:bg-indigo-800"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Коллекция</span>
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {CAMPFIRE_CALENDAR.map((entry) => {
            const unlocked = entry.day <= state.quests.loginStreak;
            const claimed = state.quests.claimedLoginDays.includes(entry.day);
            const canClaim = unlocked && !claimed;

            return (
              <button
                key={entry.day}
                type="button"
                disabled={!canClaim || claimingIds.has(`day:${entry.day}`)}
                onClick={() =>
                  triggerClaimOnce(`day:${entry.day}`, () => {
                    audioEngine.playSfx('diamond');
                    onClaimLoginDay(entry.day);
                  })
                }
                className={`game-btn flex flex-col items-center justify-between rounded-2xl border p-2 text-center transition ${
                  claimed
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : canClaim
                    ? 'border-amber-400 bg-amber-400/20 text-white shadow-[0_0_16px_rgba(251,191,36,0.3)] animate-pulse active:scale-95'
                    : 'border-indigo-400/15 bg-indigo-950/60 text-indigo-300/70'
                } ${entry.day === 7 ? 'col-span-2 sm:col-span-1' : ''}`}
              >
                <span className="text-[11px] font-black">День {entry.day}</span>
                <div className="my-1 flex items-center gap-0.5 text-xs font-black text-amber-300 tabular-nums">
                  <Gem className="w-3.5 h-3.5" />
                  {entry.diamonds}
                </div>
                <span className="text-[10px] font-bold leading-tight">
                  {claimed
                    ? 'Забрано ✓'
                    : canClaim
                    ? 'Забрать!'
                    : entry.bonusLuckyKey
                    ? 'Ключ удачи!'
                    : entry.bonusItemId
                    ? 'Подарок!'
                    : entry.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {/* Lucky Chest + Owl Special Quest & Daily Quests */}
      {questTab === 'today' && (() => {
        const luckyChestSection = (
          <section
            key="lucky-chest"
            data-testid="lucky-chest-card"
            className="rounded-3xl border border-amber-400/45 bg-gradient-to-br from-[#302159] via-[#221b4a] to-[#1a163d] p-4 shadow-xl space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                    chestStatus.showRedDot
                      ? 'border-amber-300/75 bg-amber-400/25 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                      : 'border-indigo-300/25 bg-indigo-900/60 text-indigo-200'
                  }`}
                >
                  <PackageOpen className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="font-display text-base font-black text-white leading-tight">
                      Сундук Удачи
                    </h2>
                    {chestStatus.showRedDot && (
                      <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" aria-hidden="true" />
                    )}
                  </div>
                  <div
                    data-testid="boss-key-counter"
                    className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-extrabold text-amber-200 tabular-nums"
                  >
                    <span className="inline-flex items-center gap-1">
                      <span>🔑</span>
                      <span>
                        {chestStatus.hasLuckyKeyReady
                          ? `Ключ за боссов: ${
                              chestStatus.luckyKeys > 0
                                ? `готов (${chestStatus.totalReadyKeys} шт.)`
                                : `${Math.min(BOSS_WINS_FOR_KEY, chestStatus.bossWinsTowardKey)} / ${BOSS_WINS_FOR_KEY}`
                            }`
                          : `Ключ за боссов: ${chestStatus.bossWinsTowardKey} / ${BOSS_WINS_FOR_KEY}`}
                      </span>
                    </span>
                    {chestStatus.luckyKeys > 0 && (
                      <span className="text-[11px] font-bold text-indigo-200/90">
                        (до следующего: {chestStatus.bossWinsTowardKey} / {BOSS_WINS_FOR_KEY})
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] font-bold text-indigo-200/90">
                    {chestStatus.hasFreeDailyChest
                      ? '🎁 Сегодня доступен бесплатный сундук дня!'
                      : chestStatus.paidOpenedToday
                      ? 'Платный сундук открывается 1 раз в день'
                      : 'Доступен 1 раз в день'}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              {chestStatus.hasFreeDailyChest && (
                  <button
                  type="button"
                  data-testid="chest-free-btn"
                  onClick={() => handleTriggerChest('free')}
                  className="game-btn btn-shimmer flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 px-4 py-2.5 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
                >
                  <span>🎁 Открыть бесплатно!</span>
                </button>
              )}

              {chestStatus.hasLuckyKeyReady && (
                <button
                  type="button"
                  data-testid="chest-key-btn"
                  onClick={() => handleTriggerChest('key')}
                  className="game-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-lime-300 to-amber-300 px-4 py-2.5 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
                >
                  <span>
                    🔑 Открыть за ключ!
                    {chestStatus.totalReadyKeys > 1 ? ` (${chestStatus.totalReadyKeys})` : ''}
                  </span>
                </button>
              )}

              {!chestStatus.hasFreeDailyChest && !chestStatus.hasLuckyKeyReady && (
                chestStatus.paidOpenedToday ? (
                  <button
                    type="button"
                    data-testid="chest-diamond-locked-btn"
                    aria-disabled="true"
                    onClick={() => handleTriggerChest('diamonds')}
                    className="game-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-500/40 bg-slate-800/75 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-300 hover:bg-slate-800 active:scale-[0.99] transition"
                  >
                    <span>🔒 Платный сундук: завтра</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="chest-diamond-btn"
                    aria-disabled={state.diamonds < CHEST_COST}
                    onClick={() => handleTriggerChest('diamonds')}
                    className={`game-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-black transition ${
                      state.diamonds >= CHEST_COST
                        ? 'bg-amber-400 text-slate-950 shadow-lg hover:bg-amber-300 active:scale-95'
                        : 'border border-slate-500/40 bg-slate-800/70 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>Открыть за {CHEST_COST} 💎</span>
                  </button>
                )
              )}
            </div>

            {chestToast && (
              <div
                data-testid="lucky-chest-toast"
                role="status"
                className="rounded-xl border border-amber-300/45 bg-indigo-950/95 px-3 py-2 text-center text-xs font-extrabold text-amber-100"
              >
                {chestToast}
              </div>
            )}
          </section>
        );

        const owlSection = (
          <section key="owl" className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <Sparkles className="w-4 h-4 text-violet-300" />
              <h2 className="font-display text-base font-black text-white">Совет Мудрой Совы</h2>
            </div>
            <div className="space-y-2.5">
              {owlQuests.map((q) => renderQuestCard(q, '#c084fc'))}
            </div>
          </section>
        );
        const dailySection = (
          <section key="daily" className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <ScrollText className="w-4 h-4 text-emerald-300" />
              <h2 className="font-display text-base font-black text-white">Задания на сегодня</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {dailyQuests.map((q) => renderQuestCard(q, '#34d399'))}
            </div>
          </section>
        );
        return dailyHasReady && !owlHasReady ? (
          <>
            {luckyChestSection}
            {dailySection}
            {owlSection}
          </>
        ) : (
          <>
            {luckyChestSection}
            {owlSection}
            {dailySection}
          </>
        );
      })()}

      {/* Weekly Marathons */}
      {questTab === 'week' && (
      <section className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <TreePine className="w-4 h-4 text-sky-300" />
          <h2 className="font-display text-base font-black text-white">Марафоны недели</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {weeklyQuests.map((q) => renderQuestCard(q, '#38bdf8'))}
        </div>
      </section>
      )}

      {chestReward && (
        <LuckyChestModal
          reward={chestReward}
          onEquipNow={(item) => {
            onEquipItem(item.category, item.id);
            setChestReward(null);
          }}
          onClose={() => setChestReward(null)}
        />
      )}
    </div>
  );
};
