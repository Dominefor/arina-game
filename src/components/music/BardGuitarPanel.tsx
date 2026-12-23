import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Check, Music2, Play, RotateCcw, Sparkles, Square, Trash2} from 'lucide-react';
import {computeSfxBaseVolume} from '../../audio/audioCore';
import {audioEngine} from '../../audio/AudioEngine';
import {
  DEFAULT_GUITAR_CHORD_ID,
  GUITAR_CHORDS,
  GUITAR_STRING_NAMES,
  formatFretLabel,
  getFretFrequency,
  getFretNoteInfo,
  guitarStringToIndex,
  indexToGuitarString,
  type FretNoteInfo,
  type GuitarChordId,
  type NoteLabelMode,
} from '../../data/guitarChords';
import {
  GUITAR_MELODIES,
  GUITAR_MELODY_REWARD_DIAMONDS,
  getMelodyStepInfo,
  type MelodyDifficulty,
} from '../../data/guitarMelodies';
import type {AudioSettings} from '../../types/game';

interface BardGuitarPanelProps {
  audioSettings: AudioSettings;
  completedMelodyIds?: string[];
  onCompleteMelody?: (melodyId: string) => {awardedDiamonds: number; isFirstCompletion: boolean};
}

type GuitarMode = 'chords' | 'free' | 'melodies';

interface RecordedNoteEvent {
  stringIndex: number;
  fret: number;
  delayMs: number;
}

interface FloatingNoteBanner {
  id: number;
  text: string;
}

interface FlashCell {
  stringIndex: number;
  fret: number;
  id: number;
}

// Display order from top (1st string e4, thinnest) to bottom (6th string E2, thickest)
const DISPLAY_STRING_INDICES = [5, 4, 3, 2, 1, 0] as const;
const STRING_COLORS = ['#fbbf24', '#fcd34d', '#fde68a', '#f8fafc', '#e2e8f0', '#cbd5e1'];
const STRING_THICKNESS = [4.0, 3.3, 2.7, 2.2, 1.7, 1.35];

// SVG geometry constants (viewBox 0 0 460 228) balanced for comfortable touch targets and desktop above-the-fold fit
const VB_W = 460;
const VB_H = 228;
const TOP_HEADER_H = 22;
const NUT_X = 64;
const FRET_W = (VB_W - NUT_X) / 5; // 79.2
const STRING_YS = [40, 72, 104, 136, 168, 200] as const;
const MAX_RECORDED_NOTES = 32;

const CONFETTI_PIECES = [
  {delay: '0ms', icon: '✨'},
  {delay: '90ms', icon: '🎵'},
  {delay: '40ms', icon: '🌟'},
  {delay: '120ms', icon: '🎶'},
  {delay: '60ms', icon: '💎'},
  {delay: '140ms', icon: '✨'},
];

function rowToStringIndex(row: number): number {
  return DISPLAY_STRING_INDICES[row] ?? 5;
}

function getFretCenterX(fret: number): number {
  if (fret <= 0) return NUT_X / 2;
  return NUT_X + (fret - 0.5) * FRET_W;
}

