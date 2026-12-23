import React, {useEffect, useRef, useState} from 'react';
import {ArrowLeft, Gem, HelpCircle, Home, Lock, Sparkles, Wind} from 'lucide-react';
import {BG_WORD_TOWER} from '../../assets/backgrounds';
import {audioEngine, type SfxName} from '../../audio/AudioEngine';
import {useWakeLock} from '../../hooks/useWakeLock';
import {
  DAILY_SYNERGY_REWARD,
  applyPortalMultiplier,
  getPortalChargesStatus,
  recordDailyRunSummary,
  recordWorldActivity,
} from '../../data/dailyLimits';
import {URAL_GEMS, rollGemDrop} from '../../data/uralGems';
import {getLocalDateKey} from '../../quests/questGenerator';
import {recordWeeklyActivity} from '../math-forest/srsLogic';
import type {PlayerState, ScreenId, WordTowerMechanic} from '../../types/game';
import type {WordTowerTask} from './content/wordBank';
import {TOWER_DECOR_CATALOG, type TowerDecorItem} from './content/decorCatalog';
import {FullTowerModal} from './components/FullTowerModal';
import {TaskPlayfield} from './components/TaskPlayfield';
import {TowerAmbientEvents, type AmbientCreatureKind} from './components/TowerAmbientEvents';
import {TowerRoomsModal} from './components/TowerRoomsModal';
import {type TowerBuildStage, TowerVisual} from './components/TowerVisual';
import {WordTowerOnboarding} from './components/WordTowerOnboarding';
import {WiseOwlSvg} from './components/TowerRoomSvgs';
import {
  WORD_TOWER_MECHANICS,
  buildFloorTasks,
  getBrickRewardDiamonds,
  getFloorCompletionReward,
  getFloorTargetBricks,
  getMechanicDescriptor,
  getNewlyUnlockedDecor,
  getNewlyUnlockedMechanics,
  getNextDecorTarget,
  getUnlockedMechanics,
  isWindGustFloor,
  normalizeWordTowerState,
  pushRecentWordIds,
  recordAmbientEventCatch,
  toggleDecorItem,
} from './wordTowerEngine';

export interface WordTowerRoundSummary {
  floorBuilt: number;
  isWindGust: boolean;
  isTraining: boolean;
  diamondsEarned: number;
  woodEarned: number;
  cleanCount: number;
  totalBricks: number;
  newlyUnlockedDecor: TowerDecorItem[];
}

interface WordTowerScreenProps {
  state: PlayerState;
  onUpdateState: (updater: (prev: PlayerState) => PlayerState) => void;
  onBackToHub: () => void;
  onActiveModeChange?: (isPlaying: boolean) => void;
  onTriadCompleted?: (extraLabel: string) => void;
  onOpenArtStudio?: () => void;
  onNavigateWorld?: (screen: ScreenId) => void;
}

function getHangingRiddleLabel(task?: WordTowerTask): string | null {
  if (!task) return null;
  if (task.mechanic === 'missing-letter') {
    return task.displayWord.replace('_', '[?]');
  }
  if (task.mechanic === 'find-error') return 'Найди ошибку';
  if (task.mechanic === 'build-word') return task.clue.slice(0, 14);
  if (task.mechanic === 'match-pairs') return 'Соедини пары';
  if (task.mechanic === 'stress-accent') return 'Ударение';
  return null;
}

function getSolvedBrickLabel(task?: WordTowerTask): string | null {
  if (!task) return null;
  if (task.mechanic === 'missing-letter') {
    return task.displayWord
      .replace('_', task.correct === '—' ? '' : task.correct)
      .toUpperCase();
  }
  if (task.mechanic === 'find-error') return task.correctedWord.toUpperCase();
  if (task.mechanic === 'build-word') return task.targetWord.toUpperCase();
  if (task.mechanic === 'match-pairs') {
    return `${task.pairs[0].left} ↔ ${task.pairs[0].right}`;
  }
  if (task.mechanic === 'stress-accent') return task.correctDisplay;
  return null;
}

