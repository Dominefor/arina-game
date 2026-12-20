import React, {useState} from 'react';
import {
  Dices,
  Gem,
  HelpCircle,
  Lock,
  Map,
  Play,
  SlidersHorizontal,
  Sparkles,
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
import {PetSprite} from '../../components/avatar/ArinaAvatar';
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
];

const OP_PILLS: Record<MathOperation, {label: string; cls: string}> = {
  '+': {label: '➕ Сложение', cls: 'bg-amber-400/15 text-amber-200 border-amber-400/35'},
  '-': {label: '➖ Вычитание', cls: 'bg-orange-400/15 text-orange-200 border-orange-400/35'},
  '×': {label: '✖️ Умножение', cls: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/35'},
  '÷': {label: '➗ Деление', cls: 'bg-sky-400/15 text-sky-200 border-sky-400/35'},
};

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

  const pickedWaves: 8 | 12 | 15 =
    unlock.unlockedPresets.includes('night_deer_boss') && Math.random() < 0.35
      ? 15
      : opsPool.includes('×')
      ? 12
      : 8;

  return {
    presetId: randomPreset.id,
    title: 'Случайное приключение',
    operations: [...opsPool],
    tables,
    addSubRange: 100,
    formats: [...unlock.unlockedFormats],
    answerMode: unlock.unlockedPresets.includes('night_deer_boss') && Math.random() < 0.3 ? 'mix' : 'crystals',
    tempo: state.nightsSurvived === 1 ? 'cozy' : Math.random() < 0.4 ? 'cozy' : 'crit-bonus',
    waveCount: pickedWaves,
    bossDoubleReward: pickedWaves === 15,
  };
}

function getPresetRewardPreview(config: ExpeditionConfig): {diamonds: string; wood: number} {
  if (config.bossDoubleReward) return {diamonds: '65–95', wood: 4};
  if (config.waveCount >= 12) return {diamonds: '45–70', wood: 2};
  return {diamonds: '32–52', wood: 2};
}