export const BardGuitarPanel: React.FC<BardGuitarPanelProps> = ({
  audioSettings,
  completedMelodyIds = [],
  onCompleteMelody,
}) => {
  const [mode, setMode] = useState<GuitarMode>('chords');
  const [noteLabelMode, setNoteLabelMode] = useState<NoteLabelMode>('solfege');
  const [chordId, setChordId] = useState<GuitarChordId>(DEFAULT_GUITAR_CHORD_ID);

  const [stringEnergy, setStringEnergy] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [phase, setPhase] = useState(0);
  const [activeMotion, setActiveMotion] = useState<null | 'arpeggio' | 'strum'>(null);
  const [flashCell, setFlashCell] = useState<FlashCell | null>(null);
  const [floatingNote, setFloatingNote] = useState<FloatingNoteBanner | null>(null);

  // Free mode session mini-recorder
  const [isRecording, setIsRecording] = useState(false);
  const [recordedNotes, setRecordedNotes] = useState<RecordedNoteEvent[]>([]);
  const [isPlayingBackRec, setIsPlayingBackRec] = useState(false);
  const recordStartRef = useRef<number>(0);

  // Temporary pause of background music while inside the guitar trainer
  const [bgPausedForGuitar, setBgPausedForGuitar] = useState(true);
  const [globalMusicOffHint, setGlobalMusicOffHint] = useState(false);

  // Melodies mode state
  const [difficultyFilter, setDifficultyFilter] = useState<0 | MelodyDifficulty>(0);
  const [selectedMelodyId, setSelectedMelodyId] = useState<string>(GUITAR_MELODIES[0].id);
  const [isListeningMelody, setIsListeningMelody] = useState(false);
  const [listenStep, setListenStep] = useState<number | null>(null);
  const [isPracticingMelody, setIsPracticingMelody] = useState(false);
  const [practiceStep, setPracticeStep] = useState<number>(0);
  const [practiceHint, setPracticeHint] = useState<string | null>(null);
  const [melodyCelebration, setMelodyCelebration] = useState<{
    melodyTitle: string;
    awardedDiamonds: number;
  } | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const energyRef = useRef<number[]>([0, 0, 0, 0, 0, 0]);
  const lastPluckedCellRef = useRef<{key: string; ts: number}>({key: '', ts: 0});
  const activeStrokeCellRef = useRef<string | null>(null);
  const pointerDownRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const floatingTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const chord = useMemo(
    () => GUITAR_CHORDS.find((c) => c.id === chordId) ?? GUITAR_CHORDS[0],
    [chordId]
  );

  const completedSet = useMemo(() => new Set(completedMelodyIds), [completedMelodyIds]);

  const filteredMelodies = useMemo(
    () =>
      difficultyFilter === 0
        ? GUITAR_MELODIES
        : GUITAR_MELODIES.filter((m) => m.difficulty === difficultyFilter),
    [difficultyFilter]
  );

  const selectedMelody = useMemo(
    () => GUITAR_MELODIES.find((m) => m.id === selectedMelodyId) ?? GUITAR_MELODIES[0],
    [selectedMelodyId]
  );

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setActiveMotion(null);
    setIsPlayingBackRec(false);
    setIsListeningMelody(false);
    setListenStep(null);
  }, []);

  useEffect(() => {
    let lastTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      let anyActive = false;
      for (let i = 0; i < 6; i += 1) {
        if (energyRef.current[i] > 0.01) {
          energyRef.current[i] *= Math.pow(0.075, dt);
          if (energyRef.current[i] <= 0.01) energyRef.current[i] = 0;
          else anyActive = true;
        }
      }
      if (anyActive) {
        setStringEnergy([...energyRef.current]);
        setPhase((p) => p + dt * 52);
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
      if (floatingTimerRef.current !== null) window.clearTimeout(floatingTimerRef.current);
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => undefined);
        ctxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    audioEngine.setTempMusicMuted(true);
    setBgPausedForGuitar(true);
    return () => {
      audioEngine.setTempMusicMuted(false);
    };
  }, []);

  useEffect(() => {
    if (audioSettings.musicEnabled) {
      setGlobalMusicOffHint(false);
    }
  }, [audioSettings.musicEnabled]);

  const handleToggleBgMusicForGuitar = useCallback(() => {
    audioEngine.playSfx('tap');
    const nextPaused = !bgPausedForGuitar;
    setBgPausedForGuitar(nextPaused);
    if (nextPaused) {
      setGlobalMusicOffHint(false);
      audioEngine.setTempMusicMuted(true);
    } else {
      audioEngine.setTempMusicMuted(false);
      setGlobalMusicOffHint(!audioSettings.musicEnabled);
    }
  }, [audioSettings.musicEnabled, bgPausedForGuitar]);

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    if (!audioSettings.sfxEnabled) return null;
    if (typeof window === 'undefined') return null;
    if (typeof navigator !== 'undefined' && 'audioSession' in navigator) {
      try {
        (navigator as unknown as {audioSession: {type: string}}).audioSession.type = 'playback';
      } catch {
        // Ignore on unsupported browsers
      }
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume().catch(() => undefined);
    }
    return ctxRef.current;
  }, [audioSettings.sfxEnabled]);

  const showFloatingNoteBadge = useCallback((info: FretNoteInfo) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setFloatingNote({id, text: info.displayFull});
    if (floatingTimerRef.current !== null) {
      window.clearTimeout(floatingTimerRef.current);
    }
    floatingTimerRef.current = window.setTimeout(() => {
      setFloatingNote((cur) => (cur?.id === id ? null : cur));
    }, 720);
  }, []);

  const triggerCellFlash = useCallback((stringIndex: number, fret: number) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setFlashCell({stringIndex, fret, id});
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setFlashCell((cur) => (cur?.id === id ? null : cur));
    }, 420);
  }, []);

  const playNoteAudio = useCallback(
    (stringIndex: number, fret: number) => {
      if (fret < 0) return;
      const freq = getFretFrequency(stringIndex, fret);
      if (!freq || freq <= 0) return;

      energyRef.current[stringIndex] = 1;
      setStringEnergy([...energyRef.current]);

      const ctx = ensureAudioCtx();
      if (!ctx) return;

      const gainBase = Math.max(0.02, computeSfxBaseVolume(audioSettings.sfxVolume) * 0.44);
      const t = ctx.currentTime;

      // Warm classical nylon-string synthesis: soft attack + triangle body + gentle 2nd harmonic + decaying lowpass
      const oscMain = ctx.createOscillator();
      const oscHarm = ctx.createOscillator();
      const harmGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const masterGain = ctx.createGain();

      oscMain.type = 'triangle';
      oscMain.frequency.setValueAtTime(freq, t);

      oscHarm.type = 'sine';
      oscHarm.frequency.setValueAtTime(freq * 2, t);
      harmGain.gain.setValueAtTime(0.24, t);
      harmGain.gain.exponentialRampToValueAtTime(0.002, t + 0.48);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2650, freq * 5.2), t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.55), t + 0.95);
      filter.Q.value = 0.9;

      masterGain.gain.setValueAtTime(0.0001, t);
      masterGain.gain.linearRampToValueAtTime(gainBase, t + 0.012);
      masterGain.gain.exponentialRampToValueAtTime(gainBase * 0.42, t + 0.24);
      masterGain.gain.exponentialRampToValueAtTime(0.0006, t + 1.68);

      oscMain.connect(filter);
      oscHarm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      oscMain.start(t);
      oscHarm.start(t);
      oscMain.stop(t + 1.72);
      oscHarm.stop(t + 1.72);
    },
    [audioSettings.sfxVolume, ensureAudioCtx]
  );

  const handleFretInteract = useCallback(
    (stringIndex: number, fret: number, opts?: {fromProgram?: boolean}) => {
      const info = getFretNoteInfo(stringIndex, fret);
      playNoteAudio(stringIndex, fret);
      triggerCellFlash(stringIndex, fret);
      showFloatingNoteBadge(info);

      if (opts?.fromProgram) return;

      if (mode === 'free' && isRecording) {
        const now = performance.now();
        const delayMs = Math.max(0, Math.min(2500, Math.round(now - recordStartRef.current)));
        recordStartRef.current = now;
        setRecordedNotes((prev) => {
          if (prev.length >= MAX_RECORDED_NOTES) return prev;
          return [...prev, {stringIndex, fret, delayMs: prev.length === 0 ? 0 : delayMs}];
        });
      }

      if (mode === 'melodies' && isPracticingMelody) {
        const targetStep = selectedMelody.notes[practiceStep];
        if (!targetStep) return;
        const targetIdx = guitarStringToIndex(targetStep.string);
        if (targetIdx === stringIndex && targetStep.fret === fret) {
          setPracticeHint(null);
          const nextStep = practiceStep + 1;
          if (nextStep >= selectedMelody.notes.length) {
            setIsPracticingMelody(false);
            setPracticeStep(selectedMelody.notes.length);
            const res = onCompleteMelody?.(selectedMelody.id);
            audioEngine.playSfx('victory');
            setMelodyCelebration({
              melodyTitle: selectedMelody.title,
              awardedDiamonds: res?.awardedDiamonds ?? 0,
            });
          } else {
            setPracticeStep(nextStep);
          }
        } else {
          const expectedInfo = getMelodyStepInfo(targetStep);
          setPracticeHint(
            `Подсказка: струна ${targetStep.string}, лад ${targetStep.fret} (${expectedInfo.solfege})`
          );
        }
      }
    },
    [
      isPracticingMelody,
      isRecording,
      mode,
      onCompleteMelody,
      playNoteAudio,
      practiceStep,
      selectedMelody,
      showFloatingNoteBadge,
      triggerCellFlash,
    ]
  );

  const handlePlayArpeggio = () => {
    clearScheduledTimers();
    setActiveMotion('arpeggio');
    const activeStrings = chord.frets
      .map((f, idx) => (f >= 0 ? idx : -1))
      .filter((idx) => idx >= 0);

    const pattern =
      activeStrings.length >= 4
        ? [
            activeStrings[0],
            activeStrings[activeStrings.length - 3],
            activeStrings[activeStrings.length - 2],
            activeStrings[activeStrings.length - 1],
            activeStrings[activeStrings.length - 2],
            activeStrings[activeStrings.length - 3],
          ]
        : activeStrings;

    pattern.forEach((strIdx, step) => {
      const tid = window.setTimeout(() => {
        handleFretInteract(strIdx, chord.frets[strIdx], {fromProgram: true});
        if (step === pattern.length - 1) {
          setActiveMotion(null);
        }
      }, step * 195);
      timersRef.current.push(tid);
    });
  };

  const handlePlayStrum = () => {
    clearScheduledTimers();
    setActiveMotion('strum');
    const activeStrings = chord.frets
      .map((f, idx) => (f >= 0 ? idx : -1))
      .filter((idx) => idx >= 0);

    const upStrings = [...activeStrings].reverse();
    const strokes: Array<{strings: number[]; startMs: number; stepMs: number}> = [
      {strings: activeStrings, startMs: 0, stepMs: 22},
      {strings: activeStrings, startMs: 320, stepMs: 22},
      {strings: upStrings.slice(0, 4), startMs: 530, stepMs: 20},
      {strings: activeStrings, startMs: 760, stepMs: 24},
    ];

    let maxTime = 0;
    strokes.forEach((stroke) => {
      stroke.strings.forEach((strIdx, i) => {
        const at = stroke.startMs + i * stroke.stepMs;
        if (at > maxTime) maxTime = at;
        const tid = window.setTimeout(() => {
          playNoteAudio(strIdx, chord.frets[strIdx]);
        }, at);
        timersRef.current.push(tid);
      });
    });
    const endTid = window.setTimeout(() => setActiveMotion(null), maxTime + 260);
    timersRef.current.push(endTid);
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }
    clearScheduledTimers();
    setRecordedNotes([]);
    recordStartRef.current = performance.now();
    setIsRecording(true);
  };

  const handlePlaybackRecorded = () => {
    if (recordedNotes.length === 0) return;
    if (isPlayingBackRec) {
      clearScheduledTimers();
      return;
    }
    clearScheduledTimers();
    setIsPlayingBackRec(true);
    let elapsed = 0;
    recordedNotes.forEach((ev, idx) => {
      elapsed += idx === 0 ? 0 : Math.max(90, ev.delayMs);
      const tid = window.setTimeout(() => {
        handleFretInteract(ev.stringIndex, ev.fret, {fromProgram: true});
        if (idx === recordedNotes.length - 1) {
          const endTid = window.setTimeout(() => setIsPlayingBackRec(false), 380);
          timersRef.current.push(endTid);
        }
      }, elapsed);
      timersRef.current.push(tid);
    });
  };

  const handleToggleListenMelody = () => {
    if (isListeningMelody) {
      clearScheduledTimers();
      return;
    }
    clearScheduledTimers();
    setIsPracticingMelody(false);
    setPracticeHint(null);
    setMelodyCelebration(null);
    setIsListeningMelody(true);

    let elapsed = 0;
    selectedMelody.notes.forEach((step, idx) => {
      const tid = window.setTimeout(() => {
        setListenStep(idx);
        const sIdx = guitarStringToIndex(step.string);
        handleFretInteract(sIdx, step.fret, {fromProgram: true});
      }, elapsed);
      timersRef.current.push(tid);
      elapsed += Math.round((step.beats ?? 1) * selectedMelody.tempoMs);
    });
    const endTid = window.setTimeout(() => {
      setIsListeningMelody(false);
      setListenStep(null);
    }, elapsed + 320);
    timersRef.current.push(endTid);
  };

  const handleStartPractice = () => {
    clearScheduledTimers();
    setMelodyCelebration(null);
    setPracticeHint(null);
    setPracticeStep(0);
    setIsPracticingMelody(true);
  };

  const handleSwitchMode = (nextMode: GuitarMode) => {
    audioEngine.playSfx('tap');
    clearScheduledTimers();
    setIsRecording(false);
    setIsPracticingMelody(false);
    setPracticeHint(null);
    setMelodyCelebration(null);
    setMode(nextMode);
  };

  const mapPointerToCell = (
    e: React.PointerEvent<SVGSVGElement>
  ): {stringIndex: number; fret: number} | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * VB_W;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * VB_H;

    let bestRow = -1;
    let bestDist = 20;
    for (let r = 0; r < 6; r += 1) {
      const d = Math.abs(y - STRING_YS[r]);
      if (d < bestDist) {
        bestDist = d;
        bestRow = r;
      }
    }
    if (bestRow < 0) return null;

    let fret = 0;
    if (x > NUT_X) {
      fret = Math.max(1, Math.min(5, Math.floor((x - NUT_X) / FRET_W) + 1));
    }
    return {stringIndex: rowToStringIndex(bestRow), fret};
  };

  const handleFretboardPointer = (e: React.PointerEvent<SVGSVGElement>, isMove: boolean) => {
    if (isMove && !pointerDownRef.current) return;
    const cell = mapPointerToCell(e);
    if (!cell) return;
    const cellKey = `${cell.stringIndex}:${cell.fret}`;
    const now = performance.now();

    if (isMove) {
      if (activeStrokeCellRef.current === cellKey) return;
      if (lastPluckedCellRef.current.key === cellKey && now - lastPluckedCellRef.current.ts < 140) {
        return;
      }
    }

    activeStrokeCellRef.current = cellKey;
    lastPluckedCellRef.current = {key: cellKey, ts: now};
    handleFretInteract(cell.stringIndex, cell.fret);
  };

  const activeMelodyStep =
    mode === 'melodies'
      ? isListeningMelody && listenStep !== null
        ? selectedMelody.notes[listenStep] ?? null
        : isPracticingMelody
        ? selectedMelody.notes[practiceStep] ?? null
        : null
      : null;

  const activeMelodyStepInfo = activeMelodyStep ? getMelodyStepInfo(activeMelodyStep) : null;
  const activeMelodyTargetCell = activeMelodyStep
    ? {
        stringIndex: guitarStringToIndex(activeMelodyStep.string),
        fret: activeMelodyStep.fret,
      }
    : null;

  return (
    <div
      data-testid="bard-guitar-panel"
      className="rounded-3xl border border-amber-300/40 bg-gradient-to-b from-[#2f1e14] via-[#241827] to-[#171333] p-3.5 sm:p-5 shadow-2xl space-y-3"
    >
      {/* Top Bar: Title + Note Labels Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base sm:text-lg font-black text-amber-200 leading-tight">
            🎸 Струны Барда
          </h2>
          <p className="text-[11px] font-bold text-amber-100/80">
            Стандартный строй · лады 0–5 · {completedSet.size}/{GUITAR_MELODIES.length} мелодий
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="guitar-bgm-toggle-btn"
            onClick={handleToggleBgMusicForGuitar}
            aria-pressed={!bgPausedForGuitar}
            title={
              bgPausedForGuitar
                ? 'Включить фоновую музыку игры'
                : 'Поставить фоновую музыку на паузу'
            }
            className={`game-btn rounded-xl border px-2.5 py-1 text-[11px] font-black transition whitespace-nowrap ${
              bgPausedForGuitar
                ? 'border-white/18 bg-black/40 text-indigo-100/90 hover:bg-white/10'
                : 'border-emerald-300/60 bg-emerald-500/25 text-emerald-200 shadow-sm hover:bg-emerald-500/35'
            }`}
          >
            {bgPausedForGuitar ? '🔇 Фон выкл' : '🎵 Фон вкл'}
          </button>

          <div
            className="flex rounded-xl border border-white/15 bg-black/35 p-0.5 text-[10.5px] font-extrabold"
            role="group"
            aria-label="Подписи нот"
          >
            {(
              [
                {id: 'solfege', label: 'До/Ре/Ми'},
                {id: 'latin', label: 'C/D/E'},
                {id: 'hidden', label: 'Скрыть'},
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`guitar-labels-${opt.id}`}
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setNoteLabelMode(opt.id);
                }}
                className={`rounded-lg px-2 py-1 transition ${
                  noteLabelMode === opt.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-amber-100/80 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {globalMusicOffHint && !audioSettings.musicEnabled && (
        <div
          data-testid="guitar-bgm-global-hint"
          role="status"
          className="rounded-xl border border-amber-300/40 bg-amber-500/15 px-3 py-1.5 text-center text-[11px] font-bold text-amber-100"
        >
          Общий звук сейчас выключен — нажми кнопку звука в верхней шапке игры, чтобы услышать фоновую музыку!
        </div>
      )}

      {/* 3 Mode Switcher */}
      <div
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/15 bg-black/30 p-1"
        role="tablist"
        aria-label="Режимы гитары"
      >
        {(
          [
            {id: 'chords', label: 'Аккорды'},
            {id: 'free', label: 'Свободно'},
            {id: 'melodies', label: 'Мелодии'},
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            data-testid={`guitar-mode-${m.id}`}
            onClick={() => handleSwitchMode(m.id)}
            className={`game-btn min-w-0 rounded-xl px-2 py-2 text-xs sm:text-sm font-black transition ${
              mode === m.id
                ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 shadow'
                : 'text-amber-100 hover:bg-white/10'
            }`}
          >
            <span className="truncate block">{m.label}</span>
          </button>
        ))}
      </div>

      {/* Mode 1: Chords selector */}
      {mode === 'chords' && (
        <div className="space-y-2">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {GUITAR_CHORDS.map((c) => {
              const active = c.id === chordId;
              return (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`guitar-chord-${c.id}`}
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    clearScheduledTimers();
                    setChordId(c.id);
                  }}
                  className={`game-btn min-w-0 rounded-xl px-2 py-2 text-xs font-black transition ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-200/70'
                      : 'border border-white/15 bg-black/30 text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <div className="text-center text-[11px] font-bold text-amber-200/95">
            Аккорд <span className="font-black text-white">{chord.id}</span> · {chord.tip}
          </div>
        </div>
      )}

      {/* Mode 3: Melodies selector */}
      {mode === 'melodies' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  {val: 0, label: `Все (${GUITAR_MELODIES.length})`},
                  {val: 1, label: '⭐'},
                  {val: 2, label: '⭐⭐'},
                  {val: 3, label: '⭐⭐⭐'},
                ] as const
              ).map((f) => (
                <button
                  key={f.val}
                  type="button"
                  data-testid={`guitar-diff-filter-${f.val}`}
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    setDifficultyFilter(f.val);
                  }}
                  className={`game-btn rounded-xl px-2.5 py-1 text-[10.5px] font-black transition ${
                    difficultyFilter === f.val
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/15 bg-black/30 text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="text-[10.5px] font-black text-emerald-300 tabular-nums shrink-0">
              ✓ {completedSet.size}/{GUITAR_MELODIES.length}
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {filteredMelodies.map((mel) => {
              const isSelected = mel.id === selectedMelody.id;
              const isDone = completedSet.has(mel.id);
              return (
                <button
                  key={mel.id}
                  type="button"
                  data-testid={`guitar-melody-${mel.id}`}
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    clearScheduledTimers();
                    setIsPracticingMelody(false);
                    setPracticeStep(0);
                    setPracticeHint(null);
                    setMelodyCelebration(null);
                    setSelectedMelodyId(mel.id);
                  }}
                  className={`game-btn shrink-0 w-36 sm:w-40 rounded-2xl border px-2.5 py-2 text-left transition ${
                    isSelected
                      ? 'border-amber-300 bg-amber-400/20 shadow-md'
                      : 'border-white/12 bg-black/30 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[9.5px] font-black">
                    <span className="text-amber-300">{'⭐'.repeat(mel.difficulty)}</span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/25 px-1.5 py-0.5 text-emerald-300">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    ) : (
                      <span className="text-cyan-300">+{GUITAR_MELODY_REWARD_DIAMONDS}💎</span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] font-black text-white leading-tight line-clamp-2">
                    {mel.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Note / Guided Status Bar directly above Fretboard */}
      <div className="min-h-[30px] flex items-center justify-center">
        {mode === 'melodies' && activeMelodyStep && activeMelodyStepInfo ? (
          <div
            data-testid="guitar-target-note-banner"
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-amber-300/50 bg-amber-500/18 px-3 py-1.5 text-xs font-black text-amber-100"
          >
            <span>
              {isListeningMelody ? '🎵 Играет:' : '🎯 Нажми:'}{' '}
              <span className="text-white">
                Струна {activeMelodyStep.string} · Лад {activeMelodyStep.fret} ·{' '}
                {activeMelodyStepInfo.displayFull}
              </span>
            </span>
            <span className="tabular-nums text-amber-300">
              {isListeningMelody ? (listenStep ?? 0) + 1 : practiceStep} /{' '}
              {selectedMelody.notes.length}
            </span>
          </div>
        ) : floatingNote ? (
          <div
            key={floatingNote.id}
            data-testid="guitar-floating-note"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-3.5 py-1 text-xs font-black text-amber-100 shadow animate-pulse"
          >
            <span>♪</span>
            <span>{floatingNote.text}</span>
          </div>
        ) : (
          <div className="text-[11px] font-bold text-indigo-200/85 text-center">
            {mode === 'free'
              ? 'Свободная игра: тапай и проводи по ладам 0–5!'
              : mode === 'melodies'
              ? `${selectedMelody.title} (${selectedMelody.notes.length} нот) · Нажми «Послушать» или «Сыграть сама»`
              : 'Нажми «Перебор», «Бой» или любой лад на грифе'}
          </div>
        )}
      </div>

      {/* Full-Width Interactive 0–5 Fretboard */}
      <div
        data-testid="guitar-fretboard-wrap"
        className="mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl border-2 border-amber-500/45 bg-gradient-to-r from-[#3a2011] via-[#532e16] to-[#3c1f0e] shadow-inner select-none touch-none"
        style={{touchAction: 'none'}}
      >
        <svg
          data-testid="guitar-fretboard-svg"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="block w-full h-auto cursor-pointer touch-none"
          style={{touchAction: 'none'}}
          onPointerDown={(e) => {
            pointerDownRef.current = true;
            activeStrokeCellRef.current = null;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore synthetic pointer events
            }
            handleFretboardPointer(e, false);
          }}
          onPointerMove={(e) => handleFretboardPointer(e, true)}
          onPointerUp={() => {
            pointerDownRef.current = false;
            activeStrokeCellRef.current = null;
          }}
          onPointerCancel={() => {
            pointerDownRef.current = false;
            activeStrokeCellRef.current = null;
          }}
        >
          <rect x="0" y="0" width={NUT_X} height={VB_H} fill="rgba(15, 10, 8, 0.48)" />
          <rect x="0" y="0" width={VB_W} height={TOP_HEADER_H} fill="rgba(0,0,0,0.34)" />
          {[0, 1, 2, 3, 4, 5].map((fretNum) => (
            <text
              key={`hdr-${fretNum}`}
              x={getFretCenterX(fretNum)}
              y="16"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              fill={fretNum === 0 ? '#fde68a' : '#e7e5e4'}
            >
              {fretNum === 0 ? '0 (откр.)' : `${fretNum} лад`}
            </text>
          ))}

          <g stroke="rgba(255,215,170,0.07)" strokeWidth="2">
            <line x1={NUT_X} y1="48" x2={VB_W} y2="44" />
            <line x1={NUT_X} y1="98" x2={VB_W} y2="104" />
            <line x1={NUT_X} y1="156" x2={VB_W} y2="150" />
            <line x1={NUT_X} y1="202" x2={VB_W} y2="207" />
          </g>

          <rect x={NUT_X - 4} y={TOP_HEADER_H} width="8" height={VB_H - TOP_HEADER_H} fill="#fef3c7" opacity="0.92" />
          {[1, 2, 3, 4, 5].map((fretNum) => {
            const fx = NUT_X + fretNum * FRET_W;
            return (
              <line
                key={`fret-${fretNum}`}
                x1={fx}
                y1={TOP_HEADER_H}
                x2={fx}
                y2={VB_H}
                stroke="#d6d3d1"
                strokeWidth="2.5"
                opacity="0.68"
              />
            );
          })}

          <circle cx={getFretCenterX(3)} cy="120" r="6.5" fill="#fef3c7" opacity="0.26" />
          <circle cx={getFretCenterX(5)} cy="120" r="6.5" fill="#fef3c7" opacity="0.26" />

          {DISPLAY_STRING_INDICES.map((strIdx, row) => {
            const baseY = STRING_YS[row];
            const strNum = indexToGuitarString(strIdx);
            const chordFret = chord.frets[strIdx];
            const isMutedInChord = mode === 'chords' && chordFret < 0;
            const amp = stringEnergy[strIdx] * 8.5;
            const offset = Math.sin(phase + strIdx * 1.35) * amp;
            const d = `M ${NUT_X} ${baseY} Q ${(NUT_X + VB_W) / 2} ${baseY + offset} ${VB_W} ${baseY}`;

            const isFlashing = flashCell?.stringIndex === strIdx;
            const flashX = isFlashing && flashCell ? getFretCenterX(flashCell.fret) : -1;
            const flashInfo = isFlashing && flashCell ? getFretNoteInfo(strIdx, flashCell.fret) : null;

            const isMelodyTarget = activeMelodyTargetCell?.stringIndex === strIdx;
            const targetX =
              isMelodyTarget && activeMelodyTargetCell
                ? getFretCenterX(activeMelodyTargetCell.fret)
                : -1;

            const chordInfo =
              mode === 'chords' && chordFret >= 0 ? getFretNoteInfo(strIdx, chordFret) : null;

            return (
              <g key={strIdx}>
                <rect
                  x="6"
                  y={baseY - 12.5}
                  width="48"
                  height="25"
                  rx="8"
                  fill={
                    mode === 'chords' && chordFret === 0
                      ? 'rgba(251, 191, 36, 0.25)'
                      : 'rgba(255, 255, 255, 0.06)'
                  }
                  stroke={
                    mode === 'chords' && chordFret === 0
                      ? '#fbbf24'
                      : isMutedInChord
                      ? 'rgba(248, 113, 113, 0.45)'
                      : 'rgba(255, 255, 255, 0.16)'
                  }
                  strokeWidth="1.5"
                />
                <text
                  x="30"
                  y={baseY + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="800"
                  fill={isMutedInChord ? '#f87171' : '#fde68a'}
                >
                  {isMutedInChord ? `${strNum}×` : `${strNum}·${GUITAR_STRING_NAMES[strIdx]}`}
                </text>

                {stringEnergy[strIdx] > 0.08 && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth={STRING_THICKNESS[strIdx] + 5}
                    opacity={stringEnergy[strIdx] * 0.45}
                    strokeLinecap="round"
                  />
                )}

                <path
                  d={d}
                  fill="none"
                  stroke={isMutedInChord ? '#78716c' : STRING_COLORS[strIdx]}
                  strokeWidth={STRING_THICKNESS[strIdx]}
                  strokeDasharray={isMutedInChord ? '5 4' : undefined}
                  opacity={isMutedInChord ? 0.5 : 0.96}
                  strokeLinecap="round"
                />

                {mode === 'chords' && chordFret > 0 && chordInfo && (
                  <g>
                    <circle
                      cx={getFretCenterX(chordFret)}
                      cy={baseY}
                      r="12.5"
                      fill="#f59e0b"
                      stroke="#fef3c7"
                      strokeWidth="2"
                    />
                    {noteLabelMode !== 'hidden' && (
                      <text
                        x={getFretCenterX(chordFret)}
                        y={baseY + 3.5}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="900"
                        fill="#0f172a"
                      >
                        {formatFretLabel(chordInfo, noteLabelMode)}
                      </text>
                    )}
                  </g>
                )}

                {mode === 'chords' && chordFret === 0 && chordInfo && noteLabelMode !== 'hidden' && (
                  <text
                    x={NUT_X + 16}
                    y={baseY - 6}
                    textAnchor="middle"
                    fontSize="8.8"
                    fontWeight="800"
                    fill="#fde68a"
                    opacity="0.9"
                  >
                    {formatFretLabel(chordInfo, noteLabelMode)}
                  </text>
                )}

                {isFlashing && flashX > 0 && flashInfo && (
                  <g>
                    <circle
                      cx={flashX}
                      cy={baseY}
                      r="14.5"
                      fill="rgba(250, 204, 21, 0.38)"
                      stroke="#fef08a"
                      strokeWidth="2.2"
                    />
                    {noteLabelMode !== 'hidden' && (
                      <text
                        x={flashX}
                        y={baseY + 3.5}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="900"
                        fill="#ffffff"
                      >
                        {formatFretLabel(flashInfo, noteLabelMode)}
                      </text>
                    )}
                  </g>
                )}

                {isMelodyTarget && targetX > 0 && activeMelodyStepInfo && (
                  <g>
                    <circle
                      cx={targetX}
                      cy={baseY}
                      r="16.5"
                      fill="rgba(251, 191, 36, 0.25)"
                      stroke="#fde047"
                      strokeWidth="2.6"
                      className="animate-pulse"
                    />
                    <circle
                      cx={targetX}
                      cy={baseY}
                      r="12.5"
                      fill="#fbbf24"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    {noteLabelMode !== 'hidden' && (
                      <text
                        x={targetX}
                        y={baseY + 3.5}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="900"
                        fill="#0f172a"
                      >
                        {formatFretLabel(activeMelodyStepInfo, noteLabelMode)}
                      </text>
                    )}
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Mode 1 Footer: Arpeggio & Strum */}
      {mode === 'chords' && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="guitar-arpeggio-btn"
            onClick={handlePlayArpeggio}
            className={`game-btn flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-2.5 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 ${
              activeMotion === 'arpeggio' ? 'brightness-110 ring-2 ring-amber-200' : ''
            }`}
          >
            <span>🎶 Перебор</span>
          </button>
          <button
            type="button"
            data-testid="guitar-strum-btn"
            onClick={handlePlayStrum}
            className={`game-btn flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300/60 bg-amber-500/22 py-2.5 text-xs sm:text-sm font-black text-amber-100 shadow hover:bg-amber-500/32 ${
              activeMotion === 'strum' ? 'ring-2 ring-amber-300 bg-amber-500/35' : ''
            }`}
          >
            <span>🎸 Бой</span>
          </button>
        </div>
      )}

      {/* Mode 2 Footer: Free Play Mini-Recorder */}
      {mode === 'free' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="guitar-rec-toggle-btn"
            onClick={handleToggleRecording}
            className={`game-btn flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-black shadow transition ${
              isRecording
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-rose-500/25 border border-rose-300/50 text-rose-100 hover:bg-rose-500/35'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-white" />
                <span>Стоп ({recordedNotes.length}/{MAX_RECORDED_NOTES})</span>
              </>
            ) : (
              <span>● Запись</span>
            )}
          </button>

          <button
            type="button"
            data-testid="guitar-rec-play-btn"
            disabled={recordedNotes.length === 0 || isRecording}
            onClick={handlePlaybackRecorded}
            className="game-btn flex-1 min-w-[160px] flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 px-3 py-2 text-xs font-black text-slate-950 shadow disabled:opacity-40 leading-tight"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
            <span>
              {isPlayingBackRec ? 'Остановить' : `Повторить (${recordedNotes.length})`}
            </span>
          </button>

          <button
            type="button"
            data-testid="guitar-rec-clear-btn"
            disabled={recordedNotes.length === 0 && !isRecording}
            onClick={() => {
              clearScheduledTimers();
              setIsRecording(false);
              setRecordedNotes([]);
            }}
            aria-label="Очистить запись"
            className="game-btn flex items-center gap-1 rounded-2xl border border-white/15 bg-black/35 px-3 py-2 text-xs font-black text-indigo-100 disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Очистить</span>
          </button>
        </div>
      )}

      {/* Mode 3 Footer: Melody Playback, Guided Practice & Celebration */}
      {mode === 'melodies' && (
        <div className="space-y-2">
          {(isPracticingMelody || melodyCelebration) && (
            <div className="flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-400 transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        ((melodyCelebration ? selectedMelody.notes.length : practiceStep) /
                          Math.max(1, selectedMelody.notes.length)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
              <span
                data-testid="guitar-practice-progress"
                className="text-[11px] font-black text-amber-200 tabular-nums"
              >
                {melodyCelebration ? selectedMelody.notes.length : practiceStep} /{' '}
                {selectedMelody.notes.length}
              </span>
            </div>
          )}

          {practiceHint && !melodyCelebration && (
            <div className="rounded-xl border border-amber-300/35 bg-amber-500/15 px-3 py-1.5 text-center text-[11px] font-bold text-amber-200">
              {practiceHint}
            </div>
          )}

          {melodyCelebration && (
            <div
              data-testid="guitar-melody-celebration"
              className="relative overflow-hidden rounded-2xl border border-emerald-300/55 bg-gradient-to-r from-emerald-900/60 via-indigo-900/70 to-amber-900/50 p-3 text-center space-y-1.5"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-around text-sm">
                {CONFETTI_PIECES.map((c, idx) => (
                  <span key={idx} style={{animationDelay: c.delay}} className="animate-bounce">
                    {c.icon}
                  </span>
                ))}
              </div>
              <div className="pt-2 flex items-center justify-center gap-1.5 text-xs font-black text-amber-200">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Браво, Бард! «{melodyCelebration.melodyTitle}» сыграна!</span>
              </div>
              <p className="text-[11px] font-bold text-emerald-100">
                Попробуй повторить первые ноты на настоящей гитаре!
              </p>
              {melodyCelebration.awardedDiamonds > 0 && (
                <div className="inline-block rounded-full bg-amber-400 px-3 py-0.5 text-[11px] font-black text-slate-950">
                  +{melodyCelebration.awardedDiamonds} 💎 за первую победу!
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="guitar-melody-listen-btn"
              onClick={handleToggleListenMelody}
              className={`game-btn flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-black transition ${
                isListeningMelody
                  ? 'border-rose-300 bg-rose-500 text-white'
                  : 'border-amber-300/55 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
              }`}
            >
              {isListeningMelody ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-white" />
                  <span>Стоп</span>
                </>
              ) : (
                <>
                  <Music2 className="w-4 h-4" />
                  <span>▶ Послушать</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="guitar-melody-practice-btn"
              onClick={handleStartPractice}
              className="game-btn flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:brightness-105"
            >
              {melodyCelebration ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Сыграть ещё раз</span>
                </>
              ) : (
                <span>🎯 Сыграть сама</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Supportive real-guitar note */}
      <div className="rounded-2xl border border-amber-300/25 bg-black/25 px-3 py-2 text-center text-[10.5px] font-bold text-indigo-100 leading-snug">
        Потренируйся на настоящей гитаре (10–15 мин) — в Живых Квестах ждёт награда +60 💎, +3 🪵!
      </div>
    </div>
  );
};
