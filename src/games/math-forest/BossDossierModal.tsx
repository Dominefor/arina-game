import React, {useEffect, useRef} from 'react';
import {X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {MonsterSprite} from '../../components/monsters/MonsterSprite';
import {getBossDossier} from './content/bossDossiers';
import {
  ENEMY_STATUS_GROUPS,
  MONSTER_TRAITS,
  type MonsterDef,
} from './content/monsterTypes';

import {BOSS_POWER_META, type BossPowerConfig} from './content/bossPowers';

interface BossDossierModalProps {
  boss: MonsterDef;
  hp?: number;
  maxHp?: number;
  powerConfig?: BossPowerConfig;
  ctaLabel?: string;
  onConfirm: () => void;
  onClose?: () => void;
}

export const BossDossierModal: React.FC<BossDossierModalProps> = ({
  boss,
  hp,
  maxHp,
  powerConfig,
  ctaLabel = '⚔️ В бой!',
  onConfirm,
  onClose,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dossier = getBossDossier(boss.id);
  const trait = MONSTER_TRAITS[boss.trait];
  const statusMeta = ENEMY_STATUS_GROUPS[trait.statusGroup];
  const displayMaxHp = maxHp ?? boss.baseHp;
  const displayHp = hp ?? displayMaxHp;
  const hpPct = Math.max(0, Math.min(100, Math.round((displayHp / Math.max(1, displayMaxHp)) * 100)));

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [boss.id]);

  return (
    <div
      data-testid="boss-dossier-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Досье босса: ${boss.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) {
          audioEngine.playSfx('tap');
          onClose();
        }
      }}
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/84 p-3 sm:p-4 backdrop-blur-[2px]"
    >
      <div
        ref={scrollRef}
        className="w-full max-w-sm max-h-[90dvh] overflow-y-auto no-scrollbar rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#331446] via-[#1c1238] to-[#0f0c24] p-4 sm:p-5 shadow-[0_0_40px_rgba(244,63,94,0.28)] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/45 bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-rose-200">
            👑 Досье Босса
          </span>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                onClose();
              }}
              aria-label="Закрыть досье босса"
              className="game-btn rounded-xl p-1 text-indigo-200 hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Animated Boss Portrait + Name + Status + HP Bar */}
        <div className="flex flex-col items-center text-center">
          <div className="relative flex items-center justify-center py-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-24 w-24 rounded-full bg-fuchsia-500/25 blur-xl animate-pulse"
            />
            <MonsterSprite monster={boss} className="relative w-28 h-28 sm:w-32 sm:h-32" />
          </div>

          <h3 className="font-display text-xl font-black text-amber-200 leading-tight mt-0.5">
            {boss.name}
          </h3>
          <p className="mt-0.5 text-[11.5px] font-bold text-rose-200/95 italic">
            «{boss.taunt}»
          </p>

          {(() => {
            const showStatusBadge =
              statusMeta.shortBadge !== trait.label || statusMeta.icon !== trait.icon;
            return (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                <span
                  data-testid="boss-dossier-trait-badge"
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-black ${trait.badgeClass}`}
                >
                  <span>{trait.icon}</span>
                  <span>{trait.label}</span>
                </span>
                {showStatusBadge && (
                  <span
                    data-testid="boss-dossier-status-badge"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/35 px-2 py-0.5 text-[10px] font-extrabold text-indigo-100"
                  >
                    <span>{statusMeta.icon}</span>
                    <span>{statusMeta.shortBadge}</span>
                  </span>
                )}
                {powerConfig && powerConfig.primary !== 'none' && (
                  <span
                    data-testid="boss-dossier-power-badge"
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-black ${BOSS_POWER_META[powerConfig.primary].badgeClass}`}
                  >
                    <span>{BOSS_POWER_META[powerConfig.primary].icon}</span>
                    <span>{BOSS_POWER_META[powerConfig.primary].label}</span>
                  </span>
                )}
              </div>
            );
          })()}

          <div className="mt-2.5 w-full rounded-xl border border-white/15 bg-black/45 p-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-fuchsia-500 via-rose-500 to-amber-400 transition-all duration-300"
                style={{width: `${hpPct}%`}}
              />
            </div>
            <div className="mt-1.5 flex flex-col items-start gap-1 px-0.5 text-left">
              <div className="flex w-full items-center justify-between gap-2 text-[10.5px] font-black font-mono-nums text-amber-100">
                <span>HP: {displayHp}/{displayMaxHp}</span>
                <span className="font-sans text-[10px] font-extrabold text-indigo-200">
                  {statusMeta.icon} {statusMeta.label}
                </span>
              </div>
              <p className="text-[10.5px] font-bold text-indigo-200/95 leading-snug">
                {statusMeta.battleTooltip}
              </p>
            </div>
          </div>
        </div>

        {/* Fairytale / Funny Story */}
        <div className="rounded-2xl border border-indigo-300/25 bg-indigo-950/75 px-3 py-2.5 text-[11.5px] font-semibold text-indigo-50 leading-relaxed">
          {dossier.story}
        </div>

        {/* Profile Badges Grid */}
        <div className="grid grid-cols-1 gap-1.5 text-[11px] leading-snug">
          <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2">
            <span className="font-black text-rose-200">💪 Сильная сторона: </span>
            <span className="font-semibold text-rose-50/95">{dossier.strength}</span>
          </div>
          <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-2">
            <span className="font-black text-emerald-200">😅 Слабость: </span>
            <span className="font-semibold text-emerald-50/95">{dossier.weakness}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-xl border border-amber-300/25 bg-amber-400/10 px-2.5 py-2">
              <div className="font-black text-amber-200 text-[10.5px]">💛 Любит</div>
              <div className="font-semibold text-amber-50/95 mt-0.5 text-[10.5px]">{dossier.likes}</div>
            </div>
            <div className="rounded-xl border border-violet-300/25 bg-violet-500/10 px-2.5 py-2">
              <div className="font-black text-violet-200 text-[10.5px]">🙃 Не любит</div>
              <div className="font-semibold text-violet-50/95 mt-0.5 text-[10.5px]">{dossier.dislikes}</div>
            </div>
          </div>
          <div className="rounded-xl border border-sky-300/30 bg-sky-500/12 px-3 py-2">
            <span className="font-black text-sky-200">✨ Смешной факт: </span>
            <span className="font-semibold text-sky-50/95">{dossier.funFact}</span>
          </div>
        </div>

        <button
          type="button"
          data-testid="boss-dossier-confirm-btn"
          onClick={() => {
            audioEngine.playSfx('bossRoar');
            onConfirm();
          }}
          className="game-btn w-full min-h-[48px] rounded-2xl bg-[#10b981] text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-[0.98] transition"
        >
          {ctaLabel}
        </button>
      </div>
    </div>
  );
};
