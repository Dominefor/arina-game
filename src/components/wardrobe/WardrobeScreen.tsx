import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  Crown,
  Feather,
  Gem,
  Lock,
  Palette,
  PawPrint,
  RotateCcw,
  Scissors,
  Shirt,
  Smile,
  Sparkles,
  Sun,
  Wand2,
} from 'lucide-react';
import {BG_WARDROBE} from '../../assets/backgrounds';
import {audioEngine} from '../../audio/AudioEngine';
import {pickNextCompliment} from '../../data/compliments';
import {
  CATEGORY_LABELS,
  CLASSIC_ARINA_LOOK,
  WARDROBE_CATALOG,
  getCatalogItemsForCategory,
  getItemById,
} from '../../data/wardrobeCatalog';
import {
  STARTER_WARDROBE_GIFT_ITEM_ID,
  getEffectiveFtueStage,
} from '../../state/ftue';
import type {AvatarConfig, CatalogItem, ItemCategory, PlayerState} from '../../types/game';
import {ArinaAvatar} from '../avatar/ArinaAvatar';
import {CatalogItemIcon} from './CatalogItemIcon';
import {SnowfallOverlay} from '../../theme/SeasonalDecor';
import type {ActiveSeasonalTheme} from '../../theme/seasons';
import {
  applyPreviewItem,
  getPreviewUnownedSummary,
  resetUnownedFromPreview,
} from './wardrobePreviewLogic';

