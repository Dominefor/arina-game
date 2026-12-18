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
import {CollectionModal} from './components/camp/CollectionModal';
import {CampHub} from './components/hub/CampHub';
import {ParentDashboard} from './components/parent/ParentDashboard';
import {PWAInstallBanner} from './components/pwa/PWAInstallBanner';
import {QuestsScreen} from './components/quests/QuestsScreen';
import {type ChestOpenMode, WardrobeScreen} from './components/wardrobe/WardrobeScreen';
import {computeCampfireStateFromWood} from './data/campfireProgress';
import {BOSS_WINS_FOR_KEY, CHEST_COST, DAILY_CHEST_LIMIT} from './data/wardrobeCatalog';
import {ExpeditionSetup} from './games/math-forest/ExpeditionSetup';
import {type BattleResultSummary, MathBattleArena} from './games/math-forest/MathBattleArena';
import {CAMPFIRE_CALENDAR, applyQuestEvent, getLocalDateKey} from './quests/questGenerator';
import {hashOutfit, loadPlayerState, savePlayerState} from './state/storage';
import type {CatalogItem, ExpeditionConfig, ItemCategory, PlayerState, ScreenId} from './types/game';

const MILESTONE_NIGHTS = new Set([5, 10, 25, 50, 75, 99]);

export default function App() {
  const [state, setState] = useState<PlayerState>(() => loadPlayerState());
  const [screen, setScreen] = useState<ScreenId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const requested = params.get('screen') as ScreenId | null;
      if (requested && ['hub', 'expedition-setup', 'wardrobe', 'quests', 'parent'].includes(requested)) {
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
    }
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, [screen]);

  const navigateTo = (next: ScreenId) => {
    setBattleSummary(null);
    setScreen(next);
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
      const {level: nextLevel, tier, unlockedAnimalIds} = computeCampfireStateFromWood(nextSpent);
      const levelBonus = nextLevel > prevLevel ? tier.rewardDiamonds : 0;
      const mergedAnimals = Array.from(new Set([...prev.savedAnimals, ...unlockedAnimalIds]));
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

  const handleStartBattle = (config: ExpeditionConfig) => {
    setBattleSummary(null);
    setActiveConfig(config);
    setScreen('battle');
  };

  const handleBattleFinish = (summary: BattleResultSummary) => {
    setBattleSummary(summary);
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

      return {
        ...prev,
        nightsSurvived: nextNights,
        campfireWarmth: Math.min(100, prev.campfireWarmth + (summary.won ? 20 : 5)),
        diamonds: prev.diamonds + summary.diamondsEarned + milestoneBonus,
        wood: prev.wood + summary.woodEarned,
        encounteredMonsters: mergedMonsters,
        lastBattleOutfitHash: hashOutfit(prev.avatar),
        outfitChangedSinceLastBattle: false,
        factStats: nextFactStats,
        opStats: nextOpStats,
        quests: {
          ...prev.quests,
          items: nextQuestItems,
          bossWinsTowardKey: nextBossWins,
          luckyKeys: nextLuckyKeys,
        },
        stats: {
          totalProblemsSolved: prev.stats.totalProblemsSolved + summary.correctCount,
          bestStreak: Math.max(prev.stats.bestStreak, summary.bestStreak),
          expeditionsWon: prev.stats.expeditionsWon + (summary.won ? 1 : 0),
          firefliesCaught: prev.stats.firefliesCaught + summary.firefliesCaught,
          revanchesWon: prev.stats.revanchesWon + summary.revanchesWon,
        },
      };
    });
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
      return {
        ...prev,
        diamonds: prev.diamonds + reward.diamonds,
        wood: prev.wood + reward.wood,
        ownedItems: nextOwned,
        quests: {
          ...prev.quests,
          claimedLoginDays: [...prev.quests.claimedLoginDays, day],
        },
      };
    });
  };

  const audioIsOn = state.audio.musicEnabled || state.audio.sfxEnabled;

  return (
    <div className="relative flex flex-col min-h-[100dvh] bg-[#13112c] text-slate-50">
      {/* Compact Top Game HUD */}
      <header className="pt-safe sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-white/10 bg-[#13112c]/90 px-3 py-2">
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

      {/* Non-intrusive iOS PWA Install Banner (hidden when standalone) */}
      {screen !== 'battle' && <PWAInstallBanner />}

      {audioStatus.needsPrompt && screen !== 'battle' && (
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

        {screen === 'wardrobe' && (
          <WardrobeScreen
            state={state}
            onEquipItem={handleEquipItem}
            onBuyItem={handleBuyItem}
            onOpenChest={handleOpenChest}
          />
        )}

        {screen === 'quests' && (
          <QuestsScreen
            state={state}
            onClaimQuest={handleClaimQuest}
            onClaimLoginDay={handleClaimLoginDay}
            onOpenCollection={() => setCollectionModalOpen(true)}
          />
        )}

        {screen === 'parent' && (
          <ParentDashboard
            state={state}
            onUpdateState={setState}
            onBack={() => navigateTo('hub')}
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
                  if (activeConfig) {
                    handleStartBattle(activeConfig);
                  } else {
                    navigateTo('expedition-setup');
                  }
                }}
                className="game-btn rounded-2xl bg-emerald-400 py-3 text-xs font-black text-slate-950"
              >
                Ещё разок!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Campfire 99 Nights & Wood Upgrade Modal */}
      {campfireModalOpen && (
        <CampfireModal
          state={state}
          onClose={() => setCampfireModalOpen(false)}
          onStokeWood={handleStokeCampfire}
          onOpenCollection={() => {
            setCampfireModalOpen(false);
            setCollectionModalOpen(true);
          }}
        />
      )}

      {/* Forest Collection Journal Modal */}
      {collectionModalOpen && (
        <CollectionModal state={state} onClose={() => setCollectionModalOpen(false)} />
      )}

      {/* Bottom Quick-Nav Bar (hidden during active combat) */}
      {screen !== 'battle' && (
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
