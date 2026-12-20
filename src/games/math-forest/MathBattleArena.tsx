import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Delete,
  Flame,
  Gem,
  Heart,
  HelpCircle,
  PackageOpen,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  audioEngine,
  getDefeatSfxName,
  getWeaponHitSfxName,
} from '../../audio/AudioEngine';
import {getCampfirePerks} from '../../data/campfireProgress';
import {getItemById} from '../../data/wardrobeCatalog';
import type {ExpeditionConfig, MathOperation, PlayerState} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../../components/avatar/ArinaAvatar';
import {MonsterSprite} from '../../components/monsters/MonsterSprite';
import {BG_BOSS_DEFENSE} from '../../assets/backgrounds';
import {BiomeBackground} from './BiomeBackground';
import {CampfireDefenseScene} from './CampfireDefenseScene';
import {
  type BossDefenseZone,
  type EnemyEnterAnimKind,
  type EnemyExitAnimKind,
  PET_SHORT_BADGE,
  WEAPON_SHORT_BADGE,
  advanceBossDefenseZone,
  applyCarryoverToNextMonster,
  calculatePlayerAttack,
  getCritWindowMs,
  getEnemyEnterAnimKind,
  getEnemyExitAnimKind,
  getInitialArmorPips,
  getInitialShadowVeil,
  getMonsterStatusMeta,
  getPetShortLabel,
  getWeaponShortLabel,
} from './combatLogic';
import {getBiomeForWave, pickMonstersForRun} from './content/biomesAndMonsters';
import {getMilestoneForNight} from './content/bossChronicles';
import {
  type MathProblem,
  type SmartMixContext,
  generateProblem,
  scheduleRevanche,
} from './mathEngine';
import {getUnlockState} from './progression';

export interface BattleResultSummary {
  won: boolean;
  diamondsEarned: number;
  woodEarned: number;
  totalAnswered: number;
  correctCount: number;
  bestStreak: number;
  firefliesCaught: number;
  revanchesWon: number;
  bossDefeated: boolean;
  bossId?: string;
  milestoneNight?: number;
  encounteredMonsterIds: string[];
  factEvents: Array<{
    factKey?: string;
    operation: MathOperation;
    isAttention: boolean;
    tableNumber?: number;
    correct: boolean;
    timeMs: number;
  }>;
}

interface MathBattleArenaProps {
  state: PlayerState;
  config: ExpeditionConfig;
  onFinish: (summary: BattleResultSummary) => void;
  onExitEarly: () => void;
}

type HitFxKind = 'slash' | 'crit' | 'super' | 'block';

const MAX_PLAYER_HP = 3;

const EXIT_ANIM_CLASS: Record<EnemyExitAnimKind, string> = {
  slime: 'animate-exit-slime',
  shatter: 'animate-exit-shatter',
  spirit: 'animate-exit-spirit',
  hop: 'animate-exit-hop',
};

const ENTER_ANIM_CLASS: Record<EnemyEnterAnimKind, string> = {
  drop: 'animate-enter-drop',
  bush: 'animate-enter-bush',
  portal: 'animate-enter-portal',
  fly: 'animate-enter-fly',
};