interface WardrobeScreenProps {
  state: PlayerState;
  seasonalTheme?: ActiveSeasonalTheme;
  onEquipItem: (category: ItemCategory, itemId: string) => void;
  onBuyItem: (item: CatalogItem) => void;
  onBuyItems?: (items: CatalogItem[]) => void;
  onClaimStarterGift?: (itemId: string) => void;
  onBackToHub?: () => void;
  onApplyPresetLook?: (partial: Partial<AvatarConfig>) => void;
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

const BUY_CHEERS = [
  'Ура! Мне так идёт! ✨',
  'Вот это стиль! 🔥',
  'Вау, какая обновка! 💖',
  'Супер-лук готов! 🌟',
];

export const WardrobeScreen: React.FC<WardrobeScreenProps> = ({
  state,
  seasonalTheme = 'default',
  onEquipItem,
  onBuyItem,
  onBuyItems,
  onClaimStarterGift,
  onBackToHub,
  onApplyPresetLook,
}) => {
  const effectiveFtue = getEffectiveFtueStage(state);
  const starterGiftItem = getItemById(STARTER_WARDROBE_GIFT_ITEM_ID);
  const showStarterGiftModal =
    effectiveFtue === 'wardrobe' && !state.starterWardrobeGiftClaimed && Boolean(starterGiftItem);
  const [activeCategory, setActiveCategory] = useState<ItemCategory>('outfit');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'owned' | 'shop'>('all');
  const [compliment, setCompliment] = useState<{id: number; text: string} | null>(null);
  const [arinaDancing, setArinaDancing] = useState(false);
  const [avatarView, setAvatarView] = useState<'front' | 'back'>('front');
  const [previewLook, setPreviewLook] = useState<AvatarConfig>(() => ({...state.avatar}));
  const complimentTimerRef = useRef<number | null>(null);
  const danceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (complimentTimerRef.current) window.clearTimeout(complimentTimerRef.current);
      if (danceTimerRef.current) window.clearTimeout(danceTimerRef.current);
    };
  }, []);

  // Keep preview synced if an external action updates avatar while not previewing unowned items
  useEffect(() => {
    setPreviewLook((cur) => {
      const summary = getPreviewUnownedSummary(cur, state.ownedItems);
      if (summary.allUnowned.length > 0) return cur;
      return {...state.avatar};
    });
  }, [state.avatar, state.ownedItems]);

  const unownedPreview = useMemo(
    () => getPreviewUnownedSummary(previewLook, state.ownedItems),
    [previewLook, state.ownedItems]
  );
  const isTryingOn = unownedPreview.allUnowned.length > 0;
  const showPetOnPortrait =
    activeCategory === 'pet' || unownedPreview.allUnowned.some((it) => it.category === 'pet');
  const canAffordAllPreview =
    unownedPreview.purchasable.length > 0 && state.diamonds >= unownedPreview.totalPrice;

  const toggleAvatarView = () => {
    audioEngine.playSfx('pageFlip');
    setAvatarView((prev) => (prev === 'front' ? 'back' : 'front'));
  };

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
  const previewId = previewLook[activeCategory as keyof AvatarConfig];
  const previewOutfit = getItemById(previewLook.outfit);
  const previewPet = getItemById(previewLook.pet);
  const previewWeapon = getItemById(previewLook.weapon);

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
    setPreviewLook((prev) => ({...prev, ...partial}));
    const lines = [
      'Вот это микс! Супер-лук готов! 🎲',
      'Ого, как необычно и стильно! ✨',
      'Сюрприз удался — мне так идёт! 🎉',
    ];
    triggerCelebration(lines[Math.floor(Math.random() * lines.length)]);
  };

  const handleResetPreview = () => {
    audioEngine.playSfx('tap');
    setPreviewLook(resetUnownedFromPreview(previewLook, state.avatar, state.ownedItems));
  };

  const handleBuyPreviewBundle = () => {
    if (unownedPreview.purchasable.length === 0) {
      audioEngine.playSfx('miss');
      return;
    }
    if (!canAffordAllPreview) {
      audioEngine.playSfx('miss');
      triggerCelebration(`Не хватает ещё ${unownedPreview.totalPrice - state.diamonds} 💎`);
      return;
    }
    audioEngine.playSfx('victory');
    if (onBuyItems) {
      onBuyItems(unownedPreview.purchasable);
    } else {
      for (const it of unownedPreview.purchasable) {
        onBuyItem(it);
      }
    }
    triggerCelebration(BUY_CHEERS[Math.floor(Math.random() * BUY_CHEERS.length)]);
  };

  const handleTryOrEquipCard = (item: CatalogItem, isOwned: boolean) => {
    setPreviewLook((prev) => applyPreviewItem(prev, item));
    if (item.category === 'faceExpr') {
      setAvatarView('front');
    } else if (item.category === 'backItem') {
      setAvatarView('back');
    }
    if (isOwned) {
      audioEngine.playSfx('equipItem');
      onEquipItem(item.category, item.id);
    } else {
      audioEngine.playSfx('pageFlip');
      if (item.unlockHint) {
        triggerCelebration(`Примерка: ${item.name} (${item.unlockHint})`);
      } else {
        triggerCelebration(`Примерка: «${item.name}» — покрути и посмотри! ✨`);
      }
    }
  };

  const handleExplicitBuy = (e: React.MouseEvent, item: CatalogItem) => {
    e.stopPropagation();
    if (item.unlockHint) {
      audioEngine.playSfx('miss');
      return;
    }
    if (state.diamonds < item.price) {
      audioEngine.playSfx('miss');
      triggerCelebration(`Не хватает ещё ${item.price - state.diamonds} 💎`);
      return;
    }
    audioEngine.playSfx('victory');
    setPreviewLook((prev) => applyPreviewItem(prev, item));
    onBuyItem(item);
    triggerCelebration(BUY_CHEERS[Math.floor(Math.random() * BUY_CHEERS.length)]);
  };

  const renderTryOnBar = (compact: boolean) => {
    if (!isTryingOn) return null;
    const hasPurchasable = unownedPreview.purchasable.length > 0;
    return (
      <div
        data-testid={compact ? 'wardrobe-tryon-bar' : 'wardrobe-tryon-bar-desktop'}
        className={`flex items-center gap-1.5 rounded-xl border border-pink-300/45 bg-gradient-to-r from-pink-950/90 via-indigo-950/90 to-amber-950/70 ${
          compact ? 'mt-1.5 px-2 py-1' : 'mt-2 w-full px-2.5 py-2'
        }`}
      >
        {hasPurchasable ? (
          <button
            type="button"
            data-testid={compact ? 'wardrobe-buy-all-btn' : 'wardrobe-buy-all-btn-desktop'}
            onClick={handleBuyPreviewBundle}
            className={`game-btn flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-black transition whitespace-nowrap ${
              canAffordAllPreview
                ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 shadow hover:brightness-105'
                : 'border border-slate-400/35 bg-slate-800/80 text-slate-300'
            }`}
          >
            {canAffordAllPreview ? (
              <span>
                Купить всё примеренное ({unownedPreview.totalPrice} 💎)
              </span>
            ) : (
              <span>
                Не хватает · {unownedPreview.totalPrice} 💎
              </span>
            )}
          </button>
        ) : (
          <span className="flex-1 text-[10.5px] font-extrabold text-purple-200 truncate px-1">
            Примерка вещи за квест 🔒
          </span>
        )}
        <button
          type="button"
          data-testid={compact ? 'wardrobe-reset-preview-btn' : 'wardrobe-reset-preview-btn-desktop'}
          onClick={handleResetPreview}
          aria-label="Сбросить примерку"
          className="game-btn shrink-0 inline-flex items-center justify-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-extrabold text-indigo-100 hover:bg-white/20"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Сброс</span>
        </button>
      </div>
    );
  };

  const renderCategoryAndFilterControls = () => (
    <div className="space-y-1.5">
      <div
        data-testid="wardrobe-category-tabs"
        className="grid grid-cols-3 lg:flex lg:flex-wrap gap-1"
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
                if (cat === 'faceExpr') {
                  setAvatarView('front');
                }
              }}
              className={`game-btn inline-flex items-center justify-center lg:justify-start gap-1 rounded-xl px-1.5 lg:px-3 py-1.5 text-[10.5px] lg:text-xs font-extrabold transition whitespace-nowrap min-w-0 ${
                active
                  ? 'bg-pink-500 text-white shadow-md'
                  : 'bg-indigo-950/88 text-indigo-200 hover:bg-indigo-900 border border-indigo-400/15'
              }`}
            >
              <Icon className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0" />
              <span className="truncate">{CATEGORY_LABELS[cat]}</span>
            </button>
          );
        })}
      </div>

      {/* Ownership filter pills */}
      <div
        data-testid="wardrobe-ownership-filter"
        className="flex items-center gap-1.5"
      >
        {(
          [
            {id: 'all', label: `Все (${categoryItems.length})`},
            {
              id: 'owned',
              label: `Мои (${categoryItems.filter((it) => state.ownedItems.includes(it.id)).length})`,
            },
            {
              id: 'shop',
              label: `Магазин (${categoryItems.filter((it) => !state.ownedItems.includes(it.id)).length})`,
            },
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
              className={`game-btn rounded-xl px-2.5 py-1 text-[10.5px] font-extrabold transition whitespace-nowrap ${
                active
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-indigo-950/85 text-indigo-200 border border-white/10 hover:bg-indigo-900'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderItemGrid = () =>
    items.length === 0 ? (
      <div className="rounded-2xl border border-indigo-400/20 bg-indigo-950/60 p-6 text-center text-xs font-bold text-indigo-200">
        {ownershipFilter === 'shop'
          ? 'В этой категории уже всё куплено! Ты супер-стиляга! 👑'
          : 'В этой категории пока нет твоих вещей.'}
      </div>
    ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {items.map((item) => {
          const isOwned = state.ownedItems.includes(item.id);
          const isEquipped = isOwned && equippedId === item.id;
          const isPreviewed = !isOwned && previewId === item.id;
          const isQuestLocked = !isOwned && Boolean(item.unlockHint);
          const canAfford = !isQuestLocked && state.diamonds >= item.price;

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              data-testid={`wardrobe-item-card-${item.id}`}
              onClick={() => handleTryOrEquipCard(item, isOwned)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTryOrEquipCard(item, isOwned);
                }
              }}
              className={`game-btn flex flex-col items-start justify-between rounded-2xl border p-2.5 text-left transition active:scale-[0.98] cursor-pointer ${
                isEquipped
                  ? 'border-amber-400 bg-indigo-900/92 shadow-[0_0_14px_rgba(251,191,36,0.28)]'
                  : isPreviewed
                  ? 'border-pink-400 bg-pink-950/55 shadow-[0_0_14px_rgba(244,114,182,0.3)]'
                  : isOwned
                  ? 'border-indigo-400/25 bg-indigo-950/80 hover:border-indigo-300/50'
                  : isQuestLocked
                  ? 'border-purple-400/30 bg-[#171538]/88 opacity-95'
                  : 'border-indigo-400/18 bg-[#171538]/92 hover:border-pink-400/45'
              }`}
            >
              <div className="w-full flex items-center justify-between gap-1.5 mb-1.5">
                <CatalogItemIcon item={item} className="w-10 h-10 shrink-0" />

                {isEquipped ? (
                  <span className="flex items-center gap-0.5 rounded-lg bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300 whitespace-nowrap">
                    <Check className="w-3 h-3" /> Надет
                  </span>
                ) : isPreviewed ? (
                  <span
                    data-testid={`wardrobe-preview-badge-${item.id}`}
                    className="rounded-lg border border-pink-300/50 bg-pink-500/25 px-1.5 py-0.5 text-[10px] font-black text-pink-200 whitespace-nowrap"
                  >
                    Примерка
                  </span>
                ) : isOwned ? (
                  <span className="text-[10px] font-bold text-indigo-300 whitespace-nowrap">В шкафу</span>
                ) : isQuestLocked ? (
                  <span className="flex items-center gap-0.5 rounded-lg border border-purple-300/30 bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-purple-200 whitespace-nowrap">
                    <Lock className="w-2.5 h-2.5" /> Квест
                  </span>
                ) : (
                  <span className="flex items-center gap-0.5 text-[11px] font-black tabular-nums text-amber-300 whitespace-nowrap">
                    <Gem className="w-3 h-3" />
                    {item.price}
                  </span>
                )}
              </div>

              <div className="w-full flex-1 flex flex-col justify-between gap-1.5">
                <div>
                  <div className={`text-[10px] font-bold ${RARITY_STYLES[item.rarity]}`}>
                    {RARITY_LABELS[item.rarity]}
                  </div>
                  <div className="text-[13px] font-extrabold text-white leading-tight mt-0.5">
                    {item.name}
                  </div>
                  <div className="text-[10.5px] text-indigo-200/80 mt-0.5 line-clamp-2 leading-snug">
                    {isQuestLocked
                      ? item.unlockHint
                      : item.petBonus || item.weaponBonus || item.description}
                  </div>
                </div>

                {!isOwned && !isQuestLocked && (
                  <button
                    type="button"
                    data-testid={`wardrobe-buy-btn-${item.id}`}
                    onClick={(e) => handleExplicitBuy(e, item)}
                    className={`game-btn mt-1 w-full rounded-xl px-2 py-1.5 text-[10.5px] font-black transition tabular-nums whitespace-nowrap ${
                      canAfford
                        ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 shadow hover:brightness-105 active:scale-95'
                        : 'border border-slate-500/40 bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {canAfford ? `Купить · ${item.price} 💎` : `Не хватает · ${item.price} 💎`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );

  return (
    <div
      data-testid="wardrobe-screen-root"
      className="relative flex flex-col flex-1 min-h-0 h-full w-full max-w-6xl mx-auto overflow-hidden"
    >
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
          className="relative z-30 shrink-0 mx-3 mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-300/60 bg-gradient-to-r from-emerald-950/95 via-indigo-950/95 to-pink-950/90 px-3 py-2 shadow-xl"
        >
          <div className="min-w-0 flex-1 text-[11px] font-extrabold text-emerald-100">
            ✨ Отлично! Ободок тебе очень идёт — теперь возвращайся в Лагерь!
          </div>
          <button
            type="button"
            data-testid="wardrobe-ftue-back-hub-btn"
            onClick={() => {
              audioEngine.playSfx('portal');
              onBackToHub();
            }}
            className="game-btn shrink-0 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 px-3 py-1 text-[11px] font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 transition"
          >
            В Лагерь →
          </button>
        </div>
      )}

      {/* === MOBILE: Pinned Top Stage + 3x3 Categories + Filter (NEVER scrolls) === */}
      <div
        data-testid="wardrobe-sticky-preview"
        className="lg:hidden relative z-20 shrink-0 border-b border-indigo-400/25 bg-[#19153f]/94 backdrop-blur-md px-2.5 pt-2 pb-2 shadow-xl space-y-2"
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`relative shrink-0 rounded-2xl border pt-2.5 pb-6 shadow-inner transition-all ${
              showPetOnPortrait ? 'pl-8 pr-1.5' : 'px-1.5'
            } ${
              isTryingOn
                ? 'border-pink-400/75 bg-gradient-to-b from-[#3d1e5b] to-[#1a1338]'
                : 'border-indigo-300/30 bg-gradient-to-b from-[#2c2564] to-[#171436]'
            }`}
          >
            <span
              data-testid="wardrobe-view-label-mobile"
              className={`pointer-events-none absolute top-0.5 left-1.5 z-10 text-[8.5px] font-black ${
                isTryingOn ? 'text-pink-200' : 'text-indigo-200/85'
              }`}
            >
              {isTryingOn ? 'Примерка' : avatarView === 'back' ? 'Сзади' : 'Спереди'}
            </span>
            <button
              type="button"
              data-testid="wardrobe-avatar-btn"
              onClick={handleTapArina}
              aria-label="Нажми на Арину для комплимента"
              className="game-btn relative flex items-center justify-center rounded-xl active:scale-95 transition cursor-pointer"
            >
              {arinaDancing && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-amber-300 animate-ping opacity-80" />
                </div>
              )}
              <div className={arinaDancing ? 'animate-arina-joy' : ''}>
                <ArinaAvatar
                  avatar={previewLook}
                  className="w-20 h-[82px]"
                  showPet={showPetOnPortrait}
                  petClassName="absolute -left-7 bottom-0.5 w-10 h-10"
                  view={avatarView}
                />
              </div>
            </button>
            <button
              type="button"
              data-testid="wardrobe-flip-view-btn"
              onClick={toggleAvatarView}
              aria-label={
                avatarView === 'back'
                  ? 'Повернуть Арину — сейчас вид сзади'
                  : 'Повернуть Арину — сейчас вид спереди'
              }
              className="game-btn absolute bottom-1 left-1 right-1 z-20 flex items-center justify-center rounded-lg border border-amber-300/50 bg-[#19153f]/95 px-1 py-0.5 text-[9.5px] font-black text-amber-200 shadow-md hover:bg-amber-400/20 active:scale-95 transition whitespace-nowrap"
            >
              🔄 Повернуть
            </button>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-display font-black text-white truncate">
                  {state.name} · Стиль
                </span>
                {isTryingOn && (
                  <span
                    data-testid="wardrobe-tryon-badge"
                    className="shrink-0 rounded-md border border-pink-300/50 bg-pink-500/25 px-1.5 py-0.2 text-[9px] font-black text-pink-200"
                  >
                    Примерка
                  </span>
                )}
              </div>
              <span className="shrink-0 tabular-nums font-bold text-indigo-200/90 text-[10.5px]">
                {state.ownedItems.length}/{WARDROBE_CATALOG.length}
              </span>
            </div>

            {compliment ? (
              <div
                key={compliment.id}
                data-testid="wardrobe-compliment-bubble"
                className="rounded-xl border border-pink-300/45 bg-gradient-to-r from-pink-500/25 to-amber-400/20 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-100 leading-snug line-clamp-2"
              >
                ✨ {compliment.text}
              </div>
            ) : (
              <div className="text-[10.5px] leading-snug text-indigo-200 truncate">
                <span className="text-white font-bold">{previewOutfit?.name}</span>
                <span aria-hidden="true"> · </span>
                <span className="text-amber-300 font-bold">{previewPet?.name}</span>
              </div>
            )}

            <div className="space-y-0.5 pt-0.5">
              {previewPet?.petBonus && (
                <p className="flex items-start gap-1 text-[10px] font-semibold text-amber-200/90 leading-tight">
                  <PawPrint className="w-3 h-3 text-amber-300 shrink-0 mt-[1px]" />
                  <span className="line-clamp-1">{previewPet.petBonus}</span>
                </p>
              )}
              {previewWeapon && (
                <p
                  data-testid="wardrobe-weapon-perk-mobile"
                  className="flex items-center gap-1 text-[10px] font-semibold text-sky-200/90 leading-tight"
                >
                  <Wand2 className="w-3 h-3 text-sky-300 shrink-0" />
                  <span className="truncate">{previewWeapon.name}</span>
                </p>
              )}
            </div>

            {onApplyPresetLook && (
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  data-testid="wardrobe-classic-arina-btn"
                  onClick={() => {
                    audioEngine.playSfx('equipItem');
                    onApplyPresetLook(CLASSIC_ARINA_LOOK);
                    setPreviewLook((prev) => ({...prev, ...CLASSIC_ARINA_LOOK}));
                    triggerCelebration('Мой классический образ надет!');
                  }}
                  className="game-btn inline-flex items-center gap-1 rounded-xl border border-amber-300/60 border-b-2 border-b-amber-600/80 bg-gradient-to-b from-amber-300/95 to-amber-500/90 px-2.5 py-1 text-[10.5px] font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 transition"
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>Классика</span>
                </button>
                <button
                  type="button"
                  data-testid="wardrobe-random-mix-btn"
                  onClick={handleRandomOwnedMix}
                  className="game-btn inline-flex items-center gap-1 rounded-xl border border-sky-300/60 border-b-2 border-b-indigo-700/85 bg-gradient-to-b from-sky-400/95 to-indigo-500/90 px-2.5 py-1 text-[10.5px] font-black text-white shadow-md hover:brightness-105 active:scale-95 transition"
                >
                  <span>🎲 Микс</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {renderTryOnBar(true)}
        {renderCategoryAndFilterControls()}
      </div>

      {/* === MOBILE: Scrollable Bottom Item Grid ONLY === */}
      <div
        data-testid="wardrobe-items-scroll-mobile"
        className="lg:hidden relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar px-2.5 pt-2 pb-28"
      >
        {renderItemGrid()}
      </div>

      {/* === DESKTOP: 12-col Split with Pinned Left Stage & Scrollable Right Grid === */}
      <div className="hidden lg:grid lg:grid-cols-12 relative z-10 flex-1 min-h-0 w-full gap-4 px-4 py-3 overflow-hidden">
        <div className="lg:col-span-5 flex flex-col min-h-0 overflow-y-auto no-scrollbar pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-b from-[#251f58] to-[#171436] p-4 flex flex-col items-center shadow-xl">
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
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{state.name} · Домик Стиля</span>
                {isTryingOn && (
                  <span className="rounded-md border border-pink-300/50 bg-pink-500/25 px-1.5 py-0.5 text-[10px] font-black text-pink-200">
                    Примерка
                  </span>
                )}
              </div>
              <span className="tabular-nums text-indigo-200">
                {state.ownedItems.length} / {WARDROBE_CATALOG.length} вещей
              </span>
            </div>

            {compliment && (
              <div
                key={compliment.id}
                data-testid="wardrobe-compliment-bubble-desktop"
                className="relative z-10 mt-1 mb-1 max-w-xs rounded-2xl border border-pink-300/45 bg-gradient-to-r from-pink-500/25 to-amber-400/20 px-3.5 py-2 text-center text-xs font-extrabold text-amber-100 shadow-lg"
              >
                ✨ {compliment.text}
              </div>
            )}

            <div className="relative z-10 w-full flex items-center justify-end mt-0.5">
              <button
                type="button"
                data-testid="wardrobe-flip-view-btn-desktop"
                onClick={toggleAvatarView}
                aria-label={
                  avatarView === 'back'
                    ? 'Повернуть Арину — сейчас вид сзади'
                    : 'Повернуть Арину — сейчас вид спереди'
                }
                className="game-btn inline-flex items-center gap-1.5 rounded-xl border border-amber-300/50 bg-[#19153f]/90 px-3 py-1.5 text-[11px] font-black text-amber-200 shadow-md hover:bg-amber-400/20 active:scale-95 transition"
              >
                <span>🔄 Повернуть</span>
                <span className="text-[10px] font-bold text-indigo-200">
                  · {avatarView === 'back' ? 'Вид сзади' : 'Вид спереди'}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleTapArina}
              aria-label="Нажми на Арину для комплимента"
              className="game-btn relative z-10 my-1 flex flex-col items-center justify-center rounded-3xl px-5 py-1 hover:bg-white/5 active:scale-95 transition cursor-pointer"
            >
              {arinaDancing && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-10 h-10 text-amber-300 animate-ping opacity-80" />
                </div>
              )}
              <div className={arinaDancing ? 'animate-arina-joy' : ''}>
                <ArinaAvatar
                  avatar={previewLook}
                  className="w-40 h-44"
                  showPet={showPetOnPortrait}
                  petClassName="absolute -left-11 bottom-1 w-14 h-14"
                  view={avatarView}
                />
              </div>
              <span className="mt-0.5 text-[10px] font-bold text-indigo-300/85">
                Тапни по Арине ✨
              </span>
            </button>

            <div className="relative z-10 mt-1 text-center text-xs text-indigo-200">
              <span>{previewOutfit?.name}</span>
              <span aria-hidden="true"> · </span>
              <span className="text-amber-300 font-bold">{previewPet?.name}</span>
            </div>

            <div className="relative z-10 mt-2 w-full flex flex-col items-center gap-1 text-center">
              {previewPet?.petBonus && (
                <p className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-amber-200/95">
                  <PawPrint className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{previewPet.petBonus}</span>
                </p>
              )}
              {previewWeapon && (
                <p
                  data-testid="wardrobe-weapon-perk"
                  className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-sky-200/95"
                >
                  <Wand2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>
                    {previewWeapon.name}
                    {previewWeapon.weaponBonus ? `: ${previewWeapon.weaponBonus}` : ''}
                  </span>
                </p>
              )}
            </div>

            {onApplyPresetLook && (
              <div className="relative z-10 mt-3.5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  data-testid="wardrobe-classic-arina-btn-desktop"
                  onClick={() => {
                    audioEngine.playSfx('equipItem');
                    onApplyPresetLook(CLASSIC_ARINA_LOOK);
                    setPreviewLook((prev) => ({...prev, ...CLASSIC_ARINA_LOOK}));
                    triggerCelebration('Мой классический образ надет!');
                  }}
                  className="game-btn inline-flex items-center gap-1.5 rounded-2xl border border-amber-300/60 border-b-2 border-b-amber-600/80 bg-gradient-to-b from-amber-300/95 to-amber-500/90 px-3.5 py-1.5 text-xs font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Классика</span>
                </button>
                <button
                  type="button"
                  data-testid="wardrobe-random-mix-btn-desktop"
                  onClick={handleRandomOwnedMix}
                  className="game-btn inline-flex items-center gap-1.5 rounded-2xl border border-sky-300/60 border-b-2 border-b-indigo-700/85 bg-gradient-to-b from-sky-400/95 to-indigo-500/90 px-3.5 py-1.5 text-xs font-black text-white shadow-md hover:brightness-105 active:scale-95 transition"
                >
                  <span>🎲 Микс образа</span>
                </button>
              </div>
            )}

            <div className="relative z-10 w-full">{renderTryOnBar(false)}</div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col min-h-0 overflow-hidden gap-2.5">
          <div className="shrink-0">{renderCategoryAndFilterControls()}</div>
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-28 pr-0.5">
            {renderItemGrid()}
          </div>
        </div>
      </div>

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
                setPreviewLook((prev) => applyPreviewItem(prev, starterGiftItem));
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
