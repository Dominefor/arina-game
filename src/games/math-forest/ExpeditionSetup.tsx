import React, {useState} from 'react';
import {
  ArrowLeft,
  Gem,
  HelpCircle,
  Lock,
  Map,
  Play,
  SlidersHorizontal,
  Wand2,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import type {
  AnswerMode,
  ExpeditionConfig,
  MathOperation,
  PlayerState,
  QuestionFormat,
  TempoMode,
} from '../../types/game';
import {getPortalChargesStatus} from '../../data/dailyLimits';
import {getItemById} from '../../data/wardrobeCatalog';
import {getLocalDateKey} from '../../quests/questGenerator';
import {getEffectiveFtueStage} from '../../state/ftue';
import {
  PET_SHORT_BADGE,
  WEAPON_SHORT_BADGE,
  getPetShortLabel,
  getWeaponShortLabel,
} from './combatLogic';
import {EXPEDITION_PRESETS} from './content/presets';
import {pickSmartTables} from './mathEngine';
import {getUnlockDescriptorById, getUnlockState} from './progression';
import {MathForestOnboarding} from './MathForestOnboarding';

interface ExpeditionSetupProps {
  state: PlayerState;
  allowAutoIntro?: boolean;
  onMarkIntroSeen?: () => void;
  onStart: (config: ExpeditionConfig) => void;
  onBack: () => void;
}

const ALL_OPS: MathOperation[] = ['+', '-', '×', '÷'];
const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9];
const FORMAT_OPTIONS: Array<{id: QuestionFormat; label: string; example: string}> = [
  {id: 'classic', label: 'Классика', example: '6 × 7 = ?'},
  {id: 'missing', label: 'Пропуск числа', example: '6 × ? = 42'},
  {id: 'find-operator', label: 'Найди знак', example: '8 [?] 4 = 32'},
  {id: 'true-false', label: 'Правда / Ложь', example: '7 × 8 = 54'},
  {id: 'logic-life', label: 'Логика и жизнь', example: 'Задачи в 2–3 шага'},
  {id: 'order-ops', label: 'Порядок действий', example: '12 + 4 × 3 = ?'},
];

const OP_LABELS: Record<MathOperation, {label: string; colorClass: string}> = {
  '+': {label: '➕ Сложение', colorClass: 'text-amber-200'},
  '-': {label: '➖ Вычитание', colorClass: 'text-orange-200'},
  '×': {label: '✖️ Умножение', colorClass: 'text-emerald-200'},
  '÷': {label: '➗ Деление', colorClass: 'text-sky-200'},
};

function formatStageBreakdown(waveCount: number): string {
  const fights = Math.max(1, waveCount - 1);
  const noun = fights === 1 ? 'бой' : fights >= 5 ? 'боёв' : 'боя';
  return `${fights} ${noun} + Босс`;
}

const MYSTERY_HALL_ORDER: Record<string, number> = {
  sunny_warmup: 1,
  mul_hunt: 2,
  div_mystery: 3,
  keen_eye: 4,
  logic_stories: 5,
  night_deer_boss: 6,
  order_ops: 7,
};

