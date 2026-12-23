import React, {useRef, useState} from 'react';
import {
  Check,
  Crown,
  Feather,
  Gem,
  Gift,
  KeyRound,
  Lock,
  PackageOpen,
  Palette,
  PawPrint,
  Scissors,
  Shirt,
  Shuffle,
  Smile,
  Sparkles,
  Sun,
  Wand2,
  Zap,
} from 'lucide-react';
import {BG_WARDROBE} from '../../assets/backgrounds';
import {audioEngine} from '../../audio/AudioEngine';
import {pickNextCompliment} from '../../data/compliments';
import {
  BOSS_WINS_FOR_KEY,
  CATEGORY_LABELS,
  CHEST_COST,
  CLASSIC_ARINA_LOOK,
  DAILY_CHEST_LIMIT,
  WARDROBE_CATALOG,
  getCatalogItemsForCategory,
  getItemById,
  rollLuckyChest,
} from '../../data/wardrobeCatalog';
import {getLocalDateKey} from '../../quests/questGenerator';
import {
  STARTER_WARDROBE_GIFT_ITEM_ID,
  getEffectiveFtueStage,
  isArtStudioUnlocked,
  isFtueActive,
} from '../../state/ftue';
import type {AvatarConfig, CatalogItem, ItemCategory, PlayerState} from '../../types/game';
import {ArinaAvatar} from '../avatar/ArinaAvatar';
import {CatalogItemIcon} from './CatalogItemIcon';
import {SnowfallOverlay} from '../../theme/SeasonalDecor';
import type {ActiveSeasonalTheme} from '../../theme/seasons';

export type ChestOpenMode = 'free' | 'key' | 'diamonds';

