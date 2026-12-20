import React, {useEffect, useMemo, useState} from 'react';
import {
  Flame,
  Gem,
  Home,
  ScrollText,
  Settings,
  Shirt,
  Swords,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {audioEngine, type AudioPlaybackStatus} from './audio/AudioEngine';
import {ArinaAvatar} from './components/avatar/ArinaAvatar';
import {CampfireModal} from './components/camp/CampfireModal';
import {CollectionModal, type CollectionTab} from './components/camp/CollectionModal';
import {DailyLimitModal} from './components/camp/DailyLimitModal';
import {CampHub} from './components/hub/CampHub';
import {HubSpotlightTour} from './components/onboarding/HubSpotlightTour';
import {SplashScreen} from './components/onboarding/SplashScreen';
import {StoryOnboarding} from './components/onboarding/StoryOnboarding';
import {ParentDashboard} from './components/parent/ParentDashboard';
import {PWAInstallBanner} from './components/pwa/PWAInstallBanner';
import {QuestsScreen} from './components/quests/QuestsScreen';
import {ArtStudioScreen} from './components/art/ArtStudioScreen';
import {UralGemIcon} from './components/gems/UralGemIcon';
import {type ChestOpenMode, WardrobeScreen} from './components/wardrobe/WardrobeScreen';
import {
  computeCampfireStateFromWood,
  computeUnlockedFriends,
} from './data/campfireProgress';
import {
  DAILY_SYNERGY_REWARD,
  addDailyActiveSeconds,
  addDailyBonusMinutes,
  applyPortalMultiplier,
  getDailyLimitStatus,
  getPortalChargesStatus,
  recordDailyRunSummary,
  recordWorldActivity,
} from './data/dailyLimits';
import {computeUnlockedChronicles} from './data/forestChronicle';
import {
  GEM_MASTER_TITLE,
  GEM_RARITY_LABELS,
  GEM_RARITY_STYLES,
  URAL_GEMS,
  rollGemDrop,
  type GemDropResult,
} from './data/uralGems';
import {BOSS_WINS_FOR_KEY, CHEST_COST, DAILY_CHEST_LIMIT} from './data/wardrobeCatalog';
import {FocusLabyrinthScreen} from './games/focus-labyrinth/FocusLabyrinthScreen';
import {ExpeditionSetup} from './games/math-forest/ExpeditionSetup';
import {type BattleResultSummary, MathBattleArena} from './games/math-forest/MathBattleArena';
import {getMilestoneForNight} from './games/math-forest/content/bossChronicles';
import {getNewlyUnlockedItems, type UnlockDescriptor} from './games/math-forest/progression';
import {WordTowerScreen} from './games/word-tower/WordTowerScreen';
import {CAMPFIRE_CALENDAR, applyQuestEvent, getLocalDateKey} from './quests/questGenerator';
import {
  createInitialPlayerState,
  hasExistingProgress,
  hashOutfit,
  loadPlayerState,
  savePlayerState,
} from './state/storage';
import type {
  AvatarConfig,
  CatalogItem,
  ExpeditionConfig,
  ItemCategory,
  PlayerState,
  SavedArtwork,
  ScreenId,
} from './types/game';

const MILESTONE_NIGHTS = new Set([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 85, 99]);

export default function App() {
  const [state, setState] = useState<PlayerState>(() => loadPlayerState());
  const [screen, setScreen] = useState<ScreenId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const requested = params.get('screen') as ScreenId | null;
      if (
        requested &&
        [
          'hub',
          'expedition-setup',
          'word-tower',
          'wardrobe',
          'quests',
          'parent',
          'art-studio',
          'focus-labyrinth',
        ].includes(requested)
      ) {
        return requested;
      }
      if (params.get('autostart') === '1') {
        return 'expedition-setup';
      }
    }
    return 'hub';
  });

  const [activeConfig, setActiveConfig] = useState<ExpeditionConfig | null>(null);
  const [battleSummary, setBattleSummary] = useState<BattleResultSummary | null>(null);
  const [campfireModalOpen, setCampfireModalOpen] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [collectionInitialTab, setCollectionInitialTab] = useState<CollectionTab>('animals');
  const [bypassIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' || Boolean(params.get('screen'));
  });
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return !(params.get('autostart') === '1' || Boolean(params.get('screen')));
  });
  const [showStory, setShowStory] = useState(false);
  const [storyIsReplay, setStoryIsReplay] = useState(false);
  const [unlockModalQueue, setUnlockModalQueue] = useState<UnlockDescriptor[]>([]);
  const [freshChronicleNight, setFreshChronicleNight] = useState<number | null>(null);
  const [freshGemDrop, setFreshGemDrop] = useState<GemDropResult | null>(null);
  const [wordTowerImmersive, setWordTowerImmersive] = useState(false);
  const [focusImmersive, setFocusImmersive] = useState(false);
  const [synergyToast, setSynergyToast] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioPlaybackStatus>(() =>
    typeof audioEngine?.getStatus === 'function'
      ? audioEngine.getStatus()
      : {unlocked: false, isPlaying: false, needsPrompt: true, currentTrack: 'hub'}
  );

  // Sync audio settings, playback status, & storage
  useEffect(() => {
    audioEngine.updateSettings(state.audio);
  }, [state.audio]);

  useEffect(() => {
    if (typeof audioEngine?.subscribeStatus === 'function') {
      return audioEngine.subscribeStatus(setAudioStatus);
    }
    return undefined;
  }, []);

  useEffect(() => {
    savePlayerState(state);
  }, [state]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.dataset.screen = screen;
    }
    if (screen === 'hub' || screen === 'expedition-setup' || screen === 'quests' || screen === 'parent') {
      audioEngine.playTrack('hub');
    } else if (screen === 'wardrobe') {
      audioEngine.playTrack('wardrobe');
    } else if (screen === 'word-tower') {
      audioEngine.playTrack('word-tower');
    } else if (screen === 'focus-labyrinth') {
      audioEngine.playTrack('focus-labyrinth');
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const raf = window.requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
    });
    return () => window.cancelAnimationFrame(raf);
  }, [screen]);

  const navigateTo = (next: ScreenId) => {
    setBattleSummary(null);
    setScreen(next);
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  };

  const hasUnclaimedQuests = useMemo(() => {
    const qReady = state.quests.items.some((q) => !q.claimed && q.progress >= q.target);
    const calReady = CAMPFIRE_CALENDAR.some(
      (c) => c.day <= state.quests.loginStreak && !state.quests.claimedLoginDays.includes(c.day)
    );
    return qReady || calReady;
  }, [state.quests]);

  const handleToggleAudio = () => {
    audioEngine.unlockAudio();
    const anyOn = state.audio.musicEnabled || state.audio.sfxEnabled;
    setState((prev) => {
      const nextAudio = {
        ...prev.audio,
        musicEnabled: !anyOn,
        sfxEnabled: !anyOn,
      };
      audioEngine.updateSettings(nextAudio);
      return {...prev, audio: nextAudio};
    });
  };

  const handleStokeCampfire = () => {
    setState((prev) => {
      if (prev.wood <= 0) return prev;
      const nextWood = prev.wood - 1;
      const nextSpent = (prev.campfireWoodSpent ?? 0) + 1;
      const prevLevel = prev.campfireLevel ?? 1;
      const {level: nextLevel, tier} = computeCampfireStateFromWood(nextSpent);
      const levelBonus = nextLevel > prevLevel ? tier.rewardDiamonds : 0;
      const mergedAnimals = computeUnlockedFriends(
        nextLevel,
        prev.nightsSurvived,
        prev.savedAnimals
      );
      return {
        ...prev,
        wood: nextWood,
        campfireWoodSpent: nextSpent,
        campfireLevel: nextLevel,
        campfireWarmth: Math.min(100, prev.campfireWarmth + 15),
        savedAnimals: mergedAnimals,
        diamonds: prev.diamonds + 2 + levelBonus,
      };
    });
  };

  const handleEquipItem = (category: ItemCategory, itemId: string) => {
    setState((prev) => {
      const nextAvatar = {...prev.avatar, [category]: itemId};
      const nextHash = hashOutfit(nextAvatar);
      return {
        ...prev,
        avatar: nextAvatar,
        outfitChangedSinceLastBattle:
          prev.outfitChangedSinceLastBattle || nextHash !== prev.lastBattleOutfitHash,
      };
    });
  };

  const handleApplyPresetLook = (partial: Partial<AvatarConfig>) => {
    setState((prev) => {
      const nextAvatar = {...prev.avatar, ...partial};
      const nextHash = hashOutfit(nextAvatar);
      return {
        ...prev,
        avatar: nextAvatar,
        outfitChangedSinceLastBattle:
          prev.outfitChangedSinceLastBattle || nextHash !== prev.lastBattleOutfitHash,
      };
    });
  };

  const handleBuyItem = (item: CatalogItem) => {
    setState((prev) => {
      if (prev.diamonds < item.price || prev.ownedItems.includes(item.id)) return prev;
      const nextAvatar = {...prev.avatar, [item.category]: item.id};
      const nextHash = hashOutfit(nextAvatar);
      return {
        ...prev,
        diamonds: prev.diamonds - item.price,
        ownedItems: [...prev.ownedItems, item.id],
        avatar: nextAvatar,
        outfitChangedSinceLastBattle:
          prev.outfitChangedSinceLastBattle || nextHash !== prev.lastBattleOutfitHash,
      };
    });
  };

  const handleOpenChest = (reward: {
    mode: ChestOpenMode;
    item?: CatalogItem;
    bonusDiamonds: number;
  }) => {
    setState((prev) => {
      const todayKey = getLocalDateKey();
      let nextDiamonds = prev.diamonds;
      const nextQuests = {...prev.quests};

      if (reward.mode === 'free') {
        if (prev.quests.freeChestLastDate === todayKey) return prev;
        nextQuests.freeChestLastDate = todayKey;
        nextDiamonds += reward.bonusDiamonds;
      } else if (reward.mode === 'key') {
        const keys = prev.quests.luckyKeys ?? 0;
        if (keys <= 0) return prev;
        nextQuests.luckyKeys = keys - 1;
        nextDiamonds += reward.bonusDiamonds;
      } else {
        const openedToday =
          prev.quests.chestLastDate === todayKey ? prev.quests.chestOpensToday || 0 : 0;
        if (prev.diamonds < CHEST_COST || openedToday >= DAILY_CHEST_LIMIT) return prev;
        nextDiamonds = prev.diamonds - CHEST_COST + reward.bonusDiamonds;
        nextQuests.chestOpensToday = openedToday + 1;
        nextQuests.chestLastDate = todayKey;
      }

      if (reward.item) {
        const nextAvatar = {...prev.avatar, [reward.item.category]: reward.item.id};
        return {
          ...prev,
          diamonds: nextDiamonds,
          ownedItems: Array.from(new Set([...prev.ownedItems, reward.item.id])),
          avatar: nextAvatar,
          outfitChangedSinceLastBattle: true,
          quests: nextQuests,
        };
      }
      return {
        ...prev,
        diamonds: nextDiamonds,
        quests: nextQuests,
      };
    });
  };

  const handleSaveArtwork = (
    pageId: string,
    updater: SavedArtwork | ((prev: SavedArtwork) => SavedArtwork),
    completionRewardDiamonds = 0
  ) => {
    setState((prev) => {
      const curStudio = prev.artStudio ?? {artworks: {}, framedPageId: null, artSparks: 0};
      const prevArt = curStudio.artworks[pageId] ?? {
        pageId,
        regionColors: {},
        stickers: [],
        autoFrame: false,
        rewardClaimed: false,
      };
      const nextArt = typeof updater === 'function' ? updater(prevArt) : updater;
      return {
        ...prev,
        diamonds: prev.diamonds + Math.max(0, completionRewardDiamonds),
        artStudio: {
          ...curStudio,
          artworks: {
            ...curStudio.artworks,
            [pageId]: nextArt,
          },
        },
      };
    });
  };

  const handleSetFramedPage = (pageId: string) => {
    setState((prev) => {
      const curStudio = prev.artStudio ?? {artworks: {}, framedPageId: null, artSparks: 0};
      return {
        ...prev,
        artStudio: {
          ...curStudio,
          framedPageId: pageId,
        },
      };
    });
  };

  const handleStartBattle = (config: ExpeditionConfig) => {
    setBattleSummary(null);
    setFreshGemDrop(null);
    setActiveConfig(config);
    setScreen('battle');
  };

  const handleBattleFinish = (summary: BattleResultSummary) => {
    const todayKeyNowFinish = getLocalDateKey();
    const mathCharge = getPortalChargesStatus(state, todayKeyNowFinish).math;
    const effectiveSummaryDiamonds = summary.won
      ? applyPortalMultiplier(summary.diamondsEarned, mathCharge.multiplier, 1)
      : summary.diamondsEarned;
    const effectiveSummaryWood =
      summary.won && mathCharge.multiplier < 1
        ? Math.max(0, Math.round(summary.woodEarned * mathCharge.multiplier))
        : summary.woodEarned;
    const adjustedSummary: BattleResultSummary = {
      ...summary,
      diamondsEarned: effectiveSummaryDiamonds,
      woodEarned: effectiveSummaryWood,
    };

    // Roll Ural Gem drop deterministically outside setState updater
    const gemDrop = summary.won
      ? rollGemDrop(state.uralGems, {
          guaranteed: Boolean(summary.bossDefeated),
          dropChance: 0.85,
        })
      : null;
    if (gemDrop) {
      audioEngine.playSfx('gemFind');
    }
    const willCompleteTriad =
      summary.won && recordWorldActivity(state.dailySynergy, 'math', todayKeyNowFinish).justCompletedThreeWorlds;
    const allGemsAlreadyFound =
      (gemDrop ? gemDrop.nextGemsState.discoveredIds.length : state.uralGems?.discoveredIds.length ?? 0) >=
      URAL_GEMS.length;
    const triadGemDrop =
      willCompleteTriad && !allGemsAlreadyFound
        ? rollGemDrop(gemDrop ? gemDrop.nextGemsState : state.uralGems, {guaranteed: true})
        : null;
    const triadBonusKey = willCompleteTriad && allGemsAlreadyFound ? 1 : 0;

    setFreshGemDrop(gemDrop ?? triadGemDrop);
    setBattleSummary(adjustedSummary);
    setState((prev) => {
      const nextFactStats = {...prev.factStats};
      const nextOpStats = {...prev.opStats};
      let nextQuestItems = [...prev.quests.items];

      for (const ev of summary.factEvents) {
        if (ev.factKey) {
          const cur = nextFactStats[ev.factKey] || {attempts: 0, correct: 0, totalTimeMs: 0};
          nextFactStats[ev.factKey] = {
            attempts: cur.attempts + 1,
            correct: cur.correct + (ev.correct ? 1 : 0),
            totalTimeMs: cur.totalTimeMs + ev.timeMs,
          };
        }
        const opCur = nextOpStats[ev.operation] || {attempts: 0, correct: 0};
        nextOpStats[ev.operation] = {
          attempts: opCur.attempts + 1,
          correct: opCur.correct + (ev.correct ? 1 : 0),
        };
        if (ev.isAttention) {
          const attCur = nextOpStats.attention || {attempts: 0, correct: 0};
          nextOpStats.attention = {
            attempts: attCur.attempts + 1,
            correct: attCur.correct + (ev.correct ? 1 : 0),
          };
        }

        if (ev.correct) {
          nextQuestItems = applyQuestEvent(nextQuestItems, {type: 'solve_total', amount: 1});
          if (ev.operation === '×' && ev.tableNumber) {
            nextQuestItems = applyQuestEvent(nextQuestItems, {
              type: 'solve_mul_table',
              amount: 1,
              tableNumber: ev.tableNumber,
            });
          }
          if (ev.operation === '÷') {
            nextQuestItems = applyQuestEvent(nextQuestItems, {type: 'solve_div', amount: 1});
          }
          if (ev.isAttention) {
            nextQuestItems = applyQuestEvent(nextQuestItems, {type: 'solve_attention', amount: 1});
          }
        }
      }

      if (summary.bestStreak > 0) {
        nextQuestItems = applyQuestEvent(nextQuestItems, {
          type: 'streak_best',
          amount: summary.bestStreak,
          isAbsoluteMax: true,
        });
      }
      if (summary.firefliesCaught > 0) {
        nextQuestItems = applyQuestEvent(nextQuestItems, {
          type: 'catch_fireflies',
          amount: summary.firefliesCaught,
        });
      }
      if (summary.revanchesWon > 0) {
        nextQuestItems = applyQuestEvent(nextQuestItems, {
          type: 'win_revanche',
          amount: summary.revanchesWon,
        });
      }
      if (summary.diamondsEarned > 0) {
        nextQuestItems = applyQuestEvent(nextQuestItems, {
          type: 'collect_diamonds',
          amount: summary.diamondsEarned,
        });
      }
      if (summary.won) {
        nextQuestItems = applyQuestEvent(nextQuestItems, {type: 'win_expeditions', amount: 1});
        if (summary.bossDefeated) {
          nextQuestItems = applyQuestEvent(nextQuestItems, {type: 'defeat_boss', amount: 1});
        }
      }
      if (prev.outfitChangedSinceLastBattle) {
        nextQuestItems = applyQuestEvent(nextQuestItems, {
          type: 'dress_change_battle',
          amount: 1,
        });
      }

      const nextNights = summary.won ? prev.nightsSurvived + 1 : prev.nightsSurvived;
      let milestoneBonus = 0;
      if (summary.won && nextNights > prev.nightsSurvived) {
        if (nextNights === 99) milestoneBonus = 150;
        else if (MILESTONE_NIGHTS.has(nextNights)) milestoneBonus = 10;
      }

      let nextBossWins = prev.quests.bossWinsTowardKey ?? 0;
      let nextLuckyKeys = prev.quests.luckyKeys ?? 0;
      if (summary.won && summary.bossDefeated) {
        nextBossWins += 1;
        if (nextBossWins >= BOSS_WINS_FOR_KEY) {
          nextBossWins = 0;
          nextLuckyKeys += 1;
        }
      }

      const mergedMonsters = Array.from(
        new Set([...(prev.encounteredMonsters ?? []), ...(summary.encounteredMonsterIds ?? [])])
      );
      const nextRecentBossIds = summary.bossId
        ? [summary.bossId, ...(prev.recentBossIds ?? []).filter((id) => id !== summary.bossId)].slice(0, 5)
        : prev.recentBossIds ?? [];

      const prevChronicles = computeUnlockedChronicles(prev.nightsSurvived, prev.unlockedChronicles ?? []);
      const candidateChronicles = computeUnlockedChronicles(
        nextNights,
        summary.won && summary.milestoneNight !== undefined
          ? [...prevChronicles, summary.milestoneNight]
          : prevChronicles
      );

      const mergedAnimals = computeUnlockedFriends(
        Math.max(1, prev.campfireLevel ?? 1),
        nextNights,
        prev.savedAnimals
      );

      const gemBonusDiamonds =
        (gemDrop ? gemDrop.duplicateBonusDiamonds + gemDrop.milestoneDiamonds : 0) +
        (triadGemDrop ? triadGemDrop.duplicateBonusDiamonds + triadGemDrop.milestoneDiamonds : 0);
      const gemBonusWood =
        (gemDrop ? gemDrop.milestoneWood : 0) + (triadGemDrop ? triadGemDrop.milestoneWood : 0);

      const todayKey = getLocalDateKey();
      const synRes = summary.won
        ? recordWorldActivity(prev.dailySynergy, 'math', todayKey)
        : null;
      const synDiamonds = synRes?.justCompletedThreeWorlds ? DAILY_SYNERGY_REWARD.diamonds : 0;
      const synWood = synRes?.justCompletedThreeWorlds ? DAILY_SYNERGY_REWARD.wood : 0;
      const earnedTotal = effectiveSummaryDiamonds + milestoneBonus + gemBonusDiamonds + synDiamonds;

      const nextState: PlayerState = {
        ...prev,
        nightsSurvived: nextNights,
        campfireWarmth: Math.min(100, prev.campfireWarmth + (summary.won ? 20 : 5)),
        diamonds: prev.diamonds + earnedTotal,
        wood: prev.wood + effectiveSummaryWood + gemBonusWood + synWood,
        dailySynergy: synRes ? synRes.next : prev.dailySynergy,
        dailyUsage: recordDailyRunSummary(
          prev.dailyUsage,
          earnedTotal,
          todayKey,
          1,
          summary.won ? 'math' : undefined
        ),
        savedAnimals: mergedAnimals,
        encounteredMonsters: mergedMonsters,
        recentBossIds: nextRecentBossIds,
        unlockedChronicles: candidateChronicles,
        uralGems: triadGemDrop
          ? triadGemDrop.nextGemsState
          : gemDrop
          ? gemDrop.nextGemsState
          : prev.uralGems,
        bossesDefeatedCount:
          (prev.bossesDefeatedCount ?? 0) + (summary.won && summary.bossDefeated ? 1 : 0),
        lastBattleOutfitHash: hashOutfit(prev.avatar),
        outfitChangedSinceLastBattle: false,
        factStats: nextFactStats,
        opStats: nextOpStats,
        quests: {
          ...prev.quests,
          items: nextQuestItems,
          bossWinsTowardKey: nextBossWins,
          luckyKeys: nextLuckyKeys + (synRes?.justCompletedThreeWorlds ? triadBonusKey : 0),
        },
        stats: {
          totalProblemsSolved: prev.stats.totalProblemsSolved + summary.correctCount,
          bestStreak: Math.max(prev.stats.bestStreak, summary.bestStreak),
          expeditionsWon: prev.stats.expeditionsWon + (summary.won ? 1 : 0),
          firefliesCaught: prev.stats.firefliesCaught + summary.firefliesCaught,
          revanchesWon: prev.stats.revanchesWon + summary.revanchesWon,
        },
      };

      const newlyUnlocked = getNewlyUnlockedItems(nextState);
      if (newlyUnlocked.length > 0 && !prev.unlockAllModes) {
        nextState.announcedUnlocks = Array.from(
          new Set([...(prev.announcedUnlocks ?? ['sunny_warmup']), ...newlyUnlocked.map((u) => u.id)])
        );
      }

      return nextState;
    });

    // Trigger celebration modals cleanly outside the state updater
    if (willCompleteTriad) {
      triggerSynergyToast(
        triadGemDrop
          ? `Самоцвет: ${triadGemDrop.gem.name}`
          : '+1 🗝️ Ключ удачи'
      );
    }
    const predictedNights = summary.won ? state.nightsSurvived + 1 : state.nightsSurvived;
    const prevChron = computeUnlockedChronicles(state.nightsSurvived, state.unlockedChronicles ?? []);
    if (
      summary.won &&
      summary.milestoneNight !== undefined &&
      !prevChron.includes(summary.milestoneNight)
    ) {
      setFreshChronicleNight(summary.milestoneNight);
    } else {
      setFreshChronicleNight(null);
    }

    if (!state.unlockAllModes) {
      const predictedNewlyUnlocked = getNewlyUnlockedItems({
        nightsSurvived: predictedNights,
        stats: {
          ...state.stats,
          expeditionsWon: state.stats.expeditionsWon + (summary.won ? 1 : 0),
        },
        unlockAllModes: state.unlockAllModes,
        announcedUnlocks: state.announcedUnlocks,
      });
      if (predictedNewlyUnlocked.length > 0) {
        setUnlockModalQueue(predictedNewlyUnlocked);
      }
    }
  };

  const handleClaimQuest = (questId: string) => {
    setState((prev) => {
      const target = prev.quests.items.find((q) => q.id === questId);
      if (!target || target.claimed || target.progress < target.target) return prev;
      return {
        ...prev,
        diamonds: prev.diamonds + target.rewardDiamonds,
        wood: prev.wood + target.rewardWood,
        quests: {
          ...prev.quests,
          items: prev.quests.items.map((q) =>
            q.id === questId ? {...q, claimed: true} : q
          ),
        },
      };
    });
  };

  const handleClaimLoginDay = (day: number) => {
    const reward = CAMPFIRE_CALENDAR.find((c) => c.day === day);
    if (!reward) return;
    setState((prev) => {
      if (day > prev.quests.loginStreak || prev.quests.claimedLoginDays.includes(day)) {
        return prev;
      }
      const nextOwned = reward.bonusItemId
        ? Array.from(new Set([...prev.ownedItems, reward.bonusItemId]))
        : prev.ownedItems;
      const nextKeys = (prev.quests.luckyKeys ?? 0) + (reward.bonusLuckyKey ?? 0);
      return {
        ...prev,
        diamonds: prev.diamonds + reward.diamonds,
        wood: prev.wood + reward.wood,
        ownedItems: nextOwned,
        quests: {
          ...prev.quests,
          claimedLoginDays: [...prev.quests.claimedLoginDays, day],
          luckyKeys: nextKeys,
        },
      };
    });
  };

  const isReturningPlayer = hasExistingProgress(state) || Boolean(state.introSeen);

  const handleSplashStartOrContinue = () => {
    setShowSplash(false);
    if (!isReturningPlayer && !state.introSeen) {
      setStoryIsReplay(false);
      setShowStory(true);
    }
  };

  const handleOpenStoryReplay = () => {
    setCampfireModalOpen(false);
    setShowSplash(false);
    setStoryIsReplay(true);
    setShowStory(true);
  };

  const handleStoryComplete = (claimGift: boolean, heroOath?: string) => {
    setShowStory(false);
    setState((prev) => {
      const shouldGift = claimGift && !storyIsReplay && !prev.welcomeGiftClaimed;
      return {
        ...prev,
        introSeen: true,
        welcomeGiftClaimed: prev.welcomeGiftClaimed || shouldGift,
        heroOath: heroOath && heroOath.trim() ? heroOath : prev.heroOath,
        diamonds: prev.diamonds + (shouldGift ? 30 : 0),
        wood: prev.wood + (shouldGift ? 1 : 0),
      };
    });
    setScreen('hub');
  };

  const handleStorySkip = () => {
    setShowStory(false);
    if (!storyIsReplay) {
      setState((prev) => ({
        ...prev,
        introSeen: true,
      }));
    }
    setScreen('hub');
  };

  const handleFinishTour = () => {
    setState((prev) => ({
      ...prev,
      hubTourDone: true,
    }));
  };

  const handleReplayTour = () => {
    setState((prev) => ({
      ...prev,
      hubTourDone: false,
    }));
    setScreen('hub');
  };

  const handleResetGame = () => {
    const fresh = createInitialPlayerState();
    savePlayerState(fresh);
    setState(fresh);
    setActiveConfig(null);
    setBattleSummary(null);
    setCampfireModalOpen(false);
    setCollectionModalOpen(false);
    setScreen('hub');
    setStoryIsReplay(false);
    setShowStory(false);
    setShowSplash(true);
  };

  const audioIsOn = state.audio.musicEnabled || state.audio.sfxEnabled;

  const shouldShowHubTour =
    screen === 'hub' &&
    !bypassIntro &&
    !showSplash &&
    !showStory &&
    !campfireModalOpen &&
    !collectionModalOpen &&
    !battleSummary &&
    !state.hubTourDone;

  const triggerSynergyToast = (extraLabel?: string) => {
    audioEngine.playSfx('chestOpen');
    setSynergyToast(
      `🏆 Большой Сундук Дня! Все 3 игры пройдены: +${DAILY_SYNERGY_REWARD.diamonds} 💎, +${DAILY_SYNERGY_REWARD.wood} 🪵${
        extraLabel ? ` и ${extraLabel}` : ''
      }!`
    );
    window.setTimeout(() => setSynergyToast(null), 6000);
  };

  const todayKeyNow = getLocalDateKey();
  const limitStatus = getDailyLimitStatus(state, todayKeyNow);
  const isInActiveRun =
    (screen === 'battle' && !battleSummary) ||
    (screen === 'word-tower' && wordTowerImmersive) ||
    (screen === 'focus-labyrinth' && focusImmersive);
  const shouldShowDailyLimitModal =
    limitStatus.limitReached && !isInActiveRun && screen !== 'parent';

  // Single active-time counter at root (paused when tab hidden, on limit screen, or in parent panel)
  useEffect(() => {
    if (shouldShowDailyLimitModal || screen === 'parent') return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setState((prev) => {
        if (prev.dailyLimitEnabled === false) return prev;
        return {
          ...prev,
          dailyUsage: addDailyActiveSeconds(prev.dailyUsage, 1, getLocalDateKey()),
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [shouldShowDailyLimitModal, screen]);

  const hideGlobalChrome =
    screen === 'battle' ||
    (screen === 'word-tower' && wordTowerImmersive) ||
    (screen === 'focus-labyrinth' && focusImmersive);

  return (
    <div className="relative flex flex-col min-h-[100dvh] bg-[#13112c] text-slate-50">
      {/* Compact Top Game HUD */}
      {!hideGlobalChrome && (
      <header
        data-testid="app-top-header"
        className="pt-safe sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-white/10 bg-[#13112c]/90 px-3 py-2"
      >
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('tap');
            navigateTo('wardrobe');
          }}
          className="game-btn flex items-center gap-2 rounded-2xl bg-indigo-950/90 pr-3 pl-1 py-1 border border-white/10"
        >
          <div className="h-8 w-8 overflow-hidden rounded-xl bg-indigo-900/80 flex items-center justify-center">
            <ArinaAvatar avatar={state.avatar} showPet={false} animated={false} className="w-8 h-9 translate-y-0.5" />
          </div>
          <span className="text-xs font-extrabold text-white">{state.name}</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs font-black tabular-nums">
          <div className="flex items-center gap-1 rounded-xl bg-indigo-950/90 border border-amber-400/25 px-2 py-1.5 text-amber-300 whitespace-nowrap">
            <Gem className="w-3.5 h-3.5 shrink-0" />
            <span data-testid="hud-diamonds">{state.diamonds}</span>
          </div>
          <button
            type="button"
            data-testid="nights-info-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              setCampfireModalOpen(true);
            }}
            className="game-btn flex items-center gap-1 rounded-xl bg-indigo-950/90 border border-orange-400/35 px-2 py-1.5 text-orange-300 hover:bg-indigo-900 whitespace-nowrap"
          >
            {state.nightsSurvived >= 99 ? (
              <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            ) : (
              <Flame className="w-3.5 h-3.5 shrink-0" />
            )}
            <span data-testid="hud-nights">
              {state.nightsSurvived >= 99
                ? `Ночь ${state.nightsSurvived} ☀️`
                : `Ночь ${state.nightsSurvived}/99`}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioIsOn ? 'Выключить звук' : 'Включить звук'}
            className="game-btn flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-950/90 border border-white/10 text-indigo-200 hover:text-white"
          >
            {audioIsOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              navigateTo('parent');
            }}
            aria-label="Родителям"
            className="game-btn flex h-9 items-center gap-1 rounded-xl bg-indigo-950/90 border border-white/10 px-2.5 text-[11px] font-bold text-indigo-200 hover:text-white"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Родителям</span>
          </button>
        </div>
      </header>
      )}

      {/* Non-intrusive iOS PWA Install Banner (hidden when standalone or in active mini-game) */}
      {!hideGlobalChrome && <PWAInstallBanner />}

      {/* Gentle 5-minute daily screen time warning */}
      {limitStatus.warn5Min && !hideGlobalChrome && !shouldShowDailyLimitModal && (
        <div
          data-testid="daily-limit-warn-banner"
          className="mx-3 mt-1.5 rounded-2xl border border-amber-300/45 bg-amber-500/20 px-3 py-1.5 text-center text-[11px] font-black text-amber-100"
        >
          ⏳ На сегодня осталось ~{Math.max(1, Math.ceil(limitStatus.remainingSeconds / 60))} мин — успей доиграть текущий этап!
        </div>
      )}

      {/* 3-World Synergy celebration toast */}
      {synergyToast && (
        <div
          data-testid="synergy-toast"
          className="fixed top-16 left-3 right-3 z-[75] mx-auto max-w-sm rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-violet-900 via-indigo-900 to-emerald-900 px-4 py-3 text-center text-xs font-black text-amber-100 shadow-2xl"
        >
          {synergyToast}
        </div>
      )}

      {audioStatus.needsPrompt && !hideGlobalChrome && (
        <div className="flex justify-end px-3 pt-1.5">
          <button
            type="button"
            data-testid="audio-unlock-pill"
            onClick={() => {
              audioEngine.unlockAudio();
            }}
            className="game-btn animate-pulse rounded-full bg-[#19153d]/95 border border-amber-300/65 px-3 py-1 text-[11px] font-black text-amber-200 shadow-lg whitespace-nowrap"
          >
            Вкл. звук 🎵
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="relative flex-1 flex flex-col w-full no-scrollbar">
        {screen === 'hub' && (
          <div className="relative flex-1 w-full min-h-[520px]">
            <CampHub
              state={state}
              hasUnclaimedQuests={hasUnclaimedQuests}
              onNavigate={navigateTo}
              onOpenCampfireModal={() => setCampfireModalOpen(true)}
            />
          </div>
        )}

        {screen === 'expedition-setup' && (
          <ExpeditionSetup
            state={state}
            allowAutoIntro={!bypassIntro}
            onMarkIntroSeen={() =>
              setState((prev) => ({
                ...prev,
                mathForestIntroSeen: true,
              }))
            }
            onStart={handleStartBattle}
            onBack={() => navigateTo('hub')}
          />
        )}

        {screen === 'battle' && activeConfig && !battleSummary && (
          <MathBattleArena
            state={state}
            config={activeConfig}
            onFinish={handleBattleFinish}
            onExitEarly={() => navigateTo('expedition-setup')}
          />
        )}

        {screen === 'word-tower' && (
          <WordTowerScreen
            state={state}
            onUpdateState={setState}
            onBackToHub={() => navigateTo('hub')}
            onActiveModeChange={setWordTowerImmersive}
            onTriadCompleted={(extraLabel) => triggerSynergyToast(extraLabel)}
          />
        )}

        {screen === 'focus-labyrinth' && (
          <FocusLabyrinthScreen
            state={state}
            onUpdateState={setState}
            onCompleteRunReward={(summary) => {
              const todayKey = getLocalDateKey();
              const checkSyn = recordWorldActivity(state.dailySynergy, 'focus', todayKey);
              const allGemsFound = (state.uralGems?.discoveredIds.length ?? 0) >= URAL_GEMS.length;
              const triadGem =
                checkSyn.justCompletedThreeWorlds && !allGemsFound
                  ? rollGemDrop(state.uralGems, {guaranteed: true})
                  : null;
              const triadKey = checkSyn.justCompletedThreeWorlds && allGemsFound ? 1 : 0;

              if (checkSyn.justCompletedThreeWorlds) {
                triggerSynergyToast(
                  triadGem ? `Самоцвет: ${triadGem.gem.name}` : '+1 🗝️ Ключ удачи'
                );
              }
              setState((prev) => {
                const synRes = recordWorldActivity(prev.dailySynergy, 'focus', todayKey);
                const synD = synRes.justCompletedThreeWorlds ? DAILY_SYNERGY_REWARD.diamonds : 0;
                const synW = synRes.justCompletedThreeWorlds ? DAILY_SYNERGY_REWARD.wood : 0;
                const gemBonusD = triadGem
                  ? triadGem.duplicateBonusDiamonds + triadGem.milestoneDiamonds
                  : 0;
                const gemBonusW = triadGem ? triadGem.milestoneWood : 0;
                let nextQuestItems = [...prev.quests.items];
                nextQuestItems = applyQuestEvent(nextQuestItems, {
                  type: 'fl_complete_runs',
                  amount: 1,
                });
                if (summary.cleanGates > 0) {
                  nextQuestItems = applyQuestEvent(nextQuestItems, {
                    type: 'fl_clean_gates',
                    amount: summary.cleanGates,
                  });
                }
                if (summary.stroopClean > 0) {
                  nextQuestItems = applyQuestEvent(nextQuestItems, {
                    type: 'fl_stroop_clean',
                    amount: summary.stroopClean,
                  });
                }
                if (summary.diamondsEarned > 0) {
                  nextQuestItems = applyQuestEvent(nextQuestItems, {
                    type: 'collect_diamonds',
                    amount: summary.diamondsEarned,
                  });
                }
                const totalD = summary.diamondsEarned + synD + gemBonusD;
                return {
                  ...prev,
                  diamonds: prev.diamonds + totalD,
                  wood: prev.wood + summary.woodEarned + synW + gemBonusW,
                  uralGems: triadGem ? triadGem.nextGemsState : prev.uralGems,
                  dailySynergy: synRes.next,
                  dailyUsage: recordDailyRunSummary(prev.dailyUsage, totalD, todayKey, 1, 'focus'),
                  quests: {
                    ...prev.quests,
                    items: nextQuestItems,
                    luckyKeys: (prev.quests.luckyKeys ?? 0) + (synRes.justCompletedThreeWorlds ? triadKey : 0),
                  },
                };
              });
            }}
            onBackToHub={() => navigateTo('hub')}
            onActiveModeChange={setFocusImmersive}
          />
        )}

        {screen === 'wardrobe' && (
          <WardrobeScreen
            state={state}
            onEquipItem={handleEquipItem}
            onBuyItem={handleBuyItem}
            onOpenChest={handleOpenChest}
            onApplyPresetLook={handleApplyPresetLook}
            onOpenArtStudio={() => navigateTo('art-studio')}
          />
        )}

        {screen === 'art-studio' && (
          <ArtStudioScreen
            state={state}
            onSaveArtwork={handleSaveArtwork}
            onSetFramedPage={handleSetFramedPage}
            onBack={() => navigateTo('hub')}
          />
        )}

        {screen === 'quests' && (
          <QuestsScreen
            state={state}
            onClaimQuest={handleClaimQuest}
            onClaimLoginDay={handleClaimLoginDay}
            onOpenCollection={() => {
              setCollectionInitialTab('animals');
              setCollectionModalOpen(true);
            }}
          />
        )}

        {screen === 'parent' && (
          <ParentDashboard
            state={state}
            onUpdateState={setState}
            onBack={() => navigateTo('hub')}
            onOpenStory={handleOpenStoryReplay}
            onReplayTour={handleReplayTour}
            onResetGame={handleResetGame}
          />
        )}
      </main>

      {/* Battle End Summary Modal */}
      {battleSummary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Итоги экспедиции"
        >
          <div className="w-full max-w-sm rounded-3xl border border-amber-400/40 bg-[#1a1640] p-6 text-center shadow-2xl space-y-4">
            <div className="text-xs font-extrabold text-emerald-300">
              {battleSummary.won ? 'Экспедиция пройдена!' : 'Возвращение к костру'}
            </div>
            <h2 className="font-display text-2xl font-black text-white">
              {battleSummary.won ? 'Блестящая победа!' : 'Хорошая тренировка!'}
            </h2>

            {battleSummary.won && MILESTONE_NIGHTS.has(state.nightsSurvived) && (
              <div className="rounded-2xl border border-amber-300/50 bg-amber-400/15 p-2.5 text-xs font-black text-amber-200">
                {state.nightsSurvived === 99
                  ? 'ВЕЛИКИЙ РАССВЕТ! Ночь 99 пройдена! Бонус +150 💎 и титул «Хранительница Рассвета»!'
                  : `Юбилейная Ночь ${state.nightsSurvived}! Бонус костра +10 💎!`}
              </div>
            )}

            {battleSummary.won && freshChronicleNight !== null && (() => {
              const chronicle = getMilestoneForNight(freshChronicleNight);
              if (!chronicle) return null;
              return (
                <div
                  data-testid="chronicle-story-card"
                  className="rounded-2xl border border-violet-300/45 bg-gradient-to-br from-violet-950/90 to-indigo-950/90 p-3 text-left space-y-1"
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    📜 Страница Лесной Хроники
                  </div>
                  <div className="text-xs font-black text-white">
                    {chronicle.emoji ? `${chronicle.emoji} ` : ''}
                    {chronicle.chronicleTitle}
                  </div>
                  <p className="text-[11px] text-indigo-100/90 leading-relaxed">
                    {chronicle.chronicleText}
                  </p>
                </div>
              );
            })()}

            {battleSummary.won && freshGemDrop && (
              <div
                data-testid="battle-gem-drop-card"
                className={`rounded-2xl border p-3 text-left flex items-center gap-3 bg-gradient-to-br from-[#2f1747] via-[#1c1033] to-[#121636] ${GEM_RARITY_STYLES[freshGemDrop.gem.rarity].ring} ${GEM_RARITY_STYLES[freshGemDrop.gem.rarity].glow}`}
              >
                <UralGemIcon gem={freshGemDrop.gem} className="w-14 h-14 shrink-0" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                      {freshGemDrop.isNew ? '💎 НАЙДЕН САМОЦВЕТ!' : '💎 ПОВТОРНЫЙ САМОЦВЕТ'}
                    </span>
                    <span className={`rounded-md border px-1.5 py-0.2 text-[8.5px] font-black ${GEM_RARITY_STYLES[freshGemDrop.gem.rarity].badge}`}>
                      {GEM_RARITY_LABELS[freshGemDrop.gem.rarity]}
                    </span>
                  </div>
                  <div className="text-xs font-black text-amber-200 truncate">
                    {freshGemDrop.gem.name}
                  </div>
                  <div className="text-[10px] text-indigo-100/90 leading-snug line-clamp-2">
                    {freshGemDrop.isNew
                      ? freshGemDrop.gem.facts[0]
                      : `Уже в шкатулке! Бонус +${freshGemDrop.duplicateBonusDiamonds} 💎`}
                  </div>
                  {freshGemDrop.unlockedMilestones.length > 0 && (
                    <div className="text-[10px] font-black text-emerald-300 pt-0.5">
                      Набор {freshGemDrop.unlockedMilestones[freshGemDrop.unlockedMilestones.length - 1]}/12! +{freshGemDrop.milestoneDiamonds} 💎 и +{freshGemDrop.milestoneWood} 🪵
                      {freshGemDrop.unlockedMasterTitle ? ` · Титул «${GEM_MASTER_TITLE}»!` : ''}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-indigo-950/90 p-2.5">
                <div className="text-[11px] text-indigo-300">Алмазы</div>
                <div className="font-mono-nums text-lg font-black text-amber-300">
                  +{battleSummary.diamondsEarned}
                </div>
              </div>
              <div className="rounded-2xl bg-indigo-950/90 p-2.5">
                <div className="text-[11px] text-indigo-300">Верно</div>
                <div className="font-mono-nums text-lg font-black text-emerald-300">
                  {battleSummary.correctCount}/{battleSummary.totalAnswered}
                </div>
              </div>
              <div className="rounded-2xl bg-indigo-950/90 p-2.5">
                <div className="text-[11px] text-indigo-300">Дрова</div>
                <div className="font-mono-nums text-lg font-black text-orange-300">
                  +{battleSummary.woodEarned}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setBattleSummary(null);
                  setFreshGemDrop(null);
                  navigateTo('hub');
                }}
                className="game-btn rounded-2xl bg-indigo-900 py-3 text-xs font-extrabold text-white"
              >
                В лагерь
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('portal');
                  setBattleSummary(null);
                  setFreshChronicleNight(null);
                  setFreshGemDrop(null);
                  if (unlockModalQueue.length > 0) {
                    navigateTo('expedition-setup');
                  } else if (activeConfig) {
                    handleStartBattle(activeConfig);
                  } else {
                    navigateTo('expedition-setup');
                  }
                }}
                className="game-btn rounded-2xl bg-emerald-400 py-3 text-xs font-black text-slate-950"
              >
                {unlockModalQueue.length > 0 ? 'К новым тропам!' : 'Ещё разок!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Mode Unlock Celebration Modal */}
      {!battleSummary && unlockModalQueue.length > 0 && (() => {
        const currentUnlock = unlockModalQueue[0];
        return (
          <div
            data-testid="mode-unlock-modal"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Открыт новый режим"
          >
            <div className="relative overflow-hidden w-full max-w-sm rounded-3xl border-2 border-amber-300/70 bg-gradient-to-b from-[#2f235f] to-[#17133a] p-6 text-center shadow-[0_0_40px_rgba(251,191,36,0.35)] space-y-4">
              <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-75">
                <span className="absolute left-[10%] top-[14%] h-2.5 w-2.5 rounded-full bg-amber-300 animate-ping" />
                <span className="absolute right-[14%] top-[18%] h-2 w-2 rounded-full bg-pink-400 animate-bounce" />
                <span className="absolute left-[20%] bottom-[22%] h-2 w-2 rounded-full bg-emerald-300 animate-bounce" />
                <span className="absolute right-[18%] bottom-[16%] h-2.5 w-2.5 rounded-full bg-sky-300 animate-ping" />
              </div>

              <div className="relative text-5xl leading-none">{currentUnlock.emoji}</div>
              <div className="relative space-y-1">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  ОТКРЫТ НОВЫЙ РЕЖИМ!
                </div>
                <h3 className="font-display text-2xl font-black text-white">
                  {currentUnlock.title}
                </h3>
                <p className="text-xs font-bold text-indigo-100/90 leading-relaxed pt-1">
                  {currentUnlock.description}
                </p>
              </div>
              <button
                type="button"
                data-testid="mode-unlock-ok-btn"
                onClick={() => {
                  audioEngine.playSfx('victory');
                  setUnlockModalQueue((prev) => prev.slice(1));
                }}
                className="relative game-btn w-full rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-3 text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
              >
                Ура, погнали!
              </button>
            </div>
          </div>
        );
      })()}

      {/* Interactive Campfire 99 Nights & Wood Upgrade Modal */}
      {campfireModalOpen && (
        <CampfireModal
          state={state}
          onClose={() => setCampfireModalOpen(false)}
          onStokeWood={handleStokeCampfire}
          onUpdateHeroOath={(nextOath) =>
            setState((prev) => ({
              ...prev,
              heroOath: nextOath,
            }))
          }
          onOpenCollection={() => {
            setCampfireModalOpen(false);
            setCollectionInitialTab('animals');
            setCollectionModalOpen(true);
          }}
          onOpenChronicle={() => {
            setCampfireModalOpen(false);
            setCollectionInitialTab('chronicle');
            setCollectionModalOpen(true);
          }}
          onOpenStory={handleOpenStoryReplay}
        />
      )}

      {/* Forest Collection Journal Modal */}
      {collectionModalOpen && (
        <CollectionModal
          state={state}
          initialTab={collectionInitialTab}
          onClose={() => setCollectionModalOpen(false)}
        />
      )}

      {/* Animated Splash Screen */}
      {showSplash && (
        <SplashScreen
          avatar={state.avatar}
          nightsSurvived={state.nightsSurvived}
          isReturning={isReturningPlayer}
          onStartOrContinue={handleSplashStartOrContinue}
          onOpenStory={handleOpenStoryReplay}
        />
      )}

      {/* 8-Chapter Interactive Story Onboarding */}
      {showStory && (
        <StoryOnboarding
          avatar={state.avatar}
          initialOath={state.heroOath}
          isReplay={storyIsReplay}
          canClaimGift={!state.welcomeGiftClaimed && !isReturningPlayer}
          onComplete={handleStoryComplete}
          onSkip={handleStorySkip}
        />
      )}

      {/* 3-Step Live Hub Spotlight Tour */}
      {shouldShowHubTour && !shouldShowDailyLimitModal && (
        <HubSpotlightTour onComplete={handleFinishTour} />
      )}

      {/* Cozy Daily Screen Time Limit Screen (deferred until active run finishes) */}
      {shouldShowDailyLimitModal && (
        <DailyLimitModal
          state={state}
          onAddBonusMinutes={(mins) => {
            setState((prev) => ({
              ...prev,
              dailyUsage: addDailyBonusMinutes(prev.dailyUsage, mins, getLocalDateKey()),
            }));
          }}
          onOpenParentDashboard={() => navigateTo('parent')}
        />
      )}

      {/* Bottom Quick-Nav Bar (hidden during active combat or Word Tower floor building) */}
      {!hideGlobalChrome && (
        <nav
          aria-label="Быстрая навигация"
          className="pb-nav-safe fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#13112c]/95 backdrop-blur-md shadow-[0_-10px_28px_rgba(0,0,0,0.5)] px-3 pt-2"
        >
          <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
            {(
              [
                {id: 'hub', label: 'Лагерь', icon: Home},
                {id: 'expedition-setup', label: 'Играть!', icon: Swords},
                {id: 'wardrobe', label: 'Гардероб', icon: Shirt},
                {id: 'quests', label: 'Квесты', icon: ScrollText, badge: hasUnclaimedQuests},
              ] as Array<{
                id: ScreenId;
                label: string;
                icon: React.ComponentType<{className?: string}>;
                badge?: boolean;
              }>
            ).map((tab) => {
              const Icon = tab.icon;
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    navigateTo(tab.id);
                  }}
                  className={`game-btn relative flex flex-col items-center justify-center rounded-2xl py-1.5 transition whitespace-nowrap ${
                    active
                      ? 'bg-amber-400 text-slate-950 font-black shadow'
                      : 'text-indigo-200 hover:bg-white/5 font-bold'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] mt-0.5">{tab.label}</span>
                  {tab.badge && !active && (
                    <span className="absolute top-1 right-3 h-2.5 w-2.5 rounded-full bg-rose-500" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
