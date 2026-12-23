import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gem,
  HelpCircle,
  Lock,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {useWakeLock} from '../../hooks/useWakeLock';
import {ArinaAvatar, PetSprite} from '../../components/avatar/ArinaAvatar';
import {getPortalChargesStatus} from '../../data/dailyLimits';
import {getLocalDateKey} from '../../quests/questGenerator';
import {recordWeeklyActivity} from '../math-forest/srsLogic';
import type {FocusRuleKind, FocusTubeId, PlayerState, ScreenId} from '../../types/game';
import {FocusOnboarding} from './FocusOnboarding';
import {
  FOCUS_RULE_META,
  FOCUS_TUBES,
  GATES_PER_RUN,
  computeAquaRunReward,
  generateGateChallenge,
  generateRunPlan,
  getBiomeForStage,
  getGateSignature,
  getSpeedMultiplierForCombo,
  getTubeDef,
  getUnlockedRulesForStage,
  getUnlockedTubes,
  normalizeFocusLabyrinthState,
  type AquaRunRewardResult,
  type FocusGateChallenge,
  type FocusTubeDef,
} from './focusEngine';
import {
  FocusSceneBackdrop,
  FocusShapeGlyph,
  GateBurstEffect,
  InflatableTubeLayered,
  InflatableTubeSvg,
  MiniPetTube,
  TrailParticles,
} from './FocusVisuals';

interface FocusLabyrinthScreenProps {
  state: PlayerState;
  onUpdateState: (updater: (prev: PlayerState) => PlayerState) => void;
  onCompleteRunReward: (summary: {
    diamondsEarned: number;
    woodEarned: number;
    cleanGates: number;
    stroopClean: number;
    stageCompleted: number;
  }) => void;
  onBackToHub: () => void;
  onActiveModeChange: (active: boolean) => void;
  onNavigateWorld?: (screen: ScreenId) => void;
}

const GATE_TIMER_SECONDS = 10;
const CORRECT_ADVANCE_MS = 520;
const MISS_AUTO_ADVANCE_MS = 1700;

const RARITY_BADGE_CLASSES: Record<FocusTubeDef['rarity'], string> = {
  common: 'text-slate-300',
  rare: 'text-sky-300',
  epic: 'text-violet-300',
  legendary: 'text-amber-300',
};

const RARITY_BORDER_CLASSES: Record<FocusTubeDef['rarity'], string> = {
  common: 'border-white/15',
  rare: 'border-sky-300/35',
  epic: 'border-violet-300/40',
  legendary: 'border-amber-300/50',
};

function getLaneShiftPx(choiceIndex: number, total: number): number {
  if (total === 2) return choiceIndex === 0 ? -62 : 62;
  return choiceIndex === 0 ? -78 : choiceIndex === 2 ? 78 : 0;
}

function getLaneCenterPercent(choiceIndex: number, total: number): number {
  if (total === 2) return choiceIndex === 0 ? 28 : 72;
  return choiceIndex === 0 ? 20 : choiceIndex === 2 ? 80 : 50;
}

function getTubeLockLabel(tube: FocusTubeDef): string {
  if (tube.priceDiamonds !== undefined && tube.unlockStage !== undefined) {
    return `Эт.${tube.unlockStage} / ${tube.priceDiamonds}💎`;
  }
  if (tube.priceDiamonds !== undefined) return `${tube.priceDiamonds} 💎`;
  if (tube.unlockCombo !== undefined) return `Комбо ×${tube.unlockCombo}`;
  if (tube.unlockStage !== undefined) return `Этап ${tube.unlockStage}`;
  return tube.badge;
}

