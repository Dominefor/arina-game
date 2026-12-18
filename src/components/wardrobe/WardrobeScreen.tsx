import React, {useRef, useState} from 'react';
import {Check, Gem, PackageOpen, Sparkles} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {pickNextCompliment} from '../../data/compliments';
import {
  CATEGORY_LABELS,
  CHEST_COST,
  DAILY_CHEST_LIMIT,
  WARDROBE_CATALOG,
  getItemById,
  rollLuckyChest,
} from '../../data/wardrobeCatalog';
import type {AvatarConfig, CatalogItem, ItemCategory, PlayerState} from '../../types/game';
import {ArinaAvatar} from '../avatar/ArinaAvatar';
import {CatalogItemIcon} from './CatalogItemIcon';

interface WardrobeScreenProps {
  state: PlayerState;
  onEquipItem: (category: ItemCategory, itemId: string) => void;
  onBuyItem: (item: CatalogItem) => void;
  onOpenChest: (reward: {item?: CatalogItem; bonusDiamonds: number}) => void;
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
    item?: CatalogItem;
    bonusDiamonds: number;
  } | null>(null);
  const [compliment, setCompliment] = useState<{id: number; text: string} | null>(null);
  const complimentTimerRef = useRef<number | null>(null);

  const items = WARDROBE_CATALOG.filter((i) => i.category === activeCategory);
  const equippedId = state.avatar[activeCategory as keyof AvatarConfig];
  const equippedOutfit = getItemById(state.avatar.outfit);
  const equippedPet = getItemById(state.avatar.pet);

  const chestOpensToday = state.quests.chestOpensToday || 0;
  const chestsRemaining = Math.max(0, DAILY_CHEST_LIMIT - chestOpensToday);

  const handleTapArina = () => {
    audioEngine.playSfx('pet');
    const text = pickNextCompliment();
    const next = {id: Date.now(), text};
    setCompliment(next);
    if (complimentTimerRef.current) {
      window.clearTimeout(complimentTimerRef.current);
    }
    complimentTimerRef.current = window.setTimeout(() => {
      setCompliment((cur) => (cur?.id === next.id ? null : cur));
    }, 4500);
  };

  const handleChestClick = () => {
    if (state.diamonds < CHEST_COST || chestShaking || chestsRemaining <= 0) return;
    audioEngine.playSfx('chest');
    setChestShaking(true);
    window.setTimeout(() => {
      setChestShaking(false);
      const reward = rollLuckyChest(state.ownedItems);
      setChestReward(reward);
      onOpenChest(reward);
    }, 450);
  };

  return (
    <div className="w-full flex flex-col lg:grid lg:grid-cols-12 gap-4 px-3 py-3 pb-24 max-w-6xl mx-auto">
      {/* Left column: Character Stage + Lucky Chest */}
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
              className="mt-1 mb-1 max-w-xs rounded-2xl border border-pink-300/45 bg-gradient-to-r from-pink-500/25 to-amber-400/20 px-3.5 py-2 text-center text-xs font-extrabold text-amber-100 shadow-lg animate-fade-in"
            >
              ✨ {compliment.text}
            </div>
          )}

          <button
            type="button"
            data-testid="wardrobe-avatar-btn"
            onClick={handleTapArina}
            aria-label="Нажми на Арину для комплимента"
            className="game-btn my-1 flex flex-col items-center justify-center rounded-3xl px-4 py-1 hover:bg-white/5 active:scale-95 transition cursor-pointer"
          >
            <ArinaAvatar avatar={state.avatar} className="w-40 h-44" showPet />
            <span className="mt-0.5 text-[10px] font-bold text-indigo-300/80">
              Тапни по Арине ✨
            </span>
          </button>

          <div className="mt-1 text-center text-xs text-indigo-200">
            <span>{equippedOutfit?.name}</span>
            <span aria-hidden="true"> · </span>
            <span className="text-amber-300 font-bold">{equippedPet?.name}</span>
          </div>

          {equippedPet?.petBonus && (
            <div className="mt-2 rounded-xl bg-amber-400/10 border border-amber-400/30 px-3 py-1.5 text-[11px] font-bold text-amber-200 text-center">
              Бонус питомца: {equippedPet.petBonus}
            </div>
          )}
        </div>

        {/* Limited Daily Lucky Chest Card */}
        <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-r from-[#2c214b] to-[#1f1c45] p-4 flex items-center justify-between gap-3 shadow-lg">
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
                {chestsRemaining > 0
                  ? `Осталось сегодня: ${chestsRemaining} из ${DAILY_CHEST_LIMIT}`
                  : 'На сегодня лимит исчерпан — приходи завтра!'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleChestClick}
            disabled={state.diamonds < CHEST_COST || chestShaking || chestsRemaining <= 0}
            className="game-btn shrink-0 flex items-center gap-1.5 rounded-2xl bg-amber-400 px-3.5 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 transition"
          >
            <span>{chestsRemaining > 0 ? 'Открыть' : 'Завтра'}</span>
            {chestsRemaining > 0 && (
              <>
                <Gem className="w-3.5 h-3.5" />
                <span className="tabular-nums">{CHEST_COST}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right column: Category tabs + Item cards */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        <div
          className="flex gap-1.5 overflow-x-auto sm:flex-wrap pb-1 no-scrollbar"
          role="tablist"
          aria-label="Категории одежды"
        >
          {ORDERED_CATEGORIES.map((cat) => {
            const active = cat === activeCategory;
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
                className={`game-btn shrink-0 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                  active
                    ? 'bg-pink-500 text-white shadow-md'
                    : 'bg-indigo-950/80 text-indigo-200 hover:bg-indigo-900'
                }`}
              >
                {CATEGORY_LABELS[cat]}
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
                    {item.petBonus ? item.petBonus : item.description}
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
              Сундук открыт!
            </h3>
            {chestReward.item ? (
              <>
                <p className="mt-2 text-base font-extrabold text-white">
                  {chestReward.item.name}
                </p>
                <p className="mt-1 text-xs text-indigo-200">
                  {chestReward.item.petBonus || chestReward.item.description}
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