export const WordTowerScreen: React.FC<WordTowerScreenProps> = ({
  state,
  onUpdateState,
  onBackToHub,
  onActiveModeChange,
  onTriadCompleted,
  onOpenArtStudio,
  onNavigateWorld,
}) => {
  const wt = normalizeWordTowerState(state.wordTower);
  const unlockedMechanics = getUnlockedMechanics(wt);
  const nextDecor = getNextDecorTarget(wt.highestFloor, wt.decorUnlocked);
  const currentFloorWind = isWindGustFloor(wt.floor);
  const lobbyBricks = getFloorTargetBricks(wt.floor);
  const lobbyReward = getFloorCompletionReward(wt.floor);

  const [mode, setMode] = useState<'lobby' | 'playing'>('lobby');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    () => !Boolean(state.wordTower?.wordTowerIntroSeen)
  );
  const [selectedFocus, setSelectedFocus] = useState<WordTowerMechanic | 'mix'>('mix');
  const [roomsOpen, setRoomsOpen] = useState(false);
  const [fullTowerOpen, setFullTowerOpen] = useState(false);

  // Active floor state
  const [tasks, setTasks] = useState<WordTowerTask[]>([]);
  const [taskIdx, setTaskIdx] = useState(0);
  const [builtBricks, setBuiltBricks] = useState(0);
  const [hadMistakeOnCurrent, setHadMistakeOnCurrent] = useState(false);
  const [cleanCount, setCleanCount] = useState(0);
  const [sessionDiamonds, setSessionDiamonds] = useState(0);
  const [sessionCombo, setSessionCombo] = useState(0);
  const [lockedNext, setLockedNext] = useState(false);
  const [isTrainingRun, setIsTrainingRun] = useState(false);
  const [activeFloorNum, setActiveFloorNum] = useState(wt.floor);

  // Visual juice keys & build animation sequence
  const [buildStage, setBuildStage] = useState<TowerBuildStage>('idle');
  const [landingDiamonds, setLandingDiamonds] = useState<number | null>(null);
  const [brickPulseKey, setBrickPulseKey] = useState(0);
  const [swingErrorKey, setSwingErrorKey] = useState(0);
  const [sparkKey, setSparkKey] = useState(0);
  const [floorCompleteKey, setFloorCompleteKey] = useState(0);
  const [owlMsg, setOwlMsg] = useState<string>(
    'Построим ещё один тёплый этаж вместе!'
  );
  const [owlTone, setOwlTone] = useState<'calm' | 'rule' | 'cheer'>('calm');
  const [rewardPopup, setRewardPopup] = useState<string | null>(null);
  const [summary, setSummary] = useState<WordTowerRoundSummary | null>(null);
  const [newMechanicAlert, setNewMechanicAlert] = useState<
    ReturnType<typeof getNewlyUnlockedMechanics>[number] | null
  >(null);

  const timersRef = useRef<number[]>([]);
  const bonusToastTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const [idleNudgeMsg, setIdleNudgeMsg] = useState<string | null>(null);

  useWakeLock(mode === 'playing');

  const clearBuildTimers = () => {
    for (const tid of timersRef.current) {
      window.clearTimeout(tid);
    }
    timersRef.current = [];
  };

  // Notify App.tsx when entering/exiting active construction or full-tower modal (hides bottom nav!)
  useEffect(() => {
    onActiveModeChange?.(mode === 'playing' || showOnboarding || fullTowerOpen);
  }, [mode, showOnboarding, fullTowerOpen, onActiveModeChange]);

  // 18-second gentle Idle Nudge during active word building
  useEffect(() => {
    const clearIdle = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
    clearIdle();
    setIdleNudgeMsg(null);
    if (mode !== 'playing' || buildStage !== 'idle' || summary || showOnboarding || fullTowerOpen || roomsOpen) {
      return undefined;
    }
    const nudges = [
      'Не спеши, я в тебя верю! 🦉',
      'Попробуй произнести слово вслух ✨',
      'Если трудно — всё равно попробуй! 💪',
    ];
    const schedule = () => {
      clearIdle();
      idleTimerRef.current = window.setTimeout(() => {
        setIdleNudgeMsg(nudges[Math.floor(Math.random() * nudges.length)]);
      }, 18000);
    };
    const onAct = () => {
      setIdleNudgeMsg(null);
      schedule();
    };
    schedule();
    window.addEventListener('pointerdown', onAct, {passive: true});
    window.addEventListener('keydown', onAct, {passive: true});
    return () => {
      clearIdle();
      window.removeEventListener('pointerdown', onAct);
      window.removeEventListener('keydown', onAct);
    };
  }, [mode, taskIdx, buildStage, summary, showOnboarding, fullTowerOpen, roomsOpen]);

  useEffect(() => {
    return () => {
      onActiveModeChange?.(false);
      clearBuildTimers();
      if (bonusToastTimerRef.current) window.clearTimeout(bonusToastTimerRef.current);
    };
  }, [onActiveModeChange]);

  // Mark visited on first entry (unlocks Word Tower quests going forward)
  useEffect(() => {
    if (!state.wordTower?.visited) {
      onUpdateState((prev) => ({
        ...prev,
        wordTower: {
          ...normalizeWordTowerState(prev.wordTower),
          visited: true,
        },
      }));
    }
  }, []);

  // Announce newly unlocked mechanic when entering lobby after onboarding
  useEffect(() => {
    if (mode !== 'lobby' || summary || showOnboarding) return;
    const newly = getNewlyUnlockedMechanics(wt);
    if (newly.length > 0) {
      setNewMechanicAlert(newly[0]);
      onUpdateState((prev) => {
        const cur = normalizeWordTowerState(prev.wordTower);
        return {
          ...prev,
          wordTower: {
            ...cur,
            announcedMechanics: Array.from(
              new Set([...(cur.announcedMechanics ?? ['missing-letter']), newly[0].id])
            ),
          },
        };
      });
    }
  }, [mode, wt.floor, summary, showOnboarding]);

  const finishOnboarding = () => {
    setShowOnboarding(false);
    onUpdateState((prev) => ({
      ...prev,
      wordTower: {
        ...normalizeWordTowerState(prev.wordTower),
        visited: true,
        wordTowerIntroSeen: true,
      },
    }));
  };

  const handleCatchBonusPlane = () => {
    audioEngine.playSfx('diamond', 2);
    setRewardPopup('+2 💎');
    setOwlTone('cheer');
    setOwlMsg('Поймала золотой самолётик! +2 💎');
    if (bonusToastTimerRef.current) window.clearTimeout(bonusToastTimerRef.current);
    bonusToastTimerRef.current = window.setTimeout(() => {
      setRewardPopup(null);
    }, 1100);
    onUpdateState((prev) => ({
      ...prev,
      diamonds: prev.diamonds + 2,
      quests: {
        ...prev.quests,
        items: prev.quests.items.map((q) =>
          !q.claimed && q.metric === 'collect_diamonds'
            ? {...q, progress: Math.min(q.target, q.progress + 2)}
            : q
        ),
      },
    }));
  };

  const handleCatchAmbientCreature = (
    sfx: SfxName,
    speech: string,
    _kind: AmbientCreatureKind
  ): {awardedDiamonds: number} => {
    audioEngine.playSfx(sfx);
    const todayKey = getLocalDateKey();
    const curWt = normalizeWordTowerState(state.wordTower);
    const res = recordAmbientEventCatch(curWt, todayKey);
    const awarded = res.awardedDiamonds;

    setOwlTone('cheer');
    if (awarded > 0) {
      setRewardPopup(`+${awarded} 💎`);
      setOwlMsg(`${speech} Поймала гостя Башни! +${awarded} 💎`);
    } else {
      setOwlMsg(`${speech} Какой весёлый гость Башни!`);
    }
    if (bonusToastTimerRef.current) window.clearTimeout(bonusToastTimerRef.current);
    bonusToastTimerRef.current = window.setTimeout(() => {
      setRewardPopup(null);
    }, 1200);

    onUpdateState((prev) => {
      const prevWt = normalizeWordTowerState(prev.wordTower);
      const inner = recordAmbientEventCatch(prevWt, todayKey);
      return {
        ...prev,
        diamonds: prev.diamonds + inner.awardedDiamonds,
        wordTower: inner.nextWt,
        quests:
          inner.awardedDiamonds > 0
            ? {
                ...prev.quests,
                items: prev.quests.items.map((q) =>
                  !q.claimed && q.metric === 'collect_diamonds'
                    ? {...q, progress: Math.min(q.target, q.progress + inner.awardedDiamonds)}
                    : q
                ),
              }
            : prev.quests,
      };
    });

    return {awardedDiamonds: awarded};
  };

  const startFloor = (focus: WordTowerMechanic | 'mix' = selectedFocus) => {
    clearBuildTimers();
    audioEngine.playSfx('portal');
    const training = focus !== 'mix';
    const count = training ? 5 : getFloorTargetBricks(wt.floor);
    const list = buildFloorTasks(wt, {
      focusMechanic: focus,
      floorOverride: wt.floor,
      countOverride: count,
    });
    setTasks(list);
    setTaskIdx(0);
    setBuiltBricks(0);
    setBuildStage('idle');
    setLandingDiamonds(null);
    setHadMistakeOnCurrent(false);
    setCleanCount(0);
    setSessionDiamonds(0);
    setSessionCombo(0);
    setLockedNext(false);
    setIsTrainingRun(training);
    setActiveFloorNum(wt.floor);
    setSummary(null);
    setRewardPopup(null);
    setOwlTone('calm');
    setOwlMsg(
      !training && isWindGustFloor(wt.floor)
        ? `Порыв ветра! ${count} подряд укрепят крышу!`
        : 'Выбирай ответ — кирпичик опустится!'
    );
    setMode('playing');
  };

  const handleWrong = (rule: string) => {
    audioEngine.playSfx('brickWobble');
    setHadMistakeOnCurrent(true);
    setSessionCombo(0);
    setSwingErrorKey((k) => k + 1);
    setOwlTone('rule');
    setOwlMsg('Сова подскажет правило — не спеши!');

    const curTask = tasks[taskIdx];
    if (curTask) {
      onUpdateState((prev) => {
        const cur = normalizeWordTowerState(prev.wordTower);
        const tStat = cur.topicStats[curTask.topic] ?? {attempts: 0, correct: 0};
        const mStat = cur.mechanicStats[curTask.mechanic] ?? {attempts: 0, correct: 0};
        const todayKey = getLocalDateKey();
        return {
          ...prev,
          weeklyLog: recordWeeklyActivity(prev.weeklyLog, todayKey, {
            wordSolved: 1,
            wordCorrect: 0,
          }),
          wordTower: {
            ...cur,
            totalAttempts: cur.totalAttempts + 1,
            topicStats: {
              ...cur.topicStats,
              [curTask.topic]: {attempts: tStat.attempts + 1, correct: tStat.correct},
            },
            mechanicStats: {
              ...cur.mechanicStats,
              [curTask.mechanic]: {attempts: mStat.attempts + 1, correct: mStat.correct},
            },
          },
        };
      });
    }

    if (!isTrainingRun && isWindGustFloor(activeFloorNum) && builtBricks > 0) {
      const avoidIds = tasks.map((t) => t.id);
      const windCount = getFloorTargetBricks(activeFloorNum);
      setBuiltBricks(0);
      setTaskIdx(0);
      setTasks(
        buildFloorTasks(wt, {
          focusMechanic: 'mix',
          floorOverride: activeFloorNum,
          countOverride: windCount,
          avoidIds,
        })
      );
      setOwlMsg(`Ветерок сдул ряд — попробуем ${windCount} подряд! ${rule.slice(0, 48)}`);
    }
  };

  const handleCorrect = () => {
    if (lockedNext) return;
    const curTask = tasks[taskIdx];
    if (!curTask) return;

    clearBuildTimers();
    setLockedNext(true);
    const todaySnap = getLocalDateKey();
    const wordChargeSnap = getPortalChargesStatus(state, todaySnap).word;
    const brickDiamonds = applyPortalMultiplier(
      getBrickRewardDiamonds(hadMistakeOnCurrent, activeFloorNum),
      wordChargeSnap.multiplier,
      1
    );
    const nextBuilt = builtBricks + 1;
    const nextClean = cleanCount + (hadMistakeOnCurrent ? 0 : 1);
    const nextCombo = hadMistakeOnCurrent ? 1 : sessionCombo + 1;
    const nextSessionDiamonds = sessionDiamonds + brickDiamonds;

    setCleanCount(nextClean);
    setSessionCombo(nextCombo);
    setSessionDiamonds(nextSessionDiamonds);
    setBuildStage('flying');
    setLandingDiamonds(null);
    setOwlTone('cheer');
    setOwlMsg(
      hadMistakeOnCurrent
        ? 'Исправила! Кирпичик летит на башню.'
        : 'Верно! Кирпичик летит на место.'
    );
    audioEngine.playSfx('tap');

    const targetCount = tasks.length;
    const isFloorFinished = nextBuilt >= targetCount;
    const curWtSnapshot = normalizeWordTowerState(state.wordTower);
    const rawCompletionReward = isFloorFinished
      ? isTrainingRun
        ? {diamonds: 8, wood: 1, isWindGust: false}
        : getFloorCompletionReward(activeFloorNum)
      : {diamonds: 0, wood: 0, isWindGust: false};
    const completionReward = {
      ...rawCompletionReward,
      diamonds: applyPortalMultiplier(rawCompletionReward.diamonds, wordChargeSnap.multiplier, 1),
      wood:
        wordChargeSnap.multiplier < 1
          ? Math.max(0, Math.round(rawCompletionReward.wood * wordChargeSnap.multiplier))
          : rawCompletionReward.wood,
    };
    const nextHighestSnapshot =
      isFloorFinished && !isTrainingRun
        ? Math.max(curWtSnapshot.highestFloor, activeFloorNum)
        : curWtSnapshot.highestFloor;
    const freshDecorSnapshot =
      isFloorFinished && !isTrainingRun
        ? getNewlyUnlockedDecor(
            curWtSnapshot.highestFloor,
            nextHighestSnapshot,
            curWtSnapshot.decorUnlocked
          )
        : [];

    const willCompleteTriad =
      isFloorFinished &&
      recordWorldActivity(state.dailySynergy, 'word', todaySnap).justCompletedThreeWorlds;
    const allGemsDone = (state.uralGems?.discoveredIds.length ?? 0) >= URAL_GEMS.length;
    const triadGem =
      willCompleteTriad && !allGemsDone ? rollGemDrop(state.uralGems, {guaranteed: true}) : null;
    const triadKey = willCompleteTriad && allGemsDone ? 1 : 0;
    if (willCompleteTriad) {
      onTriadCompleted?.(
        triadGem ? `Самоцвет: ${triadGem.gem.name}` : '+1 🗝️ Ключ удачи'
      );
    }

    onUpdateState((prev) => {
      const cur = normalizeWordTowerState(prev.wordTower);
      const tStat = cur.topicStats[curTask.topic] ?? {attempts: 0, correct: 0};
      const mStat = cur.mechanicStats[curTask.mechanic] ?? {attempts: 0, correct: 0};

      const bonusD = completionReward.diamonds;
      const bonusW = completionReward.wood;
      const nextFloor =
        isFloorFinished && !isTrainingRun
          ? Math.max(cur.floor, activeFloorNum + 1)
          : cur.floor;
      const nextHighest =
        isFloorFinished && !isTrainingRun
          ? Math.max(cur.highestFloor, activeFloorNum)
          : cur.highestFloor;
      const freshDecor =
        isFloorFinished && !isTrainingRun
          ? getNewlyUnlockedDecor(cur.highestFloor, nextHighest, cur.decorUnlocked)
          : [];
      const nextDecorUnlocked =
        freshDecor.length > 0
          ? Array.from(new Set([...cur.decorUnlocked, ...freshDecor.map((d) => d.id)]))
          : [...cur.decorUnlocked];
      const nextDecorEnabled =
        freshDecor.length > 0
          ? Array.from(new Set([...cur.decorEnabled, ...freshDecor.map((d) => d.id)]))
          : [...cur.decorEnabled];

      const nextQuestItems = prev.quests.items.map((q) => {
        if (q.claimed) return q;
        if (q.metric === 'wt_clean_words' && !hadMistakeOnCurrent) {
          return {...q, progress: Math.min(q.target, q.progress + 1)};
        }
        if (q.metric === 'wt_build_floors' && isFloorFinished) {
          return {...q, progress: Math.min(q.target, q.progress + 1)};
        }
        if (q.metric === 'collect_diamonds') {
          return {...q, progress: Math.min(q.target, q.progress + brickDiamonds + bonusD)};
        }
        return q;
      });

      const nextRecent = pushRecentWordIds(cur.recentTaskIds, curTask.id);

      const todayKey = getLocalDateKey();
      const synRes = isFloorFinished
        ? recordWorldActivity(prev.dailySynergy, 'word', todayKey)
        : null;
      const synDiamonds = synRes?.justCompletedThreeWorlds ? DAILY_SYNERGY_REWARD.diamonds : 0;
      const synWood = synRes?.justCompletedThreeWorlds ? DAILY_SYNERGY_REWARD.wood : 0;
      const gemBonusD =
        synRes?.justCompletedThreeWorlds && triadGem
          ? triadGem.duplicateBonusDiamonds + triadGem.milestoneDiamonds
          : 0;
      const gemBonusW = synRes?.justCompletedThreeWorlds && triadGem ? triadGem.milestoneWood : 0;
      const nextDailyUsage = isFloorFinished
        ? recordDailyRunSummary(
            prev.dailyUsage,
            brickDiamonds + bonusD + synDiamonds + gemBonusD,
            todayKey,
            1,
            'word',
            {addWood: bonusW + synWood + gemBonusW}
          )
        : prev.dailyUsage;

      return {
        ...prev,
        diamonds: prev.diamonds + brickDiamonds + bonusD + synDiamonds + gemBonusD,
        wood: prev.wood + bonusW + synWood + gemBonusW,
        uralGems: synRes?.justCompletedThreeWorlds && triadGem ? triadGem.nextGemsState : prev.uralGems,
        dailySynergy: synRes ? synRes.next : prev.dailySynergy,
        triadCompletedCount:
          (prev.triadCompletedCount ?? 0) + (synRes?.justCompletedThreeWorlds ? 1 : 0),
        dailyUsage: nextDailyUsage,
        weeklyLog: recordWeeklyActivity(prev.weeklyLog, todayKey, {
          wordSolved: 1,
          wordCorrect: hadMistakeOnCurrent ? 0 : 1,
        }),
        quests: {
          ...prev.quests,
          items: nextQuestItems,
          luckyKeys:
            (prev.quests.luckyKeys ?? 0) + (synRes?.justCompletedThreeWorlds ? triadKey : 0),
        },
        wordTower: {
          ...cur,
          visited: true,
          floor: nextFloor,
          highestFloor: nextHighest,
          decorUnlocked: nextDecorUnlocked,
          decorEnabled: nextDecorEnabled,
          bestCombo: Math.max(cur.bestCombo, nextCombo),
          completedWordsCount: cur.completedWordsCount + 1,
          totalAttempts: cur.totalAttempts + 1,
          correctFirstTry: cur.correctFirstTry + (hadMistakeOnCurrent ? 0 : 1),
          cleanFloorsCount:
            (cur.cleanFloorsCount ?? 0) +
            (isFloorFinished && !isTrainingRun && nextClean >= targetCount ? 1 : 0),
          recentTaskIds: nextRecent,
          topicStats: {
            ...cur.topicStats,
            [curTask.topic]: {
              attempts: tStat.attempts + 1,
              correct: tStat.correct + 1,
            },
          },
          mechanicStats: {
            ...cur.mechanicStats,
            [curTask.mechanic]: {
              attempts: mStat.attempts + 1,
              correct: mStat.correct + 1,
            },
          },
        },
      };
    });

    // Step 2 (0.55s): calm read pause on solved word, then cloud releases brick
    timersRef.current.push(
      window.setTimeout(() => {
        setBuildStage('dropping');
      }, 550)
    );

    // Step 3 (0.95s): squash & stretch landing + dust puffs + single calm diamond pill to the right
    timersRef.current.push(
      window.setTimeout(() => {
        setBuiltBricks(nextBuilt);
        setBuildStage('landed');
        setBrickPulseKey((k) => k + 1);
        setSparkKey((k) => k + 1);
        setLandingDiamonds(brickDiamonds);
        setOwlMsg(
          hadMistakeOnCurrent
            ? 'Исправила! Кирпичик на месте.'
            : 'Кирпичик на месте!'
        );
        audioEngine.playSfx('brickDrop', nextCombo);
      }, 950)
    );

    if (isFloorFinished) {
      // Step 4A (1.2s): 5-brick wave glow + golden windows + roof bounce + fireworks
      timersRef.current.push(
        window.setTimeout(() => {
          setBuildStage('floor-celebrate');
          setFloorCompleteKey((k) => k + 1);
          setOwlMsg(`Этаж ${activeFloorNum} сияет! Башня стала выше!`);
          audioEngine.playSfx('victory');
        }, 1200)
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setSummary({
            floorBuilt: activeFloorNum,
            isWindGust: !isTrainingRun && isWindGustFloor(activeFloorNum),
            isTraining: isTrainingRun,
            diamondsEarned: nextSessionDiamonds + completionReward.diamonds,
            woodEarned: completionReward.wood,
            cleanCount: nextClean,
            totalBricks: targetCount,
            newlyUnlockedDecor: freshDecorSnapshot,
          });
          setLockedNext(false);
        }, 3000)
      );
      return;
    }

    // Step 4B (2.05s): calm settle pause so word (~1.2s) & +💎 pill (~1.1s) finish gracefully
    timersRef.current.push(
      window.setTimeout(() => {
        setBuildStage('idle');
        setLandingDiamonds(null);
        setTaskIdx((i) => i + 1);
        setHadMistakeOnCurrent(false);
        setLockedNext(false);
        setOwlTone('calm');
        setOwlMsg('Следующий кирпичик уже летит!');
      }, 2050)
    );
  };

  const handleToggleDecor = (decorId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      wordTower: toggleDecorItem(normalizeWordTowerState(prev.wordTower), decorId),
    }));
  };

  const currentTask = tasks[taskIdx];
  const unlockedDecorCount = TOWER_DECOR_CATALOG.filter((d) =>
    wt.decorUnlocked.includes(d.id)
  ).length;

  // Story Onboarding Overlay
  if (showOnboarding) {
    return (
      <WordTowerOnboarding
        onComplete={finishOnboarding}
        onSkip={finishOnboarding}
      />
    );
  }

  // ACTIVE PLAYING MODE: Strictly 100dvh, zero scroll, zero bottom-nav overlap!
  if (mode === 'playing' && currentTask) {
    return (
      <div
        data-testid="word-tower-screen"
        data-wt-mode="playing"
        className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden px-3 pt-safe pb-safe"
        style={{
          background:
            'linear-gradient(180deg, #211138 0%, #311a4c 52%, #1d112f 100%)',
        }}
      >
        {BG_WORD_TOWER && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <img
              src={BG_WORD_TOWER}
              alt=""
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d30]/55 via-[#251242]/45 to-[#160b28]/65" />
          </div>
        )}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-md flex-col gap-2 min-h-0">
          {/* Ultra-Compact Active Construction Top Bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              aria-label="Выйти к меню Башни"
              onClick={() => {
                audioEngine.playSfx('tap');
                clearBuildTimers();
                setBuildStage('idle');
                setMode('lobby');
                setOwlTone('calm');
                setOwlMsg('Башня всегда ждёт! Продолжим когда захочешь.');
              }}
              className="game-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-200/30 bg-[#27153f]/90 text-amber-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 rounded-2xl border border-amber-200/25 bg-[#27153f]/90 px-3 py-1.5 text-xs font-black tabular-nums">
              <span className="text-amber-200">
                Эт. {activeFloorNum} • {builtBricks}/{tasks.length}
              </span>
              <span className="inline-flex items-center gap-0.5 text-amber-300">
                <Gem className="h-3.5 w-3.5" />
                {state.diamonds}
              </span>
            </div>

            <button
              type="button"
              data-testid="wt-open-rooms-btn"
              onClick={() => {
                audioEngine.playSfx('tap');
                setRoomsOpen(true);
              }}
              className="game-btn inline-flex h-10 shrink-0 items-center gap-1 rounded-2xl border border-amber-300/40 bg-amber-300/15 px-2.5 text-[11px] font-black text-amber-100"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">Комнаты</span>
              <span className="sm:hidden tabular-nums">{unlockedDecorCount}</span>
            </button>
          </div>

          {/* Flexible Growing Tower Scene (scales cleanly from 667px to 932px!) */}
          <TowerVisual
            floor={activeFloorNum}
            highestFloor={wt.highestFloor}
            builtBricks={builtBricks}
            targetBricks={tasks.length || 5}
            decorEnabled={wt.decorEnabled}
            isWindGust={!isTrainingRun && isWindGustFloor(activeFloorNum)}
            brickPulseKey={brickPulseKey}
            swingErrorKey={swingErrorKey}
            sparkKey={sparkKey}
            floorCompleteKey={floorCompleteKey}
            comboCount={sessionCombo}
            hangingLabel={getHangingRiddleLabel(currentTask)}
            solvedLabel={getSolvedBrickLabel(currentTask)}
            buildStage={buildStage}
            earnedDiamondsPreview={landingDiamonds}
            owlTone={owlTone}
            fillHeight
            onCatchBonus={handleCatchBonusPlane}
            artStudio={state.artStudio}
            onOpenArtStudio={onOpenArtStudio}
            ambientOverlay={
              <TowerAmbientEvents
                floor={activeFloorNum}
                onCatchCreature={handleCatchAmbientCreature}
              />
            }
          />

          {/* Compact Wise Owl Bar */}
          <div
            data-testid="wt-owl-bubble"
            role="status"
            className={`flex shrink-0 items-center gap-2 rounded-2xl border px-2.5 py-1.5 text-[11.5px] font-extrabold leading-tight shadow-sm ${
              idleNudgeMsg
                ? 'animate-idle-nudge-bob border-amber-300/80 bg-[#3d255e]/95 text-amber-100'
                : owlTone === 'cheer'
                ? 'border-emerald-300 bg-[#ecfdf5] text-emerald-950'
                : owlTone === 'rule'
                ? 'border-amber-300/45 bg-[#371f54]/95 text-amber-100'
                : 'border-amber-200/25 bg-[#2d1946]/95 text-amber-50'
            }`}
          >
            <WiseOwlSvg mood={owlTone} className="w-7 h-7 shrink-0" />
            <span className="flex-1 truncate">{idleNudgeMsg || owlMsg}</span>
            {rewardPopup && (
              <span className="animate-wt-spark-pop shrink-0 rounded-lg bg-amber-300 px-1.5 py-0.5 text-[10.5px] font-black text-slate-950">
                {rewardPopup}
              </span>
            )}
          </div>

          {/* Compact Playfield Card — ALL buttons guaranteed visible without scroll */}
          <div className="shrink-0 rounded-3xl border border-amber-200/35 bg-[#331c4f]/95 p-3 shadow-2xl">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[10.5px] font-extrabold tabular-nums">
              <span className="text-amber-200">
                Кирпичик {Math.min(builtBricks + 1, tasks.length)}/{tasks.length}
              </span>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="truncate text-violet-200">
                  {getMechanicDescriptor(currentTask.mechanic).title}
                </span>
                <span
                  key={sessionCombo}
                  data-testid="wt-combo-pill"
                  className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10.5px] font-black tabular-nums transition-colors ${
                    sessionCombo >= 2
                      ? 'animate-wt-combo-pop border-amber-300/80 bg-gradient-to-r from-amber-300/25 to-orange-400/25 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.28)]'
                      : 'border-white/10 bg-white/5 text-violet-300/55'
                  }`}
                >
                  🔥 ×{Math.max(1, sessionCombo)}
                </span>
              </div>
            </div>

            <TaskPlayfield
              task={currentTask}
              taskIndex={taskIdx}
              disabled={lockedNext || Boolean(summary)}
              onAttemptCorrect={handleCorrect}
              onAttemptWrong={handleWrong}
            />
          </div>
        </div>

        {/* Rooms / Decor Modal */}
        {roomsOpen && (
          <TowerRoomsModal
            highestFloor={wt.highestFloor}
            decorUnlocked={wt.decorUnlocked}
            decorEnabled={wt.decorEnabled}
            artStudio={state.artStudio}
            onOpenArtStudio={onOpenArtStudio}
            onToggleDecor={handleToggleDecor}
            onClose={() => setRoomsOpen(false)}
          />
        )}

        {/* Floor Complete Celebration Modal */}
        {summary && (
          <div
            data-testid="wt-floor-summary-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Этаж построен"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          >
            <div className="w-full max-w-sm rounded-3xl border-2 border-amber-300/75 bg-gradient-to-b from-[#3f225e] to-[#221235] p-6 text-center shadow-2xl space-y-4">
              <div className="text-5xl leading-none" aria-hidden="true">
                {summary.isWindGust ? '🌬️' : '🏰'}
              </div>
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-amber-300">
                  {summary.isTraining
                    ? 'Тренировка завершена!'
                    : summary.isWindGust
                    ? 'Крыша укреплена!'
                    : `Этаж ${summary.floorBuilt} готов!`}
                </div>
                <h2 className="font-display text-2xl font-black text-white">
                  {summary.isTraining ? 'Отличная работа!' : 'Башня стала выше!'}
                </h2>
              </div>

              {summary.newlyUnlockedDecor.length > 0 && (
                <div className="rounded-2xl border border-amber-300/50 bg-amber-300/15 p-3 space-y-1">
                  <div className="text-[11px] font-black text-amber-200">
                    Новый декор в окошках!
                  </div>
                  {summary.newlyUnlockedDecor.map((d) => (
                    <div key={d.id} className="text-sm font-black text-white">
                      {d.emoji} {d.name}
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-black/25 p-2.5">
                  <div className="text-[11px] text-violet-200">Алмазы</div>
                  <div className="font-mono-nums text-lg font-black text-amber-300">
                    +{summary.diamondsEarned}
                  </div>
                </div>
                <div className="rounded-2xl bg-black/25 p-2.5">
                  <div className="text-[11px] text-violet-200">Сразу</div>
                  <div className="font-mono-nums text-lg font-black text-emerald-300">
                    {summary.cleanCount}/{summary.totalBricks}
                  </div>
                </div>
                <div className="rounded-2xl bg-black/25 p-2.5">
                  <div className="text-[11px] text-violet-200">Дрова</div>
                  <div className="font-mono-nums text-lg font-black text-orange-300">
                    +{summary.woodEarned}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    setSummary(null);
                    setMode('lobby');
                  }}
                  className="game-btn min-h-[52px] rounded-2xl bg-white/10 text-xs font-extrabold text-white"
                >
                  В Башню
                </button>
                <button
                  type="button"
                  data-testid="wt-next-floor-btn"
                  onClick={() => {
                    const nextFocus = summary.isTraining ? selectedFocus : 'mix';
                    setSummary(null);
                    startFloor(nextFocus);
                  }}
                  className="game-btn min-h-[52px] rounded-2xl bg-amber-300 text-xs font-black text-slate-950"
                >
                  {summary.isTraining ? 'Ещё раз!' : 'Следующий этаж!'}
                </button>
              </div>
              {onNavigateWorld && (() => {
                const charges = getPortalChargesStatus(state, getLocalDateKey());
                const nextWorld = charges.focus.hasFullCharge
                  ? {screen: 'focus-labyrinth' as ScreenId, label: 'Парке Приключений', icon: '🎢'}
                  : charges.math.hasFullCharge
                  ? {screen: 'expedition-setup' as ScreenId, label: 'Кристальных Шахтах', icon: '⚔️'}
                  : null;
                if (!nextWorld) return null;
                return (
                  <button
                    type="button"
                    data-testid="wt-triad-bridge-btn"
                    onClick={() => {
                      audioEngine.playSfx('portal');
                      setSummary(null);
                      setMode('lobby');
                      onNavigateWorld(nextWorld.screen);
                    }}
                    className="game-btn w-full rounded-2xl border border-emerald-300/45 bg-emerald-500/20 px-3 py-2.5 text-[11px] font-black text-emerald-100 hover:bg-emerald-500/30 transition"
                  >
                    {nextWorld.icon} Сегодня ещё 100% награда в {nextWorld.label} →
                  </button>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    );
  }

  // LOBBY MODE
  return (
    <div
      data-testid="word-tower-screen"
      data-wt-mode="lobby"
      className="relative flex-1 w-full px-3 pt-3 pb-28 no-scrollbar overflow-y-auto"
      style={{
        background: 'linear-gradient(180deg, #2b1745 0%, #3d2154 48%, #2a183b 100%)',
      }}
    >
      {BG_WORD_TOWER && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            src={BG_WORD_TOWER}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1e1035]/52 via-[#2b1747]/42 to-[#190c2e]/62" />
        </div>
      )}
      <div className="relative z-10 mx-auto w-full max-w-md space-y-3.5">
        {/* Lobby Top Bar with Replay Story (?) button */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onBackToHub();
            }}
            className="game-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-200/30 bg-[#27153f]/90 px-3 text-xs font-extrabold text-amber-100"
          >
            <Home className="h-4 w-4" />
            <span>В лагерь</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="wt-replay-story-btn"
              aria-label="История Башни Слов"
              onClick={() => {
                audioEngine.playSfx('owlHoot');
                setShowOnboarding(true);
              }}
              className="game-btn flex h-[44px] w-[44px] items-center justify-center rounded-2xl border border-amber-200/30 bg-[#27153f]/90 text-amber-200"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <button
              type="button"
              data-testid="wt-open-rooms-btn"
              onClick={() => {
                audioEngine.playSfx('tap');
                setRoomsOpen(true);
              }}
              className="game-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-300/45 bg-amber-300/15 px-3 text-xs font-extrabold text-amber-100 tabular-nums"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>
                Комнаты {unlockedDecorCount}/{TOWER_DECOR_CATALOG.length}
              </span>
            </button>
          </div>
        </div>

        {/* Live Vertical Multi-Story Tower Preview */}
        <TowerVisual
          floor={wt.floor}
          highestFloor={wt.highestFloor}
          builtBricks={0}
          targetBricks={lobbyBricks}
          decorEnabled={wt.decorEnabled}
          isWindGust={currentFloorWind}
          brickPulseKey={brickPulseKey}
          swingErrorKey={swingErrorKey}
          sparkKey={sparkKey}
          owlTone="calm"
          showHangingBrick={false}
          onCatchBonus={handleCatchBonusPlane}
          artStudio={state.artStudio}
          onOpenArtStudio={onOpenArtStudio}
          onOpenFullTower={() => setFullTowerOpen(true)}
          ambientOverlay={
            <TowerAmbientEvents
              floor={wt.floor}
              onCatchCreature={handleCatchAmbientCreature}
            />
          }
        />

        {/* Compact Portal Charge Status for Word Tower */}
        {(() => {
          const wordCharge = getPortalChargesStatus(state, getLocalDateKey()).word;
          return (
            <div
              data-testid="wt-portal-charge-bar"
              className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-[11px] font-bold ${
                wordCharge.hasFullCharge
                  ? 'border-amber-300/40 bg-amber-400/15 text-amber-100'
                  : 'border-white/15 bg-[#27153f]/80 text-violet-200'
              }`}
            >
              <span>
                {wordCharge.hasFullCharge
                  ? `🔥 Полные заряды сегодня: ${wordCharge.remainingFull}/${wordCharge.maxFull} (100% награда)`
                  : '✨ Заряды 100% на сегодня использованы — 35% награда (100% ждёт в Шахтах и Парке!)'}
              </span>
              <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                {Array.from({length: wordCharge.maxFull}).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2.5 w-2.5 rounded-full border ${
                      idx < wordCharge.remainingFull
                        ? 'bg-amber-300 border-amber-100 shadow-[0_0_6px_#fde047]'
                        : 'bg-slate-700 border-slate-500'
                    }`}
                  />
                ))}
              </div>
            </div>
          );
        })()}

        {/* Primary Floor CTA */}
        <div className="rounded-3xl border border-amber-200/35 bg-[#331c4f]/90 p-4 space-y-3 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-amber-200">
                {currentFloorWind ? 'Особый этаж · Порыв Ветра' : 'Стройка башни'}
              </div>
              <h1 className="font-display text-2xl font-black text-white">
                Этаж {wt.floor}
              </h1>
              <p className="text-xs font-semibold text-violet-200/90 mt-0.5">
                {currentFloorWind
                  ? `${lobbyBricks} верных ответов подряд укрепят крышу: +${lobbyReward.diamonds} 💎 и +${lobbyReward.wood} 🪵!`
                  : `${lobbyBricks} словесных кирпичиков · +${lobbyReward.diamonds} 💎 и +${lobbyReward.wood} 🪵 за этаж`}
              </p>
            </div>
            {currentFloorWind && (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-300/20 text-amber-200">
                <Wind className="h-6 w-6" />
              </div>
            )}
          </div>

          <button
            type="button"
            data-testid="wt-start-floor-btn"
            onClick={() => startFloor('mix')}
            className="game-btn btn-shimmer min-h-[54px] w-full rounded-2xl border-b-4 border-amber-600 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-base font-black text-slate-950 shadow-lg hover:brightness-105 active:translate-y-0.5"
          >
            {currentFloorWind ? `Укрепить Этаж ${wt.floor}!` : `Строить Этаж ${wt.floor}!`}
          </button>

          {nextDecor && (
            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
              <span className="font-bold text-violet-200">
                Следующий декор: {nextDecor.emoji} {nextDecor.name}
              </span>
              <span className="font-black text-amber-300 tabular-nums whitespace-nowrap">
                Этаж {nextDecor.unlockFloor}
              </span>
            </div>
          )}
        </div>

        {/* Quick stats strip */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-white/10 bg-[#27153f]/85 p-2.5">
            <div className="text-[11px] font-bold text-violet-200/80">Этажей</div>
            <div className="font-mono-nums text-lg font-black text-amber-200">
              {wt.highestFloor}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#27153f]/85 p-2.5">
            <div className="text-[11px] font-bold text-violet-200/80">Слов</div>
            <div className="font-mono-nums text-lg font-black text-white">
              {wt.completedWordsCount}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#27153f]/85 p-2.5">
            <div className="text-[11px] font-bold text-violet-200/80">Серия</div>
            <div className="font-mono-nums text-lg font-black text-emerald-300">
              {wt.bestCombo}
            </div>
          </div>
        </div>

        {/* Topic training selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-sm font-black text-amber-100">
              Тренировка по темам
            </h2>
            <span className="text-[11px] font-bold text-violet-200/80">
              {unlockedMechanics.length}/5 открыто
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 no-scrollbar">
            {WORD_TOWER_MECHANICS.map((m) => {
              const isOpen = unlockedMechanics.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!isOpen}
                  data-testid={`wt-topic-${m.id}`}
                  onClick={() => {
                    setSelectedFocus(m.id);
                    startFloor(m.id);
                  }}
                  className={`game-btn flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                    isOpen
                      ? 'border-amber-200/25 bg-[#331c4f]/90 hover:border-amber-300/60'
                      : 'border-white/10 bg-black/25 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                      {m.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white">{m.title}</div>
                      <div className="text-[11px] font-semibold text-violet-200/85 leading-snug">
                        {m.description}
                      </div>
                    </div>
                  </div>

                  {isOpen ? (
                    <span className="shrink-0 rounded-xl bg-amber-300/20 px-2.5 py-1 text-[11px] font-black text-amber-200 whitespace-nowrap">
                      Играть
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white/10 px-2 py-1 text-[11px] font-bold text-violet-200 tabular-nums whitespace-nowrap">
                      <Lock className="h-3 w-3" />
                      Эт. {m.unlockFloor}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Rooms / Decor Modal */}
      {roomsOpen && (
        <TowerRoomsModal
          highestFloor={wt.highestFloor}
          decorUnlocked={wt.decorUnlocked}
          decorEnabled={wt.decorEnabled}
          artStudio={state.artStudio}
          onOpenArtStudio={onOpenArtStudio}
          onToggleDecor={handleToggleDecor}
          onClose={() => setRoomsOpen(false)}
        />
      )}

      {/* Full Tower Scroll View Modal */}
      {fullTowerOpen && (
        <FullTowerModal
          currentFloor={wt.floor}
          highestFloor={wt.highestFloor}
          decorEnabled={wt.decorEnabled}
          artStudio={state.artStudio}
          onClose={() => setFullTowerOpen(false)}
        />
      )}

      {/* New Mechanic Unlocked Alert */}
      {newMechanicAlert && !summary && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Открыта новая механика"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-[#45246b] to-[#26133d] p-6 text-center shadow-2xl space-y-3.5">
            <div className="text-5xl leading-none">{newMechanicAlert.emoji}</div>
            <div className="text-[11px] font-black text-amber-300">
              Новая игра в Башне Слов!
            </div>
            <h3 className="font-display text-2xl font-black text-white">
              {newMechanicAlert.title}
            </h3>
            <p className="text-xs font-bold text-violet-100 leading-relaxed">
              {newMechanicAlert.description}
            </p>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('victory');
                setNewMechanicAlert(null);
              }}
              className="game-btn min-h-[52px] w-full rounded-2xl bg-amber-300 text-sm font-black text-slate-950"
            >
              Здорово!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