export const FocusLabyrinthScreen: React.FC<FocusLabyrinthScreenProps> = ({
  state,
  onUpdateState,
  onCompleteRunReward,
  onBackToHub,
  onActiveModeChange,
  onNavigateWorld,
}) => {
  const todayKey = getLocalDateKey();
  const flState = useMemo(
    () => normalizeFocusLabyrinthState(state.focusLabyrinth, todayKey),
    [state.focusLabyrinth, todayKey]
  );

  const [mode, setMode] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [showOnboarding, setShowOnboarding] = useState(!flState.focusIntroSeen);
  const [selectedStage, setSelectedStage] = useState(flState.stage);
  const [shopNotice, setShopNotice] = useState<string | null>(null);

  // Active run state
  const [runGates, setRunGates] = useState<FocusGateChallenge[]>([]);
  const [gateIdx, setGateIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [comboPairs, setComboPairs] = useState(0);
  const [bestRunCombo, setBestRunCombo] = useState(0);
  const [correctFirstTry, setCorrectFirstTry] = useState(0);
  const [stroopClean, setStroopClean] = useState(0);
  const [runDiamondsPreview, setRunDiamondsPreview] = useState(0);
  const [fireflyBonus, setFireflyBonus] = useState(0);
  const [fireflyCaughtGate, setFireflyCaughtGate] = useState(false);

  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'miss';
    message: string;
    chosenIndex: number;
    isTimeout?: boolean;
  } | null>(null);
  const [ruleFlash, setRuleFlash] = useState(false);
  const [memoryVisible, setMemoryVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GATE_TIMER_SECONDS);
  const [rideAnim, setRideAnim] = useState<'idle' | 'ok' | 'wobble'>('idle');
  const [laneOffset, setLaneOffset] = useState<number>(0);
  const [laneTilt, setLaneTilt] = useState<number>(0);
  const [burstLanePercent, setBurstLanePercent] = useState<number | null>(null);
  const [floatBadge, setFloatBadge] = useState<string | null>(null);
  const [mistakeRecordedForGate, setMistakeRecordedForGate] = useState(false);
  const [summaryReward, setSummaryReward] = useState<AquaRunRewardResult | null>(null);
  const [newlyUnlockedTube, setNewlyUnlockedTube] = useState<string | null>(null);
  const [approachT, setApproachT] = useState(0);

  const prevRuleRef = useRef<FocusRuleKind | null>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const memoryTimerRef = useRef<number | null>(null);
  const shopNoticeTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);
  const timeoutHandledGateRef = useRef<number>(-1);
  const runGatesRef = useRef<FocusGateChallenge[]>([]);
  runGatesRef.current = runGates;

  const currentGate = runGates[gateIdx] ?? null;
  const activeBiome = getBiomeForStage(selectedStage);
  const activeTube = getTubeDef(flState.selectedTube);
  const speedMultiplier = getSpeedMultiplierForCombo(combo);

  const clearPendingTimer = useCallback(() => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, []);

  useWakeLock(mode === 'playing');
  useEffect(() => {
    onActiveModeChange(mode === 'playing');
    return () => onActiveModeChange(false);
  }, [mode, onActiveModeChange]);

  // Mark visited on first entry
  useEffect(() => {
    if (!flState.visited) {
      onUpdateState((prev) => {
        const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey());
        return {...prev, focusLabyrinth: {...cur, visited: true}};
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimer();
      if (memoryTimerRef.current) window.clearTimeout(memoryTimerRef.current);
      if (shopNoticeTimerRef.current) window.clearTimeout(shopNoticeTimerRef.current);
    };
  }, [clearPendingTimer]);

  const showShopNotice = (msg: string) => {
    setShopNotice(msg);
    if (shopNoticeTimerRef.current) window.clearTimeout(shopNoticeTimerRef.current);
    shopNoticeTimerRef.current = window.setTimeout(() => setShopNotice(null), 2200);
  };

  const finishRun = useCallback(
    (
      finalCorrectFirst: number,
      finalComboPairs: number,
      finalBestCombo: number,
      finalStroopClean: number,
      finalFireflyBonus: number
    ) => {
      clearPendingTimer();
      const reward = computeAquaRunReward({
        correctFirstTry: finalCorrectFirst,
        totalGates: runGates.length || GATES_PER_RUN,
        comboPairs: finalComboPairs,
        runsTodayBefore: flState.aquaRunsToday,
        stage: selectedStage,
      });
      const totalDiamonds = reward.totalDiamonds + finalFireflyBonus;
      setSummaryReward({...reward, totalDiamonds});

      const nextHighest = Math.max(flState.highestStage, selectedStage);
      const nextBestCombo = Math.max(flState.bestCombo, finalBestCombo);
      const prevUnlockedSet = new Set(flState.unlockedTubes);
      const unlockedIdsAfter = getUnlockedTubes(nextHighest, nextBestCombo);
      const newlyOpenedId = unlockedIdsAfter.find((id) => !prevUnlockedSet.has(id));
      const unlockedNow = newlyOpenedId ? getTubeDef(newlyOpenedId) : null;
      setNewlyUnlockedTube(unlockedNow ? unlockedNow.name : null);

      onUpdateState((prev) => {
        const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey());
        const updatedHighest = Math.max(cur.highestStage, selectedStage);
        const updatedBestCombo = Math.max(cur.bestCombo, finalBestCombo);
        const nextStage = Math.max(cur.stage, selectedStage + 1);
        const mergedTubes = Array.from(
          new Set<FocusTubeId>([
            ...cur.unlockedTubes,
            ...getUnlockedTubes(updatedHighest, updatedBestCombo),
          ])
        );
        return {
          ...prev,
          focusLabyrinth: {
            ...cur,
            visited: true,
            highestStage: updatedHighest,
            stage: nextStage,
            unlockedTubes: mergedTubes,
            aquaRunsToday: cur.aquaRunsToday + 1,
            totalRunsCompleted: cur.totalRunsCompleted + 1,
            totalGatesPassed: cur.totalGatesPassed + runGates.length,
            bestCombo: updatedBestCombo,
          },
        };
      });

      onCompleteRunReward({
        diamondsEarned: totalDiamonds,
        woodEarned: reward.wood,
        cleanGates: finalCorrectFirst,
        stroopClean: finalStroopClean,
        stageCompleted: selectedStage,
      });

      audioEngine.playSfx('victory');
      setMode('summary');
    },
    [clearPendingTimer, flState, onCompleteRunReward, onUpdateState, runGates.length, selectedStage]
  );

  // Ref always pointing to latest gate advance action so setTimeout never goes stale or stalls
  const advanceGateRef = useRef<() => void>(() => {});
  advanceGateRef.current = () => {
    clearPendingTimer();
    lockedRef.current = false;
    if (gateIdx + 1 >= runGates.length) {
      finishRun(correctFirstTry, comboPairs, bestRunCombo, stroopClean, fireflyBonus);
    } else {
      setGateIdx((i) => i + 1);
    }
  };

  // Flash + chime when rule changes between gates
  useEffect(() => {
    if (mode !== 'playing' || !currentGate) return;
    if (prevRuleRef.current !== currentGate.ruleKind) {
      prevRuleRef.current = currentGate.ruleKind;
      setRuleFlash(true);
      audioEngine.playSfx('ruleBell');
      const t = window.setTimeout(() => setRuleFlash(false), 750);
      return () => window.clearTimeout(t);
    }
  }, [mode, gateIdx, currentGate]);

  // Cleanly reset gate state ONLY when switching mode or advancing gateIdx
  // (NEVER re-run when inserting a Revanche gate into runGates!)
  useEffect(() => {
    if (mode !== 'playing') return;
    const gate = runGatesRef.current[gateIdx];
    if (!gate) return;

    clearPendingTimer();
    lockedRef.current = false;
    timeoutHandledGateRef.current = -1;

    if (gate.ruleKind === 'memory' && gate.memorySequence) {
      setMemoryVisible(true);
      if (memoryTimerRef.current) window.clearTimeout(memoryTimerRef.current);
      memoryTimerRef.current = window.setTimeout(() => {
        setMemoryVisible(false);
      }, gate.memoryDurationMs ?? 2200);
    } else {
      setMemoryVisible(false);
    }

    setTimeLeft(GATE_TIMER_SECONDS);
    setApproachT(0);
    setFireflyCaughtGate(false);
    setMistakeRecordedForGate(false);
    setLaneOffset(0);
    setLaneTilt(0);
    setRideAnim('idle');
    setBurstLanePercent(null);
    setFloatBadge(null);
    setFeedback(null);
  }, [mode, gateIdx, clearPendingTimer]);

  // Smooth 60fps perspective approach (t^2 acceleration from horizon to Arina)
  useEffect(() => {
    if (mode !== 'playing' || !currentGate) return;
    if (memoryVisible) {
      setApproachT(0);
      return;
    }
    if (feedback !== null) return;

    let rafId = 0;
    const startTs = performance.now();
    const durationMs = flState.noTimer ? 1350 : 9200;

    const tick = (now: number) => {
      const raw = Math.min(1, Math.max(0, (now - startTs) / durationMs));
      if (flState.noTimer) {
        const eased = (1 - Math.pow(1 - raw, 2)) * 0.78;
        setApproachT(eased);
      } else {
        setApproachT(raw);
      }
      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, gateIdx, memoryVisible, feedback, flState.noTimer, currentGate]);

  // Gentle 10s gate timer (paused during memory preview, feedback, or noTimer)
  useEffect(() => {
    if (
      mode !== 'playing' ||
      flState.noTimer ||
      memoryVisible ||
      feedback !== null ||
      !currentGate
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.2) {
          window.clearInterval(id);
          return 0;
        }
        return Math.max(0, Number((prev - 0.2).toFixed(1)));
      });
    }, 200);
    return () => window.clearInterval(id);
  }, [mode, flState.noTimer, memoryVisible, feedback, currentGate, gateIdx]);

  const recordGateStat = (ruleKind: FocusRuleKind, isCorrect: boolean) => {
    const todayKey = getLocalDateKey();
    onUpdateState((prev) => {
      const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, todayKey);
      const prevStat = cur.ruleStats[ruleKind] ?? {attempts: 0, correct: 0};
      return {
        ...prev,
        weeklyLog: recordWeeklyActivity(prev.weeklyLog, todayKey, {
          focusSolved: 1,
          focusCorrect: isCorrect ? 1 : 0,
        }),
        focusLabyrinth: {
          ...cur,
          ruleStats: {
            ...cur.ruleStats,
            [ruleKind]: {
              attempts: prevStat.attempts + 1,
              correct: prevStat.correct + (isCorrect ? 1 : 0),
            },
          },
        },
      };
    });
  };

  const handleSoftMistake = (choiceIndex: number, message: string, isTimeout = false) => {
    if (!currentGate || lockedRef.current || feedback !== null) return;
    lockedRef.current = true;
    clearPendingTimer();

    audioEngine.playSfx('foamPlop');
    setRideAnim('wobble');
    setCombo(0);
    setFeedback({
      kind: 'miss',
      message: isTimeout ? `Время вышло! ${message}` : message,
      chosenIndex: choiceIndex,
      isTimeout,
    });

    if (!mistakeRecordedForGate) {
      setMistakeRecordedForGate(true);
      recordGateStat(currentGate.ruleKind, false);
      // Schedule a Revanche gate 2 gates later (if not already a Revanche)
      if (!currentGate.isRevanche) {
        setRunGates((prev) => {
          const insertAt = Math.min(prev.length, gateIdx + 2);
          const avoidSigs = prev.slice(Math.max(0, insertAt - 2), insertAt + 1).map(getGateSignature);
          avoidSigs.push(getGateSignature(currentGate));
          const revGate = generateGateChallenge(
            currentGate.ruleKind,
            prev.length + 1,
            selectedStage,
            Math.random,
            true,
            avoidSigs
          );
          const next = [...prev];
          next.splice(insertAt, 0, revGate);
          return next.slice(0, GATES_PER_RUN + 2);
        });
      }
    }

    // Guaranteed auto-advance via ref (never stalls on timeout or re-render!)
    pendingTimerRef.current = window.setTimeout(() => {
      advanceGateRef.current();
    }, MISS_AUTO_ADVANCE_MS);
  };

  // Trigger timeout ONCE per gate — NEVER loops!
  useEffect(() => {
    if (
      mode === 'playing' &&
      !flState.noTimer &&
      !memoryVisible &&
      feedback === null &&
      timeLeft === 0 &&
      currentGate &&
      !lockedRef.current &&
      timeoutHandledGateRef.current !== gateIdx
    ) {
      timeoutHandledGateRef.current = gateIdx;
      handleSoftMistake(-1, currentGate.wrongExplanation, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, mode, flState.noTimer, memoryVisible, feedback, gateIdx]);

  const handleChooseGate = (choiceIndex: number) => {
    if (!currentGate || lockedRef.current || feedback !== null || memoryVisible) return;
    const choice = currentGate.choices[choiceIndex];
    if (!choice) return;

    const total = currentGate.choices.length;
    setLaneOffset(getLaneShiftPx(choiceIndex, total));
    setLaneTilt(choiceIndex === 0 ? -14 : choiceIndex === total - 1 ? 14 : 0);

    if (!choice.isCorrect) {
      handleSoftMistake(choiceIndex, currentGate.wrongExplanation, false);
      return;
    }

    // Correct!
    lockedRef.current = true;
    clearPendingTimer();

    const nextCombo = combo + 1;
    const nextBest = Math.max(bestRunCombo, nextCombo);
    const addedComboPair = nextCombo % 2 === 0 && comboPairs < 4 ? 1 : 0;
    const nextComboPairs = comboPairs + addedComboPair;
    const nextCorrectFirst = correctFirstTry + (mistakeRecordedForGate ? 0 : 1);
    const nextStroopClean =
      stroopClean + (currentGate.ruleKind === 'stroop' && !mistakeRecordedForGate ? 1 : 0);

    setCombo(nextCombo);
    setBestRunCombo(nextBest);
    setComboPairs(nextComboPairs);
    setCorrectFirstTry(nextCorrectFirst);
    setStroopClean(nextStroopClean);
    if (addedComboPair > 0) {
      setRunDiamondsPreview((p) => p + 1);
    }

    if (!mistakeRecordedForGate) {
      recordGateStat(currentGate.ruleKind, true);
    }

    audioEngine.playSfx(activeBiome === 'aqua' ? 'splash' : 'ropeBounce', nextCombo);
    setRideAnim('ok');
    setBurstLanePercent(getLaneCenterPercent(choiceIndex, total));
    setFloatBadge(
      addedComboPair > 0
        ? '+1 💎'
        : nextCombo >= 3
          ? `КОМБО ×${nextCombo}!`
          : 'ОТЛИЧНО!'
    );
    setFeedback({
      kind: 'ok',
      message: addedComboPair > 0 ? 'Точно в цель! +1 💎' : 'Класс! Отличный выбор!',
      chosenIndex: choiceIndex,
    });

    const isLastGate = gateIdx + 1 >= runGates.length;
    pendingTimerRef.current = window.setTimeout(() => {
      if (isLastGate) {
        finishRun(nextCorrectFirst, nextComboPairs, nextBest, nextStroopClean, fireflyBonus);
      } else {
        lockedRef.current = false;
        setGateIdx((i) => i + 1);
      }
    }, CORRECT_ADVANCE_MS);
  };

  const handleAdvanceClick = () => {
    advanceGateRef.current();
  };

  const handleTubeAction = (tube: FocusTubeDef) => {
    const unlocked = flState.unlockedTubes.includes(tube.id);
    if (unlocked) {
      audioEngine.playSfx('equipItem');
      onUpdateState((prev) => {
        const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey());
        return {...prev, focusLabyrinth: {...cur, selectedTube: tube.id}};
      });
      return;
    }

    if (tube.priceDiamonds !== undefined) {
      if (state.diamonds >= tube.priceDiamonds) {
        audioEngine.playSfx('diamond');
        onUpdateState((prev) => {
          if (prev.diamonds < tube.priceDiamonds!) return prev;
          const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey());
          return {
            ...prev,
            diamonds: prev.diamonds - tube.priceDiamonds!,
            focusLabyrinth: {
              ...cur,
              unlockedTubes: Array.from(new Set<FocusTubeId>([...cur.unlockedTubes, tube.id])),
              selectedTube: tube.id,
            },
          };
        });
        showShopNotice(`Открыта: ${tube.name}!`);
      } else {
        const need = tube.priceDiamonds - state.diamonds;
        audioEngine.playSfx('tap');
        showShopNotice(`Нужно ещё ${need} 💎`);
      }
      return;
    }

    audioEngine.playSfx('tap');
    showShopNotice(`Откроется: ${getTubeLockLabel(tube)}`);
  };

  const startRun = (stageToPlay = selectedStage) => {
    clearPendingTimer();
    lockedRef.current = false;
    timeoutHandledGateRef.current = -1;
    const plan = generateRunPlan(stageToPlay, Boolean(flState.unlockAllRules));
    const gates: FocusGateChallenge[] = [];
    for (let i = 0; i < plan.length; i++) {
      const avoidSigs = gates.slice(-3).map(getGateSignature);
      gates.push(generateGateChallenge(plan[i], i, stageToPlay, Math.random, false, avoidSigs));
    }
    setSelectedStage(stageToPlay);
    setRunGates(gates);
    setGateIdx(0);
    setCombo(0);
    setComboPairs(0);
    setBestRunCombo(0);
    setCorrectFirstTry(0);
    setStroopClean(0);
    setRunDiamondsPreview(0);
    setFireflyBonus(0);
    setSummaryReward(null);
    setNewlyUnlockedTube(null);
    prevRuleRef.current = null;
    audioEngine.playSfx(getBiomeForStage(stageToPlay) === 'aqua' ? 'splash' : 'ropeBounce');
    setMode('playing');
  };

  if (showOnboarding) {
    return (
      <FocusOnboarding
        onComplete={() => {
          setShowOnboarding(false);
          onUpdateState((prev) => {
            const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey());
            return {...prev, focusLabyrinth: {...cur, visited: true, focusIntroSeen: true}};
          });
        }}
        onSkip={() => {
          setShowOnboarding(false);
          onUpdateState((prev) => {
            const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey());
            return {...prev, focusLabyrinth: {...cur, visited: true, focusIntroSeen: true}};
          });
        }}
      />
    );
  }

  // Helper to render Arina properly seated in 3-layer tube (Aqua) OR climbing harness (Rope)
  const renderRider = (size: 'setup' | 'run') => {
    const isAqua = activeBiome === 'aqua';
    const isSetup = size === 'setup';
    const arinaClass = isSetup ? 'w-14 h-16' : 'w-[76px] h-[84px]';
    const tubeBoxClass = isSetup ? 'w-22 h-17' : 'w-[108px] h-[84px]';
    const petClass = isSetup ? 'w-8 h-8' : 'w-10 h-10';
    const petTubeClass = isSetup ? 'w-11 h-8' : 'w-13 h-10';

    if (isAqua) {
      return (
        <div
          className={`relative flex items-end justify-center ${
            rideAnim === 'idle' ? 'animate-focus-water-bob' : ''
          }`}
        >
          {/* Trail behind tube */}
          {!isSetup && <TrailParticles trailStyle={activeTube.trailStyle} />}

          {/* 3-Layer Arina Seated INSIDE Inflatable Tube */}
          <div className={`relative ${tubeBoxClass}`}>
            {/* Layer 1: Water ripple + back half of tube + tail/wings */}
            <InflatableTubeLayered
              tubeId={flState.selectedTube}
              layer="back"
              className="absolute inset-0 z-0 h-full w-full pointer-events-none"
            />
            {/* Layer 2: Arina seated lower inside opening (waist tucked neatly inside hole!) */}
            <div
              className="absolute left-1/2 -translate-x-1/2 z-10 overflow-hidden"
              style={{
                bottom: isSetup ? '26%' : '27%',
                height: isSetup ? '88%' : '90%',
              }}
            >
              <ArinaAvatar
                avatar={state.avatar}
                showPet={false}
                animated
                className={`${arinaClass} drop-shadow-lg translate-y-[14%]`}
              />
            </div>
            {/* Layer 3: Front rim of tube + front character head + water droplets */}
            <InflatableTubeLayered
              tubeId={flState.selectedTube}
              layer="front"
              className="absolute inset-0 z-20 h-full w-full pointer-events-none drop-shadow-md"
            />
          </div>

          {/* Pet riding in its own mini swim ring beside Arina */}
          <div
            className={`relative ${petTubeClass} -ml-2 mb-0.5 ${
              rideAnim === 'ok' ? '-translate-y-2' : ''
            } transition-transform duration-300`}
          >
            <MiniPetTube layer="back" className="absolute inset-0 z-0 h-full w-full" />
            <div
              className="absolute left-1/2 -translate-x-1/2 z-10"
              style={{bottom: '28%'}}
            >
              <PetSprite petId={state.avatar.pet} className={`${petClass} drop-shadow-md`} />
            </div>
            <MiniPetTube layer="front" className="absolute inset-0 z-20 h-full w-full" />
          </div>
        </div>
      );
    }

    // ROPE-PARK MODE: clean runner sprite (no belly oval!) with rhythmic run bob + leaves/sparks
    return (
      <div className="relative flex items-end justify-center">
        {!isSetup && <TrailParticles trailStyle={activeTube.trailStyle} isRope />}
        <div
          className={`relative flex flex-col items-center ${
            !isSetup && rideAnim === 'idle' ? 'animate-focus-run-bob' : ''
          }`}
        >
          <ArinaAvatar
            avatar={state.avatar}
            showPet={false}
            animated
            className={`${isSetup ? 'w-15 h-17' : 'w-[80px] h-[88px]'} drop-shadow-xl`}
          />
          <span
            aria-hidden="true"
            className="-mt-1.5 h-2.5 w-12 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(4,12,18,0.55) 0%, rgba(4,12,18,0.18) 55%, transparent 80%)',
            }}
          />
        </div>
        <div
          className={`relative -ml-1 mb-2 flex flex-col items-center ${
            !isSetup && rideAnim === 'idle' ? 'animate-pet-hop' : ''
          }`}
        >
          <PetSprite petId={state.avatar.pet} className={`${petClass} drop-shadow-lg`} />
          <span
            aria-hidden="true"
            className="-mt-0.5 h-1.5 w-7 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(4,12,18,0.48) 0%, transparent 75%)',
            }}
          />
        </div>
      </div>
    );
  };

  // SETUP SCREEN
  if (mode === 'setup') {
    const unlockedRules = getUnlockedRulesForStage(
      selectedStage,
      Boolean(flState.unlockAllRules)
    );
    const biomeLabel = activeBiome === 'aqua' ? '🌊 Аква-Трасса' : '🌲 Верёвочный Парк';
    const runsUsed = flState.aquaRunsToday;
    const rewardTierLabel =
      runsUsed < 3
        ? '100% награда'
        : runsUsed < 6
          ? '35% награда (без дров)'
          : 'Режим рекорда (+2 💎)';
    const collectedCount = FOCUS_TUBES.filter((t) =>
      flState.unlockedTubes.includes(t.id)
    ).length;

    return (
      <div
        data-testid="focus-setup-screen"
        className="flex-1 w-full bg-gradient-to-b from-[#0b1e3f] via-[#13294d] to-[#13112c] px-4 pt-3 pb-28 space-y-3.5 overflow-y-auto no-scrollbar"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onBackToHub();
            }}
            className="game-btn flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 border border-white/15 text-white"
            aria-label="Назад в лагерь"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center min-w-0">
            <h1 className="font-display text-lg font-black text-white leading-tight truncate">
              Парк Приключений
            </h1>
            <div className="text-[11px] font-bold text-sky-200">{biomeLabel}</div>
          </div>
          <button
            type="button"
            data-testid="focus-story-btn"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              setShowOnboarding(true);
            }}
            aria-label="История Аквапарка и правила"
            className="game-btn inline-flex h-10 items-center justify-center gap-1 rounded-2xl bg-white/12 border border-amber-200/35 px-2.5 text-[11px] font-black text-amber-200"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>История</span>
          </button>
        </div>

        {/* Hero Stage Preview Card */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-sky-300/40 shadow-xl h-44">
          <FocusSceneBackdrop biome={activeBiome} stage={selectedStage} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b102c]/85 via-transparent to-[#0b102c]/25" />
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="rounded-xl bg-[#13112c]/85 border border-sky-300/40 px-2.5 py-1 text-[11px] font-black text-sky-200">
              Этап {selectedStage}
            </span>
            <span className="rounded-xl bg-amber-400/90 px-2.5 py-1 text-[11px] font-black text-slate-950">
              {GATES_PER_RUN} ворот
            </span>
          </div>
          <div className="absolute bottom-2 inset-x-3 flex items-end justify-between">
            <div className="pl-1">{renderRider('setup')}</div>
            <button
              type="button"
              data-testid="focus-start-btn"
              onClick={() => startRun(selectedStage)}
              className="game-btn btn-shimmer rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 px-6 py-3.5 text-sm font-black text-slate-950 shadow-[0_6px_22px_rgba(251,191,36,0.5)] hover:brightness-105"
            >
              Погнали!
            </button>
          </div>
        </div>

        {/* Daily Energy / Decay Indicator */}
        <div className="rounded-2xl border border-white/15 bg-white/8 px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-black text-white">Энергия фонтана сегодня</div>
            <div className="text-[10.5px] font-bold text-sky-200">
              Заезд {Math.min(runsUsed + 1, 99)} · {rewardTierLabel}
            </div>
          </div>
          <div className="flex items-center gap-1" aria-label="Заезды сегодня">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className={`h-3 w-3 rounded-full border ${
                  i < runsUsed
                    ? 'bg-slate-600 border-slate-500'
                    : i < 3
                      ? 'bg-emerald-400 border-emerald-200'
                      : 'bg-amber-400 border-amber-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Quick controls: stage selector & No-Timer toggle */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/15 bg-[#191b42] p-2.5 flex items-center justify-between gap-1">
            <button
              type="button"
              disabled={selectedStage <= 1}
              onClick={() => {
                audioEngine.playSfx('tap');
                setSelectedStage((s) => Math.max(1, s - 1));
              }}
              className="game-btn h-8 w-8 rounded-xl bg-white/10 text-sm font-black text-white disabled:opacity-35"
            >
              −
            </button>
            <div className="text-center">
              <div className="text-[9.5px] font-bold text-indigo-300">Этап</div>
              <div className="text-sm font-black text-white tabular-nums">{selectedStage}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                setSelectedStage((s) =>
                  Math.min(Math.max(flState.stage, flState.highestStage + 1, 1), s + 1)
                );
              }}
              disabled={selectedStage >= Math.max(flState.stage, flState.highestStage + 1, 1)}
              className="game-btn h-8 w-8 rounded-xl bg-white/10 text-sm font-black text-white disabled:opacity-35"
            >
              +
            </button>
          </div>

          <button
            type="button"
            data-testid="focus-notimer-toggle"
            onClick={() => {
              audioEngine.playSfx('tap');
              onUpdateState((prev) => {
                const cur = normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey());
                return {...prev, focusLabyrinth: {...cur, noTimer: !cur.noTimer}};
              });
            }}
            className={`game-btn rounded-2xl border p-2.5 flex items-center justify-center gap-1.5 text-xs font-black transition ${
              flState.noTimer
                ? 'border-emerald-300/60 bg-emerald-500/25 text-emerald-100'
                : 'border-white/15 bg-[#191b42] text-indigo-100'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>{flState.noTimer ? 'Без таймера: ВКЛ' : 'Таймер 10 сек'}</span>
          </button>
        </div>

        {/* Active Rules preview */}
        <div className="rounded-2xl border border-white/12 bg-[#17163b] p-3 space-y-2">
          <div className="text-xs font-black text-amber-200">
            Правила в этом заезде ({unlockedRules.length}/6)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(FOCUS_RULE_META) as FocusRuleKind[]).map((k) => {
              const meta = FOCUS_RULE_META[k];
              const isOpen = unlockedRules.includes(k);
              return (
                <span
                  key={k}
                  className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[10.5px] font-bold border ${
                    isOpen
                      ? 'border-sky-300/40 bg-sky-500/18 text-sky-100'
                      : 'border-white/10 bg-black/25 text-slate-400'
                  }`}
                >
                  <span>{meta.icon}</span>
                  <span>{meta.shortLabel}</span>
                  {!isOpen && <span className="text-[9.5px] opacity-80">ур.{meta.unlockStage}</span>}
                </span>
              );
            })}
          </div>
        </div>

        {/* 16-Tube Collection Picker */}
        <div className="rounded-2xl border border-white/12 bg-[#17163b] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-black text-pink-200">
              Коллекция ватрушек ({collectedCount}/{FOCUS_TUBES.length})
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg bg-amber-400/15 border border-amber-300/35 px-2 py-0.5 text-[11px] font-black text-amber-200 tabular-nums">
              <Gem className="w-3 h-3" />
              {state.diamonds}
            </div>
          </div>

          {shopNotice && (
            <div className="rounded-xl border border-amber-300/40 bg-amber-500/20 px-2.5 py-1.5 text-center text-[11px] font-black text-amber-100">
              {shopNotice}
            </div>
          )}

          <div className="text-[10.5px] font-bold text-sky-200/85">
            На Аква-Трассе ты плывёшь в ватрушке, а на Верёвочном Парке бежишь в обвязке!
          </div>

          <div className="grid grid-cols-2 gap-2" data-testid="focus-tube-grid">
            {FOCUS_TUBES.map((tube) => {
              const unlocked = flState.unlockedTubes.includes(tube.id);
              const selected = flState.selectedTube === tube.id;
              const canBuy =
                !unlocked &&
                tube.priceDiamonds !== undefined &&
                state.diamonds >= tube.priceDiamonds;
              const badgeClass = RARITY_BADGE_CLASSES[tube.rarity];
              const borderClass = selected
                ? 'border-amber-300 bg-amber-400/20 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                : unlocked
                  ? `${RARITY_BORDER_CLASSES[tube.rarity]} bg-white/6 hover:bg-white/12`
                  : canBuy
                    ? 'border-emerald-300/60 bg-emerald-500/12 hover:bg-emerald-500/20'
                    : 'border-white/10 bg-black/30 opacity-75';

              return (
                <button
                  key={tube.id}
                  type="button"
                  data-testid={`focus-tube-${tube.id}`}
                  onClick={() => handleTubeAction(tube)}
                  className={`game-btn relative flex flex-col items-center rounded-2xl border p-2.5 transition ${borderClass}`}
                >
                  <InflatableTubeSvg
                    tubeId={tube.id}
                    className={`w-20 h-15 scale-110 ${unlocked || canBuy ? '' : 'grayscale opacity-55'}`}
                  />
                  <span className="mt-1 text-[10.5px] font-extrabold text-white text-center leading-tight line-clamp-2 min-h-[26px] flex items-center">
                    {tube.name}
                  </span>
                  <div className="mt-1 flex items-center justify-center gap-1">
                    {selected ? (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-300 px-1.5 py-0.5 text-[9.5px] font-black text-slate-950">
                        <Check className="w-2.5 h-2.5" />
                        Надето
                      </span>
                    ) : unlocked ? (
                      <span className={`text-[9.5px] font-black ${badgeClass}`}>Открыто</span>
                    ) : canBuy ? (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-400 px-1.5 py-0.5 text-[9.5px] font-black text-slate-950">
                        Купить · {tube.priceDiamonds} 💎
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[9.5px] font-black text-amber-200">
                        <Lock className="w-2.5 h-2.5" />
                        {getTubeLockLabel(tube)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // SUMMARY SCREEN
  if (mode === 'summary' && summaryReward) {
    const syn = state.dailySynergy;
    const synDoneCount =
      (syn?.mathDone ? 1 : 0) + (syn?.wordDone ? 1 : 0) + (syn?.focusDone ? 1 : 0);
    return (
      <div
        data-testid="focus-summary-screen"
        className="flex-1 w-full bg-gradient-to-b from-[#0b2342] via-[#1b1947] to-[#13112c] px-4 py-6 pb-28 flex items-center justify-center overflow-y-auto no-scrollbar"
      >
        <div className="w-full max-w-sm rounded-3xl border-2 border-sky-300/45 bg-[#191642]/95 p-5 text-center shadow-2xl space-y-4">
          <div className="text-4xl">{activeBiome === 'aqua' ? '🌊🎉' : '🌲🏆'}</div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-sky-300">
              Этап {selectedStage} пройден!
            </div>
            <h2 className="font-display text-2xl font-black text-white mt-0.5">
              Супер-заезд!
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-indigo-950/90 p-2.5">
              <div className="text-[10.5px] text-indigo-300">Точность</div>
              <div className="font-mono-nums text-lg font-black text-emerald-300">
                {summaryReward.accuracyPct}%
              </div>
            </div>
            <div className="rounded-2xl bg-indigo-950/90 p-2.5">
              <div className="text-[10.5px] text-indigo-300">Алмазы</div>
              <div className="font-mono-nums text-lg font-black text-amber-300">
                +{summaryReward.totalDiamonds}
              </div>
            </div>
            <div className="rounded-2xl bg-indigo-950/90 p-2.5">
              <div className="text-[10.5px] text-indigo-300">Дрова</div>
              <div className="font-mono-nums text-lg font-black text-orange-300">
                +{summaryReward.wood}
              </div>
            </div>
          </div>

          {newlyUnlockedTube && (
            <div className="rounded-2xl border border-pink-300/50 bg-pink-500/20 px-3 py-2 text-xs font-black text-pink-100">
              🎉 Новая ватрушка: {newlyUnlockedTube}!
            </div>
          )}

          {summaryReward.decayTip && (
            <div className="rounded-2xl border border-amber-300/40 bg-amber-500/15 px-3 py-2 text-[11px] font-bold text-amber-100 leading-snug">
              {summaryReward.decayTip}
            </div>
          )}

          <div className="rounded-2xl bg-white/6 border border-white/10 px-3 py-2 text-[11px] font-bold text-indigo-100 flex items-center justify-between">
            <span>Сбор Хранительницы (3 мира)</span>
            <span className="font-black text-amber-300">{synDoneCount}/3</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                setSelectedStage(flState.stage);
                setMode('setup');
              }}
              className="game-btn rounded-2xl bg-indigo-900 py-3.5 text-xs font-extrabold text-white"
            >
              Назад
            </button>
            <button
              type="button"
              onClick={() => startRun(selectedStage + 1)}
              className="game-btn rounded-2xl bg-gradient-to-r from-sky-300 to-emerald-300 py-3.5 text-xs font-black text-slate-950"
            >
              Этап {selectedStage + 1} →
            </button>
          </div>
          {onNavigateWorld && (() => {
            const charges = getPortalChargesStatus(state, todayKey);
            const nextWorld = charges.math.hasFullCharge
              ? {screen: 'expedition-setup' as ScreenId, label: 'Кристальных Шахтах', icon: '⚔️'}
              : charges.word.hasFullCharge
              ? {screen: 'word-tower' as ScreenId, label: 'Башне Слов', icon: '🗼'}
              : null;
            if (!nextWorld) return null;
            return (
              <button
                type="button"
                data-testid="fl-triad-bridge-btn"
                onClick={() => {
                  audioEngine.playSfx('portal');
                  onNavigateWorld(nextWorld.screen);
                }}
                className="game-btn w-full rounded-2xl border border-amber-300/45 bg-amber-400/18 px-3 py-2.5 text-[11px] font-black text-amber-100 hover:bg-amber-400/28 transition"
              >
                {nextWorld.icon} Сегодня ещё 100% награда в {nextWorld.label} →
              </button>
            );
          })()}
        </div>
      </div>
    );
  }

  // ACTIVE 1-SCREEN 100dvh GAMEPLAY
  if (!currentGate) return null;
  const pctTimer = (timeLeft / GATE_TIMER_SECONDS) * 100;
  const laneCount = currentGate.choices.length as 2 | 3;
  const p2 = approachT * approachT;
  const gateTopPercent = 21 + p2 * 24;
  const gateScale = 0.74 + p2 * 0.32;
  const gateOpacity = 0.96 + Math.min(1, approachT * 2.5) * 0.04;

  return (
    <div
      data-testid="focus-active-run"
      className="fixed inset-0 z-40 flex flex-col justify-between overflow-hidden bg-[#0c1c38] pt-safe pb-safe select-none"
    >
      {/* Compact top bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#101230]/88 border-b border-white/10">
        <button
          type="button"
          onClick={() => {
            clearPendingTimer();
            audioEngine.playSfx('tap');
            setMode('setup');
          }}
          aria-label="Выйти из заезда"
          className="game-btn flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1.5 text-xs font-black tabular-nums">
          <span className="rounded-lg bg-sky-500/25 border border-sky-300/35 px-2 py-1 text-sky-100">
            Эт.{selectedStage}
          </span>
          <span
            data-testid="focus-gate-counter"
            className="rounded-lg bg-white/10 px-2 py-1 text-white"
          >
            {Math.min(gateIdx + 1, runGates.length)}/{runGates.length}
          </span>
          {speedMultiplier > 1 && (
            <span className="rounded-lg bg-amber-400/25 border border-amber-300/50 px-1.5 py-1 text-[10.5px] font-black text-amber-200">
              ×{speedMultiplier.toFixed(1)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-amber-400/20 border border-amber-300/40 px-2.5 py-1 text-xs font-black text-amber-200 tabular-nums">
          <Gem className="w-3.5 h-3.5" />+{runDiamondsPreview + fireflyBonus}
        </div>
      </div>

      {/* High-contrast RULE Banner */}
      <div className="px-3 pt-2">
        <div
          data-testid="focus-rule-banner"
          className={`rounded-2xl border-2 px-3 py-2 text-center shadow-lg transition-transform ${
            ruleFlash
              ? 'border-yellow-200 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-slate-950 scale-[1.03]'
              : currentGate.hasLightningFlip
                ? 'border-amber-300 bg-[#2d1654] text-white'
                : 'border-white/80 bg-[#13112c]/95 text-white'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-black uppercase tracking-wider opacity-90">
            <span>{FOCUS_RULE_META[currentGate.ruleKind].icon}</span>
            <span>{currentGate.isRevanche ? 'РЕВАНШ!' : currentGate.ruleBadge}</span>
            {currentGate.hasLightningFlip && (
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            )}
          </div>
          <div className="mt-0.5 font-display text-[17px] font-black leading-tight">
            {currentGate.ruleText}
          </div>
          {currentGate.subHint && (
            <div className="text-[10.5px] font-bold opacity-85 mt-0.5">{currentGate.subHint}</div>
          )}
        </div>

        {/* Timer bar */}
        {!flState.noTimer && (
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-black/45">
            <div
              className={`h-full transition-all duration-200 ${
                pctTimer > 45
                  ? 'bg-emerald-400'
                  : pctTimer > 22
                    ? 'bg-amber-400'
                    : 'bg-rose-400'
              }`}
              style={{width: `${pctTimer}%`}}
            />
          </div>
        )}
      </div>

      {/* Live 2.5D Endless Racing Scene */}
      <div className="relative flex-1 min-h-[210px] mx-3 my-2 overflow-hidden rounded-3xl border-2 border-white/25 shadow-xl">
        <FocusSceneBackdrop
          biome={activeBiome}
          stage={selectedStage}
          speedMultiplier={speedMultiplier}
          laneCount={laneCount}
          showTrack
          paused={memoryVisible}
          dashActive={feedback?.kind === 'ok'}
        />

        {/* Memory beacon flash overlay */}
        {memoryVisible && currentGate.memorySequence && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#13112c]/82 px-4 text-center">
            <div className="text-xs font-black uppercase tracking-wider text-amber-300 mb-2">
              Запомни порядок!
            </div>
            <div className="flex items-center justify-center gap-3 rounded-3xl border-2 border-amber-300/70 bg-white/15 px-6 py-4 text-4xl shadow-2xl">
              {currentGate.memorySequence.map((ic, i) => (
                <span key={i}>{ic}</span>
              ))}
            </div>
          </div>
        )}

        {/* Approaching Golden Firefly */}
        {currentGate.hasFirefly && !fireflyCaughtGate && !memoryVisible && (
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('diamond');
              setFireflyCaughtGate(true);
              setFireflyBonus((b) => b + 2);
            }}
            aria-label="Поймать золотого светлячка"
            className="animate-float-slow absolute right-3 top-2.5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-amber-300/40 border border-amber-200 shadow-[0_0_20px_#fde047]"
          >
            <Sparkles className="w-5 h-5 text-yellow-100" />
          </button>
        )}

        {/* Lightning Flip indicator above gates */}
        {currentGate.hasLightningFlip && !feedback && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 rounded-full bg-amber-400 px-3 py-0.5 text-[11px] font-black text-slate-950 shadow-lg animate-bounce">
            <Zap className="w-3.5 h-3.5 fill-slate-950" />
            СМЕНА ПРАВИЛА!
          </div>
        )}

        {/* Approaching Physical Gate Arches on 2-3 Lanes (60fps t² horizon-to-Arina perspective) */}
        {!memoryVisible && (
          <div
            className="absolute inset-x-[5%] z-10 origin-top"
            style={{
              top: `${gateTopPercent.toFixed(2)}%`,
              transform: `scale(${gateScale.toFixed(3)})`,
              opacity: feedback?.kind === 'ok' ? 1 : Number(gateOpacity.toFixed(2)),
            }}
          >
            <div
              className={`grid gap-2 ${
                laneCount === 2 ? 'grid-cols-2 px-3' : 'grid-cols-3'
              }`}
            >
              {currentGate.choices.map((choice, idx) => {
                const isChosen = feedback?.chosenIndex === idx;
                const isBursting = isChosen && feedback?.kind === 'ok';
                const fadeOutUnchosen = feedback?.kind === 'ok' && !isChosen;
                const hasColoredFeedback =
                  (isChosen && (feedback?.kind === 'ok' || feedback?.kind === 'miss')) ||
                  (feedback?.kind === 'miss' && choice.isCorrect);

                const archFrameClass =
                  isChosen && feedback?.kind === 'ok'
                    ? 'border-emerald-200 bg-emerald-500/92 shadow-[0_0_26px_rgba(52,211,153,0.9)] animate-focus-gate-fly-past z-20'
                    : isChosen && feedback?.kind === 'miss'
                      ? 'border-rose-200 bg-rose-600/94'
                      : feedback?.kind === 'miss' && choice.isCorrect
                        ? 'border-emerald-200 bg-emerald-500/94 ring-4 ring-emerald-300/75'
                        : activeBiome === 'aqua'
                          ? 'border-cyan-400 bg-[#f4fcff]/96 hover:bg-white shadow-[0_0_22px_rgba(34,211,238,0.6),0_8px_18px_rgba(6,24,48,0.45),inset_0_2px_0_rgba(255,255,255,0.95)]'
                          : 'border-amber-400 bg-[#fffdf4]/96 hover:bg-white ring-2 ring-emerald-400/55 shadow-[0_8px_18px_rgba(18,8,2,0.5),inset_0_2px_0_rgba(255,255,255,0.95)]';

                return (
                  <button
                    key={choice.id}
                    type="button"
                    data-testid={`focus-gate-arch-${idx}`}
                    disabled={feedback !== null}
                    onClick={() => handleChooseGate(idx)}
                    className={`game-btn relative flex min-h-[82px] flex-col items-center justify-center rounded-t-[28px] rounded-b-xl border-[3.5px] px-2 py-2 transition-opacity duration-200 ${
                      fadeOutUnchosen ? 'opacity-25 scale-90' : ''
                    } ${archFrameClass}`}
                  >
                    {activeBiome === 'rope' ? (
                      <>
                        {/* Thin hemp suspension ropes above hanging wooden sign */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-5 left-4 h-5 w-[2.5px] bg-gradient-to-b from-amber-100/45 to-amber-300"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-5 right-4 h-5 w-[2.5px] bg-gradient-to-b from-amber-100/45 to-amber-300"
                        />
                      </>
                    ) : (
                      /* Glowing icy-turquoise top arc crest */
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-12 rounded-full border border-white bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.95)]"
                      />
                    )}
                    {choice.shapeKind && choice.colorHex ? (
                      <FocusShapeGlyph shape={choice.shapeKind} color={choice.colorHex} size={42} />
                    ) : choice.isStroopWord ? (
                      <span
                        className={`font-display text-[15px] font-black leading-tight tracking-wide px-2 py-1 rounded-xl ${
                          hasColoredFeedback ? 'bg-white/95 shadow-sm' : ''
                        }`}
                        style={{
                          color: choice.wordColorHex,
                          textShadow: hasColoredFeedback ? 'none' : '0 1px 0 rgba(255,255,255,0.95)',
                        }}
                      >
                        {choice.label}
                      </span>
                    ) : choice.memoryIcons ? (
                      <span className="text-2xl leading-tight tracking-tight">
                        {choice.memoryIcons.join(' ')}
                      </span>
                    ) : (
                      <span
                        className={`font-display text-[17px] font-black leading-tight text-center ${
                          hasColoredFeedback
                            ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
                            : 'text-slate-900'
                        }`}
                      >
                        {choice.label}
                      </span>
                    )}
                    {isBursting && (
                      <span className="pointer-events-none sr-only">burst</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Correct ride-through burst particles */}
        {burstLanePercent !== null && (
          <GateBurstEffect biome={activeBiome} laneXPercent={burstLanePercent} />
        )}

        {/* Feedback Card — Tapping anywhere or pressing "Дальше →" advances IMMEDIATELY */}
        {feedback && feedback.kind === 'miss' && (
          <button
            type="button"
            data-testid="focus-feedback-toast"
            onClick={handleAdvanceClick}
            className="game-btn absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2 rounded-2xl border-2 border-amber-200 bg-[#1f1645]/96 px-3.5 py-2.5 text-left text-xs font-black text-amber-50 shadow-2xl"
          >
            <span className="leading-snug flex-1">{feedback.message}</span>
            <span
              data-testid="focus-next-btn"
              className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-amber-300 px-3 py-2 text-[11px] font-black text-slate-950 shadow"
            >
              Дальше
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        )}

        {feedback && feedback.kind === 'ok' && (
          <div
            data-testid="focus-feedback-toast"
            className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 rounded-2xl border border-emerald-200 bg-emerald-500/95 px-4 py-1.5 text-center text-xs font-black text-white shadow-xl"
          >
            {feedback.message}
          </div>
        )}

        {/* Riding Arina (dead-center static anchor, inner animated lean/shift) */}
        <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20">
          <div
            className={`transition-transform duration-200 ease-out ${
              rideAnim === 'wobble' ? 'animate-focus-soft-bounce' : ''
            }`}
            style={{
              transform: `translateX(${laneOffset}px) rotate(${laneTilt}deg) ${
                rideAnim === 'ok' ? 'scale(1.1) translateY(-14px)' : ''
              }`,
            }}
          >
            {floatBadge && (
              <div className="animate-focus-float-badge absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-amber-300 px-2.5 py-0.5 text-[11px] font-black text-slate-950 shadow-lg z-30">
                {floatBadge}
              </div>
            )}
            {renderRider('run')}
          </div>
        </div>
      </div>

      {/* Bottom Aligned Thumb-Friendly 3D Choice Buttons (matches track lanes 1:1!) */}
      <div className="px-3 pb-3 pt-1">
        <div
          className={`grid gap-2.5 ${
            laneCount === 2 ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {currentGate.choices.map((choice, idx) => {
            const isChosen = feedback?.chosenIndex === idx;
            const toneClass =
              isChosen && feedback?.kind === 'ok'
                ? 'bg-emerald-400 border-emerald-200 text-slate-950 scale-95'
                : isChosen && feedback?.kind === 'miss'
                  ? 'bg-rose-400/90 border-rose-200 text-white'
                  : feedback?.kind === 'miss' && choice.isCorrect
                    ? 'bg-emerald-200 border-emerald-500 text-slate-950'
                    : 'bg-white border-sky-200 text-slate-900 shadow-[0_6px_0_rgba(15,23,42,0.35)] active:translate-y-1 active:shadow-none';
            return (
              <button
                key={choice.id}
                type="button"
                data-testid={`focus-choice-${idx}`}
                disabled={memoryVisible || feedback !== null}
                onClick={() => handleChooseGate(idx)}
                className={`min-h-[78px] flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-2 transition disabled:opacity-80 ${toneClass}`}
              >
                {choice.shapeKind && choice.colorHex ? (
                  <>
                    <FocusShapeGlyph shape={choice.shapeKind} color={choice.colorHex} size={38} />
                    <span className="mt-1 text-[10px] font-black text-slate-700 leading-none">
                      {choice.label}
                    </span>
                  </>
                ) : choice.isStroopWord ? (
                  <span
                    className="font-display text-base font-black tracking-wide leading-tight"
                    style={{color: choice.wordColorHex}}
                  >
                    {choice.label}
                  </span>
                ) : choice.memoryIcons ? (
                  <span className="text-xl tracking-wide leading-tight">
                    {choice.memoryIcons.join(' ')}
                  </span>
                ) : (
                  <span className="font-display text-lg font-black leading-tight text-center break-words">
                    {choice.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
