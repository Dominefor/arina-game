import React from 'react';
import {BookOpen, CheckCircle2, Flame, Gem, ScrollText, Sparkles, TreePine} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {CAMPFIRE_CALENDAR} from '../../quests/questGenerator';
import type {PlayerState, QuestInstance} from '../../types/game';

interface QuestsScreenProps {
  state: PlayerState;
  onClaimQuest: (questId: string) => void;
  onClaimLoginDay: (day: number) => void;
  onOpenCollection: () => void;
}

export const QuestsScreen: React.FC<QuestsScreenProps> = ({
  state,
  onClaimQuest,
  onClaimLoginDay,
  onOpenCollection,
}) => {
  const owlQuests = state.quests.items.filter((q) => q.scope === 'owl');
  const dailyQuests = state.quests.items.filter((q) => q.scope === 'daily');
  const weeklyQuests = state.quests.items.filter((q) => q.scope === 'weekly');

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
              onClick={() => {
                audioEngine.playSfx('chest');
                onClaimQuest(q.id);
              }}
              className="game-btn shrink-0 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 active:scale-95 transition"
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
      {/* 7-Day Campfire Login Calendar */}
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
                disabled={!canClaim}
                onClick={() => {
                  audioEngine.playSfx('diamond');
                  onClaimLoginDay(entry.day);
                }}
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

      {/* Owl Special Quest */}
      <section className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <Sparkles className="w-4 h-4 text-violet-300" />
          <h2 className="font-display text-base font-black text-white">Совет Мудрой Совы</h2>
        </div>
        <div className="space-y-2.5">
          {owlQuests.map((q) => renderQuestCard(q, '#c084fc'))}
        </div>
      </section>

      {/* Daily Quests */}
      <section className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <ScrollText className="w-4 h-4 text-emerald-300" />
          <h2 className="font-display text-base font-black text-white">Задания на сегодня</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {dailyQuests.map((q) => renderQuestCard(q, '#34d399'))}
        </div>
      </section>

      {/* Weekly Marathons */}
      <section className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <TreePine className="w-4 h-4 text-sky-300" />
          <h2 className="font-display text-base font-black text-white">Марафоны недели</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {weeklyQuests.map((q) => renderQuestCard(q, '#38bdf8'))}
        </div>
      </section>
    </div>
  );
};