function renderMathPrompt(prompt: string, isWordProblem?: boolean): React.ReactNode {
  if (isWordProblem) return prompt;
  const parts = prompt.split(/(\[\?\]|\?|[+\-−×÷=])/g);
  return parts.map((part, idx) => {
    if (part === '+' || part === '-' || part === '−' || part === '×' || part === '÷') {
      return (
        <span
          key={idx}
          className="inline-block mx-1 text-amber-300 drop-shadow-[0_2px_6px_rgba(251,191,36,0.45)] font-black scale-110"
        >
          {part}
        </span>
      );
    }
    if (part === '[?]' || part === '?') {
      return (
        <span
          key={idx}
          className="inline-flex items-center justify-center mx-1 px-1.5 py-0.5 rounded-xl bg-amber-400/20 border border-amber-300/60 text-amber-200 font-black"
        >
          {part}
        </span>
      );
    }
    if (part === '=') {
      return (
        <span key={idx} className="mx-1 text-emerald-300 font-black">
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MathBattleArena: React.FC<MathBattleArenaProps> = ({
  state,
  config,
  onFinish,
  onExitEarly,
}) => {
  const totalStages = config.waveCount;
  const petId = state.avatar.pet;
  const weaponId = state.avatar.weapon;
  const activePet = useMemo(() => getItemById(petId), [petId]);
  const activeWeapon = useMemo(() => getItemById(weaponId), [weaponId]);
  const petEffect = activePet?.petEffect || 'shield';
  const weaponEffect = activeWeapon?.weaponEffect || 'wand';
  const superMax = petEffect === 'charge' ? 3 : 4;

  const petShortNoun = useMemo(
    () => getPetShortLabel(activePet?.name, activePet?.id),
    [activePet?.id, activePet?.name]
  );
  const weaponShortNoun = useMemo(
    () => getWeaponShortLabel(activeWeapon?.name, activeWeapon?.id),
    [activeWeapon?.id, activeWeapon?.name]
  );

  const campfirePerks = useMemo(
    () => getCampfirePerks(Math.max(1, state.campfireLevel ?? 1)),
    [state.campfireLevel]
  );

  const mixContext = useMemo<SmartMixContext>(() => {
    const unlock = getUnlockState(state);
    const isCustom = !config.presetId || config.title === 'Свой заход';
    const isStrictWarmup =
      config.presetId === 'sunny_warmup' && state.nightsSurvived === 1 && !state.unlockAllModes;
    return {
      unlockedOps: unlock.unlockedOps,
      unlockedFormats: unlock.unlockedFormats,
      isCustom,
      isStrictWarmup,
      maxTable: unlock.maxTable,
    };
  }, [config.presetId, config.title, state]);

  // Pick from 130 regular monsters + Night-milestone Boss from 40-boss roster (avoiding repeats)
  const monsters = useMemo(
    () =>
      pickMonstersForRun(
        totalStages,
        config.presetId,
        state.nightsSurvived,
        state.recentBossIds ?? []
      ),
    [totalStages, config.presetId, state.nightsSurvived, state.recentBossIds]
  );
  const runBoss = monsters[monsters.length - 1];
  const milestoneInfo = useMemo(() => {
    const m = getMilestoneForNight(state.nightsSurvived);
    if (m && m.bossId === runBoss?.id) return m;
    return undefined;
  }, [state.nightsSurvived, runBoss?.id]);

  // Pre-build initial buffer of problems (weighting Trickster first monster if needed)
  const initialQueue = useMemo(() => {
    const q: MathProblem[] = [];
    for (let i = 0; i < totalStages + 6; i++) {
      const m = monsters[Math.min(i, monsters.length - 1)];
      const statusGrp = m ? getMonsterStatusMeta(m.trait).id : 'prize';
      const ctx: SmartMixContext =
        statusGrp === 'trickster' ? {...mixContext, preferAttentionChance: 0.65} : mixContext;
      q.push(generateProblem(config, state.factStats, state.contentPacks, Math.random, ctx));
    }
    return q;
  }, [config, state.factStats, state.contentPacks, totalStages, mixContext, monsters]);

  const firstMonster = monsters[0];
  const firstStatus = getMonsterStatusMeta(firstMonster.trait);

  const [queue, setQueue] = useState<MathProblem[]>(initialQueue);
  const [stageIdx, setStageIdx] = useState(0);
  const [monsterHp, setMonsterHp] = useState(firstMonster?.baseHp ?? 30);
  const [monsterMaxHp, setMonsterMaxHp] = useState(firstMonster?.baseHp ?? 30);
  const [enemyArmorPips, setEnemyArmorPips] = useState(() =>
    getInitialArmorPips(firstStatus.id)
  );
  const [shadowVeilActive, setShadowVeilActive] = useState(() =>
    getInitialShadowVeil(firstStatus.id)
  );
  const [statusTooltipOpen, setStatusTooltipOpen] = useState(false);

  const [bossEnragedAnnounced, setBossEnragedAnnounced] = useState(false);
  const [bossZone, setBossZone] = useState<BossDefenseZone>(1);
  const [secondWindUsed, setSecondWindUsed] = useState(false);
  const [secondWindActive, setSecondWindActive] = useState(false);
  const [bossAlarmActive, setBossAlarmActive] = useState(false);
  const [bossDawnActive, setBossDawnActive] = useState(false);

  const [playerHp, setPlayerHp] = useState(MAX_PLAYER_HP);
  const [shieldCount, setShieldCount] = useState(petEffect === 'shield' ? 1 : 0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [superCharge, setSuperCharge] = useState(0);
  const [diamondsEarned, setDiamondsEarned] = useState(0);
  const [firefliesCaught, setFirefliesCaught] = useState(0);
  const [revanchesWon, setRevanchesWon] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [turnCounter, setTurnCounter] = useState(0);
  const [factEvents, setFactEvents] = useState<BattleResultSummary['factEvents']>([]);

  // Combat & Wave transition visual states
  const [playerAnim, setPlayerAnim] = useState<'idle' | 'lunge' | 'hurt'>('idle');
  const [arinaHopping, setArinaHopping] = useState(false);
  const [parallaxShift, setParallaxShift] = useState(0);
  const [monsterAnim, setMonsterAnim] = useState<'idle' | 'recoil'>('idle');
  const [enemyExitKind, setEnemyExitKind] = useState<EnemyExitAnimKind | null>(null);
  const [enemyEnterKind, setEnemyEnterKind] = useState<EnemyEnterAnimKind | null>(() =>
    getEnemyEnterAnimKind(firstMonster.kind)
  );
  const [waveBanner, setWaveBanner] = useState<{title: string; carryover?: number} | null>(null);
  const [tauntBubble, setTauntBubble] = useState<string | null>(firstMonster?.taunt ?? null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Boss VFX counters
  const [beamKey, setBeamKey] = useState(0);
  const [campfireWaveKey, setCampfireWaveKey] = useState(0);
  const [cheerKey, setCheerKey] = useState(0);
  const [domeFlickerKey, setDomeFlickerKey] = useState(0);

  const [monsterShielded, setMonsterShielded] = useState(false);
  const [hitFx, setHitFx] = useState<{id: number; kind: HitFxKind} | null>(null);
  const [damagePopup, setDamagePopup] = useState<{id: number; text: string; color: string} | null>(
    null
  );
  const [hintModal, setHintModal] = useState<MathProblem | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  // Keypad input buffer
  const [typedInput, setTypedInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(12);
  const questionStartRef = useRef<number>(Date.now());
  const finishedRef = useRef(false);
  const actionLockRef = useRef(false);
  const timeoutsRef = useRef<number[]>([]);

  // Golden firefly mechanic
  const [firefly, setFirefly] = useState<{id: number; x: number; y: number} | null>(null);

  // Phase: 'combat' | 'chest' | 'done'
  const [phase, setPhase] = useState<'combat' | 'chest' | 'done'>('combat');
  const [chestTaps, setChestTaps] = useState(0);
  const [chestShaking, setChestShaking] = useState(false);
  const [wonRun, setWonRun] = useState(false);

  const scheduleTimeout = (cb: () => void, ms: number) => {
    const id = window.setTimeout(cb, ms);
    timeoutsRef.current.push(id);
    return id;
  };

  useEffect(() => {
    return () => {
      for (const id of timeoutsRef.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  // Auto-hide initial taunt bubble cleanly
  useEffect(() => {
    if (!tauntBubble) return;
    const t = window.setTimeout(() => {
      setTauntBubble(null);
    }, 950);
    return () => window.clearTimeout(t);
  }, [tauntBubble]);

  const currentProblem = queue[0];
  const currentMonster = monsters[Math.min(stageIdx, monsters.length - 1)];
  const isBossStage = currentMonster.isBoss;
  const statusMeta = getMonsterStatusMeta(currentMonster.trait);
  const enrageRatio = currentMonster.trait === 'enrage_fast' ? 0.6 : 0.5;
  const isBossEnraged = isBossStage && monsterHp <= Math.floor(monsterMaxHp * enrageRatio);
  const biome = getBiomeForWave(stageIdx, totalStages);

  // Switch music when reaching final boss
  useEffect(() => {
    if (phase === 'combat') {
      audioEngine.playTrack(isBossStage ? 'boss' : 'math-forest');
    }
  }, [isBossStage, phase]);

  // Spawn Golden Firefly periodically (firefly pets & lantern weapon double frequency)
  useEffect(() => {
    if (phase !== 'combat' || hintModal || helpOpen || isTransitioning || turnCounter === 0) {
      return;
    }
    const intervalTurns = petEffect === 'firefly' || weaponEffect === 'lantern' ? 2 : 4;
    if (turnCounter % intervalTurns === 0) {
      const id = Date.now();
      setFirefly({
        id,
        x: 24 + Math.random() * 52,
        y: 22 + Math.random() * 34,
      });
      const timer = window.setTimeout(() => {
        setFirefly((cur) => (cur?.id === id ? null : cur));
      }, 4500);
      return () => window.clearTimeout(timer);
    }
  }, [turnCounter, phase, hintModal, helpOpen, isTransitioning, petEffect, weaponEffect]);

  // Extreme mode 12s timer
  useEffect(() => {
    if (
      phase !== 'combat' ||
      config.tempo !== 'extreme' ||
      hintModal ||
      helpOpen ||
      isTransitioning ||
      bossAlarmActive ||
      !currentProblem
    ) {
      return;
    }
    setTimeLeft(12);
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          handleAnswer('__timeout__');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProblem?.id, phase, hintModal, helpOpen, isTransitioning, bossAlarmActive]);

  const showPopup = (text: string, color = '#fde047') => {
    const id = Date.now() + Math.random();
    setDamagePopup({id, text, color});
    scheduleTimeout(() => {
      setDamagePopup((cur) => (cur?.id === id ? null : cur));
    }, 950);
  };

  const triggerHitFx = (kind: HitFxKind) => {
    const id = Date.now() + Math.random();
    setHitFx({id, kind});
    scheduleTimeout(() => {
      setHitFx((cur) => (cur?.id === id ? null : cur));
    }, 420);
  };

  const ensureQueueBuffer = (
    arr: MathProblem[],
    targetStatusGroup?: ReturnType<typeof getMonsterStatusMeta>['id']
  ): MathProblem[] => {
    const next = [...arr];
    const ctx: SmartMixContext =
      targetStatusGroup === 'trickster'
        ? {...mixContext, preferAttentionChance: 0.65}
        : mixContext;
    while (next.length < 4) {
      next.push(generateProblem(config, state.factStats, state.contentPacks, Math.random, ctx));
    }
    // If transitioning onto a Trickster enemy, ensure the active prompt reflects trickster style when possible
    if (
      targetStatusGroup === 'trickster' &&
      next[0] &&
      !next[0].isRevanche &&
      next[0].format === 'classic'
    ) {
      next[0] = generateProblem(
        config,
        state.factStats,
        state.contentPacks,
        Math.random,
        {...mixContext, preferAttentionChance: 0.75}
      );
    }
    return next;
  };

  const finishExpedition = (didWin: boolean, extraDiamonds = 0) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('done');
    const rawDiamonds = diamondsEarned + extraDiamonds;
    const finalDiamonds = Math.round(rawDiamonds * campfirePerks.diamondMult);
    const baseWood = didWin ? (config.bossDoubleReward ? 4 : 2) : 1;
    const woodEarned = Math.round(baseWood * campfirePerks.woodMult);
    const encounteredMonsterIds = Array.from(
      new Set(monsters.slice(0, Math.min(stageIdx + 1, monsters.length)).map((m) => m.id))
    );
    if (didWin) {
      audioEngine.playSfx('victory');
    }
    onFinish({
      won: didWin,
      diamondsEarned: finalDiamonds,
      woodEarned,
      totalAnswered,
      correctCount,
      bestStreak,
      firefliesCaught,
      revanchesWon,
      bossDefeated: didWin,
      bossId: runBoss?.id,
      milestoneNight: didWin && milestoneInfo ? milestoneInfo.night : undefined,
      encounteredMonsterIds,
      factEvents,
    });
  };

  const applyAttackToCurrentEnemy = (opts: {
    isCrit: boolean;
    isSuper: boolean;
    isRevanche?: boolean;
    isAttentionClear?: boolean;
    wandBonusTriggered?: boolean;
    consumeQuestion: boolean;
    nextStreak: number;
  }) => {
    const calc = calculatePlayerAttack({
      isCrit: opts.isCrit,
      isSuper: opts.isSuper,
      isBoss: isBossStage,
      weaponEffect,
      petEffect,
      streak: opts.nextStreak,
      statusGroup: statusMeta.id,
      enemyArmorPips,
      enemyCurrentHp: monsterHp,
    });

    const nextEnemyHp = Math.max(0, monsterHp - calc.damage);
    const defeated = nextEnemyHp <= 0;

    if (calc.armorBroken && enemyArmorPips > 0) {
      setEnemyArmorPips(0);
    }

    // Disperse shadow veil on first correct hit
    let shadowCleared = false;
    if (shadowVeilActive) {
      setShadowVeilActive(false);
      shadowCleared = true;
    }

    // Crystal rewards + Prize double + Swift crit bonus
    let earnedHere = opts.isSuper ? 0 : 1;
    if (opts.wandBonusTriggered) earnedHere += 1;
    if (opts.isCrit && !opts.isSuper) earnedHere += 1;
    if (isBossStage && !opts.isSuper) earnedHere += 1;

    let swiftCritBonus = false;
    if (defeated) {
      if (isBossStage) {
        const bonusFromPet = petEffect === 'combo' || petEffect === 'diamonds' ? 2 : 0;
        earnedHere += (config.bossDoubleReward ? 18 : 10) + bonusFromPet;
      } else {
        earnedHere += config.bossDoubleReward ? 2 : 1;
      }
      if (statusMeta.id === 'prize') {
        earnedHere *= 2;
      }
      if (statusMeta.id === 'swift' && opts.isCrit) {
        earnedHere += 2;
        swiftCritBonus = true;
      }
    }
    if (earnedHere > 0) {
      setDiamondsEarned((d) => d + earnedHere);
    }

    setPlayerAnim('lunge');
    setMonsterAnim('recoil');
    triggerHitFx(opts.isSuper ? 'super' : opts.isCrit ? 'crit' : 'slash');

    if (isBossStage) {
      setBeamKey((k) => k + 1);
      setCheerKey((k) => k + 1);
      if (opts.isSuper) {
        setCampfireWaveKey((k) => k + 1);
      }
      setBossZone((z) => advanceBossDefenseZone(z, opts.isSuper ? 'super' : 'hit'));
    }

    const gemTag = earnedHere > 0 ? ` · +${earnedHere} 💎` : '';
    if (opts.isSuper) {
      const prefix = isBossStage
        ? 'ВСПЫШКА КОСТРА! +1 🛡️'
        : calc.frostBonusApplied
        ? 'СУПЕР-ЖАР! +1 🛡️'
        : calc.armorPierced
        ? 'ПРОБИТИЕ! +1 🛡️'
        : 'СУПЕР-УДАР! +1 🛡️';
      showPopup(`${prefix} -${calc.damage}${gemTag}`, '#f472b6');
    } else if (swiftCritBonus) {
      showPopup(`ШУСТРЫЙ КРИТ +2 💎! -${calc.damage}`, '#38bdf8');
    } else if (calc.armorPierced) {
      showPopup(`ПРОБИТИЕ БРОНИ! -${calc.damage}${gemTag}`, '#34d399');
    } else if (calc.armorBroken) {
      showPopup(`ПАНЦИРЬ ТРЕСНУЛ! -${calc.damage}${gemTag}`, '#cbd5e1');
    } else if (shadowCleared) {
      showPopup(`СВЕТ РАССЕЯЛ ТЕНЬ! -${calc.damage}${gemTag}`, '#c084fc');
    } else if (opts.isRevanche) {
      showPopup(`РЕВАНШ! -${calc.damage} · +1 ❤️${gemTag}`, '#34d399');
    } else if (opts.isAttentionClear) {
      showPopup(`ОРЛИНЫЙ ГЛАЗ! 👁 -${calc.damage}${gemTag}`, '#a78bfa');
    } else if (opts.wandBonusTriggered) {
      showPopup(`ПАЛОЧКА! -${calc.damage}${gemTag}`, '#f9a8d4');
    } else if (opts.isCrit) {
      showPopup(`КРИТ! -${calc.damage}${gemTag}`, '#fde047');
    } else {
      showPopup(`-${calc.damage} HP${gemTag}`, '#34d399');
    }

    setMonsterHp(nextEnemyHp);

    if (
      isBossStage &&
      !defeated &&
      !bossEnragedAnnounced &&
      nextEnemyHp <= Math.floor(monsterMaxHp * enrageRatio)
    ) {
      setBossEnragedAnnounced(true);
      if (currentMonster.trait === 'shield_phase') {
        setEnemyArmorPips(1);
        setMonsterShielded(true);
        showPopup('🔷 ЩИТ-ФАЗА БОССА!', '#38bdf8');
      }
      scheduleTimeout(() => {
        audioEngine.playSfx('bossRoar');
      }, 180);
    }

    // Wait short recoil (240ms) then handle either continue or wave transition
    scheduleTimeout(() => {
      setPlayerAnim('idle');
      setMonsterAnim('idle');
      setTypedInput('');
      setMonsterShielded(false);

      if (!defeated) {
        if (opts.consumeQuestion) {
          setQueue((prev) => ensureQueueBuffer(prev.slice(1), statusMeta.id));
          questionStartRef.current = Date.now();
        }
        actionLockRef.current = false;
        return;
      }

      // Enemy defeated!
      setIsTransitioning(true);
      setStatusTooltipOpen(false);
      audioEngine.playSfx(getDefeatSfxName(currentMonster.kind));

      if (stageIdx >= monsters.length - 1) {
        // Boss Defeated -> Dawn rises over clearing, then Victory Chest
        setBossDawnActive(true);
        setWonRun(true);
        audioEngine.playSfx('victory');
        scheduleTimeout(() => {
          setPhase('chest');
          setIsTransitioning(false);
          actionLockRef.current = false;
        }, 680);
        return;
      }

      const nextStage = stageIdx + 1;
      const nextMonster = monsters[nextStage];
      const nextStatusMeta = getMonsterStatusMeta(nextMonster.trait);
      const carryover = nextMonster.isBoss ? 0 : calc.carryoverDamage;
      const nextHp = applyCarryoverToNextMonster(nextMonster.baseHp, carryover);

      setEnemyExitKind(getEnemyExitAnimKind(currentMonster.kind));

      // Step 2: Advance scenery, hop Arina, and announce next wave
      scheduleTimeout(() => {
        setParallaxShift((s) => s + 1);
        setArinaHopping(true);
        setWaveBanner({
          title: nextMonster.isBoss
            ? 'ТРЕВОГА У КОСТРА! 🔥'
            : `Этап ${nextStage + 1} / ${totalStages}`,
          carryover: carryover > 0 ? carryover : undefined,
        });

        if (nextMonster.isBoss) {
          setBossAlarmActive(true);
          audioEngine.playSfx('bossAlarm');
        }

        const transitionMs = nextMonster.isBoss ? 980 : 380;
        scheduleTimeout(() => {
          setArinaHopping(false);
          setEnemyExitKind(null);
          setStageIdx(nextStage);
          setMonsterMaxHp(nextMonster.baseHp);
          setMonsterHp(nextHp);
          setEnemyArmorPips(getInitialArmorPips(nextStatusMeta.id));
          setShadowVeilActive(getInitialShadowVeil(nextStatusMeta.id));
          setBossEnragedAnnounced(false);
          setBossAlarmActive(false);
          setWaveBanner(null);
          setEnemyEnterKind(getEnemyEnterAnimKind(nextMonster.kind));

          if (opts.consumeQuestion) {
            setQueue((prev) => ensureQueueBuffer(prev.slice(1), nextStatusMeta.id));
          } else {
            setQueue((prev) => ensureQueueBuffer(prev, nextStatusMeta.id));
          }
          questionStartRef.current = Date.now();

          if (nextMonster.isBoss) {
            setBossZone(1);
            setSecondWindUsed(false);
            setSecondWindActive(false);
            const bossShieldGain =
              (weaponEffect === 'lantern' ? 1 : 0) + campfirePerks.bossShield;
            if (bossShieldGain > 0) {
              setShieldCount((s) => s + bossShieldGain);
            }
            scheduleTimeout(() => {
              audioEngine.playSfx('bossRoar');
              if (milestoneInfo) {
                showPopup(`«${milestoneInfo.preBattleQuote}»`, '#fde047');
              } else if (petEffect === 'dragon') {
                setPlayerHp((hp) => Math.min(MAX_PLAYER_HP, hp + 1));
                showPopup(`${petShortNoun} лечит: +1 ❤️!`, '#34d399');
              } else if (bossShieldGain > 0) {
                showPopup(`+${bossShieldGain} 🛡️ защита у Костра!`, '#fde047');
              } else {
                showPopup(`ЗАЩИТИ КОСТЁР!`, '#fb7185');
              }
            }, 160);
          } else {
            setTauntBubble(nextMonster.taunt);
          }

          setIsTransitioning(false);
          actionLockRef.current = false;

          scheduleTimeout(() => {
            setEnemyEnterKind(null);
          }, 420);
        }, transitionMs);
      }, 280);
    }, 240);
  };

  const handleSuperStrike = () => {
    if (
      phase !== 'combat' ||
      hintModal ||
      helpOpen ||
      isTransitioning ||
      bossAlarmActive ||
      superCharge < superMax ||
      actionLockRef.current
    ) {
      return;
    }
    actionLockRef.current = true;
    setSuperCharge(0);
    setShieldCount((s) => s + 1);
    audioEngine.playSfx('superStrike', streak);
    applyAttackToCurrentEnemy({
      isCrit: false,
      isSuper: true,
      consumeQuestion: false,
      nextStreak: streak,
    });
  };

  const handleAnswer = (answer: string) => {
    if (
      !currentProblem ||
      phase !== 'combat' ||
      hintModal ||
      helpOpen ||
      isTransitioning ||
      bossAlarmActive ||
      actionLockRef.current
    ) {
      return;
    }
    actionLockRef.current = true;

    const elapsedMs = Date.now() - questionStartRef.current;
    const isCorrect = answer.trim() === currentProblem.correctAnswer.trim();

    setTotalAnswered((c) => c + 1);
    setTurnCounter((t) => t + 1);
    setFactEvents((prev) => [
      ...prev,
      {
        factKey: currentProblem.factKey,
        operation: currentProblem.operation,
        isAttention: currentProblem.isAttention,
        tableNumber: currentProblem.tableNumber,
        correct: isCorrect,
        timeMs: elapsedMs,
      },
    ]);

    if (isCorrect) {
      const nextStreak = streak + 1;
      const critThresholdMs = getCritWindowMs(weaponEffect, statusMeta.id);
      const isCrit = config.tempo !== 'cozy' && elapsedMs < critThresholdMs;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      setSuperCharge((s) => Math.min(superMax, s + 1));

      if (currentProblem.isRevanche) {
        setRevanchesWon((r) => r + 1);
        setPlayerHp((hp) => Math.min(MAX_PLAYER_HP, hp + 1));
      }

      const wandBonusTriggered = weaponEffect === 'wand' && nextStreak > 0 && nextStreak % 5 === 0;
      const isAttentionClear =
        currentProblem.isAttention && currentProblem.format !== 'logic-life';

      audioEngine.playSfx(
        isCrit ? 'crit' : getWeaponHitSfxName(weaponEffect),
        nextStreak
      );

      applyAttackToCurrentEnemy({
        isCrit,
        isSuper: false,
        isRevanche: currentProblem.isRevanche,
        isAttentionClear,
        wandBonusTriggered,
        consumeQuestion: true,
        nextStreak,
      });
    } else {
      setStreak(0);
      setSuperCharge(0);
      setMonsterShielded(true);

      if (isBossStage) {
        setDomeFlickerKey((k) => k + 1);
        setBossZone((z) => advanceBossDefenseZone(z, 'miss'));
      }

      let nextHp = playerHp;
      let triggeredSecondWind = false;

      if (shieldCount > 0) {
        audioEngine.playSfx('shieldBlock');
        triggerHitFx('block');
        setShieldCount((s) => s - 1);
        showPopup('Щит спас от урона!', '#38bdf8');
      } else if (isBossStage && !secondWindUsed && playerHp <= 1) {
        // «Второе дыхание!» once per boss battle: rescued animals & pet hold the campfire shield!
        triggeredSecondWind = true;
        setSecondWindUsed(true);
        setSecondWindActive(true);
        setCheerKey((k) => k + 1);
        audioEngine.playSfx('shieldBlock');
        triggerHitFx('block');
        nextHp = 1;
        setPlayerHp(1);
        showPopup('ВТОРОЕ ДЫХАНИЕ! Звери спасли! 🛡️', '#fde047');
        scheduleTimeout(() => setSecondWindActive(false), 1800);
      } else {
        audioEngine.playSfx('miss');
        nextHp = Math.max(0, playerHp - 1);
        setPlayerHp(nextHp);
        setPlayerAnim('hurt');
        showPopup('Ой, промах! -1 ❤️', '#fb7185');
      }

      scheduleTimeout(() => {
        setPlayerAnim('idle');
        actionLockRef.current = false;
        if (nextHp <= 0 && !triggeredSecondWind) {
          finishExpedition(false);
        } else {
          setHintModal(currentProblem);
        }
      }, 320);
    }
  };

  const handleCloseHintAndContinue = () => {
    if (!hintModal) return;
    audioEngine.playSfx('tap');
    const rest = queue.slice(1);
    const updated = ensureQueueBuffer(scheduleRevanche(rest, hintModal), statusMeta.id);
    setHintModal(null);
    setTypedInput('');
    setMonsterShielded(false);
    setQueue(updated);
    questionStartRef.current = Date.now();
  };

  const handleCatchFirefly = () => {
    if (!firefly) return;
    audioEngine.playSfx('diamond');
    setFirefly(null);
    setDiamondsEarned((d) => d + 2);
    setShieldCount((s) => s + 1);
    setFirefliesCaught((c) => c + 1);
    showPopup('+2 💎 +1 🛡️', '#fde047');
  };

  const handleChestTap = () => {
    if (phase !== 'chest' || chestTaps >= 3 || finishedRef.current) return;
    const next = Math.min(3, chestTaps + 1);
    audioEngine.playSfx(next >= 3 ? 'chestOpen' : 'chestCrack');
    setChestShaking(true);
    scheduleTimeout(() => setChestShaking(false), 360);
    setChestTaps(next);
    if (next >= 3) {
      const chestBonus = config.bossDoubleReward ? 18 : 10;
      scheduleTimeout(() => {
        finishExpedition(true, chestBonus);
      }, 460);
    }
  };

  const useKeypad =
    currentProblem?.inputKind === 'number' &&
    !currentProblem.isWordProblem &&
    (config.answerMode === 'keypad' || (config.answerMode === 'mix' && isBossStage));

  // Victory Chest Screen (zero-scroll 100dvh)
  if (phase === 'chest') {
    return (
      <div className="h-[100dvh] flex flex-col items-center justify-center overflow-hidden pt-safe pb-safe px-4 text-center bg-gradient-to-b from-[#1e1b4b] via-[#311d4d] to-[#171236]">
        <div className="rounded-3xl border border-amber-400/45 bg-[#1c1742]/95 p-6 max-w-sm w-full shadow-2xl">
          <div className="text-xs font-extrabold text-emerald-300 mb-1">
            {wonRun ? `${currentMonster.name} отступил к рассвету!` : 'Победа!'}
          </div>
          <h2 className="font-display text-2xl font-black text-amber-300">
            Сундук Сокровищ!
          </h2>
          <p className="mt-1 text-xs text-indigo-200">
            {chestTaps >= 3
              ? 'Сундук открыт! Забираем награду...'
              : `Нажми на сундук ${3 - chestTaps} раз(а), чтобы разбить замок!`}
          </p>

          <button
            type="button"
            disabled={chestTaps >= 3}
            data-testid="victory-chest-btn"
            onClick={handleChestTap}
            className={`game-btn mx-auto my-6 flex h-32 w-32 items-center justify-center rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-amber-500/30 to-amber-900/50 text-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.35)] active:scale-95 transition disabled:opacity-75 ${
              chestShaking ? 'animate-chest-shake' : ''
            }`}
          >
            <PackageOpen className="w-16 h-16" />
          </button>

          <div className="flex justify-center gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-3 w-10 rounded-full transition ${
                  i < chestTaps ? 'bg-amber-400' : 'bg-indigo-950'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const enemyHpPct = Math.max(0, Math.min(100, Math.round((monsterHp / monsterMaxHp) * 100)));
  const stagesLeftToBoss = Math.max(0, totalStages - 1 - stageIdx);

  const statusPill = (
    <button
      type="button"
      data-testid="enemy-trait-badge"
      onClick={() => {
        audioEngine.playSfx('tap');
        setStatusTooltipOpen((o) => !o);
      }}
      className={`game-btn inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[9.5px] font-black shadow-sm ${statusMeta.badgeClass}`}
    >
      <span>{statusMeta.icon}</span>
      <span>{statusMeta.shortBadge}</span>
      <span className="opacity-70 text-[8.5px]">ⓘ</span>
    </button>
  );

  return (
    <div
      data-testid="battle-arena-root"
      className="h-[100dvh] flex flex-col justify-between overflow-hidden pt-safe pb-safe w-full max-w-3xl mx-auto px-2.5 sm:px-4 gap-1.5 sm:gap-2"
    >
      {/* Top Arena Scene */}
      <div
        className={`relative shrink-0 overflow-hidden rounded-3xl border ${
          isBossStage
            ? 'border-rose-400/55 shadow-[0_0_26px_rgba(244,63,94,0.28)]'
            : 'border-white/15 shadow-xl'
        } p-2.5 sm:p-3 transition-transform ${playerAnim === 'hurt' ? 'animate-hit-shake' : ''}`}
      >
        {isBossStage && BG_BOSS_DEFENSE ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <img
              src={BG_BOSS_DEFENSE}
              alt=""
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#09071a]/38 via-indigo-950/18 to-black/42" />
          </div>
        ) : (
          !isBossStage && (
            <BiomeBackground biome={biome} isBoss={false} parallaxShift={parallaxShift} />
          )
        )}

        {/* Frost / Prize / Boss Alarm Subtle Overlays */}
        {bossAlarmActive && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-rose-600/35 animate-boss-alarm-flash" />
        )}

        <div className="relative z-10">
          {/* Top Combat HUD Bar */}
          <div className="flex items-center justify-between gap-1.5 text-xs mb-1.5">
            <div className="flex items-center gap-1 shrink-0 rounded-xl bg-black/45 px-2 py-1">
              <div
                className="flex items-center gap-0.5"
                data-testid="player-hearts"
                aria-label={`Здоровье ${playerHp} из ${MAX_PLAYER_HP}`}
              >
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 ${
                      i < playerHp ? 'fill-rose-500 text-rose-400' : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
              {shieldCount > 0 && (
                <span className="inline-flex items-center gap-0.5 font-black text-sky-300 tabular-nums ml-1">
                  <Shield className="w-3.5 h-3.5 fill-sky-400/30" />
                  {shieldCount}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 text-center font-bold text-white truncate px-0.5 text-[11px] sm:text-xs">
              <span className="hidden sm:inline text-indigo-100">{biome.name} · </span>
              {isBossStage ? (
                <>
                  <span className="sm:hidden font-black text-amber-300">КОСТЁР! 🔥</span>
                  <span className="hidden sm:inline font-black text-amber-300">
                    ОБОРОНА КОСТРА! 🔥
                  </span>
                </>
              ) : (
                <span>
                  Этап{' '}
                  <span className="tabular-nums font-black text-amber-300">
                    {stageIdx + 1}/{totalStages}
                  </span>
                  <span className="hidden sm:inline text-[11px] text-indigo-200 ml-1">
                    (до босса: {stagesLeftToBoss})
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="inline-flex items-center gap-0.5 rounded-xl bg-black/45 px-1.5 sm:px-2 py-1 font-black text-amber-300 tabular-nums text-[11px]">
                <Gem className="w-3.5 h-3.5" />+{diamondsEarned}
              </span>
              <button
                type="button"
                data-testid="battle-help-btn"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setHelpOpen(true);
                }}
                aria-label="Как играть в бою"
                className="game-btn flex h-7 w-7 items-center justify-center rounded-xl bg-black/50 text-indigo-100 hover:bg-black/70"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  onExitEarly();
                }}
                className="game-btn rounded-xl bg-black/50 px-2 sm:px-2.5 py-1 text-[11px] font-bold text-white hover:bg-black/70"
              >
                Выйти
              </button>
            </div>
          </div>

          {/* Equipment Mini-Pills Row (no adjectives!) */}
          <div className="flex flex-wrap items-center gap-1 mb-1">
            {activePet && (
              <div
                data-testid="battle-pet-badge"
                className="inline-flex items-center gap-1 rounded-full bg-black/55 border border-white/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-200 whitespace-nowrap"
              >
                <PetSprite petId={activePet.id} className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {petShortNoun} · {PET_SHORT_BADGE[petEffect]}
                </span>
              </div>
            )}
            {activeWeapon && (
              <div
                data-testid="battle-weapon-badge"
                className="inline-flex items-center gap-1 rounded-full bg-black/55 border border-sky-400/25 px-2 py-0.5 text-[10px] font-extrabold text-sky-200 whitespace-nowrap"
              >
                <span>
                  ⚔️ {weaponShortNoun} · {WEAPON_SHORT_BADGE[weaponEffect]}
                </span>
              </div>
            )}
          </div>

          {/* Clickable Status Tooltip when open */}
          {statusTooltipOpen && (
            <div
              data-testid="enemy-status-tooltip"
              className="relative z-40 mb-1 flex items-center justify-between gap-2 rounded-xl border border-amber-300/45 bg-[#0e0b24]/95 px-2.5 py-1 text-[10.5px] leading-snug font-bold text-indigo-100 shadow-lg"
            >
              <span>
                {statusMeta.icon} {statusMeta.label}: {statusMeta.battleTooltip}
              </span>
              <button
                type="button"
                onClick={() => setStatusTooltipOpen(false)}
                className="shrink-0 px-1 font-black text-indigo-300"
                aria-label="Скрыть статус"
              >
                ✕
              </button>
            </div>
          )}

          {/* STAGE: EITHER Campfire Defense (Boss) OR Regular Forest Stage */}
          {isBossStage ? (
            <CampfireDefenseScene
              avatar={state.avatar}
              campfireLevel={Math.max(1, state.campfireLevel ?? 1)}
              nightsSurvived={state.nightsSurvived}
              savedAnimals={state.savedAnimals}
              boss={currentMonster}
              bossHp={monsterHp}
              bossMaxHp={monsterMaxHp}
              bossZone={bossZone}
              bossEnraged={isBossEnraged}
              bossArmorPips={enemyArmorPips}
              bossShadowVeil={shadowVeilActive}
              monsterShielded={monsterShielded}
              playerHp={playerHp}
              shieldCount={shieldCount}
              weaponEffect={weaponEffect}
              playerAnim={playerAnim}
              monsterAnim={monsterAnim}
              beamKey={beamKey}
              campfireWaveKey={campfireWaveKey}
              cheerKey={cheerKey}
              domeFlickerKey={domeFlickerKey}
              secondWindActive={secondWindActive}
              dawnActive={bossDawnActive}
              useExternalBackdrop={Boolean(BG_BOSS_DEFENSE)}
              statusPill={statusPill}
            />
          ) : (
            <div
              className={`relative flex items-end justify-between px-1 sm:px-6 pt-1 pb-0.5 ${
                useKeypad ? 'min-h-[126px] sm:min-h-[164px]' : 'min-h-[144px] sm:min-h-[176px]'
              }`}
            >
              {/* Arina + Hopping Step animation */}
              <div
                className={`transition-transform ${
                  playerAnim === 'lunge'
                    ? 'animate-lunge'
                    : arinaHopping
                    ? 'animate-arina-hop'
                    : ''
                }`}
              >
                <ArinaAvatar
                  avatar={state.avatar}
                  className={useKeypad ? 'w-22 h-26 sm:w-30 sm:h-34' : 'w-24 h-28 sm:w-32 sm:h-36'}
                  showPet
                />
              </div>

              {/* Slash / Crit / Super-Strike SVG Impact FX */}
              {hitFx && hitFx.kind !== 'block' && (
                <div
                  key={hitFx.id}
                  className="pointer-events-none absolute right-[18%] top-[24%] z-30"
                >
                  <svg
                    viewBox="0 0 120 120"
                    className={`w-22 h-22 sm:w-28 sm:h-28 overflow-visible ${
                      hitFx.kind === 'super' ? 'animate-spark-burst' : 'animate-slash-arc'
                    }`}
                  >
                    {hitFx.kind === 'super' ? (
                      <g>
                        <circle cx="60" cy="60" r="36" fill="#f472b6" opacity="0.35" />
                        <path
                          d="M60 6 L72 44 L114 48 L80 72 L92 114 L60 88 L28 114 L40 72 L6 48 L48 44 Z"
                          fill="#fde047"
                          stroke="#f472b6"
                          strokeWidth="4"
                        />
                      </g>
                    ) : (
                      <g>
                        <path
                          d="M14 96 Q58 44 106 16"
                          fill="none"
                          stroke={
                            hitFx.kind === 'crit'
                              ? '#fde047'
                              : weaponEffect === 'wand'
                              ? '#f472b6'
                              : weaponEffect === 'pickaxe'
                              ? '#34d399'
                              : weaponEffect === 'lantern'
                              ? '#fbbf24'
                              : '#38bdf8'
                          }
                          strokeWidth={hitFx.kind === 'crit' ? '10' : '7'}
                          strokeLinecap="round"
                        />
                        <path
                          d="M28 106 Q72 64 110 34"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        {weaponEffect === 'wand' && (
                          <polygon
                            points="88,20 92,30 102,32 94,39 96,49 88,43 80,49 82,39 74,32 84,30"
                            fill="#fde047"
                          />
                        )}
                      </g>
                    )}
                  </svg>
                </div>
              )}

              {/* Monster / Wave Transition Container */}
              <div
                className={`relative flex flex-col items-center ${
                  monsterAnim === 'recoil'
                    ? 'animate-recoil'
                    : enemyExitKind
                    ? EXIT_ANIM_CLASS[enemyExitKind]
                    : enemyEnterKind
                    ? ENTER_ANIM_CLASS[enemyEnterKind]
                    : ''
                } ${statusMeta.id === 'swift' ? 'duration-200' : ''}`}
              >
                {/* 0.9s Taunt Bubble on Spawn (hidden when status tooltip is open) */}
                {tauntBubble && !enemyExitKind && !statusTooltipOpen && (
                  <div
                    data-testid="enemy-taunt-bubble"
                    className="pointer-events-none absolute -top-5 right-0 z-30 rounded-xl border border-amber-300/60 bg-[#151236]/95 px-2 py-0.5 text-[10px] font-black text-amber-200 shadow-lg whitespace-nowrap"
                  >
                    «{tauntBubble}»
                  </div>
                )}

                <div className="mb-0.5 flex flex-col items-center gap-0.5">
                  <div className="flex items-center gap-1 rounded-lg bg-black/55 px-2 py-0.5 text-[10.5px] font-extrabold text-white shadow">
                    <span className="truncate max-w-[140px] sm:max-w-[190px]">
                      {currentMonster.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {statusPill}
                    {enemyArmorPips > 0 && (
                      <span
                        data-testid="enemy-armor-pip"
                        className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200/60 bg-slate-700/90 px-1.5 py-0.5 text-[9.5px] font-black text-white shadow"
                      >
                        🛡️ ×{enemyArmorPips}
                      </span>
                    )}
                  </div>

                  {/* Enemy HP Bar */}
                  <div className="w-28 sm:w-32 rounded-lg bg-black/65 border border-white/15 p-0.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                      <div
                        className="h-full transition-all duration-300 bg-gradient-to-r from-emerald-400 to-teal-300"
                        style={{width: `${enemyHpPct}%`}}
                      />
                    </div>
                    <div
                      data-testid="enemy-hp-text"
                      className="mt-0.5 flex items-center justify-between text-[9.5px] font-black text-slate-100 font-mono-nums px-0.5"
                    >
                      <span>
                        HP: {monsterHp}/{monsterMaxHp}
                      </span>
                      {statusMeta.id === 'prize' && (
                        <span className="text-amber-300">×2 💎</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Monster Sprite with optional Prize Sparkle / Shadow Mist / Frost Rim */}
                <div className="relative">
                  {statusMeta.id === 'prize' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1 rounded-full bg-amber-400/20 blur-[3px] animate-pulse"
                    />
                  )}
                  {statusMeta.id === 'frost' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-0.5 rounded-full border border-cyan-300/45 bg-cyan-400/10"
                    />
                  )}
                  {shadowVeilActive && (
                    <div
                      data-testid="enemy-shadow-veil"
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1 z-10 rounded-full bg-purple-950/60 border border-purple-400/40 blur-[1px]"
                    />
                  )}
                  <MonsterSprite
                    monster={currentMonster}
                    shielded={monsterShielded || enemyArmorPips > 0}
                    enraged={false}
                    className={
                      useKeypad ? 'w-20 h-20 sm:w-26 sm:h-26' : 'w-22 h-22 sm:w-28 sm:h-28'
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* Wave Transition / Boss Alarm Floating Banner */}
          {waveBanner && (
            <div
              data-testid={bossAlarmActive ? 'boss-alarm-banner' : 'wave-transition-banner'}
              className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 rounded-2xl border-2 px-4 py-2 text-center shadow-2xl ${
                bossAlarmActive
                  ? 'border-rose-300 bg-rose-950/95 text-amber-200 animate-bounce'
                  : 'border-emerald-300/75 bg-[#120f2d]/95 text-white'
              }`}
            >
              <div className="font-display text-sm sm:text-base font-black whitespace-nowrap">
                {waveBanner.title}
              </div>
              {waveBanner.carryover && (
                <div className="text-[11px] font-black text-amber-300">
                  ⚡ ПЕРЕНОС -{waveBanner.carryover} HP!
                </div>
              )}
            </div>
          )}

          {/* Floating Damage / Crit Popup */}
          {damagePopup && (
            <div
              key={damagePopup.id}
              style={{color: damagePopup.color}}
              className="pointer-events-none absolute left-1/2 top-8 -translate-x-1/2 z-30 font-display text-base sm:text-xl font-black drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] animate-float-damage whitespace-nowrap"
            >
              {damagePopup.text}
            </div>
          )}

          {/* Golden Firefly */}
          {firefly && (
            <button
              type="button"
              onClick={handleCatchFirefly}
              aria-label="Поймать золотого светлячка"
              style={{left: `${firefly.x}%`, top: `${firefly.y}%`}}
              className="game-btn absolute z-30 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full bg-amber-300/95 px-2.5 py-1 text-[10.5px] font-black text-slate-950 shadow-[0_0_20px_#fde047] animate-bounce"
            >
              <Sparkles className="w-3 h-3" />
              Лови!
            </button>
          )}

          {/* Combo & Super-Strike Bar */}
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] rounded-xl bg-black/45 px-2.5 py-1">
              <span className="inline-flex items-center gap-1 font-extrabold text-amber-300 tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                Комбо: {streak}
              </span>
              {config.tempo === 'extreme' && (
                <span
                  className={`font-mono-nums font-black px-1.5 py-0.5 rounded-lg ${
                    timeLeft <= 4 ? 'bg-rose-500 text-white' : 'bg-black/40 text-sky-200'
                  }`}
                >
                  {timeLeft}с
                </span>
              )}
            </div>

            <button
              type="button"
              data-testid="super-strike-btn"
              disabled={superCharge < superMax || isTransitioning || bossAlarmActive}
              onClick={handleSuperStrike}
              className={`game-btn flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] sm:text-xs font-black transition ${
                superCharge >= superMax
                  ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 shadow-[0_0_18px_rgba(244,114,182,0.8)] animate-pulse active:scale-95'
                  : 'bg-black/45 text-indigo-200/85 border border-white/10 cursor-not-allowed'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              {superCharge >= superMax
                ? isBossStage
                  ? 'ВСПЫШКА КОСТРА!'
                  : 'СУПЕР-УДАР ГОТОВ!'
                : `Супер-удар (${superCharge}/${superMax})`}
            </button>
          </div>
        </div>
      </div>

      {/* Problem Prompt Card */}
      {currentProblem && (
        <div
          className={`relative shrink-0 rounded-2xl sm:rounded-3xl border border-indigo-400/30 bg-[#1a1742] px-3 ${
            useKeypad ? 'py-2 sm:py-3' : 'py-2.5 sm:py-3.5'
          } text-center shadow-lg overflow-hidden`}
        >
          {/* Shadow Veil Twilight Mist Overlay on Problem */}
          {shadowVeilActive && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-purple-950/35 via-transparent to-purple-950/35" />
          )}

          <div className="relative z-10 flex items-center justify-center gap-1.5 text-[11px] font-extrabold mb-0.5">
            {currentProblem.isRevanche && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <RotateCcw className="w-3 h-3" /> РЕВАНШ (+1 ❤️ за верный ответ!)
              </span>
            )}
            {!currentProblem.isRevanche && shadowVeilActive && (
              <span className="text-purple-200">🌑 Всмотрись в знак — удар рассеет тень!</span>
            )}
            {!currentProblem.isRevanche &&
              !shadowVeilActive &&
              currentProblem.format === 'logic-life' && (
                <span className="text-amber-300">Логика и жизнь · Подумай в 2–3 шага</span>
              )}
            {!currentProblem.isRevanche &&
              !shadowVeilActive &&
              currentProblem.format !== 'logic-life' &&
              currentProblem.isAttention && (
                <span className="text-violet-300">Зоркий Глаз · Внимательность</span>
              )}
            {!currentProblem.isRevanche &&
              !shadowVeilActive &&
              !currentProblem.isAttention && (
                <span className="text-indigo-300 inline-flex items-center gap-1">
                  <Swords className="w-3 h-3" />{' '}
                  {isBossStage ? 'Реши, чтобы отбросить Босса!' : 'Реши пример, чтобы нанести удар'}
                </span>
              )}
          </div>

          <div
            data-testid="math-prompt"
            className={`relative z-10 font-display font-black text-white tracking-tight ${
              currentProblem.isWordProblem
                ? 'text-sm sm:text-lg leading-snug line-clamp-3'
                : useKeypad
                ? 'text-2xl sm:text-3xl font-mono-nums'
                : 'text-3xl sm:text-4xl font-mono-nums'
            }`}
          >
            {renderMathPrompt(currentProblem.prompt, currentProblem.isWordProblem)}
          </div>
        </div>
      )}

      {/* Answer Input Area: Crystals OR On-Screen Keypad */}
      {currentProblem && !useKeypad && (
        <div className="grid grid-cols-2 gap-2 flex-1 content-end pb-1">
          {currentProblem.choices.map((choice, idx) => {
            const gemColors = [
              'from-emerald-500/30 to-emerald-700/40 border-emerald-400/50 hover:border-emerald-300',
              'from-sky-500/30 to-sky-700/40 border-sky-400/50 hover:border-sky-300',
              'from-violet-500/30 to-violet-700/40 border-violet-400/50 hover:border-violet-300',
              'from-pink-500/30 to-pink-700/40 border-pink-400/50 hover:border-pink-300',
            ];
            return (
              <button
                key={`${choice}_${idx}`}
                type="button"
                disabled={isTransitioning || bossAlarmActive}
                data-testid={`choice-btn-${idx}`}
                onClick={() => handleAnswer(choice)}
                className={`game-btn min-h-[56px] sm:min-h-[64px] rounded-2xl border-2 bg-gradient-to-b ${
                  gemColors[idx % gemColors.length]
                } px-3 py-2.5 text-xl sm:text-2xl font-black text-white shadow-md active:scale-95 transition font-mono-nums disabled:opacity-60`}
              >
                {choice}
              </button>
            );
          })}
        </div>
      )}

      {currentProblem && useKeypad && (
        <div className="shrink-0 rounded-2xl border border-indigo-400/25 bg-[#161336] p-2 space-y-1.5">
          <div className="flex items-center justify-between rounded-xl bg-[#0e0c24] px-3 py-1.5 border border-indigo-400/20">
            <span className="text-[11px] font-bold text-indigo-300">Твой ответ:</span>
            <span className="font-mono-nums text-xl font-black text-amber-300 min-h-[26px]">
              {typedInput || '?'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setTypedInput((p) => (p.length < 5 ? p + digit : p));
                }}
                className="game-btn h-10 sm:h-11 rounded-xl bg-indigo-900/90 text-lg font-black text-white hover:bg-indigo-800 active:scale-95 transition font-mono-nums"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTypedInput((p) => p.slice(0, -1));
              }}
              aria-label="Удалить цифру"
              className="game-btn h-10 sm:h-11 rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center active:scale-95 transition"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTypedInput((p) => (p.length < 5 ? p + '0' : p));
              }}
              className="game-btn h-10 sm:h-11 rounded-xl bg-indigo-900/90 text-lg font-black text-white hover:bg-indigo-800 active:scale-95 transition font-mono-nums"
            >
              0
            </button>
            <button
              type="button"
              disabled={!typedInput || isTransitioning || bossAlarmActive}
              onClick={() => handleAnswer(typedInput)}
              className="game-btn h-10 sm:h-11 rounded-xl bg-emerald-400 text-slate-950 font-black text-sm disabled:opacity-40 active:scale-95 transition"
            >
              Готово!
            </button>
          </div>
        </div>
      )}

      {/* Battle Help Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Правила боя"
        >
          <div className="w-full max-w-sm rounded-3xl border border-indigo-400/40 bg-[#1a1742] p-5 shadow-2xl space-y-2.5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-black text-amber-300">
                Как побеждать в бою
              </h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Закрыть подсказку"
                className="rounded-xl p-1 text-indigo-200 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-indigo-100 leading-relaxed">
              <div className={`rounded-2xl border p-2.5 ${statusMeta.badgeClass}`}>
                <strong>
                  {statusMeta.icon} Соперник: {currentMonster.name} ({statusMeta.shortBadge})
                </strong>
                <div className="mt-0.5 opacity-95">{statusMeta.battleTooltip}</div>
                <div className="mt-0.5 italic opacity-90">«{currentMonster.taunt}»</div>
              </div>
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-emerald-300">Сила ударов и перенос:</strong> Обычный удар{' '}
                <strong>30 HP</strong>, быстрый Крит — <strong>45 HP</strong>. Лишний урон сверх HP
                врага (до 30 HP) переходит в следующий этап!
              </div>
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-pink-300">Супер-удар ({superMax}/{superMax}):</strong>{' '}
                Наносит <strong>60 HP</strong> (или <strong>75 HP</strong> по Боссу), пробивает любую
                броню и сразу дарит <strong>+1 🛡️ щит</strong>!
              </div>
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-orange-300">Оборона Костра (Босс):</strong> Каждый верный
                ответ отбрасывает Босса к чаще, а «Вспышка Костра!» сдвигает его в самый дальний
                край. Звери лагеря держат щит и помогут «Вторым дыханием»!
              </div>
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-amber-300">Питомец ({petShortNoun}):</strong>{' '}
                {activePet?.petBonus || 'Помогает в экспедиции!'}
              </div>
              {activeWeapon && (
                <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                  <strong className="text-sky-300">Оружие ({weaponShortNoun}):</strong>{' '}
                  {activeWeapon.weaponBonus || 'Усиливает атаки!'}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="game-btn w-full rounded-2xl bg-emerald-400 py-2.5 text-sm font-black text-slate-950"
            >
              Понятно, в бой!
            </button>
          </div>
        </div>
      )}

      {/* Gentle Visual Hint Modal after Mistake */}
      {hintModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Подсказка перед реваншем"
        >
          <div className="w-full max-w-sm rounded-3xl border border-sky-400/40 bg-[#1a1742] p-5 text-center shadow-2xl">
            <div className="text-xs font-extrabold text-sky-300">
              Ой, монстр поставил щит! Давай разберёмся:
            </div>
            <h3 className="mt-1 font-display text-xl font-black text-white">
              {hintModal.hintTitle}
            </h3>
            <p className="mt-2 rounded-2xl bg-indigo-950/90 p-3 text-sm font-bold text-amber-200 leading-relaxed">
              {hintModal.hintExplanation}
            </p>

            {/* Visual Crystal Grid for Multiplication/Division */}
            {hintModal.visualGrid &&
              hintModal.visualGrid.rows <= 9 &&
              hintModal.visualGrid.cols <= 9 && (
                <div className="mt-3 flex flex-col items-center gap-1 bg-indigo-950/60 rounded-2xl p-3">
                  {Array.from({length: hintModal.visualGrid.rows}).map((_, r) => (
                    <div key={r} className="flex gap-1">
                      {Array.from({length: hintModal.visualGrid!.cols}).map((__, c) => (
                        <span
                          key={c}
                          className={`h-3 w-3 rounded-sm ${
                            c < 5 ? 'bg-emerald-400' : 'bg-amber-300'
                          }`}
                        />
                      ))}
                    </div>
                  ))}
                  <div className="mt-1 text-[11px] text-indigo-200">
                    {hintModal.visualGrid.rows} рядов × {hintModal.visualGrid.cols} кристаллов
                  </div>
                </div>
              )}

            <div className="mt-3 text-xs text-indigo-200">
              Этот пример вернётся через пару ходов как <strong className="text-amber-300">РЕВАНШ!</strong>
            </div>

            <button
              type="button"
              onClick={handleCloseHintAndContinue}
              className="game-btn mt-4 w-full rounded-2xl bg-sky-400 py-3 font-black text-slate-950 hover:bg-sky-300 active:scale-95 transition"
            >
              Поняла, идём дальше!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
