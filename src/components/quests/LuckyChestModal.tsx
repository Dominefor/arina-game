import React, {useEffect, useMemo, useState} from 'react';
import {createPortal} from 'react-dom';
import {Gem, Gift, KeyRound, PackageOpen, Sparkles} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {CATEGORY_LABELS} from '../../data/wardrobeCatalog';
import type {CatalogItem, Rarity} from '../../types/game';
import {CatalogItemIcon} from '../wardrobe/CatalogItemIcon';

export type ChestOpenMode = 'free' | 'key' | 'diamonds';

export interface LuckyChestReward {
  mode: ChestOpenMode;
  item?: CatalogItem;
  bonusDiamonds: number;
}

interface LuckyChestModalProps {
  reward: LuckyChestReward;
  onEquipNow: (item: CatalogItem) => void;
  onClose: () => void;
}

const RARITY_BADGES: Record<Rarity, {label: string; badgeClass: string; frameClass: string}> = {
  common: {
    label: 'Обычная',
    badgeClass: 'border-slate-300/40 bg-slate-500/20 text-slate-100',
    frameClass: 'border-slate-300/40 bg-slate-900/60',
  },
  rare: {
    label: 'Редкая',
    badgeClass: 'border-sky-300/50 bg-sky-500/25 text-sky-100',
    frameClass: 'border-sky-300/60 bg-sky-950/60 shadow-[0_0_24px_rgba(56,189,248,0.35)]',
  },
  epic: {
    label: 'Эпическая',
    badgeClass: 'border-fuchsia-300/55 bg-fuchsia-500/25 text-fuchsia-100',
    frameClass: 'border-fuchsia-300/65 bg-fuchsia-950/60 shadow-[0_0_28px_rgba(232,121,249,0.4)]',
  },
  legendary: {
    label: 'Легендарная',
    badgeClass: 'border-amber-300/70 bg-amber-400/25 text-amber-100',
    frameClass: 'border-amber-300/80 bg-amber-950/50 shadow-[0_0_32px_rgba(251,191,36,0.5)]',
  },
};

const CONFETTI_COLORS = ['#fde047', '#f472b6', '#38bdf8', '#34d399', '#fb923c', '#c084fc'];