function formatWinCountLabel(wins: number): string {
  const mod100 = wins % 100;
  const mod10 = wins % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${wins} побед`;
  if (mod10 === 1) return `${wins} победы`;
  return `${wins} побед`;
}

function formatLockedRequirement(requireWins?: number, requireNight?: number): string {
  if (!requireNight) return 'Откроется позже';
  if (!requireWins || requireWins >= 99) return `Откроется на Ночи ${requireNight}`;
  return `Откроется после ${formatWinCountLabel(requireWins)} (или на Ночи ${requireNight})`;
}

const LockedMysteryIcon: React.FC = () => (
  <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
    <rect x="2" y="2" width="52" height="52" rx="14" fill="#181434" stroke="#6366f1" strokeOpacity="0.45" strokeWidth="2" />
    <circle cx="15" cy="15" r="1.8" fill="#c4b5fd" opacity="0.85" />
    <circle cx="42" cy="14" r="1.4" fill="#fde68a" opacity="0.8" />
    <circle cx="40" cy="42" r="1.6" fill="#a5b4fc" opacity="0.7" />
    <text x="28" y="36" textAnchor="middle" fill="#e0e7ff" fontSize="24" fontWeight="900">?</text>
  </svg>
);

const ModePresetIcon: React.FC<{presetId: string}> = ({presetId}) => {
  switch (presetId) {
    case 'sunny_warmup':
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#451a03" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="28" cy="24" r="10" fill="#fde047" />
          <path d="M28 8 V12 M28 36 V40 M12 24 H16 M40 24 H44 M17 13 L20 16 M39 35 L36 32 M39 13 L36 16 M17 35 L20 32" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          <text x="28" y="47" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="900">+ −</text>
        </svg>
      );
    case 'mul_hunt':
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <polygon points="28,8 42,24 28,44 14,24" fill="#34d399" stroke="#a7f3d0" strokeWidth="2" />
          <path d="M22 20 L34 32 M34 20 L22 32" stroke="#022c22" strokeWidth="4" strokeLinecap="round" />
          <circle cx="43" cy="14" r="3" fill="#fde047" />
        </svg>
      );
    case 'div_mystery':
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="28" cy="17" r="4.5" fill="#7dd3fc" />
          <rect x="14" y="26" width="28" height="5" rx="2.5" fill="#e0f2fe" />
          <circle cx="28" cy="39" r="4.5" fill="#7dd3fc" />
          <circle cx="14" cy="15" r="2" fill="#fde047" />
          <circle cx="43" cy="40" r="2" fill="#fde047" />
        </svg>
      );
    case 'keen_eye':
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#2e1065" stroke="#a78bfa" strokeWidth="2" />
          <path d="M10 28 Q28 11 46 28 Q28 45 10 28 Z" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="2" />
          <circle cx="28" cy="28" r="8" fill="#6d28d9" />
          <circle cx="28" cy="28" r="3.5" fill="#fde047" />
          <circle cx="31" cy="25" r="1.5" fill="#fff" />
        </svg>
      );
    case 'night_deer_boss':
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#4c0519" stroke="#f472b6" strokeWidth="2" />
          <path d="M19 20 L13 9 M17 15 L10 15 M37 20 L43 9 M39 15 L46 15" stroke="#f9a8d4" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="28" cy="32" rx="11" ry="12" fill="#831843" stroke="#f472b6" strokeWidth="2" />
          <circle cx="23" cy="31" r="2.6" fill="#fde047" />
          <circle cx="33" cy="31" r="2.6" fill="#fde047" />
          <polygon points="26,38 30,38 28,41" fill="#fbcfe8" />
        </svg>
      );
    case 'order_ops':
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#083344" stroke="#22d3ee" strokeWidth="2" />
          <text x="28" y="25" textAnchor="middle" fill="#a5f3fc" fontSize="13" fontWeight="900">( + )</text>
          <text x="28" y="42" textAnchor="middle" fill="#fde047" fontSize="14" fontWeight="900">× ÷</text>
        </svg>
      );
    case 'logic_stories':
    default:
      return (
        <svg viewBox="0 0 56 56" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="52" height="52" rx="14" fill="#431407" stroke="#fb923c" strokeWidth="2" />
          <rect x="13" y="13" width="30" height="30" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <line x1="19" y1="21" x2="37" y2="21" stroke="#b45309" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="19" y1="28" x2="33" y2="28" stroke="#b45309" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="36" cy="36" r="6" fill="#fb923c" stroke="#fff" strokeWidth="1.5" />
          <text x="36" y="39" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="900">?</text>
        </svg>
      );
  }
};

export function createRandomAdventureConfig(state: PlayerState): ExpeditionConfig {
  const unlock = getUnlockState(state);
  const availablePresets = EXPEDITION_PRESETS.filter((p) =>
    unlock.unlockedPresets.includes(p.id)
  );
  const randomPreset =
    availablePresets[Math.floor(Math.random() * availablePresets.length)] || EXPEDITION_PRESETS[0];

  const opsPool = unlock.unlockedOps;
  const maxTables = unlock.maxTable === 9 ? [2, 3, 4, 5, 6, 7, 8, 9] : [2, 3, 4, 5];
  const smartTables = pickSmartTables(state.factStats).filter((t) => t <= unlock.maxTable);
  const tables = smartTables.length >= 2 ? smartTables : maxTables;

  const pickedWaves: 3 | 4 | 5 =
    unlock.unlockedPresets.includes('night_deer_boss') && Math.random() < 0.35
      ? 5
      : opsPool.includes('×')
      ? 4
      : 3;

  return {
    presetId: randomPreset.id,
    title: 'Случайный поход',
    operations: [...opsPool],
    tables,
    addSubRange: 100,
    formats: [...unlock.unlockedFormats],
    answerMode: unlock.unlockedPresets.includes('night_deer_boss') && Math.random() < 0.3 ? 'mix' : 'crystals',
    tempo: state.nightsSurvived === 1 ? 'cozy' : Math.random() < 0.4 ? 'cozy' : 'crit-bonus',
    waveCount: pickedWaves,
    bossDoubleReward: pickedWaves === 5,
  };
}

function getPresetRewardPreview(config: ExpeditionConfig): {diamonds: string; wood: number} {
  if (config.bossDoubleReward) return {diamonds: '65–95', wood: 4};
  if (config.waveCount >= 4) return {diamonds: '45–70', wood: 2};
  return {diamonds: '32–52', wood: 2};
}

export const ExpeditionSetup: React.FC<ExpeditionSetupProps> = ({
  state,
  allowAutoIntro = true,
  onMarkIntroSeen,
  onStart,
  onBack,
}) => {
  const isFtueMineStep = getEffectiveFtueStage(state) === 'mine';
  const [setupTab, setSetupTab] = useState<'presets' | 'custom'>('presets');
  const [chargeTipOpen, setChargeTipOpen] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(
    () => allowAutoIntro && !state.mathForestIntroSeen && getEffectiveFtueStage(state) !== 'mine'
  );
  const [custom, setCustom] = useState<ExpeditionConfig>(() => {
    const initialUnlock = getUnlockState(state);
    return {
      title: 'Свой заход',
      operations: ['×', '÷'],
      tables: pickSmartTables(state.factStats),
      addSubRange: 100,
      formats: initialUnlock.unlockedFormats.includes('missing')
        ? ['classic', 'missing']
        : ['classic'],
      answerMode: 'crystals',
      tempo: 'crit-bonus',
      waveCount: 4,
    };
  });

  const toggleOp = (op: MathOperation) => {
    audioEngine.playSfx('tap');
    setCustom((prev) => {
      const exists = prev.operations.includes(op);
      if (exists && prev.operations.length === 1) return prev;
      return {
        ...prev,
        operations: exists
          ? prev.operations.filter((o) => o !== op)
          : [...prev.operations, op],
      };
    });
  };

  const toggleTable = (t: number) => {
    audioEngine.playSfx('tap');
    setCustom((prev) => {
      const exists = prev.tables.includes(t);
      if (exists && prev.tables.length === 1) return prev;
      return {
        ...prev,
        tables: exists
          ? prev.tables.filter((x) => x !== t)
          : [...prev.tables, t].sort((a, b) => a - b),
      };
    });
  };

  const toggleFormat = (fmt: QuestionFormat) => {
    audioEngine.playSfx('tap');
    setCustom((prev) => {
      const exists = prev.formats.includes(fmt);
      if (exists && prev.formats.length === 1) return prev;
      return {
        ...prev,
        formats: exists
          ? prev.formats.filter((f) => f !== fmt)
          : [...prev.formats, fmt],
      };
    });
  };

  const handleSmartPick = () => {
    audioEngine.playSfx('portal');
    const smart = pickSmartTables(state.factStats);
    setCustom((prev) => ({
      ...prev,
      tables: smart,
      operations: prev.operations.includes('×') ? prev.operations : ['×', ...prev.operations],
    }));
  };

  const activePet = getItemById(state.avatar.pet);
  const activeWeapon = getItemById(state.avatar.weapon);
  const unlockState = getUnlockState(state);

  const petNoun = getPetShortLabel(activePet?.name, activePet?.id);
  const petShortBonus = PET_SHORT_BADGE[activePet?.petEffect || 'shield'];
  const weaponNoun = getWeaponShortLabel(activeWeapon?.name, activeWeapon?.id);
  const weaponShortBonus = WEAPON_SHORT_BADGE[activeWeapon?.weaponEffect || 'wand'];
  const mathCharge = getPortalChargesStatus(state, getLocalDateKey()).math;

  const totalWins = Math.max(0, state.stats?.expeditionsWon || 0);
  const nightsSurvived = Math.max(1, state.nightsSurvived || 1);
  const isFirstRun = totalWins === 0 && nightsSurvived <= 1 && !unlockState.isBypassed;
  const canShowRandomCard = !isFirstRun && (totalWins >= 1 || nightsSurvived >= 2 || unlockState.isBypassed);

  const unlockedPresets = EXPEDITION_PRESETS.filter((p) =>
    isFtueMineStep ? p.id === 'sunny_warmup' : unlockState.unlockedPresets.includes(p.id)
  );
  const lockedPresets = isFtueMineStep
    ? []
    : EXPEDITION_PRESETS.filter(
        (p) => !unlockState.unlockedPresets.includes(p.id)
      ).sort((a, b) => (MYSTERY_HALL_ORDER[a.id] ?? 99) - (MYSTERY_HALL_ORDER[b.id] ?? 99));

  return (
    <div className="w-full px-3 pt-2.5 pb-28 max-w-5xl mx-auto space-y-2.5 no-scrollbar">
      {/* Row 1: Calm Header with back arrow, untruncated title, charge chip & help icon */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onBack();
            }}
            aria-label="Вернуться в лагерь"
            className="game-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-950/90 text-indigo-100 hover:bg-indigo-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1
            data-testid="expedition-setup-title"
            className="font-display text-[15.5px] sm:text-2xl font-black text-white leading-tight truncate"
          >
            Кристальные Шахты
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="math-portal-charge-bar"
            onClick={() => {
              audioEngine.playSfx('tap');
              setChargeTipOpen((o) => !o);
            }}
            aria-label={`Заряды 100% награды: ${mathCharge.remainingFull} из ${mathCharge.maxFull}`}
            className={`game-btn inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-black tabular-nums whitespace-nowrap ${
              mathCharge.hasFullCharge
                ? 'border-amber-300/45 bg-amber-500/20 text-amber-200'
                : 'border-white/15 bg-white/10 text-indigo-200'
            }`}
          >
            <span>{mathCharge.hasFullCharge ? '🔥' : '✨'}</span>
            <span>
              {mathCharge.remainingFull}/{mathCharge.maxFull}
            </span>
          </button>

          <button
            type="button"
            data-testid="math-intro-open-btn"
            aria-label="История Кристальных Шахт"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              setShowIntro(true);
            }}
            className="game-btn flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/70"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tap-to-expand concise charge tooltip */}
      {chargeTipOpen && (
        <div
          data-testid="math-charge-tooltip"
          className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/35 bg-[#151238]/95 px-3 py-1.5 text-[11px] font-bold text-amber-100 shadow-lg"
        >
          <span>
            {mathCharge.hasFullCharge
              ? `100% награда на ${mathCharge.remainingFull} заход(а) сегодня — потом 35% (полная в Башне и Парке).`
              : 'Заряды 100% на сегодня закончились — сейчас 35% награды, а полная ждёт в Башне и Парке!'}
          </span>
          <button
            type="button"
            onClick={() => setChargeTipOpen(false)}
            aria-label="Закрыть подсказку"
            className="shrink-0 px-1 font-black text-amber-300"
          >
            ✕
          </button>
        </div>
      )}

      {/* Row 2: Calm 2-Way Switcher (hidden during FTUE Step 1 for distraction-free first battle) */}
      {isFtueMineStep ? (
        <div
          data-testid="ftue-mine-banner"
          className="rounded-2xl border border-amber-300/50 bg-gradient-to-r from-emerald-950/80 via-[#1d1747]/90 to-amber-950/60 px-4 py-2.5 text-center text-xs font-extrabold text-amber-100 shadow-lg"
        >
          ✨ Твой первый поход! Жми на яркую кнопку <span className="text-emerald-300 font-black">«В бой!»</span> — остальные залы откроются сразу после победы!
        </div>
      ) : (
        <div
          data-testid="expedition-setup-tabs"
          className={`grid grid-cols-2 gap-1.5 rounded-2xl bg-[#110e2c] border border-indigo-400/20 p-1 transition-opacity ${
            isFirstRun && setupTab === 'presets' ? 'opacity-75' : ''
          }`}
          role="tablist"
          aria-label="Режим выбора похода"
        >
          <button
            type="button"
            role="tab"
            aria-selected={setupTab === 'presets'}
            data-testid="tab-presets-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              setSetupTab('presets');
            }}
            className={`game-btn flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition whitespace-nowrap ${
              setupTab === 'presets'
                ? 'bg-indigo-500/35 border border-indigo-400/50 text-white shadow-sm'
                : 'border border-transparent text-indigo-200/65 hover:bg-white/5 hover:text-indigo-100'
            }`}
          >
            <Map className="w-3.5 h-3.5 shrink-0" />
            <span>Походы</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={setupTab === 'custom'}
            data-testid="tab-custom-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              setSetupTab('custom');
            }}
            className={`game-btn flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition whitespace-nowrap ${
              setupTab === 'custom'
                ? 'bg-indigo-500/35 border border-indigo-400/50 text-white shadow-sm'
                : 'border border-transparent text-indigo-200/65 hover:bg-white/5 hover:text-indigo-100'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>Настроить</span>
          </button>
        </div>
      )}

      {/* TAB 1: Expeditions List */}
      {setupTab === 'presets' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {unlockedPresets.map((preset) => {
              const reward = getPresetRewardPreview(preset.config);
              const isAttention = preset.id === 'keen_eye';
              const isLogic = preset.id === 'logic_stories';
              const isOrderOps = preset.id === 'order_ops';
              const isMulHunt = preset.id === 'mul_hunt';
              const effectiveSubtitle =
                isMulHunt && unlockState.maxTable === 5
                  ? 'Таблицы 2–5 и быстрые криты (дальше 2–9!)'
                  : preset.subtitle;

              const startPreset = () => {
                audioEngine.playSfx('portal');
                const adjustedConfig: ExpeditionConfig = {
                  ...preset.config,
                  tables:
                    isMulHunt && unlockState.maxTable === 5
                      ? [2, 3, 4, 5]
                      : preset.config.tables,
                  formats:
                    preset.config.formats.filter((fmt) =>
                      unlockState.unlockedFormats.includes(fmt)
                    ).length > 0
                      ? preset.config.formats.filter((fmt) =>
                          unlockState.unlockedFormats.includes(fmt)
                        )
                      : ['classic'],
                };
                onStart(adjustedConfig);
              };

              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`preset-${preset.id}`}
                  data-unlocked="true"
                  onClick={startPreset}
                  className="game-btn group relative flex flex-col justify-between rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-[#231e52] to-[#171436] p-3.5 text-left shadow-lg transition hover:border-emerald-400/55 active:scale-[0.98]"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <ModePresetIcon presetId={preset.id} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[10.5px]">
                          <span
                            className="font-extrabold truncate"
                            style={{color: preset.accentColor}}
                          >
                            {preset.badge}
                          </span>
                          <span className="text-indigo-200/85 tabular-nums shrink-0 font-bold">
                            {formatStageBreakdown(preset.config.waveCount)}
                          </span>
                        </div>
                        <div className="font-display text-[15.5px] font-black leading-tight text-white group-hover:text-emerald-300 transition-colors">
                          {preset.title}
                        </div>
                        <p className="mt-0.5 text-[11px] text-indigo-200/85 leading-snug line-clamp-1">
                          {effectiveSubtitle}
                        </p>
                      </div>
                    </div>

                    {/* Clean unboxed skill line */}
                    <div className="mt-2 flex items-center gap-1.5 text-[10.5px] font-extrabold text-indigo-200/90">
                      {isAttention ? (
                        <span className="text-violet-200">👁 Внимательность · Знаки и ловушки</span>
                      ) : isLogic ? (
                        <span className="text-orange-200">🧠 Логика · Задачи в 2–3 шага</span>
                      ) : isOrderOps ? (
                        <span className="text-cyan-200">🧮 Скобки, × и ÷ · Сначала главное!</span>
                      ) : (
                        preset.config.operations.slice(0, 2).map((op, i) => (
                          <React.Fragment key={op}>
                            {i > 0 && <span aria-hidden="true" className="opacity-45">·</span>}
                            <span className={OP_LABELS[op].colorClass}>{OP_LABELS[op].label}</span>
                          </React.Fragment>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-black text-amber-300 tabular-nums">
                      <Gem className="w-3.5 h-3.5" />
                      +{reward.diamonds} · 🪵 +{reward.wood}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-xl bg-[#10b981] px-3.5 py-1.5 text-xs font-black text-slate-950 shadow ${
                        preset.id === 'sunny_warmup' ? 'btn-shimmer ' : ''
                      }${
                        isFirstRun && preset.id === 'sunny_warmup'
                          ? 'animate-emerald-cta-pulse'
                          : ''
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      В бой!
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Random Expedition Card — shown only after 1st win / Night 2+, right below unlocked expeditions */}
            {canShowRandomCard && (
              <div
                data-testid="random-adventure-card"
                className="sm:col-span-2 lg:col-span-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-violet-400/35 bg-gradient-to-br from-[#2a1d59] via-[#1f1747] to-[#281b44] p-3.5 shadow-lg"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/40 bg-violet-950/80 text-xl"
                  >
                    🎲
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-[15.5px] font-black leading-tight text-white">
                      🎲 Случайный поход
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-indigo-100/85 leading-snug">
                      Случайный биом, случайный босс и микс из всех уже открытых задачек!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="random-adventure-btn"
                  onClick={() => {
                    audioEngine.playSfx('portal');
                    onStart(createRandomAdventureConfig(state));
                  }}
                  className="game-btn shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300/50 bg-gradient-to-r from-violet-600 via-purple-600 to-amber-500 px-4 py-2 text-xs font-black text-white shadow hover:brightness-110 active:scale-[0.97] transition whitespace-nowrap"
                >
                  🎲 Запустить
                </button>
              </div>
            )}

            {/* Locked Mystery Cards — zero spoilers */}
            {lockedPresets.map((preset) => {
              const desc = getUnlockDescriptorById(preset.id);
              const hallNumber = MYSTERY_HALL_ORDER[preset.id] ?? 2;
              const requirementText = formatLockedRequirement(
                desc?.requireWins,
                desc?.requireNight
              );

              return (
                <div
                  key={preset.id}
                  data-testid={`preset-${preset.id}`}
                  data-unlocked="false"
                  aria-disabled="true"
                  className="relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#14112b] p-3.5 text-left opacity-80"
                >
                  <div className="flex items-start gap-3">
                    <LockedMysteryIcon />
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-[15.5px] font-black leading-tight text-indigo-100">
                        Тайный зал №{hallNumber}
                      </div>
                      <p className="mt-1 text-[11px] text-indigo-200/75 leading-snug">
                        Новый тип испытаний ждёт! Узнаешь позже, что это 😊
                      </p>
                      <p className="mt-1.5 text-[11px] font-extrabold text-amber-200/85 leading-snug">
                        {requirementText}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-black text-indigo-300/65 tabular-nums">
                      <Gem className="w-3.5 h-3.5" />
                      ??? · 🪵 ???
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                      <Lock className="w-3 h-3" />
                      Закрыто
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quiet single-line loadout summary below the trails */}
          {(activePet || activeWeapon) && (
            <div
              data-testid="setup-loadout-summary"
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 pt-1 text-[11px] font-bold text-indigo-200/75"
            >
              {activePet && (
                <span>
                  🐾 {petNoun} ({petShortBonus})
                </span>
              )}
              {activePet && activeWeapon && <span aria-hidden="true">·</span>}
              {activeWeapon && (
                <span>
                  ⚔️ {weaponNoun} ({weaponShortBonus})
                </span>
              )}
            </div>
          )}
        </>
      )}

      {/* TAB 2: Instant Custom Builder */}
      {setupTab === 'custom' && (
        <div
          data-testid="custom-builder-panel"
          className="rounded-3xl border border-indigo-400/25 bg-[#19163d] p-4 sm:p-5 shadow-xl space-y-4"
        >
          {/* Operations */}
          <div>
            <div className="text-xs font-bold text-indigo-200 mb-2">
              1. Какие действия тренируем:
            </div>
            <div className="grid grid-cols-4 gap-2">
              {ALL_OPS.map((op) => {
                const active = custom.operations.includes(op);
                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => toggleOp(op)}
                    className={`game-btn rounded-2xl py-2.5 text-lg font-black transition ${
                      active
                        ? 'bg-indigo-500 text-white border border-indigo-300/60 shadow'
                        : 'bg-indigo-950 text-indigo-200 border border-indigo-400/20'
                    }`}
                  >
                    {op}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multiplication / Division tables */}
          {(custom.operations.includes('×') || custom.operations.includes('÷')) && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-indigo-200">
                  2. Таблицы умножения и деления:
                </span>
                <button
                  type="button"
                  onClick={handleSmartPick}
                  className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-400/20 border border-amber-400/40 px-2.5 py-1 text-xs font-extrabold text-amber-300 hover:bg-amber-400/30"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Умный выбор (слабые места)
                </button>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {ALL_TABLES.map((t) => {
                  const active = custom.tables.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTable(t)}
                      className={`game-btn rounded-xl py-2 text-sm font-black tabular-nums transition ${
                        active
                          ? 'bg-indigo-500 text-white shadow'
                          : 'bg-indigo-950 text-indigo-300 border border-indigo-400/20'
                      }`}
                    >
                      ×{t}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Range for + and - */}
          {(custom.operations.includes('+') || custom.operations.includes('-')) && (
            <div>
              <div className="text-xs font-bold text-indigo-200 mb-2">
                Диапазон для сложения и вычитания:
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([20, 100, 1000] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('tap');
                      setCustom((prev) => ({...prev, addSubRange: r}));
                    }}
                    className={`game-btn rounded-xl py-2 text-xs font-extrabold tabular-nums ${
                      custom.addSubRange === r
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-indigo-950 text-indigo-200 border border-indigo-400/20'
                    }`}
                  >
                    до {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Question Formats */}
          <div>
            <div className="text-xs font-bold text-indigo-200 mb-2">
              3. Форматы заданий (можно выбрать несколько):
            </div>
            <div className="grid grid-cols-2 gap-2">
              {FORMAT_OPTIONS.map((f) => {
                const isUnlocked =
                  f.id === 'order-ops' || unlockState.unlockedFormats.includes(f.id);
                const active = isUnlocked && custom.formats.includes(f.id);
                const reqDesc =
                  f.id === 'missing'
                    ? getUnlockDescriptorById('format_missing')
                    : f.id === 'find-operator' || f.id === 'true-false'
                    ? getUnlockDescriptorById('keen_eye')
                    : f.id === 'logic-life'
                    ? getUnlockDescriptorById('logic_stories')
                    : undefined;
                return (
                  <button
                    key={f.id}
                    type="button"
                    disabled={!isUnlocked}
                    data-testid={`custom-format-${f.id}`}
                    data-unlocked={isUnlocked ? 'true' : 'false'}
                    onClick={() => {
                      if (!isUnlocked) {
                        audioEngine.playSfx('miss');
                        return;
                      }
                      toggleFormat(f.id);
                    }}
                    className={`game-btn rounded-2xl border p-2.5 text-left transition ${
                      !isUnlocked
                        ? 'border-white/10 bg-[#14112c] text-slate-400 opacity-70 cursor-not-allowed'
                        : active
                        ? 'border-violet-400 bg-violet-500/25 text-white'
                        : 'border-indigo-400/20 bg-indigo-950 text-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-extrabold">
                      <span>{f.label}</span>
                      {!isUnlocked && <Lock className="w-3 h-3 shrink-0" />}
                    </div>
                    <div
                      className={`text-[11px] opacity-80 mt-0.5 leading-snug ${
                        isUnlocked ? 'font-mono-nums' : 'font-semibold'
                      }`}
                    >
                      {isUnlocked
                        ? f.example
                        : reqDesc?.requirementLabel || 'Откроется позже'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Answer Mode + Tempo + Waves */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <div className="text-xs font-bold text-indigo-200 mb-1.5">Способ ответа:</div>
              <div className="flex flex-col gap-1.5">
                {(
                  [
                    ['crystals', '4 Кристалла'],
                    ['keypad', 'Своя клавиатура'],
                    ['mix', 'Микс (клавиатура боссу)'],
                  ] as Array<[AnswerMode, string]>
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCustom((p) => ({...p, answerMode: id}))}
                    className={`game-btn rounded-xl px-3 py-2 text-xs font-bold text-left ${
                      custom.answerMode === id
                        ? 'bg-pink-500 text-white'
                        : 'bg-indigo-950 text-indigo-200'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-indigo-200 mb-1.5">Темп игры:</div>
              <div className="flex flex-col gap-1.5">
                {(
                  [
                    ['cozy', 'Уютный (без таймера)'],
                    ['crit-bonus', 'Крит за скорость'],
                    ['extreme', 'Экстрим (12 сек)'],
                  ] as Array<[TempoMode, string]>
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCustom((p) => ({...p, tempo: id}))}
                    className={`game-btn rounded-xl px-3 py-2 text-xs font-bold text-left ${
                      custom.tempo === id
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-indigo-950 text-indigo-200'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-indigo-200 mb-1.5">Длина захода:</div>
              <div className="grid grid-cols-2 gap-1.5">
                {([3, 4, 5, 6] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setCustom((p) => ({...p, waveCount: w}))}
                    className={`game-btn rounded-xl py-2.5 text-[11px] font-black tabular-nums ${
                      custom.waveCount === w
                        ? 'bg-indigo-500 text-white border border-indigo-300/50'
                        : 'bg-indigo-950 text-indigo-200'
                    }`}
                  >
                    {formatStageBreakdown(w)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content Pack selector */}
          {state.contentPacks.length > 0 && (
            <div>
              <div className="text-xs font-bold text-indigo-200 mb-1.5">
                Набор заданий (из Родительского раздела):
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCustom((p) => ({...p, contentPackId: undefined}))}
                  className={`game-btn rounded-xl px-3 py-2 text-xs font-bold ${
                    !custom.contentPackId
                      ? 'bg-indigo-500 text-white'
                      : 'bg-indigo-950 text-indigo-200'
                  }`}
                >
                  По настройкам выше
                </button>
                {state.contentPacks.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setCustom((p) => ({...p, contentPackId: pack.id}))}
                    className={`game-btn rounded-xl px-3 py-2 text-xs font-bold ${
                      custom.contentPackId === pack.id
                        ? 'bg-indigo-500 text-white'
                        : 'bg-indigo-950 text-indigo-200'
                    }`}
                  >
                    {pack.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('portal');
              const safeFormats = custom.formats.filter(
                (f) => f === 'order-ops' || unlockState.unlockedFormats.includes(f)
              );
              onStart({
                ...custom,
                isManualAnswerMode: true,
                formats: safeFormats.length > 0 ? safeFormats : ['classic'],
              });
            }}
            className="game-btn btn-shimmer w-full flex items-center justify-center gap-2 rounded-2xl bg-[#10b981] py-3.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-[0.98] transition"
          >
            <Play className="w-4 h-4 fill-current" />
            В бой!
          </button>
        </div>
      )}

      {showIntro && (
        <MathForestOnboarding
          onComplete={() => {
            setShowIntro(false);
            onMarkIntroSeen?.();
          }}
          onSkip={() => {
            setShowIntro(false);
            onMarkIntroSeen?.();
          }}
        />
      )}
    </div>
  );
};
