import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Delete,
  Flame,
  Gem,
  Heart,
  PackageOpen,
  RotateCcw,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import type {ExpeditionConfig, MathOperation, PlayerState} from '../../types/game';
import {ArinaAvatar} from '../../components/avatar/ArinaAvatar';
import {MonsterSprite} from '../../components/monsters/MonsterSprite';
import {
  BOSS_MONSTERS,
  REGULAR_MONSTERS,
  getBiomeForWave,
} from './content/biomesAndMonsters';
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

export const MathBattleArena: React.FC<MathBattleArenaProps> = ({
  state,
  config,
  onFinish,
  onExitEarly,
}) => {
  const totalWaves = config.waveCount;

  // Pre-build initial queue of problems
  const initialQueue = useMemo(() => {
    const q: MathProblem[] = [];
    for (let i = 0; i < totalWaves; i++) {
      q.push(generateProblem(config, state.factStats, state.contentPacks));
    }
    return q;
  }, [config, state.factStats, state.contentPacks, totalWaves]);

  const [queue, setQueue] = useState<MathProblem[]>(initialQueue);
  const [waveIdx, setWaveIdx] = useState(0);
  const [playerHp, setPlayerHp] = useState(5);
  const [shieldCount, setShieldCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [superCharge, setSuperCharge] = useState(0); // 0..4
  const [diamondsEarned, setDiamondsEarned] = useState(0);
  const [firefliesCaught, setFirefliesCaught] = useState(0);
  const [revanchesWon, setRevanchesWon] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [factEvents, setFactEvents] = useState<BattleResultSummary['factEvents']>([]);

  // Combat visual states
  const [playerAnim, setPlayerAnim] = useState<'idle' | 'lunge' | 'hurt'>('idle');
  const [monsterAnim, setMonsterAnim] = useState<'idle' | 'recoil'>('idle');
  const [monsterShielded, setMonsterShielded] = useState(false);
  const [damagePopup, setDamagePopup] = useState<{id: number; text: string; color: string} | null>(null);
  const [hintModal, setHintModal] = useState<MathProblem | null>(null);

  // Keypad input buffer
  const [typedInput, setTypedInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(12);
  const questionStartRef = useRef<number>(Date.now());

  // Golden firefly mechanic
  const [firefly, setFirefly] = useState<{id: number; x: number; y: number} | null>(null);

  // Phase: 'combat' | 'chest' | 'done'
  const [phase, setPhase] = useState<'combat' | 'chest' | 'done'>('combat');
  const [chestTaps, setChestTaps] = useState(0);
  const [chestShaking, setChestShaking] = useState(false);
  const [wonRun, setWonRun] = useState(false);

  const currentProblem = queue[0];
  const isBossWave = waveIdx >= totalWaves - 1;
  const biome = getBiomeForWave(waveIdx, totalWaves);
  const currentMonster = useMemo(() => {
    if (isBossWave) {
      return config.presetId === 'night_deer_boss'
        ? BOSS_MONSTERS[0]
        : BOSS_MONSTERS[waveIdx % BOSS_MONSTERS.length];
    }
    return REGULAR_MONSTERS[Math.floor(waveIdx / Math.max(1, Math.floor(totalWaves / 4))) % REGULAR_MONSTERS.length];
  }, [isBossWave, config.presetId, waveIdx, totalWaves]);

  // Switch music when reaching final boss
  useEffect(() => {
    if (phase === 'combat') {
      audioEngine.playTrack(isBossWave ? 'boss' : 'math-forest');
    }
  }, [isBossWave, phase]);

  // Spawn Golden Firefly periodically
  useEffect(() => {
    if (phase !== 'combat' || hintModal) return;
    if (waveIdx > 0 && waveIdx % 3 === 0) {
      const id = Date.now();
      setFirefly({
        id,
        x: 20 + Math.random() * 60,
        y: 20 + Math.random() * 45,
      });
      const timer = window.setTimeout(() => {
        setFirefly((cur) => (cur?.id === id ? null : cur));
      }, 4200);
      return () => window.clearTimeout(timer);
    }
  }, [waveIdx, phase, hintModal]);

  // Extreme mode 12s timer
  useEffect(() => {
    if (phase !== 'combat' || config.tempo !== 'extreme' || hintModal || !currentProblem) return;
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
  }, [currentProblem?.id, phase, hintModal]);

  const showPopup = (text: string, color = '#fde047') => {
    setDamagePopup({id: Date.now(), text, color});
    window.setTimeout(() => {
      setDamagePopup(null);
    }, 900);
  };

  const finishExpedition = (didWin: boolean, extraDiamonds = 0) => {
    setPhase('done');
    const finalDiamonds = diamondsEarned + extraDiamonds;
    const woodEarned = didWin ? (config.bossDoubleReward ? 6 : 3) : 1;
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
      factEvents,
    });
  };

  const advanceTurn = (nextQueue: MathProblem[]) => {
    setTypedInput('');
    setMonsterShielded(false);
    questionStartRef.current = Date.now();
    if (nextQueue.length === 0) {
      setWonRun(true);
      setPhase('chest');
      return;
    }
    setQueue(nextQueue);
    setWaveIdx((w) => Math.min(totalWaves - 1, w + 1));
  };

  const handleAnswer = (answer: string, isSuper = false) => {
    if (!currentProblem || phase !== 'combat' || hintModal) return;

    const elapsedMs = Date.now() - questionStartRef.current;
    const isCorrect = isSuper || answer.trim() === currentProblem.correctAnswer.trim();

    setTotalAnswered((c) => c + 1);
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
      const isCrit = isSuper || (config.tempo !== 'cozy' && elapsedMs < 4500);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      setSuperCharge((s) => (isSuper ? 0 : Math.min(4, s + 1)));

      const rewardPerHit = (isBossWave ? 4 : 2) * (config.bossDoubleReward ? 2 : 1) + (isCrit ? 1 : 0);
      setDiamondsEarned((d) => d + rewardPerHit);

      if (currentProblem.isRevanche) {
        setRevanchesWon((r) => r + 1);
        setPlayerHp((hp) => Math.min(5, hp + 1));
      }

      audioEngine.playSfx(isSuper ? 'superStrike' : isCrit ? 'crit' : 'hit', nextStreak);
      setPlayerAnim('lunge');
      setMonsterAnim('recoil');
      showPopup(
        isSuper
          ? 'СУПЕР-УДАР! -60!'
          : currentProblem.isRevanche
          ? 'РЕВАНШ! +1 ❤️'
          : isCrit
          ? `КРИТ ×2! -35!`
          : '-25!',
        isSuper ? '#f472b6' : isCrit ? '#fde047' : '#34d399'
      );

      window.setTimeout(() => {
        setPlayerAnim('idle');
        setMonsterAnim('idle');
        const remaining = queue.slice(1);
        advanceTurn(remaining);
      }, 360);
    } else {
      // Gentle mistake handling: shield + visual hint + schedule Revanche
      audioEngine.playSfx('miss');
      setStreak(0);
      setSuperCharge(0);
      setMonsterShielded(true);

      let nextHp = playerHp;
      if (shieldCount > 0) {
        setShieldCount((s) => s - 1);
        showPopup('Щит спас!', '#38bdf8');
      } else {
        nextHp = Math.max(0, playerHp - 1);
        setPlayerHp(nextHp);
        setPlayerAnim('hurt');
        showPopup('Ой, промах!', '#fb7185');
      }

      window.setTimeout(() => {
        setPlayerAnim('idle');
        if (nextHp <= 0) {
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
    const updated = scheduleRevanche(rest, hintModal);
    setHintModal(null);
    advanceTurn(updated);
  };

  const handleCatchFirefly = () => {
    if (!firefly) return;
    audioEngine.playSfx('diamond');
    setFirefly(null);
    setDiamondsEarned((d) => d + 3);
    setShieldCount((s) => s + 1);
    setFirefliesCaught((c) => c + 1);
    showPopup('+3 💎 +1 🛡️', '#fde047');
  };

  const handleChestTap = () => {
    if (phase !== 'chest') return;
    audioEngine.playSfx('chest');
    setChestShaking(true);
    window.setTimeout(() => setChestShaking(false), 380);
    const next = chestTaps + 1;
    setChestTaps(next);
    if (next >= 3) {
      const chestBonus = config.bossDoubleReward ? 24 : 12;
      window.setTimeout(() => {
        finishExpedition(true, chestBonus);
      }, 450);
    }
  };

  const useKeypad =
    currentProblem?.inputKind === 'number' &&
    !currentProblem.isWordProblem &&
    (config.answerMode === 'keypad' || (config.answerMode === 'mix' && isBossWave));

  // Victory Chest Screen
  if (phase === 'chest') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[76vh] px-4 text-center">
        <div className="rounded-3xl border border-amber-400/40 bg-[#1c1742] p-6 max-w-sm w-full shadow-2xl">
          <div className="text-xs font-extrabold text-emerald-300 mb-1">
            {wonRun ? 'Босс повержен!' : 'Победа!'}
          </div>
          <h2 className="font-display text-2xl font-black text-amber-300">
            Сундук Сокровищ!
          </h2>
          <p className="mt-1 text-xs text-indigo-200">
            Нажми на сундук {Math.max(0, 3 - chestTaps)} раз(а), чтобы разбить замок!
          </p>

          <button
            type="button"
            data-testid="victory-chest-btn"
            onClick={handleChestTap}
            className={`game-btn mx-auto my-6 flex h-32 w-32 items-center justify-center rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-amber-500/30 to-amber-900/50 text-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.35)] active:scale-95 transition ${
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

  return (
    <div className="flex flex-col w-full max-w-3xl mx-auto px-3 pt-2 pb-4 gap-2.5 overflow-x-hidden">
      {/* Top Arena Scene */}
      <div
        className={`relative overflow-hidden rounded-3xl border border-white/15 p-3 shadow-xl transition-transform ${
          playerAnim === 'hurt' ? 'animate-hit-shake' : ''
        }`}
        style={{
          background: `linear-gradient(180deg, ${biome.skyTop} 0%, ${biome.skyBottom} 55%, ${biome.groundTop} 56%, ${biome.groundBottom} 100%)`,
        }}
      >
        {/* Top Combat HUD Bar */}
        <div className="flex items-center justify-between gap-1.5 text-xs mb-2">
          <div className="flex items-center gap-1 shrink-0">
            <div className="flex items-center gap-0.5" aria-label={`Здоровье ${playerHp} из 5`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    i < playerHp ? 'fill-rose-500 text-rose-400' : 'text-slate-600'
                  }`}
                />
              ))}
            </div>
            {shieldCount > 0 && (
              <span className="inline-flex items-center gap-0.5 font-black text-sky-300 tabular-nums">
                <Shield className="w-3.5 h-3.5 fill-sky-400/30" />
                {shieldCount}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 text-center font-bold text-indigo-100 truncate px-1">
            <span className="hidden sm:inline">{biome.name} · </span>
            Волна{' '}
            <span className="tabular-nums font-black text-amber-300">
              {waveIdx + 1}/{totalWaves}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1 font-black text-amber-300 tabular-nums">
              <Gem className="w-3.5 h-3.5" />+{diamondsEarned}
            </span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                onExitEarly();
              }}
              className="game-btn rounded-xl bg-black/35 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-black/55"
            >
              Выйти
            </button>
          </div>
        </div>

        {/* Characters Stage */}
        <div className="relative flex items-end justify-between px-2 sm:px-6 pt-3 pb-1 min-h-[148px] sm:min-h-[170px]">
          {/* Arina */}
          <div
            className={`transition-transform ${
              playerAnim === 'lunge' ? 'animate-lunge' : ''
            }`}
          >
            <ArinaAvatar avatar={state.avatar} className="w-28 h-32 sm:w-32 sm:h-36" showPet />
          </div>

          {/* Floating Damage / Crit Popup */}
          {damagePopup && (
            <div
              key={damagePopup.id}
              style={{color: damagePopup.color}}
              className="pointer-events-none absolute left-1/2 top-8 -translate-x-1/2 z-30 font-display text-xl sm:text-2xl font-black drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] animate-float-damage whitespace-nowrap"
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

          {/* Monster */}
          <div
            className={`flex flex-col items-center ${
              monsterAnim === 'recoil' ? 'animate-recoil' : ''
            }`}
          >
            <div className="mb-1 text-center">
              <div className="text-[11px] font-extrabold text-white drop-shadow">
                {isBossWave ? 'БОСС: ' : ''}
                {currentMonster.name}
              </div>
            </div>
            <MonsterSprite
              monster={currentMonster}
              shielded={monsterShielded}
              className={isBossWave ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-26 h-26 sm:w-30 sm:h-30'}
            />
          </div>
        </div>

        {/* Combo & Super-Strike Bar */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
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
            disabled={superCharge < 4}
            onClick={() => handleAnswer('', true)}
            className={`game-btn flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black transition ${
              superCharge >= 4
                ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 shadow-[0_0_18px_rgba(244,114,182,0.7)] animate-pulse active:scale-95'
                : 'bg-black/35 text-indigo-300/75 cursor-not-allowed'
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            {superCharge >= 4 ? 'СУПЕР-УДАР!' : `Заряд ${superCharge}/4`}
          </button>
        </div>
      </div>

      {/* Problem Prompt Card */}
      {currentProblem && (
        <div className="rounded-3xl border border-indigo-400/30 bg-[#1a1742] px-4 py-4 text-center shadow-lg">
          <div className="flex items-center justify-center gap-2 text-xs font-extrabold mb-1">
            {currentProblem.isRevanche && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <RotateCcw className="w-3.5 h-3.5" /> РЕВАНШ (+1 ❤️ за победу!)
              </span>
            )}
            {!currentProblem.isRevanche && currentProblem.isAttention && (
              <span className="text-violet-300">Зоркий Глаз · Внимательность</span>
            )}
            {!currentProblem.isRevanche && !currentProblem.isAttention && (
              <span className="text-indigo-300">Реши пример, чтобы атаковать</span>
            )}
          </div>

          <div
            data-testid="math-prompt"
            className={`font-display font-black text-white tracking-tight ${
              currentProblem.isWordProblem ? 'text-lg sm:text-xl leading-snug' : 'text-3xl sm:text-4xl font-mono-nums'
            }`}
          >
            {currentProblem.prompt}
          </div>
        </div>
      )}

      {/* Answer Input Area: 4 Crystals OR On-Screen Keypad */}
      {currentProblem && !useKeypad && (
        <div
          className={`grid gap-2.5 ${
            currentProblem.choices.length === 2 ? 'grid-cols-2' : 'grid-cols-2'
          }`}
        >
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