export const LuckyChestModal: React.FC<LuckyChestModalProps> = ({
  reward,
  onEquipNow,
  onClose,
}) => {
  const [phase, setPhase] = useState<'opening' | 'revealed'>('opening');
  const [flashVisible, setFlashVisible] = useState(false);

  const confettiPieces = useMemo(
    () =>
      Array.from({length: 22}, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        delay: `${(i % 6) * 0.08}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: i % 3 === 0 ? 'h-3 w-3 rounded-full' : 'h-3.5 w-2 rounded-sm',
      })),
    []
  );

  useEffect(() => {
    const t = window.setTimeout(() => {
      audioEngine.playSfx('chestOpen');
      setFlashVisible(true);
      setPhase('revealed');
      window.setTimeout(() => setFlashVisible(false), 380);
    }, 620);
    return () => window.clearTimeout(t);
  }, []);

  const revealNow = () => {
    if (phase === 'revealed') return;
    audioEngine.playSfx('chestOpen');
    setFlashVisible(true);
    setPhase('revealed');
    window.setTimeout(() => setFlashVisible(false), 320);
  };

  const modeHeading =
    reward.mode === 'free'
      ? 'Бесплатный сундук дня!'
      : reward.mode === 'key'
      ? 'Сундук за ключ боссов!'
      : 'Сундук Удачи открыт!';

  const rarityMeta = reward.item ? RARITY_BADGES[reward.item.rarity] : RARITY_BADGES.legendary;

  const modalNode = (
    <div
      data-testid="lucky-chest-modal"
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-black/82 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Распаковка Сундука Удачи"
    >
      {/* Flash burst on reveal */}
      {flashVisible && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-amber-100/55 transition-opacity duration-300"
        />
      )}

      {/* Confetti celebration shower */}
      {phase === 'revealed' && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {confettiPieces.map((p) => (
            <span
              key={p.id}
              className={`absolute -top-4 ${p.size} animate-confetti-fall`}
              style={{
                left: p.left,
                backgroundColor: p.color,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-30 w-full max-w-sm rounded-3xl border-2 border-amber-300/65 bg-gradient-to-b from-[#2e1f5c] via-[#1f1847] to-[#141133] p-6 text-center shadow-[0_0_50px_rgba(251,191,36,0.3)]">
        {phase === 'opening' ? (
          <button
            type="button"
            data-testid="lucky-chest-opening-tap"
            onClick={revealNow}
            className="game-btn mx-auto flex w-full flex-col items-center justify-center py-6 space-y-4 cursor-pointer"
          >
            <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-amber-300/75 bg-amber-400/20 text-amber-300 shadow-[0_0_36px_rgba(251,191,36,0.5)] animate-chest-shake">
              {reward.mode === 'key' ? (
                <KeyRound className="w-12 h-12" />
              ) : reward.mode === 'free' ? (
                <Gift className="w-12 h-12" />
              ) : (
                <PackageOpen className="w-12 h-12" />
              )}
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-xl font-black text-amber-200">
                Открываем сундук…
              </h3>
              <p className="text-xs font-bold text-indigo-200">
                Нажми, чтобы раскрыть прямо сейчас! ✨
              </p>
            </div>
          </button>
        ) : reward.item ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1 rounded-full border border-amber-300/45 bg-amber-400/15 px-3 py-0.5 text-[10.5px] font-black uppercase tracking-wider text-amber-200">
                <Sparkles className="w-3 h-3" />
                <span>{modeHeading}</span>
              </div>
              <div className="flex items-center justify-center gap-1.5 pt-1">
                <span
                  data-testid="lucky-chest-rarity-badge"
                  className={`rounded-lg border px-2 py-0.5 text-[10.5px] font-black ${rarityMeta.badgeClass}`}
                >
                  {rarityMeta.label}
                </span>
                <span className="rounded-lg border border-white/15 bg-white/8 px-2 py-0.5 text-[10.5px] font-bold text-indigo-100">
                  {CATEGORY_LABELS[reward.item.category]}
                </span>
              </div>
            </div>

            <div className="flex justify-center">
              <div
                className={`flex h-28 w-28 items-center justify-center rounded-3xl border-2 ${rarityMeta.frameClass}`}
              >
                <CatalogItemIcon item={reward.item} className="w-22 h-22" />
              </div>
            </div>

            <div className="space-y-1">
              <h3
                data-testid="lucky-chest-item-name"
                className="font-display text-xl font-black text-white leading-tight"
              >
                {reward.item.name}
              </h3>
              <p className="text-xs font-bold text-indigo-200 leading-snug">
                {reward.item.petBonus || reward.item.weaponBonus || reward.item.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                data-testid="lucky-chest-store-btn"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  onClose();
                }}
                className="game-btn rounded-2xl border border-indigo-300/35 bg-indigo-950/90 px-3 py-3 text-xs font-black text-indigo-100 hover:bg-indigo-900 active:scale-95 transition"
              >
                В шкаф
              </button>
              <button
                type="button"
                data-testid="lucky-chest-equip-btn"
                onClick={() => {
                  audioEngine.playSfx('equipItem');
                  onEquipNow(reward.item!);
                }}
                className="game-btn rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 px-3 py-3 text-xs font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
              >
                ✨ Надеть сразу!
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/50 bg-amber-400/20 text-amber-300">
              <Gem className="w-9 h-9" />
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                {modeHeading}
              </div>
              <h3 className="font-display text-xl font-black text-white leading-tight">
                Все доступные вещи уже открыты!
              </h3>
              <p
                data-testid="lucky-chest-compensation"
                className="inline-flex items-center gap-1 rounded-xl border border-amber-300/45 bg-amber-400/15 px-3.5 py-1.5 text-sm font-black text-amber-200 tabular-nums mt-1"
              >
                Компенсация: +{reward.bonusDiamonds} 💎
              </p>
            </div>
            <button
              type="button"
              data-testid="lucky-chest-claim-diamonds-btn"
              onClick={() => {
                audioEngine.playSfx('diamond');
                onClose();
              }}
              className="game-btn w-full rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-3 text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
            >
              Забрать
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