interface WardrobeScreenProps {
  state: PlayerState;
  seasonalTheme?: ActiveSeasonalTheme;
  onEquipItem: (category: ItemCategory, itemId: string) => void;
  onBuyItem: (item: CatalogItem) => void;
  onOpenChest: (reward: {mode: ChestOpenMode; item?: CatalogItem; bonusDiamonds: number}) => void;
  onClaimStarterGift?: (itemId: string) => void;
  onBackToHub?: () => void;
  onApplyPresetLook?: (partial: Partial<AvatarConfig>) => void;
  onOpenArtStudio?: () => void;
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
  seasonalTheme = 'default',
  onEquipItem,
  onBuyItem,
  onOpenChest,
  onClaimStarterGift,
  onBackToHub,
  onApplyPresetLook,
  onOpenArtStudio,
}) => {
  const effectiveFtue = getEffectiveFtueStage(state);
  const canOpenArtStudio = !isFtueActive(state) && isArtStudioUnlocked(state);
  const starterGiftItem = getItemById(STARTER_WARDROBE_GIFT_ITEM_ID);
  const showStarterGiftModal =
    effectiveFtue === 'wardrobe' && !state.starterWardrobeGiftClaimed && Boolean(starterGiftItem);
  const [activeCategory, setActiveCategory] = useState<ItemCategory>('outfit');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'owned' | 'shop'>('all');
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

  const categoryItems = getCatalogItemsForCategory(activeCategory).filter(
    (item) => !item.seasonalExclusive || state.ownedItems.includes(item.id)
  );
  const items = categoryItems.filter((item) => {
    const owned = state.ownedItems.includes(item.id);
    if (ownershipFilter === 'owned') return owned;
    if (ownershipFilter === 'shop') return !owned;
    return true;
  });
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

  const triggerCelebration = (text: string) => {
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

  const handleTapArina = () => {
    audioEngine.playSfx('pet');
    triggerCelebration(pickNextCompliment());
  };

  const handleRandomOwnedMix = () => {
    if (!onApplyPresetLook) return;
    const ownedSet = new Set(state.ownedItems);
    const mixCats: Array<keyof AvatarConfig> = [
      'outfit',
      'pet',
      'hairStyle',
      'hairColor',
      'headAccessory',
      'backItem',
      'weapon',
      'faceExpr',
    ];
    const partial: Partial<AvatarConfig> = {};
    for (const cat of mixCats) {
      const owned = getCatalogItemsForCategory(cat as ItemCategory).filter((it) =>
        ownedSet.has(it.id)
      );
      if (owned.length === 0) continue;
      const cur = state.avatar[cat];
      const pool = owned.length > 1 ? owned.filter((it) => it.id !== cur) : owned;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) {
        partial[cat] = pick.id;
      }
    }
    audioEngine.playSfx('equipItem');
    onApplyPresetLook(partial);
    const lines = [
      'Вот это микс! Супер-лук готов! 🎲',
      'Ого, как необычно и стильно! ✨',
      'Сюрприз удался — мне так идёт! 🎉',
    ];
    triggerCelebration(lines[Math.floor(Math.random() * lines.length)]);
  };

  const triggerChest = (mode: ChestOpenMode) => {
    if (chestShaking) return;
    if (mode === 'free' && !hasFreeDailyChest) return;
    if (mode === 'key' && luckyKeys <= 0) return;
    if (mode === 'diamonds' && (state.diamonds < CHEST_COST || crystalChestsRemaining <= 0)) return;

    audioEngine.playSfx('chestCrack');
    setChestShaking(true);
    window.setTimeout(() => {
      setChestShaking(false);
      const rolled = rollLuckyChest(state.ownedItems, Math.random, {
        nightsSurvived: state.nightsSurvived,
        mode,
      });
      const reward = {
        mode,
        item: rolled.item,
        bonusDiamonds: rolled.bonusDiamonds,
      };
      audioEngine.playSfx('chestOpen');
      setChestReward(reward);
      onOpenChest(reward);
    }, 450);
  };

  return (
    <div className="relative w-full flex flex-col max-w-6xl mx-auto pb-28 no-scrollbar">
      {BG_WARDROBE && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            src={BG_WARDROBE}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#131032]/56 via-[#17133a]/48 to-[#100d2a]/66" />
        </div>
      )}
      {seasonalTheme === 'new_year' && (
        <SnowfallOverlay intensity="light" className="pointer-events-none fixed inset-0 z-20" />
      )}

      {effectiveFtue === 'wardrobe' && state.starterWardrobeGiftClaimed && onBackToHub && (
        <div
          data-testid="wardrobe-ftue-complete-banner"
          className="relative z-30 mx-3 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-300/60 bg-gradient-to-r from-emerald-950/95 via-indigo-950/95 to-pink-950/90 px-3.5 py-2.5 shadow-xl"
        >
          <div className="min-w-0 flex-1 text-xs font-extrabold text-emerald-100">
            ✨ Отлично! Ободок тебе очень идёт — теперь возвращайся в Лагерь!
          </div>
          <button
            type="button"
            data-testid="wardrobe-ftue-back-hub-btn"
            onClick={() => {
              audioEngine.playSfx('portal');
              onBackToHub();
            }}
            className="game-btn shrink-0 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 px-3.5 py-1.5 text-xs font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 transition"
          >
            В Лагерь →
          </button>
        </div>
      )}

      {/* Mobile Sticky Live Character Preview (stays pinned under top HUD while scrolling) */}
      <div
        data-testid="wardrobe-sticky-preview"
        className="lg:hidden sticky top-[calc(max(env(safe-area-inset-top,0px),12px)+50px)] z-30 border-b border-indigo-400/25 bg-[#19153f]/95 backdrop-blur-md px-3 py-2 shadow-xl"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-testid="wardrobe-avatar-btn"
            onClick={handleTapArina}
            aria-label="Нажми на Арину для комплимента"
            className="game-btn relative shrink-0 flex items-center justify-center rounded-2xl border border-indigo-300/25 bg-gradient-to-b from-[#2c2564] to-[#171436] p-1 active:scale-95 transition cursor-pointer"
          >
            {arinaDancing && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-amber-300 animate-ping opacity-80" />
              </div>
            )}
            <div className={arinaDancing ? 'animate-arina-joy' : ''}>
              <ArinaAvatar avatar={state.avatar} className="w-22 h-24" showPet />
            </div>
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-display font-black text-white truncate">
                {state.name} · Стиль
              </span>
              <span className="shrink-0 tabular-nums font-bold text-indigo-200/90 text-[11px]">
                {state.ownedItems.length}/{WARDROBE_CATALOG.length}
              </span>
            </div>

            {compliment ? (
              <div
                key={compliment.id}
                data-testid="wardrobe-compliment-bubble"
                className="rounded-xl border border-pink-300/45 bg-gradient-to-r from-pink-500/25 to-amber-400/20 px-2.5 py-1 text-[11px] font-extrabold text-amber-100 leading-snug line-clamp-2"
              >
                ✨ {compliment.text}
              </div>
            ) : (
              <div className="text-[11px] leading-snug text-indigo-200 truncate">
                <span className="text-white font-bold">{equippedOutfit?.name}</span>
                <span aria-hidden="true"> · </span>
                <span className="text-amber-300 font-bold">{equippedPet?.name}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-1 pt-0.5">
              {equippedPet?.petBonus && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/15 border border-amber-400/30 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 max-w-full">
                  <PawPrint className="w-3 h-3 text-amber-200 shrink-0" />
                  <span className="truncate">{equippedPet.petBonus}</span>
                </span>
              )}
              {equippedWeapon?.weaponBonus && (
                <span
                  data-testid="wardrobe-weapon-perk-mobile"
                  className="rounded-lg bg-sky-400/15 border border-sky-400/30 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 truncate max-w-full"
                >
                  ⚔️ {equippedWeapon.name}
                </span>
              )}
            </div>

            {(onApplyPresetLook || (onOpenArtStudio && canOpenArtStudio)) && (
              <div className="pt-0.5 flex flex-wrap gap-1.5">
                {onApplyPresetLook && (
                  <>
                    <button
                      type="button"
                      data-testid="wardrobe-classic-arina-btn"
                      onClick={() => {
                        audioEngine.playSfx('equipItem');
                        onApplyPresetLook(CLASSIC_ARINA_LOOK);
                        triggerCelebration('Мой классический образ надет!');
                      }}
                      className="game-btn inline-flex items-center gap-1 rounded-xl border border-amber-300/40 bg-amber-400/15 px-2.5 py-1 text-[10.5px] font-extrabold text-amber-200 hover:bg-amber-400/25 transition"
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>Классика</span>
                    </button>
                    <button
                      type="button"
                      data-testid="wardrobe-random-mix-btn"
                      onClick={handleRandomOwnedMix}
                      className="game-btn inline-flex items-center gap-1 rounded-xl border border-sky-300/45 bg-sky-400/15 px-2.5 py-1 text-[10.5px] font-extrabold text-sky-100 hover:bg-sky-400/25 transition"
                    >
                      <Shuffle className="w-3 h-3 shrink-0" />
                      <span>🎲 Микс</span>
                    </button>
                  </>
                )}
                {onOpenArtStudio && canOpenArtStudio && (
                  <button
                    type="button"
                    data-testid="wardrobe-art-studio-btn"
                    onClick={() => {
                      audioEngine.playSfx('pageFlip');
                      onOpenArtStudio();
                    }}
                    className="game-btn inline-flex items-center gap-1 rounded-xl border border-pink-300/50 bg-gradient-to-r from-pink-500/25 to-violet-500/25 px-2.5 py-1 text-[10.5px] font-extrabold text-pink-100 hover:brightness-110 transition"
                  >
                    <span>🎨</span>
                    <span>Мастерская</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full flex flex-col lg:grid lg:grid-cols-12 gap-4 px-3 py-3">
        {/* Left column: Desktop Character Stage + Dual Lucky Chest */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="hidden lg:flex relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-b from-[#251f58] to-[#171436] p-4 flex-col items-center shadow-xl">
            {BG_WARDROBE && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <img
                  src={BG_WARDROBE}
                  alt=""
                  className="h-full w-full object-cover object-center opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#1a1440]/32 via-transparent to-[#141030]/55" />
              </div>
            )}
            <div className="relative z-10 w-full flex items-center justify-between text-xs text-indigo-200 mb-1">
              <span className="font-bold text-white">{state.name} · Домик Стиля</span>
              <span className="tabular-nums text-indigo-200">
                {state.ownedItems.length} / {WARDROBE_CATALOG.length} вещей
              </span>
            </div>

            {compliment && (
              <div
                key={compliment.id}
                data-testid="wardrobe-compliment-bubble-desktop"
                className="mt-1 mb-1 max-w-xs rounded-2xl border border-pink-300/45 bg-gradient-to-r from-pink-500/25 to-amber-400/20 px-3.5 py-2 text-center text-xs font-extrabold text-amber-100 shadow-lg"
              >
                ✨ {compliment.text}
              </div>
            )}

            <button
              type="button"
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
                <div className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400/10 border border-amber-400/30 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 text-center">
                  <PawPrint className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                  <span>{equippedPet.petBonus}</span>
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

            <div className="mt-2.5 flex flex-wrap justify-center gap-2">
              {onApplyPresetLook && (
                <>
                  <button
                    type="button"
                    data-testid="wardrobe-classic-arina-btn-desktop"
                    onClick={() => {
                      audioEngine.playSfx('equipItem');
                      onApplyPresetLook(CLASSIC_ARINA_LOOK);
                      triggerCelebration('Мой классический образ надет!');
                    }}
                    className="game-btn inline-flex items-center gap-1.5 rounded-2xl border border-amber-300/45 bg-amber-400/15 px-3.5 py-1.5 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Мой образ (Классика)</span>
                  </button>
                  <button
                    type="button"
                    data-testid="wardrobe-random-mix-btn-desktop"
                    onClick={handleRandomOwnedMix}
                    className="game-btn inline-flex items-center gap-1.5 rounded-2xl border border-sky-300/45 bg-sky-400/15 px-3.5 py-1.5 text-xs font-extrabold text-sky-100 hover:bg-sky-400/25 transition"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>🎲 Микс образа</span>
                  </button>
                </>
              )}
              {onOpenArtStudio && canOpenArtStudio && (
                <button
                  type="button"
                  data-testid="wardrobe-art-studio-btn-desktop"
                  onClick={() => {
                    audioEngine.playSfx('pageFlip');
                    onOpenArtStudio();
                  }}
                  className="game-btn inline-flex items-center gap-1.5 rounded-2xl border border-pink-300/55 bg-gradient-to-r from-pink-500/30 to-violet-500/30 px-3.5 py-1.5 text-xs font-extrabold text-pink-100 hover:brightness-110 transition"
                >
                  <span>🎨</span>
                  <span>Мастерская</span>
                </button>
              )}
            </div>
          </div>

          {/* Sleek Slim Lucky Chest Strip (~52px) */}
        <div
          data-testid="lucky-chest-card"
          className="flex items-center justify-between gap-2.5 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-[#2c214b] to-[#1f1c45] px-3 py-2 shadow-md"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 ${
                chestShaking ? 'animate-chest-shake' : ''
              }`}
            >
              <PackageOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-xs font-extrabold text-white leading-tight truncate">
                Сундук Удачи
              </div>
              <div
                data-testid="boss-key-counter"
                className="flex items-center gap-1.5 text-[10.5px] font-bold text-indigo-200 leading-tight mt-0.5 tabular-nums whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-0.5 text-amber-200">
                  <KeyRound className="w-3 h-3 shrink-0" />
                  {bossWinsTowardKey}/{BOSS_WINS_FOR_KEY}
                  {luckyKeys > 0 ? ` (+${luckyKeys})` : ''}
                </span>
                <span className="opacity-45">·</span>
                <span>
                  {hasFreeDailyChest
                    ? '1 бесплатно!'
                    : `💎 ${crystalChestsRemaining}/${DAILY_CHEST_LIMIT}`}
                </span>
              </div>
            </div>
          </div>

          {hasFreeDailyChest ? (
            <button
              type="button"
              data-testid="chest-free-btn"
              onClick={() => triggerChest('free')}
              disabled={chestShaking}
              className="game-btn shrink-0 flex items-center gap-1 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 px-3 py-2 text-[11px] font-black text-slate-950 shadow hover:brightness-105 active:scale-95 transition whitespace-nowrap"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Бесплатно!</span>
            </button>
          ) : luckyKeys > 0 ? (
            <button
              type="button"
              data-testid="chest-key-btn"
              onClick={() => triggerChest('key')}
              disabled={chestShaking}
              className="game-btn shrink-0 flex items-center gap-1 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 px-3 py-2 text-[11px] font-black text-slate-950 shadow hover:brightness-105 active:scale-95 transition whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Ключ ({luckyKeys})</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="chest-diamond-btn"
              onClick={() => triggerChest('diamonds')}
              disabled={state.diamonds < CHEST_COST || chestShaking || crystalChestsRemaining <= 0}
              className="game-btn shrink-0 flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-2 text-[11px] font-black text-slate-950 hover:bg-amber-300 disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 transition whitespace-nowrap"
            >
              <span>{crystalChestsRemaining > 0 ? 'Открыть' : 'Завтра'}</span>
              {crystalChestsRemaining > 0 && (
                <>
                  <Gem className="w-3 h-3" />
                  <span className="tabular-nums">{CHEST_COST}</span>
                </>
              )}
            </button>
          )}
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

        {/* Ownership filter pills */}
        <div
          data-testid="wardrobe-ownership-filter"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              {id: 'all', label: `Все (${categoryItems.length})`},
              {id: 'owned', label: `Мои (${categoryItems.filter((it) => state.ownedItems.includes(it.id)).length})`},
              {id: 'shop', label: `Магазин (${categoryItems.filter((it) => !state.ownedItems.includes(it.id)).length})`},
            ] as const
          ).map((f) => {
            const active = ownershipFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                data-testid={`wardrobe-filter-${f.id}`}
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setOwnershipFilter(f.id);
                }}
                className={`game-btn rounded-xl px-3 py-1 text-[11px] font-extrabold transition ${
                  active
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'bg-indigo-950/80 text-indigo-200 border border-white/10 hover:bg-indigo-900'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-indigo-400/20 bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
            {ownershipFilter === 'shop'
              ? 'В этой категории уже всё куплено! Ты супер-стиляга! 👑'
              : 'В этой категории пока нет твоих вещей.'}
          </div>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {items.map((item) => {
            const isOwned = state.ownedItems.includes(item.id);
            const isEquipped = equippedId === item.id;
            const isQuestLocked = !isOwned && Boolean(item.unlockHint);
            const canAfford = !isQuestLocked && state.diamonds >= item.price;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (isOwned) {
                    audioEngine.playSfx('equipItem');
                    onEquipItem(item.category, item.id);
                  } else if (isQuestLocked) {
                    audioEngine.playSfx('miss');
                  } else if (canAfford) {
                    audioEngine.playSfx('victory');
                    onBuyItem(item);
                    const cheers = [
                      'Ура! Мне так идёт! ✨',
                      'Вот это стиль! 🔥',
                      'Вау, какая обновка! 💖',
                      'Супер-лук готов! 🌟',
                    ];
                    triggerCelebration(cheers[Math.floor(Math.random() * cheers.length)]);
                  } else {
                    audioEngine.playSfx('miss');
                  }
                }}
                className={`game-btn flex flex-col items-start justify-between rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                  isEquipped
                    ? 'border-amber-400 bg-indigo-900/90 shadow-[0_0_14px_rgba(251,191,36,0.25)]'
                    : isOwned
                    ? 'border-indigo-400/25 bg-indigo-950/75 hover:border-indigo-300/50'
                    : isQuestLocked
                    ? 'border-purple-400/30 bg-[#171538]/85 opacity-95'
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
                  ) : isQuestLocked ? (
                    <span className="flex items-center gap-1 rounded-lg border border-purple-300/30 bg-purple-500/20 px-2 py-0.5 text-[11px] font-extrabold text-purple-200">
                      <Lock className="w-3 h-3" /> Закрыто
                    </span>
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
                  <div className="flex items-center justify-between gap-1">
                    <div className={`text-[11px] font-bold ${RARITY_STYLES[item.rarity]}`}>
                      {RARITY_LABELS[item.rarity]}
                    </div>
                    {(item.petBonus || item.weaponBonus) && (
                      <span
                        data-testid={`wardrobe-perk-badge-${item.id}`}
                        title={item.petBonus || item.weaponBonus}
                        className="inline-flex items-center gap-0.5 rounded-md border border-amber-300/45 bg-amber-400/20 px-1.5 py-0.5 text-[9.5px] font-black text-amber-200"
                      >
                        <Zap className="w-2.5 h-2.5" />
                        <span>Бонус</span>
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-extrabold text-white leading-snug mt-0.5">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-indigo-200/80 mt-0.5 line-clamp-2">
                    {isQuestLocked
                      ? item.unlockHint
                      : item.petBonus || item.weaponBonus || item.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        )}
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

      {/* FTUE Starter Wardrobe Gift Modal (Cat Ears Headband) */}
      {showStarterGiftModal && starterGiftItem && (
        <div
          data-testid="wardrobe-starter-gift-modal"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Подарок в Домике Стиля"
        >
          <div className="relative overflow-hidden w-full max-w-sm rounded-3xl border-2 border-pink-300/70 bg-gradient-to-b from-[#331b5c] via-[#211546] to-[#151133] p-6 text-center shadow-[0_0_40px_rgba(244,114,182,0.35)] space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-500/20 border border-pink-300/40 text-3xl">
              🎁
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-pink-200">
                Подарок для стиляги!
              </div>
              <h3 className="font-display text-2xl font-black text-white">
                {starterGiftItem.name}
              </h3>
              <p className="text-xs font-bold text-indigo-100/95 leading-relaxed">
                Подарок для стиляги! Примерь этот милый ободок бесплатно — а остальные наряды откроются за алмазы из походов!
              </p>
            </div>
            <div className="mx-auto flex justify-center py-1">
              <div className="rounded-3xl border border-amber-300/45 bg-indigo-950/75 p-3 shadow-inner">
                <CatalogItemIcon item={starterGiftItem} className="w-24 h-24" />
              </div>
            </div>
            <button
              type="button"
              data-testid="claim-starter-wardrobe-gift-btn"
              onClick={() => {
                audioEngine.playSfx('victory');
                setActiveCategory(starterGiftItem.category);
                onClaimStarterGift?.(starterGiftItem.id);
              }}
              className="game-btn w-full rounded-2xl bg-gradient-to-r from-pink-400 via-amber-300 to-yellow-300 py-3.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
            >
              Примерить! ✨
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