export const ExpeditionSetup: React.FC<ExpeditionSetupProps> = ({
  state,
  allowAutoIntro = true,
  onMarkIntroSeen,
  onStart,
  onBack,
}) => {
  const [setupTab, setSetupTab] = useState<'presets' | 'custom'>('presets');
  const [openEquipTip, setOpenEquipTip] = useState<'pet' | 'weapon' | null>(null);
  const [showIntro, setShowIntro] = useState<boolean>(
    () => allowAutoIntro && !state.mathForestIntroSeen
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
      waveCount: 12,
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

  return (
    <div className="w-full px-3 pt-2.5 pb-24 max-w-5xl mx-auto space-y-2 no-scrollbar">
      {/* Compact Header cleanly clear of top HUD */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1
            data-testid="expedition-setup-title"
            className="font-display text-lg sm:text-2xl font-black text-white leading-tight truncate"
          >
            Кристальные Шахты
          </h1>
          <p className="text-[11px] sm:text-xs text-indigo-200/85">
            Выбери тропу или настрой свой заход
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="math-intro-open-btn"
            aria-label="История Кристальных Шахт"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              setShowIntro(true);
            }}
            className="game-btn inline-flex items-center gap-1 rounded-xl border border-emerald-400/35 bg-emerald-950/60 px-2.5 py-1.5 text-xs font-extrabold text-emerald-200 hover:bg-emerald-900/70 whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>История</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onBack();
            }}
            className="game-btn shrink-0 rounded-xl border border-indigo-400/30 bg-indigo-950/90 px-3 py-1.5 text-xs font-extrabold text-indigo-100 hover:bg-indigo-900 whitespace-nowrap"
          >
            ← Лагерь
          </button>
        </div>
      </div>

      {/* 1-Row Compact Equipment Mini-Pills */}
      <div className="grid grid-cols-2 gap-2">
        {activePet && (
          <button
            type="button"
            data-testid="equip-pet-pill"
            onClick={() => {
              audioEngine.playSfx('tap');
              setOpenEquipTip((prev) => (prev === 'pet' ? null : 'pet'));
            }}
            className={`game-btn flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition ${
              openEquipTip === 'pet'
                ? 'border-amber-300 bg-amber-950/40'
                : 'border-amber-400/25 bg-[#1b1742]/95 hover:border-amber-300/50'
            }`}
          >
            <PetSprite petId={activePet.id} className="w-7 h-7 shrink-0" />
            <div className="min-w-0 text-[11px] leading-tight">
              <div className="font-black text-white truncate">{petNoun}</div>
              <div className="font-extrabold text-amber-300 truncate">{petShortBonus}</div>
            </div>
          </button>
        )}
        {activeWeapon && (
          <button
            type="button"
            data-testid="equip-weapon-pill"
            onClick={() => {
              audioEngine.playSfx('tap');
              setOpenEquipTip((prev) => (prev === 'weapon' ? null : 'weapon'));
            }}
            className={`game-btn flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition ${
              openEquipTip === 'weapon'
                ? 'border-sky-300 bg-sky-950/40'
                : 'border-sky-400/25 bg-[#171c45]/95 hover:border-sky-300/50'
            }`}
          >
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 text-xs"
              style={{
                background: `linear-gradient(135deg, ${activeWeapon.previewColors[0]}44, ${activeWeapon.previewColors[1]}44)`,
              }}
            >
              ⚔️
            </div>
            <div className="min-w-0 text-[11px] leading-tight">
              <div className="font-black text-white truncate">{weaponNoun}</div>
              <div className="font-extrabold text-sky-300 truncate">{weaponShortBonus}</div>
            </div>
          </button>
        )}
      </div>

      {/* Tap-to-Expand 1-Row Equipment Details Popover */}
      {openEquipTip && (
        <div
          data-testid="equip-tooltip"
          className="flex items-center justify-between gap-2 rounded-xl border border-indigo-300/35 bg-[#141033]/95 px-3 py-1.5 text-[11px] text-indigo-100 shadow-lg"
        >
          <span className="min-w-0 truncate font-bold">
            {openEquipTip === 'pet' && activePet
              ? `🐾 ${activePet.name}: ${activePet.petBonus}`
              : activeWeapon
              ? `⚔️ ${activeWeapon.name}: ${activeWeapon.weaponBonus || activeWeapon.description}`
              : ''}
          </span>
          <button
            type="button"
            onClick={() => setOpenEquipTip(null)}
            className="shrink-0 font-black text-indigo-300 hover:text-white px-1"
            aria-label="Закрыть подсказку"
          >
            ✕
          </button>
        </div>
      )}

      {/* Compact Daily Portal Charge Banner */}
      <div
        data-testid="math-portal-charge-bar"
        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-bold ${
          mathCharge.hasFullCharge
            ? 'border-amber-300/40 bg-amber-500/15 text-amber-100'
            : 'border-white/15 bg-white/6 text-indigo-200'
        }`}
      >
        <span>
          {mathCharge.hasFullCharge
            ? `🔥 Полные заряды сегодня: ${mathCharge.remainingFull}/${mathCharge.maxFull} (100% награда)`
            : '✨ Заряды 100% использованы — идёт 35% награда (полная ждёт в Башне и Лабиринте!)'}
        </span>
        <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
          {Array.from({length: mathCharge.maxFull}).map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 w-2.5 rounded-full border ${
                idx < mathCharge.remainingFull
                  ? 'bg-amber-300 border-amber-100 shadow-[0_0_6px_#fde047]'
                  : 'bg-slate-700 border-slate-500'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Compact 1-Row 3-Way Switcher (Тропы | Свой заход | 🎲 Сюрприз) */}
      <div
        data-testid="expedition-setup-tabs"
        className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#110e2c] border border-indigo-400/25 p-1"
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
          className={`game-btn flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-black transition whitespace-nowrap ${
            setupTab === 'presets'
              ? 'bg-emerald-400 text-slate-950 shadow'
              : 'text-indigo-200 hover:bg-white/5'
          }`}
        >
          <Map className="w-3.5 h-3.5 shrink-0" />
          <span>Тропы</span>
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
          className={`game-btn flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-black transition whitespace-nowrap ${
            setupTab === 'custom'
              ? 'bg-amber-400 text-slate-950 shadow'
              : 'text-indigo-200 hover:bg-white/5'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
          <span>Свой заход</span>
        </button>
        <button
          type="button"
          data-testid="random-adventure-btn"
          onClick={() => {
            audioEngine.playSfx('portal');
            onStart(createRandomAdventureConfig(state));
          }}
          className="game-btn flex items-center justify-center gap-1 rounded-xl border border-amber-300/60 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-amber-500 py-2 text-[11px] sm:text-xs font-black text-white shadow-[0_0_12px_rgba(244,114,182,0.3)] hover:brightness-110 active:scale-[0.97] transition whitespace-nowrap"
        >
          <Dices className="w-3.5 h-3.5 shrink-0 text-amber-200" />
          <span>🎲 Сюрприз</span>
        </button>
      </div>

      {/* TAB 1: Compact Preset Trail Cards (First 2 fit completely on iPhone without scroll) */}
      {setupTab === 'presets' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {EXPEDITION_PRESETS.map((preset) => {
            const unlocked = unlockState.unlockedPresets.includes(preset.id);
            const desc = getUnlockDescriptorById(preset.id);
            const reward = getPresetRewardPreview(preset.config);
            const isAttention = preset.id === 'keen_eye';
            const isLogic = preset.id === 'logic_stories';
            const isMulHunt = preset.id === 'mul_hunt';
            const effectiveSubtitle =
              isMulHunt && unlockState.maxTable === 5
                ? 'Таблицы 2–5 и быстрые криты (дальше 2–9!)'
                : preset.subtitle;

            const startPreset = () => {
              if (!unlocked) {
                audioEngine.playSfx('miss');
                return;
              }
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
                disabled={!unlocked}
                data-testid={`preset-${preset.id}`}
                data-unlocked={unlocked ? 'true' : 'false'}
                onClick={startPreset}
                className={`game-btn group relative flex flex-col justify-between rounded-2xl border p-3 text-left shadow-lg transition ${
                  unlocked
                    ? 'border-indigo-400/25 bg-gradient-to-br from-[#231e52] to-[#171436] hover:border-emerald-400/60 active:scale-[0.98]'
                    : 'border-white/10 bg-[#15122e] opacity-70 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className={unlocked ? '' : 'grayscale opacity-75'}>
                      <ModePresetIcon presetId={preset.id} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span
                          className="font-extrabold truncate"
                          style={{color: unlocked ? preset.accentColor : '#94a3b8'}}
                        >
                          {unlocked ? preset.badge : 'Закрыто'}
                        </span>
                        <span className="text-indigo-300 tabular-nums shrink-0 font-bold">
                          {unlocked ? (
                            `${preset.config.waveCount} эт.`
                          ) : (
                            <Lock className="w-3 h-3 inline" />
                          )}
                        </span>
                      </div>
                      <div
                        className={`font-display text-[15px] font-black leading-tight transition-colors ${
                          unlocked ? 'text-white group-hover:text-emerald-300' : 'text-slate-300'
                        }`}
                      >
                        {preset.title}
                      </div>
                      <p className="mt-0.5 text-[11px] text-indigo-200/85 leading-snug line-clamp-1">
                        {unlocked
                          ? effectiveSubtitle
                          : desc?.requirementLabel || 'Откроется позже'}
                      </p>
                    </div>
                  </div>

                  {/* Operation / Skill Pill Badges (max 2 pills on card for clean density) */}
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1 min-w-0">
                      {isAttention ? (
                        <span className="rounded-lg border border-violet-400/35 bg-violet-400/15 px-2 py-0.5 text-[10px] font-extrabold text-violet-200">
                          👁 Внимательность
                        </span>
                      ) : isLogic ? (
                        <span className="rounded-lg border border-orange-400/35 bg-orange-400/15 px-2 py-0.5 text-[10px] font-extrabold text-orange-200">
                          🧠 Логика · 2–3 шага
                        </span>
                      ) : (
                        preset.config.operations.slice(0, 2).map((op) => (
                          <span
                            key={op}
                            className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold ${OP_PILLS[op].cls}`}
                          >
                            {OP_PILLS[op].label}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-300 tabular-nums">
                    <Gem className="w-3 h-3" />
                    +{reward.diamonds} · 🪵 +{reward.wood}
                  </span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-400 px-3 py-1 text-xs font-black text-slate-950 shadow">
                      <Play className="w-3 h-3 fill-current" />
                      В бой!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-slate-800 border border-white/10 px-2.5 py-1 text-[10px] font-bold text-slate-300">
                      <Lock className="w-3 h-3" />
                      Скоро
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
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
                        ? 'bg-emerald-400 text-slate-950 shadow'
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
                const isUnlocked = unlockState.unlockedFormats.includes(f.id);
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
                {([8, 12, 15, 20] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setCustom((p) => ({...p, waveCount: w}))}
                    className={`game-btn rounded-xl py-2.5 text-xs font-black tabular-nums ${
                      custom.waveCount === w
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-indigo-950 text-indigo-200'
                    }`}
                  >
                    {w} этапов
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
                      ? 'bg-emerald-400 text-slate-950'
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
                        ? 'bg-emerald-400 text-slate-950'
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
              const safeFormats = custom.formats.filter((f) =>
                unlockState.unlockedFormats.includes(f)
              );
              onStart({
                ...custom,
                formats: safeFormats.length > 0 ? safeFormats : ['classic'],
              });
            }}
            className="game-btn w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 py-3.5 text-sm font-black text-slate-950 shadow-lg active:scale-[0.98] transition"
          >
            <Sparkles className="w-4 h-4" />
            Начать свой поход!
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
