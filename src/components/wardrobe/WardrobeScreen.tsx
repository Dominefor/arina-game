import React, {useRef, useState} from 'react';
import {
  Check,
  Crown,
  Feather,
  Gem,
  Gift,
  KeyRound,
  PackageOpen,
  Palette,
  PawPrint,
  Scissors,
  Shirt,
  Smile,
  Sparkles,
  Sun,
  Wand2,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {pickNextCompliment} from '../../data/compliments';
import {
  BOSS_WINS_FOR_KEY,
  CATEGORY_LABELS,
  CHEST_COST,
  DAILY_CHEST_LIMIT,
  WARDROBE_CATALOG,
  getCatalogItemsForCategory,
  getItemById,
  rollLuckyChest,
} from '../../data/wardrobeCatalog';
import {getLocalDateKey} from '../../quests/questGenerator';
import type {AvatarConfig, CatalogItem, ItemCategory, PlayerState} from '../../types/game';
import {ArinaAvatar} from '../avatar/ArinaAvatar';
import {CatalogItemIcon} from './CatalogItemIcon';

export type ChestOpenMode = 'free' | 'key' | 'diamonds';

interface WardrobeScreenProps {
  state: PlayerState;
  onEquipItem: (category: ItemCategory, itemId: string) => void;
  onBuyItem: (item: CatalogItem) => void;
  onOpenChest: (reward: {mode: ChestOpenMode; item?: CatalogItem; bonusDiamonds: number}) => void;
}

const ORDERED_CATEGORIES: ItemCategory[] = [
  'outfit',
  'pet',
  'hairStyle',
  'hairColor',
  'headAccessory',
  'backItem',
  'weapon',
  'faceExpr',
  'skinTone',
];

const CATEGORY_ICONS: Record<ItemCategory, React.ComponentType<{className?: string}>> = {
  outfit: Shirt,
  pet: PawPrint,
  hairStyle: Scissors,
  hairColor: Palette,
  headAccessory: Crown,
  backItem: Feather,
  weapon: Wand2,
  faceExpr: Smile,
  skinTone: Sun,
};

const RARITY_STYLES: Record<string, string> = {
  common: 'text-slate-300',
  rare: 'text-sky-300',
  epic: 'text-fuchsia-300',
  legendary: 'text-amber-300',
};

const RARITY_LABELS: Record<string, string> = {
  common: 'Базовый',
  rare: 'Редкий',
  epic: 'Эпик',
  legendary: 'Легенда',
};

export const WardrobeScreen: React.FC<WardrobeScreenProps> = ({
  state,
  onEquipItem,
  onBuyItem,
  onOpenChest,
}) => {
  const [activeCategory, setActiveCategory] = useState<ItemCategory>('outfit');
  const [chestShaking, setChestShaking] = useState(false);
  const [chestReward, setChestReward] = useState<{
    mode: ChestOpenMode;
    item?: CatalogItem;
    bonusDiamonds: number;
  } | null>(null);
  const [compliment, setCompliment] = useState<{id: number; text: string} | null>(null);
  const [arinaDancing, setArinaDancing] = useState(false);
  const complimentTimerRef = useRef<number | null>(null);
  const danceTimerRef = useRef<number | null>(null);

  const items = getCatalogItemsForCategory(activeCategory);
  const equippedId = state.avatar[activeCategory as keyof AvatarConfig];
  const equippedOutfit = getItemById(state.avatar.outfit);
  const equippedPet = getItemById(state.avatar.pet);
  const equippedWeapon = getItemById(state.avatar.weapon);

  const todayKey = getLocalDateKey();
  const hasFreeDailyChest = state.quests.freeChestLastDate !== todayKey;
  const luckyKeys = state.quests.luckyKeys ?? 0;
  const bossWinsTowardKey = state.quests.bossWinsTowardKey ?? 0;
  const chestOpensToday = state.quests.chestLastDate === todayKey ? state.quests.chestOpensToday || 0 : 0;
  const crystalChestsRemaining = Math.max(0, DAILY_CHEST_LIMIT - chestOpensToday);

  const handleTapArina = () => {
    audioEngine.playSfx('pet');
    const text = pickNextCompliment();
    const next = {id: Date.now(), text};
    setCompliment(next);
    setArinaDancing(false);
    window.requestAnimationFrame(() => {
      setArinaDancing(true);
    });

    if (complimentTimerRef.current) {
      window.clearTimeout(complimentTimerRef.current);
    }
    if (danceTimerRef.current) {
      window.clearTimeout(danceTimerRef.current);
    }
    danceTimerRef.current = window.setTimeout(() => {
      setArinaDancing(false);
    }, 760);
    complimentTimerRef.current = window.setTimeout(() => {
      setCompliment((cur) => (cur?.id === next.id ? null : cur));
    }, 4500);
  };

  const triggerChest = (mode: ChestOpenMode) => {
    if (chestShaking) return;
    if (mode === 'free' && !hasFreeDailyChest) return;
    if (mode === 'key' && luckyKeys <= 0) return;
    if (mode === 'diamonds' && (state.diamonds < CHEST_COST || crystalChestsRemaining <= 0)) return;

    audioEngine.playSfx('chest');
    setChestShaking(true);
    window.setTimeout(() => {
      setChestShaking(false);
      const rolled = rollLuckyChest(state.ownedItems);
      const reward = {
        mode,
        item: rolled.item,
        bonusDiamonds: rolled.bonusDiamonds,
      };
      setChestReward(reward);
      onOpenChest(reward);
    }, 450);
  };

  return (
    <div className="w-full flex flex-col lg:grid lg:grid-cols-12 gap-4 px-3 py-3 pb-28 max-w-6xl mx-auto no-scrollbar">
      {/* Left column: Character Stage + Dual Lucky Chest */}
      <div className="lg:col-span-5 flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-b from-[#251f58] to-[#171436] p-4 flex flex-col items-center shadow-xl">
          <div className="w-full flex items-center justify-between text-xs text-indigo-200 mb-1">
            <span className="font-bold text-white">{state.name} · Домик Стиля</span>
            <span className="tabular-nums text-indigo-200">
              {state.ownedItems.length} / {WARDROBE_CATALOG.length} вещей
            </span>
          </div>

          {compliment && (
            <div
              key={compliment.id}
              data-testid="wardrobe-compliment-bubble"
              className="mt-1 mb-1 max-w-xs rounded-2xl border border-pink-300/45 bg-gradient-to-r from-pink-500/25 to-amber-400/20 px-3.5 py-2 text-center text-xs font-extrabold text-amber-100 shadow-lg"
            >
              ✨ {compliment.text}
            </div>
          )}

          <button
            type="button"
            data-testid="wardrobe-avatar-btn"
            onClick={handleTapArina}
            aria-label="Нажми на Арину для комплимента"
            className="game-btn relative my-1 flex flex-col items-center justify-center rounded-3xl px-5 py-1 hover:bg-white/5 active:scale-95 transition cursor-pointer"
          >
            {arinaDancing && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-amber-300 animate-ping opacity-80" />
              </div>
            )}
            <div className={arinaDancing ? 'animate-arina-joy' : ''}>
              <ArinaAvatar avatar={state.avatar} className="w-40 h-44" showPet />
            </div>
            <span className="mt-0.5 text-[10px] font-bold text-indigo-300/85">
              Тапни по Арине ✨
            </span>
          </button>

          <div className="mt-1 text-center text-xs text-indigo-200">
            <span>{equippedOutfit?.name}</span>
            <span aria-hidden="true"> · </span>
            <span className="text-amber-300 font-bold">{equippedPet?.name}</span>
          </div>

          <div className="mt-2 w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
            {equippedPet?.petBonus && (
              <div className="rounded-xl bg-amber-400/10 border border-amber-400/30 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 text-center">
                🐾 {equippedPet.petBonus}
              </div>
            )}
            {equippedWeapon?.weaponBonus && (
              <div
                data-testid="wardrobe-weapon-perk"
                className="rounded-xl bg-sky-400/10 border border-sky-400/30 px-2.5 py-1.5 text-[11px] font-bold text-sky-200 text-center"
              >
                ⚔️ {equippedWeapon.name}: {equippedWeapon.weaponBonus}
              </div>
            )}
          </div>
        </div>

        {/* Dual Lucky Chest Card: Free Daily + 3 Boss Wins Key + Crystal Roll */}
        <div
          data-testid="lucky-chest-card"
          className="rounded-3xl border border-amber-400/30 bg-gradient-to-r from-[#2c214b] to-[#1f1c45] p-4 space-y-3 shadow-lg"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 ${
                  chestShaking ? 'animate-chest-shake' : ''
                }`}
              >
                <PackageOpen className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-extrabold text-white">
                  Сундук Удачи
                </div>
                <div className="text-xs text-indigo-200">
                  {hasFreeDailyChest
                    ? 'Сегодня ждёт 1 бесплатный сундук!'
                    : luckyKeys > 0
                    ? `Есть ключей за боссов: ${luckyKeys} шт.`
                    : `За алмазы сегодня: ${crystalChestsRemaining} из ${DAILY_CHEST_LIMIT}`}
                </div>
              </div>
            </div>

            {hasFreeDailyChest ? (
              <button
                type="button"
                data-testid="chest-free-btn"
                onClick={() => triggerChest('free')}
                disabled={chestShaking}
                className="game-btn shrink-0 flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 px-3.5 py-2.5 text-xs font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 transition"
              >
                <Gift className="w-4 h-4" />
                <span>Бесплатно!</span>
              </button>
            ) : luckyKeys > 0 ? (
              <button
                type="button"
                data-testid="chest-key-btn"
                onClick={() => triggerChest('key')}
                disabled={chestShaking}
                className="game-btn shrink-0 flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 px-3.5 py-2.5 text-xs font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 transition"
              >
                <KeyRound className="w-4 h-4" />
                <span>Ключом ({luckyKeys})</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="chest-diamond-btn"
                onClick={() => triggerChest('diamonds')}
                disabled={state.diamonds < CHEST_COST || chestShaking || crystalChestsRemaining <= 0}
                className="game-btn shrink-0 flex items-center gap-1.5 rounded-2xl bg-amber-400 px-3.5 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 transition"
              >
                <span>{crystalChestsRemaining > 0 ? 'Открыть' : 'Завтра'}</span>
                {crystalChestsRemaining > 0 && (
                  <>
                    <Gem className="w-3.5 h-3.5" />
                    <span className="tabular-nums">{CHEST_COST}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Boss Key Progress Bar */}
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-indigo-950/75 border border-amber-400/20 px-3 py-2 text-[11px]">
            <div className="flex items-center gap-1.5 font-extrabold text-amber-200">
              <KeyRound className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span data-testid="boss-key-counter">
                Ключ за боссов: {bossWinsTowardKey} / {BOSS_WINS_FOR_KEY}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`h-2.5 w-5 rounded-full transition ${
                    i < bossWinsTowardKey
                      ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
              {luckyKeys > 0 && (
                <span className="ml-1.5 rounded-lg bg-amber-400/20 px-1.5 py-0.5 font-black text-amber-300 tabular-nums">
                  +{luckyKeys} 🗝
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right column: Wrapped 2-Row Category Tabs + Ascending Price Item Cards */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        <div
          data-testid="wardrobe-category-tabs"
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Категории одежды"
        >
          {ORDERED_CATEGORIES.map((cat) => {
            const active = cat === activeCategory;
            const Icon = CATEGORY_ICONS[cat];
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setActiveCategory(cat);
                }}
                className={`game-btn inline-flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-extrabold transition whitespace-nowrap ${
                  active
                    ? 'bg-pink-500 text-white shadow-md'
                    : 'bg-indigo-950/85 text-indigo-200 hover:bg-indigo-900 border border-indigo-400/15'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{CATEGORY_LABELS[cat]}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {items.map((item) => {
            const isOwned = state.ownedItems.includes(item.id);
            const isEquipped = equippedId === item.id;
            const canAfford = state.diamonds >= item.price;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (isOwned) {
                    audioEngine.playSfx('tap');
                    onEquipItem(item.category, item.id);
                  } else if (canAfford) {
                    audioEngine.playSfx('diamond');
                    onBuyItem(item);
                  } else {
                    audioEngine.playSfx('miss');
                  }
                }}
                className={`game-btn flex flex-col items-start justify-between rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                  isEquipped
                    ? 'border-amber-400 bg-indigo-900/90 shadow-[0_0_14px_rgba(251,191,36,0.25)]'
                    : isOwned
                    ? 'border-indigo-400/25 bg-indigo-950/75 hover:border-indigo-300/50'
                    : 'border-indigo-400/15 bg-[#171538]/90 hover:border-pink-400/40'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-2 mb-2">
                  <CatalogItemIcon item={item} className="w-11 h-11 shrink-0" />

                  {isEquipped ? (
                    <span className="flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2 py-0.5 text-[11px] font-extrabold text-emerald-300">
                      <Check className="w-3 h-3" /> Надет
                    </span>
                  ) : isOwned ? (
                    <span className="text-[11px] font-bold text-indigo-300">В шкафу</span>
                  ) : (
                    <span
                      className={`flex items-center gap-1 text-xs font-black tabular-nums ${
                        canAfford ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      <Gem className="w-3.5 h-3.5" />
                      {item.price}
                    </span>
                  )}
                </div>

                <div className="w-full">
                  <div className={`text-[11px] font-bold ${RARITY_STYLES[item.rarity]}`}>
                    {RARITY_LABELS[item.rarity]}
                  </div>
                  <div className="text-sm font-extrabold text-white leading-snug mt-0.5">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-indigo-200/80 mt-0.5 line-clamp-2">
                    {item.petBonus || item.weaponBonus || item.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lucky Chest Modal */}
      {chestReward && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Награда из Сундука Удачи"
        >
          <div className="w-full max-w-sm rounded-3xl border border-amber-400/50 bg-[#1d1847] p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
              <Sparkles className="w-9 h-9" />
            </div>
            <h3 className="font-display text-xl font-black text-amber-300">
              {chestReward.mode === 'free'
                ? 'Бесплатный сундук дня!'
                : chestReward.mode === 'key'
                ? 'Бонусный сундук за боссов!'
                : 'Сундук открыт!'}
            </h3>
            {chestReward.item ? (
              <>
                <p className="mt-2 text-base font-extrabold text-white">
                  {chestReward.item.name}
                </p>
                <p className="mt-1 text-xs text-indigo-200">
                  {chestReward.item.petBonus ||
                    chestReward.item.weaponBonus ||
                    chestReward.item.description}
                </p>
                <div className="mx-auto mt-4 flex justify-center">
                  <CatalogItemIcon item={chestReward.item} className="w-20 h-20" />
                </div>
              </>
            ) : (
              <p className="mt-2 text-base font-extrabold text-white">
                Все вещи уже открыты! Держи +{chestReward.bonusDiamonds} алмазов!
              </p>
            )}
            <button
              type="button"
              onClick={() => setChestReward(null)}
              className="game-btn mt-5 w-full rounded-2xl bg-amber-400 py-3 font-black text-slate-950 hover:bg-amber-300 active:scale-95 transition"
            >
              Ура, забрать!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
