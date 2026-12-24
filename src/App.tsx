import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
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
import {AchievementPostcardModal} from './components/camp/AchievementPostcardModal';
import {CampfireModal} from './components/camp/CampfireModal';
import {CollectionModal, type CollectionTab} from './components/camp/CollectionModal';
import {DailyLimitModal} from './components/camp/DailyLimitModal';
import {ParentLockOverlay} from './components/camp/ParentLockOverlay';
import {FriendStoryModal} from './components/camp/FriendStoryModal';
import {FriendUnlockModal} from './components/camp/FriendUnlockModal';
import {BirthdayCakeModal} from './components/camp/BirthdayCakeModal';
import {NewYearGiftModal} from './components/camp/NewYearGiftModal';
import {PetCareModal} from './components/camp/PetCareModal';
import {CampHub} from './components/hub/CampHub';
import {WorldPickerModal} from './components/hub/WorldPickerModal';
import {SplashScreen} from './components/onboarding/SplashScreen';
import {IntroCinemaFlow} from './components/onboarding/IntroCinemaFlow';
import {ParentDashboard, type ParentDashboardTab} from './components/parent/ParentDashboard';
import {PWAInstallBanner} from './components/pwa/PWAInstallBanner';
import {QuestsScreen} from './components/quests/QuestsScreen';
import {type ChestOpenMode} from './components/quests/LuckyChestModal';
import {getLuckyChestStatus} from './components/quests/luckyChestLogic';
import {TouchSparkles} from './components/fx/TouchSparkles';
import {ArtStudioScreen, type CreativeStudioTab} from './components/art/ArtStudioScreen';
import {completeGuitarMelody} from './data/guitarMelodies';
import {UralGemIcon} from './components/gems/UralGemIcon';
import {WardrobeScreen} from './components/wardrobe/WardrobeScreen';
import {
  CAMPFIRE_TIERS,
  SAVED_ANIMALS_INFO,
  type SavedAnimalInfo,
  computeCampfireStateFromWood,
  computeUnlockedFriends,
} from './data/campfireProgress';
import {
  MAX_CAMPFIRE_SEATED_FRIENDS,
  resolveCampfireFriendIds,
} from './data/savedFriends';
import {
  claimAchievementReward,
  getUnclaimedAchievements,
  type AchievementDef,
} from './data/achievements';
import type {PetTreatReward} from './data/petCare';
import {
  BIRTHDAY_GIFT_DIAMONDS,
  BIRTHDAY_GIFT_WOOD,
  canShowBirthdayGift,
} from './data/birthday';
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
  exchangeDuplicateGem,
  rollGemDrop,
  type GemDropResult,
} from './data/uralGems';
import {
  BOSS_WINS_FOR_KEY,
  CHEST_COST,
  DAILY_CHEST_LIMIT,
  WARDROBE_CATALOG,
} from './data/wardrobeCatalog';
import {FocusLabyrinthScreen} from './games/focus-labyrinth/FocusLabyrinthScreen';
import {ExpeditionSetup} from './games/math-forest/ExpeditionSetup';
import {type BattleResultSummary, MathBattleArena} from './games/math-forest/MathBattleArena';
import {
  normalizeFactKeyPair,
  normalizeSrsFacts,
  parseFactKey,
  recordWeeklyActivity,
  updateSrsFact,
} from './games/math-forest/srsLogic';
import {getMilestoneForNight} from './games/math-forest/content/bossChronicles';
import {getNewlyUnlockedItems, type UnlockDescriptor} from './games/math-forest/progression';
import {WordTowerScreen} from './games/word-tower/WordTowerScreen';
import {CAMPFIRE_CALENDAR, applyQuestEvent, getLocalDateKey} from './quests/questGenerator';
import {
  createInitialPlayerState,
  hasExistingProgress,
  hashOutfit,
  loadPlayerState,
  previewPlayerStateJson,
  readStateFromIndexedDb,
  savePlayerState,
  wasLocalStorageEmptyOrCorruptOnBoot,
} from './state/storage';
import {
  hasMeaningfulProgress,
  loadCloudBackupConfig,
  saveCloudBackupConfig,
  shouldAutoBackup,
  uploadCloudBackup,
} from './state/cloudBackup';
import {
  STARTER_QUEST_REWARD,
  STARTER_WARDROBE_GIFT_ITEM_ID,
  getArtStudioLockedMessage,
  getEffectiveFtueStage,
  isArtStudioUnlocked,
  isFtueActive,
  shouldSuppressDistractingPopups,
} from './state/ftue';
import {
  isParentLockActive,
  isParentLockExpired,
  normalizeParentLockFields,
} from './state/parentLock';
import {
  NEW_YEAR_GIFT_DIAMONDS,
  NEW_YEAR_GIFT_ITEM_ID,
  NEW_YEAR_GIFT_WOOD,
  canShowNewYearGift,
  resolveSeasonalTheme,
} from './theme/seasons';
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
  const [artStudioTab] = useState<CreativeStudioTab>(() => {
    if (typeof window !== 'undefined') {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab === 'album' || tab === 'guitar' || tab === 'gallery') {
        return tab;
      }
    }
    return 'album';
  });

  const [activeConfig, setActiveConfig] = useState<ExpeditionConfig | null>(null);
  const [battleSummary, setBattleSummary] = useState<BattleResultSummary | null>(null);
  const [campfireModalOpen, setCampfireModalOpen] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [collectionInitialTab, setCollectionInitialTab] = useState<CollectionTab>('animals');
  const [petCareOpen, setPetCareOpen] = useState(false);
  const [postcardOpen, setPostcardOpen] = useState(false);
  const [medalToast, setMedalToast] = useState<AchievementDef | null>(null);
  const seenUnclaimedMedalsRef = useRef<Set<string> | null>(null);
  const medalToastTimerRef = useRef<number | null>(null);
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
  const [friendUnlockQueue, setFriendUnlockQueue] = useState<SavedAnimalInfo[]>([]);
  const [activeFriendUnlockStory, setActiveFriendUnlockStory] = useState<SavedAnimalInfo | null>(null);
  const [freshChronicleNight, setFreshChronicleNight] = useState<number | null>(null);
  const [freshGemDrop, setFreshGemDrop] = useState<GemDropResult | null>(null);
  const [wordTowerImmersive, setWordTowerImmersive] = useState(false);
  const [focusImmersive, setFocusImmersive] = useState(false);
  const [synergyToast, setSynergyToast] = useState<string | null>(null);
  const [newYearGiftMode, setNewYearGiftMode] = useState<null | 'claim' | 'preview'>(null);
  const [parentPreUnlocked, setParentPreUnlocked] = useState(false);
  const [parentInitialTab, setParentInitialTab] = useState<ParentDashboardTab>('progress');
  const [lockNowMs, setLockNowMs] = useState<number>(() => Date.now());
  const [worldUnlockedModalOpen, setWorldUnlockedModalOpen] = useState(false);
  const [artStudioUnlockedModalOpen, setArtStudioUnlockedModalOpen] = useState(false);
  const [diamondCoachOpen, setDiamondCoachOpen] = useState(false);
  const [worldPickerOpen, setWorldPickerOpen] = useState(false);
  const [birthdayDismissed, setBirthdayDismissed] = useState(false);
  const [diamondBounceKey, setDiamondBounceKey] = useState(0);
  const prevDiamondsRef = useRef<number>(state.diamonds);
  const claimInFlightRef = useRef<Set<string>>(new Set());
  const [idbChecked, setIdbChecked] = useState<boolean>(
    () => !wasLocalStorageEmptyOrCorruptOnBoot()
  );
  const cloudBackupInFlightRef = useRef(false);
  const lastCloudAttemptRef = useRef<number | undefined>(undefined);
  const urgentCloudBackupRef = useRef(false);
  const prevHighestTowerFloorRef = useRef<number>(state.wordTower?.highestFloor ?? 0);

  const guardClaim = (key: string, fn: () => void, lockMs = 650) => {
    if (claimInFlightRef.current.has(key)) return;
    claimInFlightRef.current.add(key);
    try {
      fn();
    } finally {
      window.setTimeout(() => {
        claimInFlightRef.current.delete(key);
      }, lockMs);
    }
  };

  useEffect(() => {
    if (state.diamonds > prevDiamondsRef.current) {
      setDiamondBounceKey((k) => k + 1);
    }
    prevDiamondsRef.current = state.diamonds;
  }, [state.diamonds]);

  const closestWardrobeGoal = useMemo(() => {
    const ownedSet = new Set(state.ownedItems);
    const candidates = WARDROBE_CATALOG.filter(
      (item) => !item.seasonalExclusive && !ownedSet.has(item.id) && item.price > 0
    ).sort((a, b) => a.price - b.price);
    return candidates[0] ?? null;
  }, [state.ownedItems]);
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

  // Restore latest mirror from IndexedDB if localStorage was empty or corrupt on boot
  useEffect(() => {
    if (idbChecked) return;
    let cancelled = false;
    void readStateFromIndexedDb()
      .then((raw) => {
        if (cancelled) return;
        if (raw) {
          const preview = previewPlayerStateJson(raw);
          if (preview && hasMeaningfulProgress(preview.state)) {
            savePlayerState(preview.state);
            setState(preview.state);
          }
        }
      })
      .catch(() => {
        // Silently ignore IndexedDB failures
      })
      .finally(() => {
        if (!cancelled) {
          setIdbChecked(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [idbChecked]);

  useEffect(() => {
    if (!idbChecked) return;
    savePlayerState(state);
  }, [state, idbChecked]);

  const runSilentCloudBackup = useCallback(
    (snapshot: PlayerState, ignoreThrottle: boolean) => {
      if (cloudBackupInFlightRef.current) return;
      if (!hasMeaningfulProgress(snapshot)) return;
      const cfg = loadCloudBackupConfig();
      const serverUrl = (snapshot.push?.serverUrl || cfg.serverUrl || '').trim();
      const backupKey = (snapshot.cloudBackupKey || cfg.backupKey || '').trim();
      if (!serverUrl || !backupKey) return;

      const now = Date.now();
      const lastAttempt =
        lastCloudAttemptRef.current ?? snapshot.lastCloudBackupAt ?? cfg.lastBackupAt;
      if (!ignoreThrottle && !shouldAutoBackup(now, lastAttempt)) return;

      cloudBackupInFlightRef.current = true;
      lastCloudAttemptRef.current = now;

      void uploadCloudBackup({
        serverUrl,
        backupKey,
        state: snapshot,
        force: false,
      })
        .then((res) => {
          if (res.ok) {
            const savedAt = res.savedAt ?? Date.now();
            lastCloudAttemptRef.current = savedAt;
            saveCloudBackupConfig({serverUrl, backupKey, lastBackupAt: savedAt});
            setState((prev) =>
              prev.lastCloudBackupAt === savedAt
                ? prev
                : {...prev, lastCloudBackupAt: savedAt}
            );
          }
        })
        .catch(() => {
          // Silently swallow offline/network errors during automatic backup
        })
        .finally(() => {
          cloudBackupInFlightRef.current = false;
        });
    },
    []
  );

  // Detect Word Tower floor completion for immediate silent cloud backup
  useEffect(() => {
    if (!idbChecked) return;
    const curFloor = state.wordTower?.highestFloor ?? 0;
    if (curFloor > prevHighestTowerFloorRef.current) {
      urgentCloudBackupRef.current = true;
    }
    prevHighestTowerFloorRef.current = curFloor;
  }, [state.wordTower?.highestFloor, idbChecked]);

  // Quiet cloud auto-backup: immediate after key milestones, otherwise ~every 5 min
  useEffect(() => {
    if (!idbChecked) return;
    const urgent = urgentCloudBackupRef.current;
    if (urgent) {
      urgentCloudBackupRef.current = false;
      const t = window.setTimeout(() => runSilentCloudBackup(state, true), 180);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => runSilentCloudBackup(state, false), 2000);
    return () => window.clearTimeout(t);
  }, [state, idbChecked, runSilentCloudBackup]);

  // Track calm evening visit after 20:00 local time once per calendar day
  useEffect(() => {
    const checkSleepyEvening = () => {
      const now = new Date();
      if (now.getHours() < 20) return;
      const todayKey = getLocalDateKey(now);
      setState((prev) => {
        if (prev.lastSleepyEveningDate === todayKey) return prev;
        return {
          ...prev,
          sleepyEveningCount: (prev.sleepyEveningCount ?? 0) + 1,
          lastSleepyEveningDate: todayKey,
        };
      });
    };
    checkSleepyEvening();
    const timer = window.setInterval(checkSleepyEvening, 5 * 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Announce newly unlocked unclaimed medals with golden floating toast & fanfare SFX (suppressed during FTUE)
  useEffect(() => {
    const unclaimed = getUnclaimedAchievements(state);
    if (seenUnclaimedMedalsRef.current === null) {
      seenUnclaimedMedalsRef.current = new Set(unclaimed.map((a) => a.def.id));
      return;
    }
    const fresh = unclaimed.find((a) => !seenUnclaimedMedalsRef.current!.has(a.def.id));
    unclaimed.forEach((a) => seenUnclaimedMedalsRef.current!.add(a.def.id));
    if (fresh && !shouldSuppressDistractingPopups(state)) {
      audioEngine.playSfx('victory');
      setMedalToast(fresh.def);
      if (medalToastTimerRef.current !== null) {
        window.clearTimeout(medalToastTimerRef.current);
      }
      medalToastTimerRef.current = window.setTimeout(() => {
        setMedalToast(null);
      }, 6500);
    }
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

  const effectiveFtue = getEffectiveFtueStage(state);
  const ftueActive = isFtueActive(state);
  const artStudioOpen = !ftueActive && isArtStudioUnlocked(state);

  const navigateTo = (next: ScreenId) => {
    if (next === 'art-studio' && !artStudioOpen) {
      audioEngine.playSfx('tap');
      setSynergyToast(getArtStudioLockedMessage(state));
      window.setTimeout(() => setSynergyToast(null), 5000);
      return;
    }

    if (
      next === 'hub' &&
      screen === 'wardrobe' &&
      effectiveFtue === 'wardrobe' &&
      state.starterWardrobeGiftClaimed
    ) {
      setState((prev) => ({
        ...prev,
        ftueStage: 'complete',
      }));
      setWorldUnlockedModalOpen(true);
    }

    setBattleSummary(null);
    if (next !== 'parent') {
      setParentPreUnlocked(false);
      setParentInitialTab('progress');
    }
    setScreen(next);
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  };

  const hasUnclaimedQuests = useMemo(() => {
    if (effectiveFtue === 'mine') return false;
    if (effectiveFtue === 'quests' && !state.starterQuestClaimed) return true;
    const qReady = state.quests.items.some((q) => !q.claimed && q.progress >= q.target);
    const calReady = CAMPFIRE_CALENDAR.some(
      (c) => c.day <= state.quests.loginStreak && !state.quests.claimedLoginDays.includes(c.day)
    );
    const chestReady = getLuckyChestStatus(state, getLocalDateKey()).showRedDot;
    return qReady || calReady || chestReady;
  }, [effectiveFtue, state.diamonds, state.quests, state.starterQuestClaimed]);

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
    if (state.wood <= 0) return;
    const prevUnlocked = new Set(
      computeUnlockedFriends(
        Math.max(1, state.campfireLevel ?? 1),
        state.nightsSurvived,
        state.savedAnimals
      )
    );
    const nextSpentNow = (state.campfireWoodSpent ?? 0) + 1;
    const {level: nextLevelNow} = computeCampfireStateFromWood(nextSpentNow);
    const nextUnlockedIds = computeUnlockedFriends(
      nextLevelNow,
      state.nightsSurvived,
      state.savedAnimals
    );
    const freshlyUnlocked = SAVED_ANIMALS_INFO.filter(
      (a) => nextUnlockedIds.includes(a.id) && !prevUnlocked.has(a.id)
    );
    if (freshlyUnlocked.length > 0) {
      audioEngine.playSfx('victory');
      setFriendUnlockQueue((q) => [...q, ...freshlyUnlocked]);
    }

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

  const handleToggleCampfireFriend = (friendId: string) => {
    setState((prev) => {
      const unlockedIds = computeUnlockedFriends(
        Math.max(1, prev.campfireLevel ?? 1),
        prev.nightsSurvived,
        prev.savedAnimals
      );
      if (!unlockedIds.includes(friendId)) return prev;
      const currentSeated = resolveCampfireFriendIds(unlockedIds, prev.campfireFriends);
      const nextSeated = currentSeated.includes(friendId)
        ? currentSeated.filter((id) => id !== friendId)
        : [...currentSeated, friendId].slice(-MAX_CAMPFIRE_SEATED_FRIENDS);
      return {
        ...prev,
        campfireFriends: nextSeated,
      };
    });
  };

  const handleInviteFriendToCampfire = (friendId: string) => {
    setState((prev) => {
      const unlockedIds = computeUnlockedFriends(
        Math.max(1, prev.campfireLevel ?? 1),
        prev.nightsSurvived,
        prev.savedAnimals
      );
      if (!unlockedIds.includes(friendId)) return prev;
      const currentSeated = resolveCampfireFriendIds(unlockedIds, prev.campfireFriends);
      const nextSeated = currentSeated.includes(friendId)
        ? currentSeated
        : [...currentSeated, friendId].slice(-MAX_CAMPFIRE_SEATED_FRIENDS);
      return {
        ...prev,
        campfireFriends: nextSeated,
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

  const handleBuyItems = (items: CatalogItem[]) => {
    setState((prev) => {
      const ownedSet = new Set(prev.ownedItems);
      const uniqueToBuy = items.filter((it, idx, arr) =>
        !it.unlockHint &&
        !ownedSet.has(it.id) &&
        arr.findIndex((x) => x.id === it.id) === idx
      );
      if (uniqueToBuy.length === 0) return prev;
      const totalPrice = uniqueToBuy.reduce((acc, it) => acc + Math.max(0, it.price), 0);
      if (prev.diamonds < totalPrice) return prev;

      const nextAvatar = {...prev.avatar};
      const nextOwned = [...prev.ownedItems];
      for (const it of uniqueToBuy) {
        nextOwned.push(it.id);
        nextAvatar[it.category] = it.id;
      }
      const nextHash = hashOutfit(nextAvatar);
      return {
        ...prev,
        diamonds: prev.diamonds - totalPrice,
        ownedItems: nextOwned,
        avatar: nextAvatar,
        outfitChangedSinceLastBattle:
          prev.outfitChangedSinceLastBattle || nextHash !== prev.lastBattleOutfitHash,
      };
    });
  };

  const handleExchangeGem = (gemId: string) => {
    setState((prev) => {
      const result = exchangeDuplicateGem(prev.uralGems, gemId);
      if (!result) return prev;
      return {
        ...prev,
        diamonds: prev.diamonds + result.diamondsEarned,
        uralGems: result.nextGemsState,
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
        const bossWins = prev.quests.bossWinsTowardKey ?? 0;
        if (keys > 0) {
          nextQuests.luckyKeys = keys - 1;
        } else if (bossWins >= BOSS_WINS_FOR_KEY) {
          nextQuests.bossWinsTowardKey = bossWins - BOSS_WINS_FOR_KEY;
        } else {
          return prev;
        }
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
        return {
          ...prev,
          diamonds: nextDiamonds,
          ownedItems: Array.from(new Set([...prev.ownedItems, reward.item.id])),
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
    urgentCloudBackupRef.current = true;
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

  const handleCompleteGuitarMelody = (melodyId: string) => {
    const preview = completeGuitarMelody(state, melodyId);
    if (preview.isFirstCompletion) {
      setState((prev) => completeGuitarMelody(prev, melodyId).nextState);
    }
    return {
      awardedDiamonds: preview.awardedDiamonds,
      isFirstCompletion: preview.isFirstCompletion,
    };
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
      const nextSrsFacts = normalizeSrsFacts(prev.srsFacts);
      let nextQuestItems = [...prev.quests.items];
      let mathSolvedDelta = 0;
      let mathCorrectDelta = 0;

      for (const ev of summary.factEvents) {
        mathSolvedDelta += 1;
        if (ev.correct) mathCorrectDelta += 1;
        if (ev.factKey) {
          const cur = nextFactStats[ev.factKey] || {attempts: 0, correct: 0, totalTimeMs: 0};
          nextFactStats[ev.factKey] = {
            attempts: cur.attempts + 1,
            correct: cur.correct + (ev.correct ? 1 : 0),
            totalTimeMs: cur.totalTimeMs + ev.timeMs,
          };
          const canonKey = normalizeFactKeyPair(ev.factKey);
          if (parseFactKey(canonKey)) {
            nextSrsFacts[canonKey] = updateSrsFact(nextSrsFacts[canonKey], ev.correct, todayKeyNowFinish);
          }
        }
        if (ev.format === 'order-ops') {
          const orderCur = nextOpStats['order-ops'] || {attempts: 0, correct: 0};
          nextOpStats['order-ops'] = {
            attempts: orderCur.attempts + 1,
            correct: orderCur.correct + (ev.correct ? 1 : 0),
          };
        } else {
          const opCur = nextOpStats[ev.operation] || {attempts: 0, correct: 0};
          nextOpStats[ev.operation] = {
            attempts: opCur.attempts + 1,
            correct: opCur.correct + (ev.correct ? 1 : 0),
          };
        }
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

      const nextFtueStage =
        summary.won && getEffectiveFtueStage(prev) === 'mine' ? 'quests' : prev.ftueStage;

      const nextState: PlayerState = {
        ...prev,
        ftueStage: nextFtueStage,
        nightsSurvived: nextNights,
        campfireWarmth: Math.min(100, prev.campfireWarmth + (summary.won ? 20 : 5)),
        diamonds: prev.diamonds + earnedTotal,
        wood: prev.wood + effectiveSummaryWood + gemBonusWood + synWood,
        dailySynergy: synRes ? synRes.next : prev.dailySynergy,
        triadCompletedCount:
          (prev.triadCompletedCount ?? 0) + (synRes?.justCompletedThreeWorlds ? 1 : 0),
        sniperWinCount:
          (prev.sniperWinCount ?? 0) +
          (summary.won && summary.totalAnswered > 0 && summary.correctCount === summary.totalAnswered
            ? 1
            : 0),
        dailyUsage: recordDailyRunSummary(
          prev.dailyUsage,
          earnedTotal,
          todayKey,
          1,
          summary.won ? 'math' : undefined,
          {
            addWood: effectiveSummaryWood + gemBonusWood + synWood,
            addProblemsSolved: mathSolvedDelta,
          }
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
        bossEnragedWinCount:
          (prev.bossEnragedWinCount ?? 0) +
          (summary.won && summary.bossEnragedWin ? 1 : 0),
        lastBattleOutfitHash: hashOutfit(prev.avatar),
        outfitChangedSinceLastBattle: false,
        factStats: nextFactStats,
        opStats: nextOpStats,
        srsFacts: nextSrsFacts,
        weeklyLog: recordWeeklyActivity(prev.weeklyLog, todayKeyNowFinish, {
          mathSolved: mathSolvedDelta,
          mathCorrect: mathCorrectDelta,
        }),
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
    urgentCloudBackupRef.current = true;

    // Trigger celebration modals cleanly outside the state updater (suppressed during FTUE)
    const suppressPostBattlePopups = isFtueActive(state);
    if (willCompleteTriad && !suppressPostBattlePopups) {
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

    if (!state.unlockAllModes && !suppressPostBattlePopups) {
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

    const prevFriendSet = new Set(
      computeUnlockedFriends(
        Math.max(1, state.campfireLevel ?? 1),
        state.nightsSurvived,
        state.savedAnimals
      )
    );
    const nextFriendIds = computeUnlockedFriends(
      Math.max(1, state.campfireLevel ?? 1),
      predictedNights,
      state.savedAnimals
    );
    const newlyRescuedFriends = SAVED_ANIMALS_INFO.filter(
      (f) => nextFriendIds.includes(f.id) && !prevFriendSet.has(f.id)
    );
    if (newlyRescuedFriends.length > 0 && !suppressPostBattlePopups) {
      setFriendUnlockQueue((q) => [...q, ...newlyRescuedFriends]);
    }
  };

  const handleClaimQuest = (questId: string) => {
    guardClaim(`quest:${questId}`, () => {
      setState((prev) => {
        const target = prev.quests.items.find((q) => q.id === questId);
        if (!target || target.claimed || target.progress < target.target) return prev;
        return {
          ...prev,
          diamonds: prev.diamonds + target.rewardDiamonds,
          wood: prev.wood + target.rewardWood,
          owlLettersReadCount:
            (prev.owlLettersReadCount ?? 0) + (target.scope === 'owl' ? 1 : 0),
          quests: {
            ...prev.quests,
            items: prev.quests.items.map((q) =>
              q.id === questId ? {...q, claimed: true} : q
            ),
          },
        };
      });
    });
  };

  const handleClaimStarterQuest = () => {
    guardClaim('starter-quest', () => {
      setState((prev) => {
        if (prev.starterQuestClaimed) return prev;
        const nextStage = getEffectiveFtueStage(prev) === 'quests' ? 'wardrobe' : prev.ftueStage;
        return {
          ...prev,
          starterQuestClaimed: true,
          ftueStage: nextStage,
          diamonds: prev.diamonds + STARTER_QUEST_REWARD.diamonds,
          wood: prev.wood + STARTER_QUEST_REWARD.wood,
        };
      });
      setSynergyToast('✨ Отлично! Загляни в Домик Стиля за подарком!');
      window.setTimeout(() => setSynergyToast(null), 4500);
    });
  };

  const handleClaimStarterWardrobeGift = (itemId: string) => {
    const targetId = itemId || STARTER_WARDROBE_GIFT_ITEM_ID;
    guardClaim('starter-wardrobe-gift', () => {
      setState((prev) => {
        if (prev.starterWardrobeGiftClaimed) return prev;
        const nextOwned = prev.ownedItems.includes(targetId)
          ? prev.ownedItems
          : [...prev.ownedItems, targetId];
        const nextAvatar = {
          ...prev.avatar,
          headAccessory: targetId,
        };
        return {
          ...prev,
          starterWardrobeGiftClaimed: true,
          ownedItems: nextOwned,
          avatar: nextAvatar,
          outfitChangedSinceLastBattle:
            prev.outfitChangedSinceLastBattle ||
            hashOutfit(nextAvatar) !== prev.lastBattleOutfitHash,
        };
      });
    });
  };

  const handleClaimAchievement = (achievementId: string) => {
    guardClaim(`medal:${achievementId}`, () => {
      setState((prev) => {
        const res = claimAchievementReward(prev, achievementId);
        if (res.claimedDef) {
          setMedalToast((cur) => (cur?.id === achievementId ? null : cur));
        }
        return res.nextState;
      });
    });
  };

  const handleFeedPet = (reward: PetTreatReward, dateKey: string) => {
    guardClaim(`pet-feed:${dateKey}`, () => {
      setState((prev) => {
        if (prev.lastPetFeedDate === dateKey) return prev;
        const curArt = prev.artStudio ?? {artworks: {}, framedPageId: null, artSparks: 0};
        return {
          ...prev,
          lastPetFeedDate: dateKey,
          diamonds: prev.diamonds + (reward.kind === 'diamonds' ? reward.amount : 0),
          wood: prev.wood + (reward.kind === 'wood' ? reward.amount : 0),
          artStudio:
            reward.kind === 'artSparks'
              ? {...curArt, artSparks: (curArt.artSparks ?? 0) + reward.amount}
              : curArt,
        };
      });
    });
  };

  const handleRecordOwlLetterRead = () => {
    setState((prev) => ({
      ...prev,
      owlLettersReadCount: (prev.owlLettersReadCount ?? 0) + 1,
    }));
  };

  const handleClaimLoginDay = (day: number) => {
    const reward = CAMPFIRE_CALENDAR.find((c) => c.day === day);
    if (!reward) return;
    guardClaim(`login-day:${day}`, () => {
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
    });
  };

  const isReturningPlayer = hasExistingProgress(state) || Boolean(state.introSeen);

  const handleSplashStartOrContinue = () => {
    setShowSplash(false);
    if (!state.introSeen) {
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
        ftueStage: storyIsReplay ? prev.ftueStage : prev.ftueStage ?? 'mine',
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
        ftueStage: prev.ftueStage ?? 'mine',
      }));
    }
    setScreen('hub');
  };

  const handleReplayTour = () => {
    setWorldUnlockedModalOpen(false);
    setArtStudioUnlockedModalOpen(false);
    setState((prev) => ({
      ...prev,
      introSeen: false,
      ftueStage: 'mine',
      starterQuestClaimed: false,
      starterWardrobeGiftClaimed: false,
      mathForestIntroSeen: false,
      unlockAllLocations: false,
    }));
    setScreen('hub');
    setShowSplash(false);
    setStoryIsReplay(false);
    setShowStory(true);
  };

  const handleResetGame = () => {
    const fresh = createInitialPlayerState();
    savePlayerState(fresh);
    setState(fresh);
    setActiveConfig(null);
    setBattleSummary(null);
    setCampfireModalOpen(false);
    setCollectionModalOpen(false);
    setWorldUnlockedModalOpen(false);
    setArtStudioUnlockedModalOpen(false);
    setScreen('hub');
    setStoryIsReplay(false);
    setShowStory(false);
    setShowSplash(true);
  };

  const audioIsOn = state.audio.musicEnabled || state.audio.sfxEnabled;

  // Celebratory modal when Творческая Мастерская unlocks (Day 5, Night 5, or parent toggle)
  useEffect(() => {
    if (
      screen !== 'hub' ||
      bypassIntro ||
      showSplash ||
      showStory ||
      battleSummary ||
      worldUnlockedModalOpen ||
      campfireModalOpen ||
      collectionModalOpen ||
      ftueActive ||
      !isArtStudioUnlocked(state) ||
      state.artStudioUnlockedNotified
    ) {
      return;
    }
    const alreadyUsedArtStudio =
      Object.keys(state.artStudio?.artworks ?? {}).length > 0 ||
      (state.completedGuitarMelodies?.length ?? 0) > 0;
    setState((prev) => ({
      ...prev,
      artStudioUnlockedNotified: true,
    }));
    if (!alreadyUsedArtStudio) {
      audioEngine.playSfx('victory');
      setArtStudioUnlockedModalOpen(true);
    }
  }, [
    screen,
    bypassIntro,
    showSplash,
    showStory,
    battleSummary,
    worldUnlockedModalOpen,
    campfireModalOpen,
    collectionModalOpen,
    ftueActive,
    state,
  ]);

  const activeSeasonalTheme = resolveSeasonalTheme(state.seasonalTheme);
  const showNewYearGift = canShowNewYearGift(state) && !ftueActive;
  const birthdayAvailableToday = !ftueActive && canShowBirthdayGift(state);
  const showBirthdayModal =
    screen === 'hub' &&
    !bypassIntro &&
    !showSplash &&
    !showStory &&
    !birthdayDismissed &&
    birthdayAvailableToday;
  const hasCampfireBadge = useMemo(() => {
    if (ftueActive) return false;
    const hasUnclaimedMedal = getUnclaimedAchievements(state).length > 0;
    const level = Math.max(1, state.campfireLevel ?? 1);
    const woodSpent = state.campfireWoodSpent ?? 0;
    const nextTier = CAMPFIRE_TIERS.find((t) => t.level === level + 1) ?? null;
    const canLevelUpCampfire = Boolean(
      nextTier && state.wood >= Math.max(1, nextTier.totalWoodRequired - woodSpent)
    );
    return hasUnclaimedMedal || canLevelUpCampfire;
  }, [ftueActive, state]);

  const handleClaimBirthdayGift = () => {
    guardClaim('birthday-gift', () => {
      const year = new Date().getFullYear();
      setState((prev) => {
        if (prev.lastBirthdayClaimedYear === year) return prev;
        return {
          ...prev,
          diamonds: prev.diamonds + BIRTHDAY_GIFT_DIAMONDS,
          wood: prev.wood + BIRTHDAY_GIFT_WOOD,
          lastBirthdayClaimedYear: year,
        };
      });
      setSynergyToast(
        `🎂 С Днём рождения, ${state.name}! +${BIRTHDAY_GIFT_DIAMONDS} 💎 и +${BIRTHDAY_GIFT_WOOD} 🪵!`
      );
      window.setTimeout(() => setSynergyToast(null), 5500);
    });
  };

  const handleClaimNewYearGift = (equipNow: boolean) => {
    const mode = newYearGiftMode;
    if (mode !== 'claim') {
      setNewYearGiftMode(null);
      return;
    }
    guardClaim('new-year-gift', () => {
      setNewYearGiftMode(null);
      setState((prev) => {
        if (prev.newYearGiftClaimed) return prev;
        const nextOwned = prev.ownedItems.includes(NEW_YEAR_GIFT_ITEM_ID)
          ? prev.ownedItems
          : [...prev.ownedItems, NEW_YEAR_GIFT_ITEM_ID];
        const nextAvatar = equipNow
          ? {...prev.avatar, headAccessory: NEW_YEAR_GIFT_ITEM_ID}
          : prev.avatar;
        const nextOutfitHash = hashOutfit(nextAvatar);
        const nextState: PlayerState = {
          ...prev,
          diamonds: prev.diamonds + NEW_YEAR_GIFT_DIAMONDS,
          wood: prev.wood + NEW_YEAR_GIFT_WOOD,
          ownedItems: nextOwned,
          avatar: nextAvatar,
          newYearGiftClaimed: true,
          outfitChangedSinceLastBattle: equipNow
            ? prev.outfitChangedSinceLastBattle || nextOutfitHash !== prev.lastBattleOutfitHash
            : prev.outfitChangedSinceLastBattle,
        };
        return nextState;
      });
      setSynergyToast(
        `🎄 С Новым годом! +${NEW_YEAR_GIFT_DIAMONDS} 💎, +${NEW_YEAR_GIFT_WOOD} 🪵 и ободок со снежинками!`
      );
      window.setTimeout(() => setSynergyToast(null), 5500);
    });
  };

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
  const parentLockActive = isParentLockActive(state, lockNowMs);
  const shouldShowParentLock = parentLockActive && screen !== 'parent';
  const isInActiveRun =
    (screen === 'battle' && !battleSummary) ||
    (screen === 'word-tower' && wordTowerImmersive) ||
    (screen === 'focus-labyrinth' && focusImmersive);
  const shouldShowDailyLimitModal =
    limitStatus.limitReached && !isInActiveRun && screen !== 'parent' && !shouldShowParentLock;

  // Poll auto-unlock expiry while parent lock is active
  useEffect(() => {
    if (!state.parentLockEnabled) return;
    const checkExpiry = () => {
      const now = Date.now();
      setLockNowMs(now);
      if (isParentLockExpired(state, now)) {
        setState((prev) => {
          if (!isParentLockExpired(prev, now)) return prev;
          return {
            ...prev,
            ...normalizeParentLockFields(prev, now),
          };
        });
      }
    };
    checkExpiry();
    const id = window.setInterval(checkExpiry, 5000);
    window.addEventListener('focus', checkExpiry);
    document.addEventListener('visibilitychange', checkExpiry);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', checkExpiry);
      document.removeEventListener('visibilitychange', checkExpiry);
    };
  }, [state.parentLockEnabled, state.parentLockUntil]);

  // Softly pause background music while parent lock screen is displayed (keeps musicEnabled intact!)
  useEffect(() => {
    if (!shouldShowParentLock) return;
    audioEngine.setTempMusicMuted(true);
    return () => {
      audioEngine.setTempMusicMuted(false);
    };
  }, [shouldShowParentLock]);

  // Dynamic iPhone status bar / Safari <meta name="theme-color"> per screen
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isSleepEvening =
      shouldShowDailyLimitModal ||
      (screen === 'hub' && new Date().getHours() >= 20);
    let nextColor = '#13112c';
    if (shouldShowParentLock) {
      nextColor = '#0a0c24';
    } else if (isSleepEvening) {
      nextColor = '#090814';
    } else if (screen === 'expedition-setup' || screen === 'battle') {
      nextColor = '#0b2928';
    } else if (screen === 'word-tower') {
      nextColor = '#2e1e47';
    } else if (screen === 'focus-labyrinth') {
      nextColor = '#0c3547';
    }
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = nextColor;
  }, [screen, shouldShowDailyLimitModal, shouldShowParentLock]);

  // Single active-time counter at root (paused when tab hidden, on lock screen, on limit screen, or in parent panel)
  useEffect(() => {
    if (shouldShowParentLock || shouldShowDailyLimitModal || screen === 'parent') return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setState((prev) => {
        if (prev.dailyLimitEnabled === false) return prev;
        if (isParentLockActive(prev, Date.now())) return prev;
        return {
          ...prev,
          dailyUsage: addDailyActiveSeconds(prev.dailyUsage, 1, getLocalDateKey()),
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [shouldShowParentLock, shouldShowDailyLimitModal, screen]);

  const hideGlobalChrome =
    screen === 'battle' ||
    (screen === 'word-tower' && wordTowerImmersive) ||
    (screen === 'focus-labyrinth' && focusImmersive);

  return (
    <div
      className={`relative flex flex-col bg-[#13112c] text-slate-50 overflow-x-hidden ${
        screen === 'wardrobe' ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'
      }`}
    >
      {/* Compact Top Game HUD */}
      {!hideGlobalChrome && (
      <header
        data-testid="app-top-header"
        className="pt-safe sticky top-0 z-40 flex items-center justify-between gap-1 sm:gap-2 border-b border-white/10 bg-[#13112c]/90 px-2 sm:px-3 py-2"
      >
        <button
          type="button"
          disabled={ftueActive && effectiveFtue !== 'wardrobe'}
          tabIndex={ftueActive && effectiveFtue !== 'wardrobe' ? -1 : 0}
          onClick={() => {
            if (ftueActive && effectiveFtue !== 'wardrobe') return;
            audioEngine.playSfx('tap');
            navigateTo('wardrobe');
          }}
          className={`game-btn flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-indigo-950/90 pr-2 sm:pr-3 pl-1 py-1 border border-white/10 transition min-w-0 ${
            ftueActive && effectiveFtue !== 'wardrobe' ? 'opacity-40 pointer-events-none' : ''
          }`}
        >
          <div className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 overflow-hidden rounded-xl bg-indigo-900/80 flex items-center justify-center">
            <ArinaAvatar avatar={state.avatar} showPet={false} animated={false} className="w-7 h-8 sm:w-8 sm:h-9 translate-y-0.5" />
          </div>
          <span className="text-[11px] sm:text-xs font-extrabold text-white truncate max-w-[54px] sm:max-w-none">
            {state.name}
          </span>
        </button>

        <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-black tabular-nums min-w-0">
          <button
            key={`dia-${diamondBounceKey}`}
            type="button"
            data-testid="hud-diamonds-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              setDiamondCoachOpen((open) => !open);
            }}
            aria-label={`Алмазы: ${state.diamonds}. Нажми для подсказки`}
            className={`game-btn flex items-center gap-1 rounded-xl bg-indigo-950/90 border border-amber-400/35 px-1.5 sm:px-2 py-1 sm:py-1.5 text-amber-300 hover:bg-indigo-900 whitespace-nowrap transition ${
              diamondBounceKey > 0 ? 'animate-pill-bounce' : ''
            }`}
          >
            <Gem className="w-3.5 h-3.5 shrink-0" />
            <span data-testid="hud-diamonds">{state.diamonds}</span>
          </button>
          <button
            type="button"
            data-testid="nights-info-btn"
            disabled={ftueActive}
            tabIndex={ftueActive ? -1 : 0}
            onClick={() => {
              if (ftueActive) return;
              audioEngine.playSfx('tap');
              setCampfireModalOpen(true);
            }}
            className={`game-btn flex items-center gap-1 rounded-xl bg-indigo-950/90 border border-orange-400/35 px-1.5 sm:px-2 py-1 sm:py-1.5 text-orange-300 hover:bg-indigo-900 whitespace-nowrap transition ${
              ftueActive ? 'opacity-40 pointer-events-none' : ''
            }`}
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

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioIsOn ? 'Выключить звук' : 'Включить звук'}
            className="game-btn flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-indigo-950/90 border border-white/10 text-indigo-200 hover:text-white"
          >
            {audioIsOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            data-testid="parent-nav-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              navigateTo('parent');
            }}
            aria-label="Родителям"
            className="game-btn flex h-8 w-8 sm:h-9 sm:w-auto items-center justify-center gap-1 rounded-xl bg-indigo-950/90 border border-white/10 sm:px-2.5 text-[11px] font-bold text-indigo-200 hover:text-white"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Родителям</span>
          </button>
        </div>
      </header>
      )}

      {/* Smart Diamond Coach Popover */}
      {!hideGlobalChrome && diamondCoachOpen && (
        <div
          data-testid="diamond-coach-popover"
          className="fixed top-[calc(max(env(safe-area-inset-top,0px),12px)+52px)] left-3 right-3 z-[65] mx-auto max-w-sm rounded-2xl border border-amber-300/60 bg-gradient-to-br from-[#271d55]/98 via-[#1a1641]/98 to-[#13112c]/98 p-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.6)] backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 text-base">
                💎
              </span>
              <div className="min-w-0 text-xs font-extrabold text-amber-50 leading-snug">
                {!closestWardrobeGoal ? (
                  <span>Вся коллекция собрана — ты легенда стиля! 👑</span>
                ) : state.diamonds >= closestWardrobeGoal.price ? (
                  <span>
                    Хватает на обновку: <strong className="text-amber-300">«{closestWardrobeGoal.name}»</strong> ({closestWardrobeGoal.price} 💎)! ✨
                  </span>
                ) : (
                  <span>
                    Ещё <strong className="text-amber-300">{closestWardrobeGoal.price - state.diamonds} 💎</strong> — и сможешь купить «{closestWardrobeGoal.name}»! ✨
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDiamondCoachOpen(false)}
              aria-label="Закрыть подсказку"
              className="shrink-0 rounded-lg px-1.5 py-0.5 text-xs font-black text-indigo-300 hover:bg-white/10"
            >
              ✕
            </button>
          </div>
          {closestWardrobeGoal && (!ftueActive || effectiveFtue === 'wardrobe') && (
            <button
              type="button"
              data-testid="diamond-coach-wardrobe-btn"
              onClick={() => {
                audioEngine.playSfx('equipItem');
                setDiamondCoachOpen(false);
                navigateTo('wardrobe');
              }}
              className="game-btn mt-2.5 w-full rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 py-2 text-xs font-black text-slate-950 shadow hover:brightness-105"
            >
              В Гардероб ✨
            </button>
          )}
        </div>
      )}

      {/* Non-intrusive iOS PWA Install Banner (hidden when standalone or in active mini-game) */}
      {!hideGlobalChrome && <PWAInstallBanner />}

      {/* Gentle 5-minute daily screen time warning (inside CampHub priority slot on hub) */}
      {limitStatus.warn5Min && !hideGlobalChrome && !shouldShowDailyLimitModal && screen !== 'hub' && (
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

      {/* Newly unlocked Medal celebration toast */}
      {medalToast && (
        <button
          type="button"
          data-testid="medal-unlocked-toast"
          onClick={() => {
            audioEngine.playSfx('tap');
            setMedalToast(null);
            setCollectionInitialTab('medals');
            setCollectionModalOpen(true);
          }}
          className="game-btn fixed top-20 left-3 right-3 z-[76] mx-auto flex max-w-sm items-center justify-between gap-2.5 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-[#3b2566] via-[#2e1e59] to-[#4a2e16] px-4 py-2.5 text-left shadow-2xl"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl leading-none">{medalToast.icon}</span>
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                🏅 Медаль получена!
              </div>
              <div className="text-xs font-black text-white truncate">
                {medalToast.title}
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-xl bg-amber-400 px-2.5 py-1 text-[10.5px] font-black text-slate-950">
            +{medalToast.rewardDiamonds} 💎
          </span>
        </button>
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

      {/* Main Content Area with smooth 200ms fade+slide screen transition */}
      <main
        key={screen}
        className={`app-screen-frame screen-enter relative flex-1 flex flex-col w-full no-scrollbar ${
          screen === 'wardrobe' ? 'min-h-0 overflow-hidden' : ''
        }`}
      >
        {screen === 'hub' && (
          <div className="relative flex-1 w-full min-h-[520px]">
            <CampHub
              state={state}
              hasUnclaimedQuests={hasUnclaimedQuests}
              hasCampfireBadge={hasCampfireBadge}
              seasonalTheme={activeSeasonalTheme}
              showNewYearGift={showNewYearGift}
              showBirthdayGift={birthdayAvailableToday && birthdayDismissed}
              warnBannerText={
                limitStatus.warn5Min && !shouldShowDailyLimitModal
                  ? `⏳ На сегодня осталось ~${Math.max(1, Math.ceil(limitStatus.remainingSeconds / 60))} мин`
                  : null
              }
              onOpenNewYearGift={() => setNewYearGiftMode('claim')}
              onOpenBirthdayGift={() => setBirthdayDismissed(false)}
              onNavigate={navigateTo}
              onOpenCampfireModal={() => setCampfireModalOpen(true)}
              onOpenPetCare={() => setPetCareOpen(true)}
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
            onMarkBossIntroSeen={() =>
              setState((prev) => ({...prev, bossDefenseIntroSeen: true}))
            }
          />
        )}

        {screen === 'word-tower' && (
          <WordTowerScreen
            state={state}
            onUpdateState={setState}
            onBackToHub={() => navigateTo('hub')}
            onActiveModeChange={setWordTowerImmersive}
            onOpenArtStudio={artStudioOpen ? () => navigateTo('art-studio') : undefined}
            onNavigateWorld={navigateTo}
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
                  triadCompletedCount:
                    (prev.triadCompletedCount ?? 0) + (synRes.justCompletedThreeWorlds ? 1 : 0),
                  dailyUsage: recordDailyRunSummary(prev.dailyUsage, totalD, todayKey, 1, 'focus', {
                    addWood: summary.woodEarned + synW + gemBonusW,
                  }),
                  quests: {
                    ...prev.quests,
                    items: nextQuestItems,
                    luckyKeys: (prev.quests.luckyKeys ?? 0) + (synRes.justCompletedThreeWorlds ? triadKey : 0),
                  },
                };
              });
              urgentCloudBackupRef.current = true;
            }}
            onBackToHub={() => navigateTo('hub')}
            onActiveModeChange={setFocusImmersive}
            onNavigateWorld={navigateTo}
          />
        )}

        {screen === 'wardrobe' && (
          <WardrobeScreen
            state={state}
            seasonalTheme={activeSeasonalTheme}
            onEquipItem={handleEquipItem}
            onBuyItem={handleBuyItem}
            onBuyItems={handleBuyItems}
            onClaimStarterGift={handleClaimStarterWardrobeGift}
            onBackToHub={() => navigateTo('hub')}
            onApplyPresetLook={handleApplyPresetLook}
          />
        )}

        {screen === 'art-studio' && (
          <ArtStudioScreen
            state={state}
            initialTab={artStudioTab}
            allowAutoIntro={!bypassIntro}
            onMarkIntroSeen={() =>
              setState((prev) => ({
                ...prev,
                artStudioIntroSeen: true,
              }))
            }
            onSaveArtwork={handleSaveArtwork}
            onSetFramedPage={handleSetFramedPage}
            onCompleteMelody={handleCompleteGuitarMelody}
            onBack={() => navigateTo('hub')}
          />
        )}

        {screen === 'quests' && (
          <QuestsScreen
            state={state}
            onClaimQuest={handleClaimQuest}
            onClaimStarterQuest={handleClaimStarterQuest}
            onClaimLoginDay={handleClaimLoginDay}
            onOpenCollection={() => {
              setCollectionInitialTab('animals');
              setCollectionModalOpen(true);
            }}
            onOpenChest={handleOpenChest}
            onEquipItem={handleEquipItem}
          />
        )}

        {screen === 'parent' && (
          <ParentDashboard
            state={state}
            initialUnlocked={parentPreUnlocked}
            initialTab={parentInitialTab}
            onUpdateState={setState}
            onBack={() => navigateTo('hub')}
            onOpenStory={handleOpenStoryReplay}
            onReplayTour={handleReplayTour}
            onResetGame={handleResetGame}
            onPreviewNewYearGift={() => setNewYearGiftMode('preview')}
            onTrainTrickyFacts={(factKeys) => {
              if (!factKeys.length) return;
              handleStartBattle({
                presetId: 'tricky_srs_sprint',
                title: 'Охота на хитрые примеры',
                operations: ['×', '÷'],
                tables: [2, 3, 4, 5, 6, 7, 8, 9],
                addSubRange: 100,
                formats: ['classic'],
                answerMode: 'crystals',
                tempo: 'cozy',
                waveCount: 6,
                focusFacts: factKeys.slice(0, 3),
              });
            }}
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
              {battleSummary.won
                ? 'Экспедиция пройдена!'
                : battleSummary.bossRetreat
                ? '🕯️ Отступление к Костру!'
                : 'Возвращение к костру'}
            </div>
            <h2 className="font-display text-2xl font-black text-white">
              {battleSummary.won
                ? 'Блестящая победа!'
                : battleSummary.bossRetreat
                ? 'Кристаллы спасены, силы восстановлены!'
                : 'Хорошая тренировка!'}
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
                  <div className="text-[11px] text-indigo-100/95 leading-snug">
                    {freshGemDrop.isNew
                      ? freshGemDrop.gem.facts[0]
                      : 'Повторный самоцвет (+1 шт.) — обменяй лишний в Шкатулке!'}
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
                {unlockModalQueue.length > 0 ? 'К новым походам!' : 'Ещё разок!'}
              </button>
            </div>
            {!ftueActive && (() => {
              const charges = getPortalChargesStatus(state, getLocalDateKey());
              const nextWorld = charges.word.hasFullCharge
                ? {screen: 'word-tower' as ScreenId, label: 'Башне Слов', icon: '🗼'}
                : charges.focus.hasFullCharge
                ? {screen: 'focus-labyrinth' as ScreenId, label: 'Парке Приключений', icon: '🎢'}
                : null;
              if (!nextWorld) return null;
              return (
                <button
                  type="button"
                  data-testid="battle-triad-bridge-btn"
                  onClick={() => {
                    audioEngine.playSfx('portal');
                    setBattleSummary(null);
                    setFreshChronicleNight(null);
                    setFreshGemDrop(null);
                    navigateTo(nextWorld.screen);
                  }}
                  className="game-btn w-full rounded-2xl border border-amber-300/45 bg-amber-400/18 px-3 py-2.5 text-[11px] font-black text-amber-100 hover:bg-amber-400/28 transition"
                >
                  {nextWorld.icon} Сегодня ещё 100% награда в {nextWorld.label} →
                </button>
              );
            })()}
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
          onToggleCampfireFriend={handleToggleCampfireFriend}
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
          onOpenCollectionTab={(tab) => {
            setCampfireModalOpen(false);
            setCollectionInitialTab(tab);
            setCollectionModalOpen(true);
          }}
          onOpenStory={handleOpenStoryReplay}
          onOpenPostcard={() => setPostcardOpen(true)}
          onOpenPetCare={() => setPetCareOpen(true)}
          onReadStory={handleRecordOwlLetterRead}
        />
      )}

      {/* Forest Collection Journal Modal */}
      {collectionModalOpen && (
        <CollectionModal
          state={state}
          initialTab={collectionInitialTab}
          onToggleCampfireFriend={handleToggleCampfireFriend}
          onClaimAchievement={handleClaimAchievement}
          onExchangeGem={handleExchangeGem}
          onOpenPostcard={() => setPostcardOpen(true)}
          onReadStory={handleRecordOwlLetterRead}
          onWatchCartoons={() => {
            setCollectionModalOpen(false);
            handleOpenStoryReplay();
          }}
          onClose={() => setCollectionModalOpen(false)}
        />
      )}

      {/* Interactive Pet Care Mini-Tamagotchi Modal */}
      {petCareOpen && (
        <PetCareModal
          state={state}
          onFeedPet={handleFeedPet}
          onClose={() => setPetCareOpen(false)}
        />
      )}

      {/* Achievement Postcard PNG Modal */}
      {postcardOpen && (
        <AchievementPostcardModal
          state={state}
          onClose={() => setPostcardOpen(false)}
        />
      )}

      {/* Newly Rescued Friend Celebration Modal */}
      {!battleSummary &&
        unlockModalQueue.length === 0 &&
        friendUnlockQueue.length > 0 &&
        (() => {
          const unlockedFriend = friendUnlockQueue[0];
          const unlockedList = computeUnlockedFriends(
            Math.max(1, state.campfireLevel ?? 1),
            state.nightsSurvived,
            state.savedAnimals
          );
          const seatedIds = resolveCampfireFriendIds(unlockedList, state.campfireFriends);
          const isSeated = seatedIds.includes(unlockedFriend.id);
          return (
            <FriendUnlockModal
              friend={unlockedFriend}
              isSeatedAtCampfire={isSeated}
              campfireFull={seatedIds.length >= MAX_CAMPFIRE_SEATED_FRIENDS}
              onReadStory={(friend) => {
                setFriendUnlockQueue((q) => q.slice(1));
                setActiveFriendUnlockStory(friend);
              }}
              onInviteToCampfire={(friend) => {
                handleInviteFriendToCampfire(friend.id);
                setFriendUnlockQueue((q) => q.slice(1));
              }}
              onClose={() => setFriendUnlockQueue((q) => q.slice(1))}
            />
          );
        })()}

      {activeFriendUnlockStory && (
        <FriendStoryModal
          friend={activeFriendUnlockStory}
          onClose={() => setActiveFriendUnlockStory(null)}
        />
      )}

      {/* Animated Splash Screen */}
      {showSplash && (
        <SplashScreen
          avatar={state.avatar}
          nightsSurvived={state.nightsSurvived}
          isReturning={isReturningPlayer}
          seasonalTheme={activeSeasonalTheme}
          onStartOrContinue={handleSplashStartOrContinue}
          onOpenStory={handleOpenStoryReplay}
          onOpenCloudRestore={() => {
            setShowSplash(false);
            setParentPreUnlocked(false);
            setParentInitialTab('system');
            navigateTo('parent');
          }}
        />
      )}

      {/* Two-Part 60fps Cinematic Story & World Guide Cartoons */}
      {showStory && (
        <IntroCinemaFlow
          avatar={state.avatar}
          initialOath={state.heroOath}
          isReplay={storyIsReplay}
          seasonalTheme={activeSeasonalTheme}
          canClaimGift={!state.welcomeGiftClaimed && !isReturningPlayer}
          onComplete={handleStoryComplete}
          onSkip={handleStorySkip}
        />
      )}

      {/* FTUE Complete: Open Forest World Celebration Modal */}
      {worldUnlockedModalOpen && (
        <div
          data-testid="ftue-world-unlocked-modal"
          className="fixed inset-0 z-[72] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Лес открыт!"
        >
          <div className="relative overflow-hidden w-full max-w-sm rounded-3xl border-2 border-amber-300/75 bg-gradient-to-b from-[#2f235f] via-[#1c1644] to-[#131032] p-6 text-center shadow-[0_0_45px_rgba(251,191,36,0.38)] space-y-4">
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-80">
              <span className="absolute left-[10%] top-[14%] h-2.5 w-2.5 rounded-full bg-amber-300 animate-ping" />
              <span className="absolute right-[14%] top-[16%] h-2 w-2 rounded-full bg-pink-400 animate-bounce" />
              <span className="absolute left-[18%] bottom-[20%] h-2 w-2 rounded-full bg-emerald-300 animate-bounce" />
              <span className="absolute right-[16%] bottom-[16%] h-2.5 w-2.5 rounded-full bg-sky-300 animate-ping" />
            </div>

            <div className="relative text-5xl leading-none">✨🌲🦉</div>
            <div className="relative space-y-2">
              <h3 className="font-display text-2xl font-black text-white leading-tight">
                Отлично, Арина! Дальше разберёшься! ✨
              </h3>
              <p className="text-xs font-bold text-indigo-100/95 leading-relaxed">
                В лесу открылись <strong className="text-amber-200">Башня Слов</strong>,{' '}
                <strong className="text-emerald-200">Парк Приключений</strong>,{' '}
                <strong className="text-orange-200">Костёр 99 Ночей</strong> и{' '}
                <strong className="text-sky-200">Совиная Почта</strong>. Вперёд — исследуй, у тебя всё получится!
              </p>
            </div>
            <button
              type="button"
              data-testid="ftue-world-unlocked-ok-btn"
              onClick={() => {
                audioEngine.playSfx('victory');
                setWorldUnlockedModalOpen(false);
              }}
              className="relative game-btn w-full rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 py-3.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition"
            >
              Исследовать!
            </button>
          </div>
        </div>
      )}

      {/* Day 5 / Unlocked Creative Studio Celebration Modal */}
      {artStudioUnlockedModalOpen && (
        <div
          data-testid="art-studio-unlocked-modal"
          className="fixed inset-0 z-[72] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Открыта Творческая Мастерская"
        >
          <div className="relative overflow-hidden w-full max-w-sm rounded-3xl border-2 border-pink-300/75 bg-gradient-to-b from-[#391c5c] via-[#201644] to-[#131032] p-6 text-center shadow-[0_0_45px_rgba(244,114,182,0.38)] space-y-4">
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-80">
              <span className="absolute left-[12%] top-[14%] h-2.5 w-2.5 rounded-full bg-pink-300 animate-ping" />
              <span className="absolute right-[14%] top-[18%] h-2 w-2 rounded-full bg-amber-300 animate-bounce" />
              <span className="absolute left-[18%] bottom-[22%] h-2 w-2 rounded-full bg-sky-300 animate-bounce" />
            </div>

            <div className="relative text-5xl leading-none">🎨🎸</div>
            <div className="relative space-y-2">
              <h3 className="font-display text-2xl font-black text-white leading-tight">
                Открыта Творческая Мастерская! 🎨🎸
              </h3>
              <p className="text-xs font-bold text-indigo-100/95 leading-relaxed">
                В лагере зажёгся тайный уголок: внутри ждут 20 раскрасок лесной книги и 15 мелодий на гитаре «Струны Барда»!
              </p>
            </div>
            <div className="relative grid grid-cols-2 gap-2.5">
              <button
                type="button"
                data-testid="art-studio-unlocked-later-btn"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setArtStudioUnlockedModalOpen(false);
                }}
                className="game-btn rounded-2xl bg-indigo-900 py-3 text-xs font-extrabold text-indigo-100 hover:bg-indigo-800"
              >
                Позже
              </button>
              <button
                type="button"
                data-testid="art-studio-unlocked-open-btn"
                onClick={() => {
                  audioEngine.playSfx('pageFlip');
                  setArtStudioUnlockedModalOpen(false);
                  navigateTo('art-studio');
                }}
                className="game-btn rounded-2xl bg-gradient-to-r from-pink-400 to-amber-300 py-3 text-xs font-black text-slate-950 shadow-lg hover:brightness-105"
              >
                Открыть! 🎨
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Secret Local Birthday Cake Celebration Modal */}
      {showBirthdayModal && (
        <BirthdayCakeModal
          name={state.name}
          onClaim={handleClaimBirthdayGift}
          onClose={() => setBirthdayDismissed(true)}
        />
      )}

      {/* New Year Gift Box Unboxing Modal */}
      {newYearGiftMode !== null && (
        <NewYearGiftModal
          previewOnly={newYearGiftMode === 'preview'}
          onClaim={handleClaimNewYearGift}
          onClose={() => setNewYearGiftMode(null)}
        />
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
          onOpenParentDashboard={() => {
            setParentPreUnlocked(true);
            navigateTo('parent');
          }}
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
              const tabEnabled =
                !ftueActive ||
                tab.id === 'hub' ||
                (effectiveFtue === 'mine' && tab.id === 'expedition-setup') ||
                (effectiveFtue === 'quests' && tab.id === 'quests') ||
                (effectiveFtue === 'wardrobe' && tab.id === 'wardrobe');

              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`bottom-nav-${tab.id}`}
                  disabled={!tabEnabled}
                  tabIndex={tabEnabled ? 0 : -1}
                  onClick={() => {
                    if (!tabEnabled) return;
                    audioEngine.playSfx('tap');
                    if (
                      tab.id === 'expedition-setup' &&
                      !ftueActive &&
                      effectiveFtue === 'complete'
                    ) {
                      setWorldPickerOpen(true);
                      return;
                    }
                    setWorldPickerOpen(false);
                    navigateTo(tab.id);
                  }}
                  className={`game-btn relative flex min-w-0 flex-col items-center justify-center rounded-2xl px-1 py-1.5 transition whitespace-nowrap ${
                    !tabEnabled
                      ? 'opacity-35 pointer-events-none text-indigo-300 font-bold'
                      : active || (tab.id === 'expedition-setup' && worldPickerOpen)
                      ? 'bg-amber-400 text-slate-950 font-black shadow'
                      : 'text-indigo-200 hover:bg-white/5 font-bold'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] mt-0.5">{tab.label}</span>
                  {tab.badge && !active && tabEnabled && (
                    <span className="absolute top-1 right-3 h-2.5 w-2.5 rounded-full bg-rose-500" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
      {worldPickerOpen && !hideGlobalChrome && (
        <WorldPickerModal
          state={state}
          onSelectWorld={(target) => {
            setWorldPickerOpen(false);
            navigateTo(target);
          }}
          onClose={() => setWorldPickerOpen(false)}
        />
      )}
      {shouldShowParentLock && (
        <ParentLockOverlay
          state={state}
          nowMs={lockNowMs}
          onOpenParentDailyTab={() => {
            setShowSplash(false);
            setShowStory(false);
            setCampfireModalOpen(false);
            setCollectionModalOpen(false);
            setPetCareOpen(false);
            setPostcardOpen(false);
            setWorldPickerOpen(false);
            setBattleSummary(null);
            setParentPreUnlocked(true);
            setParentInitialTab('daily');
            setScreen('parent');
          }}
        />
      )}
      <TouchSparkles
        active={
          !shouldShowParentLock &&
          (showSplash || screen === 'hub' || screen === 'wardrobe' || screen === 'art-studio')
        }
      />
    </div>
  );
}
