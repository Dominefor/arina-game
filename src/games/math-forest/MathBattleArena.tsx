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
import {audioEngine} from '../../audio/AudioEngine';
import {getItemById} from '../../data/wardrobeCatalog';
import type {ExpeditionConfig, MathOperation, PlayerState} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../../components/avatar/ArinaAvatar';
import {MonsterSprite} from '../../components/monsters/MonsterSprite';
import {BiomeBackground} from './BiomeBackground';
import {getBiomeForWave, pickMonstersForRun} from './content/biomesAndMonsters';
import {type MathProblem, generateProblem, scheduleRevanche} from './mathEngine';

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

const PET_SHORT_BADGE: Record<string, string> = {
  shield: '+1 🛡️',
  combo: '+5 комбо',
  firefly: '×2 ✨',
  charge: 'заряд 3',
  dragon: '+10 ⚔️',
  damage: '+8 ⚔️',
  diamonds: '+2 💎',
  crit: '+15 крит',
};

const WEAPON_SHORT_BADGE: Record<string, string> = {
  wand: '5 комбо → +1 💎',
  diamond_sword: '+12 ⚔️ · +1с',
  pickaxe: '+20 по боссу',
  lantern: '+1 🛡️ босс · ×2 ✨',
};

function renderMathPrompt(prompt: string, isWordProblem?: boolean): React.ReactNode {
  if (isWordProblem) return prompt;
  const parts = prompt.split(/(\[\?\]|\?|[+\-−×÷=])/g);
  return parts.map((part, idx) => {
    if (part === '+' || part === '-' || part === '−' || part === '×' || part === '÷') {
      return (
        <span
          key={idx}
          className="inline-block mx-1.5 text-amber-300 drop-shadow-[0_2px_6px_rgba(251,191,36,0.45)] font-black scale-110"
        >
          {part}
        </span>
      );
    }
    if (part === '[?]' || part === '?') {
      return (
        <span
          key={idx}
          className="inline-flex items-center justify-center mx-1 px-2 py-0.5 rounded-xl bg-amber-400/20 border border-amber-300/60 text-amber-200 font-black"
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

  // Pick 30-pool monsters + Night-scaled Boss from 15-pool
  const monsters = useMemo(
    () => pickMonstersForRun(totalStages, config.presetId, state.nightsSurvived),
    [totalStages, config.presetId, state.nightsSurvived]
  );

  // Pre-build buffer of problems (expands dynamically for multi-HP monsters & boss)
  const initialQueue = useMemo(() => {
    const q: MathProblem[] = [];
    for (let i = 0; i < totalStages + 6; i++) {
      q.push(generateProblem(config, state.factStats, state.contentPacks));
    }
    return q;
  }, [config, state.factStats, state.contentPacks, totalStages]);

  const [queue, setQueue] = useState<MathProblem[]>(initialQueue);
  const [stageIdx, setStageIdx] = useState(0);
  const [monsterHp, setMonsterHp] = useState(monsters[0]?.baseHp ?? 40);
  const [bossEnragedAnnounced, setBossEnragedAnnounced] = useState(false);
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

  // Combat visual states
  const [playerAnim, setPlayerAnim] = useState<'idle' | 'lunge' | 'hurt'>('idle');
  const [monsterAnim, setMonsterAnim] = useState<'idle' | 'recoil'>('idle');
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

  // Golden firefly mechanic
  const [firefly, setFirefly] = useState<{id: number; x: number; y: number} | null>(null);

  // Phase: 'combat' | 'chest' | 'done'
  const [phase, setPhase] = useState<'combat' | 'chest' | 'done'>('combat');
  const [chestTaps, setChestTaps] = useState(0);
  const [chestShaking, setChestShaking] = useState(false);
  const [wonRun, setWonRun] = useState(false);

  const currentProblem = queue[0];
  const currentMonster = monsters[Math.min(stageIdx, monsters.length - 1)];
  const isBossStage = currentMonster.isBoss;
  const monsterMaxHp = currentMonster.baseHp;
  const isBossEnraged = isBossStage && monsterHp <= Math.floor(monsterMaxHp * 0.5);
  const biome = getBiomeForWave(stageIdx, totalStages);

  // Switch music when reaching final boss
  useEffect(() => {
    if (phase === 'combat') {
      audioEngine.playTrack(isBossStage ? 'boss' : 'math-forest');
    }
  }, [isBossStage, phase]);

  // Spawn Golden Firefly periodically (firefly pets & lantern weapon double frequency)
  useEffect(() => {
    if (phase !== 'combat' || hintModal || helpOpen || turnCounter === 0) return;
    const intervalTurns = petEffect === 'firefly' || weaponEffect === 'lantern' ? 2 : 4;
    if (turnCounter % intervalTurns === 0) {
      const id = Date.now();
      setFirefly({
        id,
        x: 24 + Math.random() * 52,
        y: 22 + Math.random() * 38,
      });
      const timer = window.setTimeout(() => {
        setFirefly((cur) => (cur?.id === id ? null : cur));
      }, 4500);
      return () => window.clearTimeout(timer);
    }
  }, [turnCounter, phase, hintModal, helpOpen, petEffect, weaponEffect]);

  // Extreme mode 12s timer
  useEffect(() => {
    if (
      phase !== 'combat' ||
      config.tempo !== 'extreme' ||
      hintModal ||
      helpOpen ||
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
  }, [currentProblem?.id, phase, hintModal, helpOpen]);

  const showPopup = (text: string, color = '#fde047') => {
    const id = Date.now() + Math.random();
    setDamagePopup({id, text, color});
    window.setTimeout(() => {
      setDamagePopup((cur) => (cur?.id === id ? null : cur));
    }, 950);
  };

  const triggerHitFx = (kind: HitFxKind) => {
    const id = Date.now() + Math.random();
    setHitFx({id, kind});
    window.setTimeout(() => {
      setHitFx((cur) => (cur?.id === id ? null : cur));
    }, 420);
  };

  const ensureQueueBuffer = (arr: MathProblem[]): MathProblem[] => {
    const next = [...arr];
    while (next.length < 4) {
      next.push(generateProblem(config, state.factStats, state.contentPacks));
    }
    return next;
  };

  const finishExpedition = (didWin: boolean, extraDiamonds = 0) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('done');
    const finalDiamonds = diamondsEarned + extraDiamonds;
    const woodEarned = didWin ? (config.bossDoubleReward ? 6 : 3) : 1;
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
      encounteredMonsterIds,
      factEvents,
    });
  };

  const applyDamageToCurrentEnemy = (
    dmg: number,
    opts: {
      isCrit: boolean;
      isSuper: boolean;
      isRevanche?: boolean;
      isAttentionClear?: boolean;
      wandBonusTriggered?: boolean;
      consumeQuestion: boolean;
    }
  ) => {
    const nextEnemyHp = Math.max(0, monsterHp - dmg);
    const defeated = nextEnemyHp <= 0;

    // Slow, balanced crystal rewards + Wand 5-streak bonus
    let earnedHere = opts.wandBonusTriggered ? 1 : 0;
    if (opts.isCrit && !opts.isSuper) earnedHere += 1;
    if (isBossStage) earnedHere += 1;
    if (defeated) {
      if (isBossStage) {
        const bonusFromPet = petEffect === 'combo' || petEffect === 'diamonds' ? 2 : 0;
        earnedHere += (config.bossDoubleReward ? 8 : 4) + bonusFromPet;
      } else {
        earnedHere += config.bossDoubleReward ? 2 : 1;
      }
    }
    if (earnedHere > 0) {
      setDiamondsEarned((d) => d + earnedHere);
    }

    setPlayerAnim('lunge');
    setMonsterAnim('recoil');
    triggerHitFx(opts.isSuper ? 'super' : opts.isCrit ? 'crit' : 'slash');

    if (opts.isSuper) {
      showPopup(`СУПЕР-УДАР! -${dmg} HP`, '#f472b6');
    } else if (opts.isRevanche) {
      showPopup(`РЕВАНШ! -${dmg} HP · +1 ❤️`, '#34d399');
    } else if (opts.isAttentionClear) {
      showPopup(`ОРЛИНЫЙ ГЛАЗ! 👁✨ -${dmg} HP`, '#a78bfa');
    } else if (opts.wandBonusTriggered) {
      showPopup(`+1 💎 (Палочка!) · -${dmg} HP`, '#f9a8d4');
    } else if (opts.isCrit) {
      showPopup(`КРИТ! -${dmg} HP`, '#fde047');
    } else {
      showPopup(`-${dmg} HP`, '#34d399');
    }

    setMonsterHp(nextEnemyHp);

    if (isBossStage && !defeated && !bossEnragedAnnounced && nextEnemyHp <= Math.floor(monsterMaxHp * 0.5)) {
      setBossEnragedAnnounced(true);
      window.setTimeout(() => {
        audioEngine.playSfx('bossRoar');
      }, 180);
    }

    window.setTimeout(() => {
      setPlayerAnim('idle');
      setMonsterAnim('idle');
      setTypedInput('');
      setMonsterShielded(false);

      if (opts.consumeQuestion) {
        setQueue((prev) => ensureQueueBuffer(prev.slice(1)));
        questionStartRef.current = Date.now();
      }

      if (defeated) {
        audioEngine.playSfx('defeatEnemy');
        if (stageIdx >= monsters.length - 1) {
          setWonRun(true);
          setPhase('chest');
        } else {
          const nextStage = stageIdx + 1;
          const nextMonster = monsters[nextStage];
          setStageIdx(nextStage);
          setMonsterHp(nextMonster.baseHp);
          if (nextMonster.isBoss) {
            if (weaponEffect === 'lantern') {
              setShieldCount((s) => s + 1);
            }
            window.setTimeout(() => {
              audioEngine.playSfx('bossRoar');
              if (petEffect === 'dragon') {
                setPlayerHp((hp) => Math.min(MAX_PLAYER_HP, hp + 1));
                showPopup(`${activePet?.name || 'Питомец'} лечит: +1 ❤️!`, '#34d399');
              } else if (weaponEffect === 'lantern') {
                showPopup(`Фонарь дарит +1 🛡️ против Босса!`, '#fde047');
              } else {
                showPopup(`БОСС: ${nextMonster.name}!`, '#fb7185');
              }
            }, 220);
          }
        }
      }
      actionLockRef.current = false;
    }, 360);
  };

  const handleSuperStrike = () => {
    if (
      phase !== 'combat' ||
      hintModal ||
      helpOpen ||
      superCharge < superMax ||
      actionLockRef.current
    ) {
      return;
    }
    actionLockRef.current = true;
    setSuperCharge(0);
    audioEngine.playSfx('superStrike', streak);
    const dmg = 110 + (petEffect === 'dragon' ? 10 : petEffect === 'damage' ? 8 : 0);
    applyDamageToCurrentEnemy(dmg, {
      isCrit: false,
      isSuper: true,
      consumeQuestion: false,
    });
  };

  const handleAnswer = (answer: string) => {
    if (!currentProblem || phase !== 'combat' || hintModal || helpOpen || actionLockRef.current) {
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
      const critThresholdMs = weaponEffect === 'diamond_sword' ? 5200 : 4200;
      const isCrit = config.tempo !== 'cozy' && elapsedMs < critThresholdMs;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      setSuperCharge((s) => Math.min(superMax, s + 1));

      if (currentProblem.isRevanche) {
        setRevanchesWon((r) => r + 1);
        setPlayerHp((hp) => Math.min(MAX_PLAYER_HP, hp + 1));
      }

      const petBonusDmg =
        (petEffect === 'dragon' ? 10 : 0) +
        (petEffect === 'damage' ? 8 : 0) +
        (petEffect === 'combo' && nextStreak >= 2 ? 5 : 0) +
        (petEffect === 'crit' && isCrit ? 15 : 0);
      const weaponBonusDmg =
        (weaponEffect === 'diamond_sword' ? 12 : 0) +
        (weaponEffect === 'pickaxe' && isBossStage ? 20 : 0);
      const dmg = (isCrit ? 55 : 35) + petBonusDmg + weaponBonusDmg;
      const wandBonusTriggered = weaponEffect === 'wand' && nextStreak > 0 && nextStreak % 5 === 0;
      const isAttentionClear =
        currentProblem.isAttention && currentProblem.format !== 'logic-life';

      audioEngine.playSfx(isCrit ? 'crit' : 'hit', nextStreak);
      applyDamageToCurrentEnemy(dmg, {
        isCrit,
        isSuper: false,
        isRevanche: currentProblem.isRevanche,
        isAttentionClear,
        wandBonusTriggered,
        consumeQuestion: true,
      });
    } else {
      setStreak(0);
      setSuperCharge(0);
      setMonsterShielded(true);

      let nextHp = playerHp;
      if (shieldCount > 0) {
        audioEngine.playSfx('shieldBlock');
        triggerHitFx('block');
        setShieldCount((s) => s - 1);
        showPopup('Щит спас от урона!', '#38bdf8');
      } else {
        audioEngine.playSfx('miss');
        nextHp = Math.max(0, playerHp - 1);
        setPlayerHp(nextHp);
        setPlayerAnim('hurt');
        showPopup('Ой, промах! -1 ❤️', '#fb7185');
      }

      window.setTimeout(() => {
        setPlayerAnim('idle');
        actionLockRef.current = false;
        if (nextHp <= 0) {
          finishExpedition(false);
        } else {
          setHintModal(currentProblem);
        }
      }, 340);
    }
  };

  const handleCloseHintAndContinue = () => {
    if (!hintModal) return;
    audioEngine.playSfx('tap');
    const rest = queue.slice(1);
    const updated = ensureQueueBuffer(scheduleRevanche(rest, hintModal));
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
    audioEngine.playSfx('chest');
    setChestShaking(true);
    window.setTimeout(() => setChestShaking(false), 360);
    const next = Math.min(3, chestTaps + 1);
    setChestTaps(next);
    if (next >= 3) {
      const chestBonus = config.bossDoubleReward ? 12 : 6;
      window.setTimeout(() => {
        finishExpedition(true, chestBonus);
      }, 420);
    }
  };

  const useKeypad =
    currentProblem?.inputKind === 'number' &&
    !currentProblem.isWordProblem &&
    (config.answerMode === 'keypad' || (config.answerMode === 'mix' && isBossStage));

  // Victory Chest Screen
  if (phase === 'chest') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[76vh] px-4 text-center">
        <div className="rounded-3xl border border-amber-400/40 bg-[#1c1742] p-6 max-w-sm w-full shadow-2xl">
          <div className="text-xs font-extrabold text-emerald-300 mb-1">
            {wonRun ? `${currentMonster.name} повержен!` : 'Победа!'}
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

  return (
    <div className="flex flex-col w-full max-w-3xl mx-auto px-3 pt-2 pb-4 gap-2.5 overflow-x-hidden">
      {/* Top Arena Scene */}
      <div
        className={`relative overflow-hidden rounded-3xl border ${
          isBossStage ? 'border-rose-400/50 shadow-[0_0_26px_rgba(244,63,94,0.22)]' : 'border-white/15 shadow-xl'
        } p-3 transition-transform ${playerAnim === 'hurt' ? 'animate-hit-shake' : ''}`}
      >
        <BiomeBackground biome={biome} isBoss={isBossStage} />

        <div className="relative z-10">
          {/* Top Combat HUD Bar */}
          <div className="flex items-center justify-between gap-1.5 text-xs mb-2">
            <div className="flex items-center gap-1 shrink-0 rounded-xl bg-black/35 px-2 py-1">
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

            <div className="min-w-0 flex-1 text-center font-bold text-white truncate px-1">
              <span className="hidden sm:inline text-indigo-100">{biome.name} · </span>
              {isBossStage ? (
                <span className="font-black text-rose-300">ФИНАЛЬНЫЙ БОСС!</span>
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
              <span className="inline-flex items-center gap-1 rounded-xl bg-black/35 px-2 py-1 font-black text-amber-300 tabular-nums">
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
                className="game-btn flex h-7 w-7 items-center justify-center rounded-xl bg-black/45 text-indigo-100 hover:bg-black/65"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  onExitEarly();
                }}
                className="game-btn rounded-xl bg-black/45 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-black/65"
              >
                Выйти
              </button>
            </div>
          </div>

          {/* Characters Stage */}
          <div className="relative flex items-end justify-between px-1 sm:px-6 pt-2 pb-1 min-h-[158px] sm:min-h-[184px]">
            {/* Arina + Active Pet & Weapon badges */}
            <div className="flex flex-col items-start gap-1">
              <div className="flex flex-wrap items-center gap-1 max-w-[185px] sm:max-w-[230px]">
                {activePet && (
                  <div className="inline-flex items-center gap-1 rounded-full bg-black/55 border border-white/15 px-2 py-0.5 text-[10px] font-bold text-amber-200 whitespace-nowrap">
                    <PetSprite petId={activePet.id} className="w-4 h-4 shrink-0" />
                    <span>
                      {activePet.name.split(' ')[0]} · {PET_SHORT_BADGE[petEffect] || '+бонус'}
                    </span>
                  </div>
                )}
                {activeWeapon && (
                  <div
                    data-testid="battle-weapon-badge"
                    className="inline-flex items-center gap-1 rounded-full bg-black/55 border border-sky-400/25 px-2 py-0.5 text-[10px] font-bold text-sky-200 whitespace-nowrap"
                  >
                    <span>
                      ⚔️ {WEAPON_SHORT_BADGE[weaponEffect] || 'Оружие'}
                    </span>
                  </div>
                )}
              </div>
              <div className={`transition-transform ${playerAnim === 'lunge' ? 'animate-lunge' : ''}`}>
                <ArinaAvatar avatar={state.avatar} className="w-26 h-30 sm:w-32 sm:h-36" showPet />
              </div>
            </div>

            {/* Slash / Crit / Super-Strike SVG Impact FX */}
            {hitFx && hitFx.kind !== 'block' && (
              <div
                key={hitFx.id}
                className="pointer-events-none absolute right-[18%] top-[28%] z-30"
              >
                <svg
                  viewBox="0 0 120 120"
                  className={`w-24 h-24 sm:w-28 sm:h-28 overflow-visible ${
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
                        <polygon points="88,20 92,30 102,32 94,39 96,49 88,43 80,49 82,39 74,32 84,30" fill="#fde047" />
                      )}
                    </g>
                  )}
                </svg>
              </div>
            )}

            {/* Floating Damage / Crit Popup */}
            {damagePopup && (
              <div
                key={damagePopup.id}
                style={{color: damagePopup.color}}
                className="pointer-events-none absolute left-1/2 top-7 -translate-x-1/2 z-30 font-display text-lg sm:text-2xl font-black drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] animate-float-damage whitespace-nowrap"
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
                className="game-btn absolute z-30 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full bg-amber-300/95 px-2.5 py-1.5 text-[11px] font-black text-slate-950 shadow-[0_0_20px_#fde047] animate-bounce"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Лови!
              </button>
            )}

            {/* Monster / Boss + Clear HP Bar */}
            <div
              className={`flex flex-col items-center ${
                monsterAnim === 'recoil' ? 'animate-recoil' : ''
              }`}
            >
              <div className="mb-1 flex flex-col items-center gap-1">
                <div className="flex items-center gap-1 rounded-xl bg-black/50 px-2 py-0.5 text-[11px] font-extrabold text-white shadow">
                  {isBossStage && <span className="text-rose-400">БОСС</span>}
                  <span>{currentMonster.name}</span>
                </div>

                {/* Enemy HP Bar */}
                <div
                  className={`${
                    isBossStage ? 'w-36 sm:w-44' : 'w-28 sm:w-32'
                  } rounded-xl bg-black/60 border border-white/15 p-1`}
                >
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isBossEnraged
                          ? 'bg-gradient-to-r from-rose-600 to-orange-400'
                          : isBossStage
                          ? 'bg-gradient-to-r from-fuchsia-500 to-rose-400'
                          : 'bg-gradient-to-r from-emerald-400 to-teal-300'
                      }`}
                      style={{width: `${enemyHpPct}%`}}
                    />
                  </div>
                  <div
                    data-testid="enemy-hp-text"
                    className="mt-0.5 flex items-center justify-between text-[10px] font-black text-slate-100 font-mono-nums px-0.5"
                  >
                    <span>
                      HP: {monsterHp}/{monsterMaxHp}
                    </span>
                    {isBossEnraged && <span className="text-rose-300 animate-pulse">ЯРОСТЬ!</span>}
                  </div>
                </div>
              </div>

              <MonsterSprite
                monster={currentMonster}
                shielded={monsterShielded}
                enraged={isBossEnraged}
                className={
                  isBossStage
                    ? 'w-34 h-34 sm:w-40 sm:h-40'
                    : 'w-24 h-24 sm:w-28 sm:h-28'
                }
              />
            </div>
          </div>

          {/* Combo & Super-Strike Bar */}
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs rounded-xl bg-black/35 px-2.5 py-1">
              <span className="inline-flex items-center gap-1 font-extrabold text-amber-300 tabular-nums">
                <Flame className="w-4 h-4" />
                Комбо: {streak}
              </span>
              {config.tempo === 'extreme' && (
                <span
                  className={`font-mono-nums font-black px-2 py-0.5 rounded-lg ${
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
              disabled={superCharge < superMax}
              onClick={handleSuperStrike}
              className={`game-btn flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black transition ${
                superCharge >= superMax
                  ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 shadow-[0_0_18px_rgba(244,114,182,0.8)] animate-pulse active:scale-95'
                  : 'bg-black/45 text-indigo-200/85 border border-white/10 cursor-not-allowed'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              {superCharge >= superMax
                ? 'СУПЕР-УДАР ГОТОВ!'
                : `Супер-удар (${superCharge}/${superMax})`}
            </button>
          </div>
        </div>
      </div>

      {/* Problem Prompt Card */}
      {currentProblem && (
        <div className="rounded-3xl border border-indigo-400/30 bg-[#1a1742] px-4 py-4 text-center shadow-lg">
          <div className="flex items-center justify-center gap-2 text-xs font-extrabold mb-1">
            {currentProblem.isRevanche && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <RotateCcw className="w-3.5 h-3.5" /> РЕВАНШ (+1 ❤️ за верный ответ!)
              </span>
            )}
            {!currentProblem.isRevanche && currentProblem.format === 'logic-life' && (
              <span className="text-amber-300">Логика и жизнь · Подумай в 2–3 шага</span>
            )}
            {!currentProblem.isRevanche &&
              currentProblem.format !== 'logic-life' &&
              currentProblem.isAttention && (
                <span className="text-violet-300">Зоркий Глаз · Внимательность</span>
              )}
            {!currentProblem.isRevanche && !currentProblem.isAttention && (
              <span className="text-indigo-300 inline-flex items-center gap-1">
                <Swords className="w-3.5 h-3.5" /> Реши пример, чтобы нанести удар
              </span>
            )}
          </div>

          <div
            data-testid="math-prompt"
            className={`font-display font-black text-white tracking-tight ${
              currentProblem.isWordProblem
                ? 'text-base sm:text-xl leading-snug'
                : 'text-3xl sm:text-4xl font-mono-nums'
            }`}
          >
            {renderMathPrompt(currentProblem.prompt, currentProblem.isWordProblem)}
          </div>
        </div>
      )}

      {/* Answer Input Area: Crystals OR On-Screen Keypad */}
      {currentProblem && !useKeypad && (
        <div className="grid grid-cols-2 gap-2.5">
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
                data-testid={`choice-btn-${idx}`}
                onClick={() => handleAnswer(choice)}
                className={`game-btn min-h-[60px] rounded-2xl border-2 bg-gradient-to-b ${
                  gemColors[idx % gemColors.length]
                } px-4 py-3 text-xl sm:text-2xl font-black text-white shadow-md active:scale-95 transition font-mono-nums`}
              >
                {choice}
              </button>
            );
          })}
        </div>
      )}

      {currentProblem && useKeypad && (
        <div className="rounded-3xl border border-indigo-400/25 bg-[#161336] p-3 space-y-2.5">
          <div className="flex items-center justify-between rounded-2xl bg-[#0e0c24] px-4 py-2.5 border border-indigo-400/20">
            <span className="text-xs font-bold text-indigo-300">Твой ответ:</span>
            <span className="font-mono-nums text-2xl font-black text-amber-300 min-h-[32px]">
              {typedInput || '?'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setTypedInput((p) => (p.length < 5 ? p + digit : p));
                }}
                className="game-btn h-12 rounded-2xl bg-indigo-900/90 text-xl font-black text-white hover:bg-indigo-800 active:scale-95 transition font-mono-nums"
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
              className="game-btn h-12 rounded-2xl bg-slate-800 text-slate-200 flex items-center justify-center active:scale-95 transition"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                setTypedInput((p) => (p.length < 5 ? p + '0' : p));
              }}
              className="game-btn h-12 rounded-2xl bg-indigo-900/90 text-xl font-black text-white hover:bg-indigo-800 active:scale-95 transition font-mono-nums"
            >
              0
            </button>
            <button
              type="button"
              disabled={!typedInput}
              onClick={() => handleAnswer(typedInput)}
              className="game-btn h-12 rounded-2xl bg-emerald-400 text-slate-950 font-black text-base disabled:opacity-40 active:scale-95 transition"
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
          <div className="w-full max-w-sm rounded-3xl border border-indigo-400/40 bg-[#1a1742] p-5 shadow-2xl space-y-3">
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
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-emerald-300">Этапы и Босс:</strong> Полоска HP над монстром показывает его жизни. Обычные монстры падают за 1–2 удара, а в конце тропы ждёт большой Босс (3–5 ударов).
              </div>
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-pink-300">Супер-удар:</strong> За каждый верный ответ подряд заряжается шкала. Когда она полная ({superMax}/{superMax}), жми «СУПЕР-УДАР ГОТОВ!» для мощной атаки на 110+ HP!
              </div>
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-amber-300">Твой питомец ({activePet?.name}):</strong>{' '}
                {activePet?.petBonus || 'Помогает в экспедиции!'}
              </div>
              {activeWeapon && (
                <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                  <strong className="text-sky-300">Твоё оружие ({activeWeapon.name}):</strong>{' '}
                  {activeWeapon.weaponBonus || 'Усиливает атаки в экспедиции!'}
                </div>
              )}
              <div className="rounded-2xl bg-indigo-950/80 p-2.5">
                <strong className="text-emerald-300">Светлячки:</strong> Лови жёлтых светлячков на экране — они дарят Щит 🛡️ и Алмазы 💎!
              </div>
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
