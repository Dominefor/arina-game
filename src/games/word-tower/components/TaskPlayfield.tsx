import React, {useEffect, useMemo, useState} from 'react';
import {RotateCcw, Volume2} from 'lucide-react';
import {audioEngine} from '../../../audio/AudioEngine';
import {speakRussianWord, useRussianSpeechSupport} from '../speechHelper';
import {shuffleArray, splitRuleHighlights} from '../wordTowerEngine';
import type {WordTowerTask} from '../content/wordBank';
import {WiseOwlSvg} from './TowerRoomSvgs';

interface TaskPlayfieldProps {
  task: WordTowerTask;
  taskIndex: number;
  disabled: boolean;
  onAttemptCorrect: () => void;
  onAttemptWrong: (rule: string) => void;
}

/**
 * Compact, tactile, iPhone-first (>=48px buttons, zero scroll on 390x667)
 * interactive playfield for all 5 Word Tower mechanics with instant pointer-down
 * 3D press physics, emerald-gold ripples & sparkles, gentle amber wobble,
 * and warm Wise Owl rule cards highlighting check words.
 */
export const TaskPlayfield: React.FC<TaskPlayfieldProps> = ({
  task,
  taskIndex,
  disabled,
  onAttemptCorrect,
  onAttemptWrong,
}) => {
  const [selectedMissing, setSelectedMissing] = useState<string | null>(null);
  const [wrongChoices, setWrongChoices] = useState<string[]>([]);
  const [pickedParts, setPickedParts] = useState<number[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);
  const [matchedRights, setMatchedRights] = useState<string[]>([]);
  const [wobbleKey, setWobbleKey] = useState(0);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [rippleId, setRippleId] = useState<string | null>(null);
  const [ruleOverlay, setRuleOverlay] = useState<string | null>(null);
  const speechSupported = useRussianSpeechSupport();

  useEffect(() => {
    setSelectedMissing(null);
    setWrongChoices([]);
    setPickedParts([]);
    setSelectedLeft(null);
    setMatchedLefts([]);
    setMatchedRights([]);
    setPressedId(null);
    setRippleId(null);
    setRuleOverlay(null);
  }, [task.id, taskIndex]);

  const shuffledParts = useMemo(() => {
    if (task.mechanic !== 'build-word') return [];
    const indexed = task.parts.map((text, idx) => ({text, idx}));
    let arr = shuffleArray(indexed);
    if (arr.map((x) => x.text).join('') === task.targetWord && arr.length > 1) {
      arr = [...arr.slice(1), arr[0]];
    }
    return arr;
  }, [task]);

  const shuffledRights = useMemo(() => {
    if (task.mechanic !== 'match-pairs') return [];
    const rights = task.pairs.map((p) => p.right);
    let arr = shuffleArray(rights);
    if (arr.every((r, i) => r === task.pairs[i].right) && arr.length > 1) {
      arr = [arr[1], arr[2], arr[0]];
    }
    return arr;
  }, [task]);

  const shuffledStressOptions = useMemo(() => {
    if (task.mechanic !== 'stress-accent') return [];
    return shuffleArray([...task.options]);
  }, [task]);

  const triggerPointerPress = (id: string) => {
    if (disabled) return;
    setPressedId(id);
    audioEngine.playSfx('tap');
  };

  const releasePointerPress = () => {
    setPressedId(null);
  };

  const triggerSuccessVisual = (id: string) => {
    setRippleId(id);
    onAttemptCorrect();
  };

  const triggerGentleMistake = (ruleText: string) => {
    setWobbleKey((k) => k + 1);
    setRuleOverlay(ruleText);
    onAttemptWrong(ruleText);
    window.setTimeout(() => {
      audioEngine.playSfx('owlHoot');
    }, 170);
  };

  const getRuleAnswerBadge = (): string | null => {
    if (task.mechanic === 'missing-letter') {
      return `${task.fullWord.toUpperCase()} (${task.correct === '—' ? 'без буквы' : task.correct.toUpperCase()})`;
    }
    if (task.mechanic === 'find-error') return task.correctedWord.toUpperCase();
    if (task.mechanic === 'build-word') return task.targetWord;
    if (task.mechanic === 'stress-accent') return task.correctDisplay;
    return null;
  };

  // Warm non-scary Wise Owl rule card overlay when the child makes a mistake
  if (ruleOverlay) {
    const segments = splitRuleHighlights(ruleOverlay);
    const answerBadge = getRuleAnswerBadge();
    return (
      <div
        key={`rule-${wobbleKey}`}
        data-testid="wt-owl-rule-card"
        className="animate-wt-wobble flex flex-col gap-2.5 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-[#fffbeb] to-[#fef3c7] p-3 text-amber-950 shadow-lg"
      >
        <div className="flex items-start gap-2.5">
          <div className="shrink-0 -mt-1">
            <WiseOwlSvg mood="rule" className="w-11 h-11" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-black uppercase tracking-wide text-amber-700">
                Подсказка Мудрой Совы
              </span>
              {answerBadge && (
                <span className="rounded-lg bg-amber-300 px-2 py-0.5 text-xs font-black text-slate-950 shadow-xs">
                  {answerBadge}
                </span>
              )}
            </div>
            <p className="mt-1 text-[13.5px] font-extrabold leading-snug text-amber-950">
              {segments.map((seg, i) =>
                seg.highlight ? (
                  <span
                    key={i}
                    className="rounded-md bg-amber-300/75 px-1 font-black text-slate-950"
                  >
                    {seg.text}
                  </span>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </p>
            {speechSupported && task.mechanic === 'stress-accent' && (
              <button
                type="button"
                data-testid="wt-rule-listen-btn"
                onClick={() => speakRussianWord(task.plainWord)}
                className="game-btn mt-1.5 inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-white/80 px-2.5 py-1 text-[11px] font-black text-amber-900 hover:bg-white"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Послушать</span>
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          data-testid="wt-owl-rule-ok-btn"
          onClick={() => setRuleOverlay(null)}
          className="game-btn min-h-[46px] w-full rounded-2xl border-b-4 border-amber-600 bg-amber-400 text-sm font-black text-slate-950 active:translate-y-[3px] active:border-b-2 transition-transform"
        >
          Понял(а), попробую снова!
        </button>
      </div>
    );
  }

  // 1. Буква-Ключ
  if (task.mechanic === 'missing-letter') {
    const parts = task.displayWord.split('_');
    const filledCorrect = selectedMissing === task.correct;
    return (
      <div key={`w-${wobbleKey}`} className={`space-y-2.5 ${wobbleKey > 0 ? 'animate-wt-wobble' : ''}`}>
        <div className="text-center space-y-1">
          <div className="text-[11px] font-bold text-amber-200/90">
            Буква-Ключ · {task.topic}
          </div>
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200/35 bg-[#26143e]/95 px-3 py-3 shadow-inner">
            <span className="text-2xl leading-none" aria-hidden="true">
              {task.emoji}
            </span>
            <span
              data-testid="wt-task-word"
              className="font-display text-2xl sm:text-3xl font-black tracking-wide text-white"
            >
              {filledCorrect ? (
                <>
                  {parts[0]}
                  <span className="mx-0.5 inline-flex min-w-[30px] items-center justify-center rounded-xl border-2 border-emerald-300 bg-gradient-to-b from-emerald-200 to-amber-200 px-1.5 text-slate-950 shadow-[0_0_10px_rgba(52,211,153,0.45)] transition-colors duration-300">
                    {task.correct === '—' ? '∅' : task.correct.toUpperCase()}
                  </span>
                  {parts[1]}
                </>
              ) : (
                <>
                  {parts[0]}
                  <span className="mx-0.5 inline-flex min-w-[30px] items-center justify-center rounded-xl border-2 border-dashed border-amber-300 bg-amber-300/20 px-1.5 text-amber-200">
                    ?
                  </span>
                  {parts[1]}
                </>
              )}
            </span>
          </div>
        </div>

        <div
          className={`grid gap-2.5 ${
            task.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {task.options.map((opt, idx) => {
            const btnKey = `ml-${opt}-${idx}`;
            const isWrong = wrongChoices.includes(opt);
            const isCorrectPicked = selectedMissing === opt && opt === task.correct;
            const isPressed = pressedId === btnKey;
            const hasRipple = rippleId === btnKey;
            return (
              <button
                key={btnKey}
                type="button"
                disabled={disabled}
                data-testid={`wt-opt-${opt}`}
                style={{touchAction: 'manipulation'}}
                onPointerDown={() => triggerPointerPress(btnKey)}
                onPointerUp={releasePointerPress}
                onPointerLeave={releasePointerPress}
                onPointerCancel={releasePointerPress}
                onClick={() => {
                  if (opt === task.correct) {
                    setSelectedMissing(opt);
                    triggerSuccessVisual(btnKey);
                  } else {
                    setWrongChoices((prev) => (prev.includes(opt) ? prev : [...prev, opt]));
                    triggerGentleMistake(task.rule);
                  }
                }}
                className={`game-btn relative min-h-[54px] overflow-visible rounded-2xl border-2 text-2xl font-black transition-all duration-100 ${
                  isCorrectPicked
                    ? 'border-emerald-300 border-b-4 bg-gradient-to-b from-emerald-200 via-amber-200 to-amber-300 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                    : isWrong
                      ? 'border-amber-300/45 border-b-2 bg-amber-500/20 text-amber-100/80'
                      : isPressed
                        ? 'scale-[0.95] translate-y-[3px] border-amber-200/70 border-b-2 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-none'
                        : 'border-amber-200/60 border-b-[5px] border-b-amber-700 bg-gradient-to-b from-amber-200 to-amber-400 text-slate-950 shadow-md hover:brightness-105'
                }`}
              >
                {hasRipple && (
                  <span
                    aria-hidden="true"
                    className="animate-wt-ripple pointer-events-none absolute inset-0 rounded-2xl border-2 border-emerald-300"
                  />
                )}
                {opt === '—' ? '∅ нет' : opt.toUpperCase()}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Сыщик Ошибок
  if (task.mechanic === 'find-error') {
    return (
      <div key={`w-${wobbleKey}`} className={`space-y-2 ${wobbleKey > 0 ? 'animate-wt-wobble' : ''}`}>
        <div className="text-center">
          <div className="text-[11px] font-bold text-pink-200/95">
            {task.emoji} Сыщик Ошибок — найди слово с опечаткой!
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {task.cards.map((word, idx) => {
            const btnKey = `fe-${idx}`;
            const isWrongPick = wrongChoices.includes(word);
            const isFixed = selectedMissing === String(idx);
            const isPressed = pressedId === btnKey;
            const hasRipple = rippleId === btnKey;
            return (
              <button
                key={`${word}-${idx}`}
                type="button"
                disabled={disabled}
                data-testid={`wt-error-card-${idx}`}
                style={{touchAction: 'manipulation'}}
                onPointerDown={() => triggerPointerPress(btnKey)}
                onPointerUp={releasePointerPress}
                onPointerLeave={releasePointerPress}
                onPointerCancel={releasePointerPress}
                onClick={() => {
                  if (idx === task.wrongIndex) {
                    setSelectedMissing(String(idx));
                    triggerSuccessVisual(btnKey);
                  } else {
                    setWrongChoices((prev) => (prev.includes(word) ? prev : [...prev, word]));
                    triggerGentleMistake(`В слове «${word}» всё правильно! Поищи ошибку в другом.`);
                  }
                }}
                className={`game-btn relative min-h-[48px] w-full rounded-2xl border-2 px-4 text-lg font-black tracking-wide transition-all duration-100 ${
                  isFixed
                    ? 'border-emerald-300 border-b-4 bg-gradient-to-r from-emerald-200 via-amber-100 to-amber-200 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                    : isWrongPick
                      ? 'border-amber-300/45 border-b-2 bg-amber-500/20 text-amber-100/80'
                      : isPressed
                        ? 'scale-[0.96] translate-y-[3px] border-amber-300 border-b-2 bg-[#3a225c] text-white'
                        : 'border-amber-200/45 border-b-[5px] border-b-[#190c2c] bg-[#2d1a47]/95 text-white shadow-md hover:border-amber-300'
                }`}
              >
                {hasRipple && (
                  <span
                    aria-hidden="true"
                    className="animate-wt-ripple pointer-events-none absolute inset-0 rounded-2xl border-2 border-emerald-300"
                  />
                )}
                {isFixed ? `${task.correctedWord} ✓` : word}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. Собери Слово
  if (task.mechanic === 'build-word') {
    const assembled = pickedParts.map((i) => shuffledParts[i]?.text ?? '').join('');

    const handlePick = (posIdx: number) => {
      if (disabled || pickedParts.includes(posIdx)) return;
      const next = [...pickedParts, posIdx];
      setPickedParts(next);
      if (next.length === shuffledParts.length) {
        const word = next.map((i) => shuffledParts[i].text).join('');
        if (word === task.targetWord) {
          triggerSuccessVisual(`bw-${posIdx}`);
        } else {
          triggerGentleMistake(`Почти! Подсказка: ${task.clue} (${task.targetWord})`);
          setPickedParts([]);
        }
      }
    };

    return (
      <div key={`w-${wobbleKey}`} className={`space-y-2.5 ${wobbleKey > 0 ? 'animate-wt-wobble' : ''}`}>
        <div className="text-center text-xs font-black text-amber-100">
          {task.emoji} {task.clue}
        </div>

        <div
          className={`flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border-2 px-3 py-1.5 transition-colors duration-300 ${
            assembled === task.targetWord
              ? 'border-emerald-300 bg-gradient-to-r from-emerald-300/25 via-amber-200/25 to-emerald-300/25 shadow-[0_0_12px_rgba(52,211,153,0.35)]'
              : 'border-dashed border-amber-300/60 bg-[#241439]'
          }`}
        >
          <div
            data-testid="wt-assembled-word"
            className={`flex flex-1 flex-wrap items-center justify-center gap-1.5 font-display text-lg font-black tracking-wide transition-colors duration-300 ${
              assembled === task.targetWord ? 'text-emerald-100' : 'text-amber-200'
            }`}
          >
            {assembled || <span className="text-xs font-bold text-violet-300/75">Нажми на слоги ниже...</span>}
          </div>
          {pickedParts.length > 0 && !disabled && (
            <button
              type="button"
              aria-label="Сбросить слоги"
              onClick={() => setPickedParts([])}
              className="game-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-200"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {shuffledParts.map((chunk, posIdx) => {
            const btnKey = `bw-${posIdx}`;
            const used = pickedParts.includes(posIdx);
            const isPressed = pressedId === btnKey;
            const hasRipple = rippleId === btnKey;
            return (
              <button
                key={`${chunk.idx}-${chunk.text}`}
                type="button"
                disabled={disabled || used}
                data-testid={`wt-part-${chunk.text}`}
                style={{touchAction: 'manipulation'}}
                onPointerDown={() => triggerPointerPress(btnKey)}
                onPointerUp={releasePointerPress}
                onPointerLeave={releasePointerPress}
                onPointerCancel={releasePointerPress}
                onClick={() => handlePick(posIdx)}
                className={`game-btn relative min-h-[48px] min-w-[72px] rounded-2xl border-2 px-3.5 text-base font-black tracking-wide transition-all duration-100 ${
                  used
                    ? 'border-white/10 bg-white/5 text-white/30'
                    : isPressed
                      ? 'scale-[0.95] translate-y-[3px] border-violet-200 border-b-2 bg-purple-500 text-white'
                      : 'border-violet-200/60 border-b-[5px] border-b-purple-900 bg-gradient-to-b from-violet-300 to-purple-500 text-white shadow-md hover:brightness-105'
                }`}
              >
                {hasRipple && (
                  <span
                    aria-hidden="true"
                    className="animate-wt-ripple pointer-events-none absolute inset-0 rounded-2xl border-2 border-emerald-300"
                  />
                )}
                {chunk.text}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. Пары-Магниты
  if (task.mechanic === 'match-pairs') {
    const handleRightClick = (rightWord: string) => {
      if (disabled || !selectedLeft || matchedRights.includes(rightWord)) return;
      const pair = task.pairs.find((p) => p.left === selectedLeft);
      if (pair && pair.right === rightWord) {
        const nextLefts = [...matchedLefts, selectedLeft];
        const nextRights = [...matchedRights, rightWord];
        setMatchedLefts(nextLefts);
        setMatchedRights(nextRights);
        setSelectedLeft(null);
        if (nextLefts.length === task.pairs.length) {
          triggerSuccessVisual(`mp-${rightWord}`);
        }
      } else {
        setSelectedLeft(null);
        triggerGentleMistake(task.rule);
      }
    };

    return (
      <div key={`w-${wobbleKey}`} className={`space-y-2 ${wobbleKey > 0 ? 'animate-wt-wobble' : ''}`}>
        <div className="text-center text-xs font-black text-amber-100">
          {task.emoji} {task.prompt} ({matchedLefts.length}/3)
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            {task.pairs.map((p) => {
              const btnKey = `mp-l-${p.left}`;
              const matched = matchedLefts.includes(p.left);
              const selected = selectedLeft === p.left;
              const isPressed = pressedId === btnKey;
              return (
                <button
                  key={p.left}
                  type="button"
                  disabled={disabled || matched}
                  data-testid={`wt-left-${p.left}`}
                  style={{touchAction: 'manipulation'}}
                  onPointerDown={() => triggerPointerPress(btnKey)}
                  onPointerUp={releasePointerPress}
                  onPointerLeave={releasePointerPress}
                  onPointerCancel={releasePointerPress}
                  onClick={() => setSelectedLeft(p.left)}
                  className={`game-btn min-h-[46px] w-full rounded-2xl border-2 px-2 text-xs sm:text-sm font-black transition-all duration-100 ${
                    matched
                      ? 'border-emerald-300/70 bg-emerald-400/25 text-emerald-100'
                      : selected
                        ? 'border-amber-200 border-b-4 bg-gradient-to-b from-amber-200 to-amber-400 text-slate-950 shadow-lg scale-[1.02]'
                        : isPressed
                          ? 'scale-[0.95] translate-y-[2px] border-white/30 bg-[#3a225c] text-white'
                          : 'border-white/25 border-b-4 border-b-[#190c2c] bg-[#2d1a47] text-white'
                  }`}
                >
                  {p.left}
                </button>
              );
            })}
          </div>
          <div className="space-y-1.5">
            {shuffledRights.map((r) => {
              const btnKey = `mp-r-${r}`;
              const matched = matchedRights.includes(r);
              const isPressed = pressedId === btnKey;
              return (
                <button
                  key={r}
                  type="button"
                  disabled={disabled || matched || !selectedLeft}
                  data-testid={`wt-right-${r}`}
                  style={{touchAction: 'manipulation'}}
                  onPointerDown={() => triggerPointerPress(btnKey)}
                  onPointerUp={releasePointerPress}
                  onPointerLeave={releasePointerPress}
                  onPointerCancel={releasePointerPress}
                  onClick={() => handleRightClick(r)}
                  className={`game-btn min-h-[46px] w-full rounded-2xl border-2 px-2 text-xs sm:text-sm font-black transition-all duration-100 ${
                    matched
                      ? 'border-emerald-300/70 bg-emerald-400/25 text-emerald-100'
                      : selectedLeft
                        ? isPressed
                          ? 'scale-[0.95] translate-y-[2px] border-sky-300 bg-sky-500/45 text-white'
                          : 'border-sky-300/70 border-b-4 border-b-sky-800 bg-sky-500/25 text-white hover:bg-sky-500/40'
                        : 'border-white/15 bg-[#241439]/80 text-violet-200/80'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 5. Звонкое Ударение
  return (
    <div key={`w-${wobbleKey}`} className={`space-y-2.5 ${wobbleKey > 0 ? 'animate-wt-wobble' : ''}`}>
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-amber-200/35 bg-[#26143e]/95 px-3 py-2.5">
        <span className="text-2xl leading-none" aria-hidden="true">
          {task.emoji}
        </span>
        <span className="font-display text-lg font-black text-white">
          Как правильно сказать?
        </span>
        {speechSupported && (
          <button
            type="button"
            data-testid="wt-stress-listen-btn"
            onClick={() => speakRussianWord(task.plainWord)}
            className="game-btn inline-flex items-center gap-1 rounded-xl border border-sky-300/45 bg-sky-400/20 px-2.5 py-1 text-[11px] font-black text-sky-100 hover:bg-sky-400/30"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Послушать</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {shuffledStressOptions.map((opt, idx) => {
          const btnKey = `sa-${opt}-${idx}`;
          const isWrong = wrongChoices.includes(opt);
          const isPickedCorrect = selectedMissing === opt;
          const isPressed = pressedId === btnKey;
          const hasRipple = rippleId === btnKey;
          return (
            <button
              key={btnKey}
              type="button"
              disabled={disabled}
              data-testid={`wt-stress-${opt}`}
              style={{touchAction: 'manipulation'}}
              onPointerDown={() => triggerPointerPress(btnKey)}
              onPointerUp={releasePointerPress}
              onPointerLeave={releasePointerPress}
              onPointerCancel={releasePointerPress}
              onClick={() => {
                if (opt === task.correctDisplay) {
                  setSelectedMissing(opt);
                  triggerSuccessVisual(btnKey);
                } else {
                  setWrongChoices((prev) => (prev.includes(opt) ? prev : [...prev, opt]));
                  triggerGentleMistake(task.rule);
                }
              }}
              className={`game-btn relative min-h-[54px] rounded-2xl border-2 px-2.5 font-display text-lg sm:text-xl font-black transition-all duration-100 ${
                isPickedCorrect
                  ? 'border-emerald-300 border-b-4 bg-gradient-to-b from-emerald-200 via-amber-200 to-amber-300 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                  : isWrong
                    ? 'border-amber-300/45 border-b-2 bg-amber-500/20 text-amber-100/80'
                    : isPressed
                      ? 'scale-[0.95] translate-y-[3px] border-amber-200/70 border-b-2 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-none'
                      : 'border-amber-200/60 border-b-[5px] border-b-amber-700 bg-gradient-to-b from-amber-200 to-amber-400 text-slate-950 shadow-md hover:brightness-105'
              }`}
            >
              {hasRipple && (
                <span
                  aria-hidden="true"
                  className="animate-wt-ripple pointer-events-none absolute inset-0 rounded-2xl border-2 border-emerald-300"
                />
              )}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};
