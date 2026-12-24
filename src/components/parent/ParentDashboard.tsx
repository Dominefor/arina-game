import React, {useRef, useState} from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Palette,
  Plus,
  RefreshCw,
  Send,
  Settings,
  Target,
  Trash2,
  Upload,
  Volume2,
  Wrench,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  DAILY_LIMIT_OPTIONS,
  addDailyBonusMinutes,
  formatMinutesRu,
  getDailyLimitStatus,
  normalizeDailyUsage,
} from '../../data/dailyLimits';
import {MONTHS_RU, formatBirthdayRu} from '../../data/birthday';
import {
  getFocusRuleAccuracyBreakdown,
  normalizeFocusLabyrinthState,
} from '../../games/focus-labyrinth/focusEngine';
import {
  getTopTrickyFacts,
  getWeeklySummary,
  isFactMasteredSrs,
} from '../../games/math-forest/srsLogic';
import {
  getTopicBreakdown,
  getWordTowerAccuracy,
  normalizeWordTowerState,
} from '../../games/word-tower/wordTowerEngine';
import {getLocalDateKey} from '../../quests/questGenerator';
import {
  DEFAULT_PUSH_MESSAGES,
  NEW_YEAR_PUSH_MESSAGES,
  exportPlayerStateJson,
  previewPlayerStateJson,
  savePlayerState,
  type ImportBackupPreview,
} from '../../state/storage';
import {
  fetchCloudBackup,
  formatCloudBackupTimeRu,
  loadCloudBackupConfig,
  saveCloudBackupConfig,
  uploadCloudBackup,
} from '../../state/cloudBackup';
import {
  SEASONAL_THEME_OPTIONS,
  normalizeSeasonalThemeSetting,
  resolveSeasonalTheme,
} from '../../theme/seasons';
import type {ContentPack, MathOperation, PlayerState, PushSettings, QuestionFormat} from '../../types/game';
import {
  applyParentPasswordChange,
  getEffectiveParentPasswordHint,
} from '../../state/parentPassword';
import {isRunningStandalone} from '../pwa/PWAInstallBanner';
import {ParentLockControlCard} from './ParentLockControlCard';
import {ParentPasswordModal} from './ParentPasswordModal';

export type ParentDashboardTab = 'progress' | 'daily' | 'tasks' | 'system';

interface ParentDashboardProps {
  state: PlayerState;
  initialUnlocked?: boolean;
  initialTab?: ParentDashboardTab;
  onUpdateState: (updater: (prev: PlayerState) => PlayerState) => void;
  onBack: () => void;
  onOpenStory?: () => void;
  onReplayTour?: () => void;
  onResetGame?: () => void;
  onPreviewNewYearGift?: () => void;
  onTrainTrickyFacts?: (factKeys: string[]) => void;
}

const WEEKDAYS = [
  {id: 1, label: 'Пн'},
  {id: 2, label: 'Вт'},
  {id: 3, label: 'Ср'},
  {id: 4, label: 'Чт'},
  {id: 5, label: 'Пт'},
  {id: 6, label: 'Сб'},
  {id: 0, label: 'Вс'},
];

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

let lastParentUnlockAt = 0;
const PARENT_UNLOCK_TTL_MS = 3 * 60 * 1000;

function isParentUnlockCacheValid(): boolean {
  return lastParentUnlockAt > 0 && Date.now() - lastParentUnlockAt < PARENT_UNLOCK_TTL_MS;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  state,
  initialUnlocked = false,
  initialTab = 'progress',
  onUpdateState,
  onBack,
  onOpenStory,
  onReplayTour,
  onResetGame,
  onPreviewNewYearGift,
  onTrainTrickyFacts,
}) => {
  const [unlocked, setUnlocked] = useState(
    () => initialUnlocked || isParentUnlockCacheValid()
  );

  const [tab, setTab] = useState<ParentDashboardTab>(initialTab);
  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [pendingImport, setPendingImport] = useState<ImportBackupPreview | null>(null);

  // Password & hint change state
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [hintInput, setHintInput] = useState(() => getEffectiveParentPasswordHint(state));
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordFormError, setPasswordFormError] = useState<string | null>(null);
  const [passwordSavedNotice, setPasswordSavedNotice] = useState(false);

  // Content Pack Creator state
  const [packName, setPackName] = useState('');
  const [packMode, setPackMode] = useState<'rules' | 'custom-lines'>('custom-lines');
  const [packLines, setPackLines] = useState(
    '7*8=56\n6*7=42\nУ Арины 3 корзинки по 6 яблок. Сколько яблок?=18'
  );
  const [packOps, setPackOps] = useState<MathOperation[]>(['×', '÷']);
  const [packTables, setPackTables] = useState<number[]>([6, 7, 8]);
  const [packFormats, setPackFormats] = useState<QuestionFormat[]>(['classic', 'missing']);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Push states
  const [pushBusy, setPushBusy] = useState(false);

  // Cloud backup states (stored separately so clean-start restore works without overwriting)
  const [cloudUrlInput, setCloudUrlInput] = useState(
    () => state.push.serverUrl || loadCloudBackupConfig().serverUrl || ''
  );
  const [cloudKeyInput, setCloudKeyInput] = useState(
    () => loadCloudBackupConfig().backupKey || state.cloudBackupKey || ''
  );
  const [showCloudKey, setShowCloudKey] = useState(false);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState<string | null>(null);
  const [pendingCloudSavedAt, setPendingCloudSavedAt] = useState<number | null>(null);
  const [lastCloudSavedAt, setLastCloudSavedAt] = useState<number | undefined>(
    () => state.lastCloudBackupAt ?? loadCloudBackupConfig().lastBackupAt
  );

  React.useEffect(() => {
    const serverVal = state.push.serverUrl?.trim();
    if (serverVal && !cloudUrlInput) {
      setCloudUrlInput(serverVal);
    }
  }, [state.push.serverUrl]);

  React.useEffect(() => {
    if (state.lastCloudBackupAt && (!lastCloudSavedAt || state.lastCloudBackupAt > lastCloudSavedAt)) {
      setLastCloudSavedAt(state.lastCloudBackupAt);
    }
  }, [state.lastCloudBackupAt]);

  const handleCloudUrlChange = (val: string) => {
    setCloudUrlInput(val);
    saveCloudBackupConfig({serverUrl: val});
    updatePush({serverUrl: val});
  };

  const handleCloudKeyChange = (val: string) => {
    setCloudKeyInput(val);
    saveCloudBackupConfig({backupKey: val});
    onUpdateState((prev) => ({
      ...prev,
      cloudBackupKey: val,
    }));
  };

  const handleManualCloudUpload = async () => {
    if (cloudBusy) return;
    setCloudBusy(true);
    setCloudStatusMsg(null);
    const effectiveUrl = (cloudUrlInput || state.push.serverUrl || '').trim();
    const effectiveKey = cloudKeyInput.trim();
    const res = await uploadCloudBackup({
      serverUrl: effectiveUrl,
      backupKey: effectiveKey,
      state: {
        ...state,
        push: {...state.push, serverUrl: effectiveUrl},
        cloudBackupKey: effectiveKey,
      },
      force: true,
    });
    setCloudBusy(false);
    if (res.ok && res.savedAt) {
      saveCloudBackupConfig({
        serverUrl: effectiveUrl,
        backupKey: effectiveKey,
        lastBackupAt: res.savedAt,
      });
      setLastCloudSavedAt(res.savedAt);
      onUpdateState((prev) => ({
        ...prev,
        cloudBackupKey: effectiveKey,
        lastCloudBackupAt: res.savedAt,
      }));
      audioEngine.playSfx('diamond');
      setCloudStatusMsg('Сохранено!');
      showStatus('Облачная копия успешно сохранена на сервер!');
    } else {
      setCloudStatusMsg(res.error || 'Не удалось сохранить.');
      showStatus(res.error || 'Ошибка облачного сохранения.');
    }
  };

  const handleManualCloudFetch = async () => {
    if (cloudBusy) return;
    setCloudBusy(true);
    setCloudStatusMsg(null);
    const effectiveUrl = (cloudUrlInput || state.push.serverUrl || '').trim();
    const effectiveKey = cloudKeyInput.trim();
    const res = await fetchCloudBackup({
      serverUrl: effectiveUrl,
      backupKey: effectiveKey,
    });
    setCloudBusy(false);
    if (res.ok && res.preview) {
      saveCloudBackupConfig({
        serverUrl: effectiveUrl,
        backupKey: effectiveKey,
      });
      setPendingCloudSavedAt(res.savedAt ?? null);
      setPendingImport(res.preview);
    } else {
      setCloudStatusMsg(res.error || 'Не удалось загрузить бэкап.');
      showStatus(res.error || 'Ошибка загрузки облачного сохранения.');
    }
  };

  const showStatus = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg((cur) => (cur === msg ? null : cur));
    }, 4000);
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyParentPasswordChange(
      state,
      newPasswordInput,
      confirmPasswordInput,
      hintInput
    );
    if (!res.ok) {
      audioEngine.playSfx('miss');
      setPasswordFormError(res.error);
      setPasswordSavedNotice(false);
      return;
    }
    audioEngine.playSfx('victory');
    onUpdateState((prev) => ({
      ...prev,
      parentPassword: res.nextState.parentPassword,
      parentPasswordHint: res.nextState.parentPasswordHint,
      parentPasswordNumeric: res.nextState.parentPasswordNumeric,
    }));
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    setHintInput(res.nextState.parentPasswordHint ?? '');
    setShowNewPassword(false);
    setPasswordFormError(null);
    setPasswordSavedNotice(true);
    showStatus('Пароль и подсказка обновлены!');
    window.setTimeout(() => setPasswordSavedNotice(false), 5000);
  };

  if (!unlocked) {
    return (
      <div className="min-h-[70dvh] px-4 py-8">
        <ParentPasswordModal
          isOpen={true}
          state={state}
          title="Вход для родителей"
          subtitle="Введите родительский пароль для доступа к настройкам"
          cancelLabel="Вернуться в лагерь"
          onSuccess={() => {
            lastParentUnlockAt = Date.now();
            setUnlocked(true);
          }}
          onCancel={onBack}
        />
      </div>
    );
  }

  const handleCheckUpdates = async () => {
    try {
      if (!('serviceWorker' in navigator)) {
        showStatus('Service Worker недоступен в этом окне браузера.');
        return;
      }
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        showStatus('Обновление проверено: активная версия актуальна.');
        return;
      }
      await reg.update();
      if (reg.waiting) {
        reg.waiting.postMessage({type: 'SKIP_WAITING'});
        window.location.reload();
        return;
      }
      showStatus('Установлена самая свежая версия игры!');
    } catch {
      showStatus('Не удалось проверить обновление — проверьте интернет.');
    }
  };

  const handleCreatePack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!packName.trim()) {
      showStatus('Введите название набора заданий.');
      return;
    }
    const newPack: ContentPack = {
      id: `pack_${Date.now()}`,
      name: packName.trim(),
      description:
        packMode === 'custom-lines'
          ? 'Свои примеры и текстовые задачи'
          : `Правила: ${packOps.join(', ')}`,
      createdAt: new Date().toISOString().slice(0, 10),
      mode: packMode,
      ...(packMode === 'custom-lines'
        ? {
            customLines: packLines
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean),
          }
        : {
            rules: {
              operations: packOps,
              tables: packTables,
              addSubRange: 100,
              formats: packFormats,
            },
          }),
    };
    onUpdateState((prev) => ({
      ...prev,
      contentPacks: [newPack, ...prev.contentPacks],
    }));
    setPackName('');
    showStatus(`Набор «${newPack.name}» добавлен и доступен в Конструкторе захода!`);
  };

  const updatePush = (patch: Partial<PushSettings>) => {
    onUpdateState((prev) => ({
      ...prev,
      push: {...prev.push, ...patch},
    }));
  };

  const normalizeServerUrl = (raw: string) => raw.trim().replace(/\/+$/, '');

  const handleSubscribePush = async (refreshOnly = false) => {
    const serverUrl = normalizeServerUrl(state.push.serverUrl);
    if (!serverUrl) {
      showStatus('Сначала укажите URL вашего Push-сервера.');
      return;
    }
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      showStatus('Web Push работает только в установленной PWA на iPhone (iOS 16.4+).');
      return;
    }

    setPushBusy(true);
    try {
      if (!refreshOnly) {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          showStatus('Разрешение на уведомления не выдано.');
          setPushBusy(false);
          return;
        }
      }

      const keyRes = await fetch(`${serverUrl}/vapid-public-key`);
      if (!keyRes.ok) throw new Error('VAPID fetch failed');
      const {publicKey} = (await keyRes.json()) as {publicKey: string};

      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        });
      }

      const res = await fetch(`${serverUrl}/subscribe`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          subscription: sub.toJSON(),
          schedule: {
            time: state.push.reminderTime,
            daysOfWeek: state.push.daysOfWeek,
            message: state.push.customMessage,
            timezoneOffsetMinutes: new Date().getTimezoneOffset(),
          },
        }),
      });
      if (!res.ok) throw new Error('Subscribe error');

      updatePush({subscribedEndpoint: sub.endpoint});
      showStatus('Пуши подключены и расписание сохранено!');
    } catch {
      showStatus('Не удалось подключиться к Push-серверу. Проверьте URL и HTTPS.');
    } finally {
      setPushBusy(false);
    }
  };

  const handleTestPush = async () => {
    const serverUrl = normalizeServerUrl(state.push.serverUrl);
    if (!serverUrl) {
      showStatus('Укажите URL Push-сервера.');
      return;
    }
    setPushBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      const endpoint = sub?.endpoint || state.push.subscribedEndpoint;
      if (!endpoint) {
        showStatus('Сначала нажмите «Подключить пуши».');
        setPushBusy(false);
        return;
      }
      const res = await fetch(`${serverUrl}/test-push`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          endpoint,
          isTest: true,
          title: 'Лес Арины: Проверка',
          body: state.push.customMessage || DEFAULT_PUSH_MESSAGES[0],
        }),
      });
      if (!res.ok) throw new Error('Test push failed');
      showStatus('Тестовое уведомление отправлено!');
    } catch {
      showStatus('Ошибка отправки тестового пуша.');
    } finally {
      setPushBusy(false);
    }
  };

  const standalone = isRunningStandalone();

  return (
    <div className="w-full px-3 py-3 pb-28 max-w-5xl mx-auto space-y-4 no-scrollbar">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-black text-white">Родительская панель</h1>
          <p className="text-xs text-indigo-200">
            Прогресс Арины · Свои задания · Напоминалки iPhone
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="parent-lock-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              lastParentUnlockAt = 0;
              setUnlocked(false);
              onBack();
            }}
            className="game-btn inline-flex items-center gap-1 rounded-xl border border-amber-300/35 bg-amber-500/15 px-3 py-2 text-xs font-extrabold text-amber-200 hover:bg-amber-500/25"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Заблокировать</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            className="game-btn rounded-xl border border-indigo-400/30 bg-indigo-950 px-3.5 py-2 text-xs font-bold text-white"
          >
            В игру
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* 4 Crisp Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Разделы родительской панели">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'progress'}
          data-testid="parent-tab-progress"
          onClick={() => {
            audioEngine.playSfx('tap');
            setTab('progress');
          }}
          className={`game-btn flex min-w-0 items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-extrabold whitespace-nowrap ${
            tab === 'progress' ? 'bg-indigo-500 text-white shadow' : 'bg-[#1a1740] text-indigo-200'
          }`}
        >
          <BarChart3 className="w-4 h-4 shrink-0" />
          <span className="truncate">Успехи</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'daily'}
          data-testid="parent-tab-daily"
          onClick={() => {
            audioEngine.playSfx('tap');
            setTab('daily');
          }}
          className={`game-btn flex min-w-0 items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-extrabold whitespace-nowrap ${
            tab === 'daily' ? 'bg-indigo-500 text-white shadow' : 'bg-[#1a1740] text-indigo-200'
          }`}
        >
          <Target className="w-4 h-4 shrink-0" />
          <span className="truncate">Дела и Время</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'tasks'}
          data-testid="parent-tab-tasks"
          onClick={() => {
            audioEngine.playSfx('tap');
            setTab('tasks');
          }}
          className={`game-btn flex min-w-0 items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-extrabold whitespace-nowrap ${
            tab === 'tasks' ? 'bg-indigo-500 text-white shadow' : 'bg-[#1a1740] text-indigo-200'
          }`}
        >
          <Wrench className="w-4 h-4 shrink-0" />
          <span className="truncate">Задания</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'system'}
          data-testid="parent-tab-system"
          onClick={() => {
            audioEngine.playSfx('tap');
            setTab('system');
          }}
          className={`game-btn flex min-w-0 items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-extrabold whitespace-nowrap ${
            tab === 'system' ? 'bg-indigo-500 text-white shadow' : 'bg-[#1a1740] text-indigo-200'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span className="truncate">Система</span>
        </button>
      </div>

      {/* TAB 1: Успехи (Weekly Summary + Heatmap + WT + FL Stats) */}
      {tab === 'progress' && (
        <div className="space-y-4">
          {/* Weekly Summary Card: Неделя Арины */}
          {(() => {
            const todayKey = getLocalDateKey();
            const weekly = getWeeklySummary(state.weeklyLog, todayKey);
            const tricky = getTopTrickyFacts(state.srsFacts, state.factStats, 3);
            return (
              <div
                data-testid="parent-weekly-summary-card"
                className="rounded-3xl border border-emerald-300/35 bg-gradient-to-br from-[#12333f] via-[#1a1a47] to-[#231845] p-4 space-y-3 shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-black text-white">
                    📊 Неделя Арины
                  </h2>
                  <span className="text-[11px] font-black text-emerald-200 tabular-nums">
                    Активных дней: {weekly.activeDays}/7
                  </span>
                </div>

                {/* 7-day activity dots */}
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {weekly.days.map((d) => (
                    <div
                      key={d.dateKey}
                      title={`${d.label}: ${d.totalSolved} зад.`}
                      className="flex flex-col items-center gap-1 rounded-xl bg-black/20 py-1.5"
                    >
                      <span
                        className={`h-3 w-3 rounded-full transition ${
                          d.active
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]'
                            : 'bg-white/20 border border-white/20'
                        }`}
                      />
                      <span className="text-[10px] font-bold text-indigo-200">{d.label}</span>
                    </div>
                  ))}
                </div>

                {/* Solved totals + average accuracy */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="rounded-2xl bg-black/25 p-2">
                    <div className="text-[10px] font-bold text-indigo-200">Примеры</div>
                    <div className="font-mono-nums text-base font-black text-amber-200">
                      {weekly.mathSolved}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-2">
                    <div className="text-[10px] font-bold text-indigo-200">Слова</div>
                    <div className="font-mono-nums text-base font-black text-violet-200">
                      {weekly.wordSolved}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-2">
                    <div className="text-[10px] font-bold text-indigo-200">Внимание</div>
                    <div className="font-mono-nums text-base font-black text-sky-200">
                      {weekly.focusSolved}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-2">
                    <div className="text-[10px] font-bold text-indigo-200">Точность</div>
                    <div className="font-mono-nums text-base font-black text-emerald-300">
                      {weekly.avgAccuracyPct !== null ? `${weekly.avgAccuracyPct}%` : '—'}
                    </div>
                  </div>
                </div>

                {/* Top-3 tricky examples + one-tap trainer */}
                <div className="rounded-2xl border border-amber-300/25 bg-black/25 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-amber-200">
                      ТОП-3 самых коварных примера:
                    </span>
                    {tricky.length > 0 && onTrainTrickyFacts && (
                      <button
                        type="button"
                        data-testid="parent-train-tricky-btn"
                        onClick={() => {
                          audioEngine.playSfx('portal');
                          onTrainTrickyFacts(tricky.map((t) => t.key));
                        }}
                        className="game-btn inline-flex items-center gap-1 rounded-xl bg-emerald-400 px-3 py-1.5 text-[11px] font-black text-slate-950 hover:bg-emerald-300"
                      >
                        🎯 Потренировать эти 3!
                      </button>
                    )}
                  </div>
                  {tricky.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {tricky.map((item) => (
                        <div
                          key={item.key}
                          className="rounded-xl border border-rose-300/35 bg-rose-500/15 px-2.5 py-1 text-xs font-black text-rose-100 tabular-nums"
                        >
                          {item.label}
                          <span className="ml-1.5 text-[10px] font-bold text-rose-200/85">
                            ошибок: {item.wrongCount}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] font-semibold text-indigo-200/85">
                      Пока сложных примеров нет — как только Арина ошибётся, они появятся здесь для мягкого повторения!
                    </p>
                  )}
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {(
              [
                ['+', 'Сложение'],
                ['-', 'Вычитание'],
                ['×', 'Умножение'],
                ['÷', 'Деление'],
                ['attention', 'Внимательность'],
                ['order-ops', 'Порядок'],
              ] as Array<[MathOperation | 'attention' | 'order-ops', string]>
            ).map(([key, label]) => {
              const st = state.opStats[key] || {attempts: 0, correct: 0};
              const pct = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : null;
              return (
                <div
                  key={key}
                  data-testid={`parent-opstat-${key}`}
                  className="rounded-2xl border border-indigo-400/20 bg-[#1a1740] p-3 text-center"
                >
                  <div className="text-[11px] font-bold text-indigo-300">{label}</div>
                  <div className="mt-1 font-mono-nums text-xl font-black text-white">
                    {pct !== null ? `${pct}%` : '—'}
                  </div>
                  <div className="text-[11px] text-indigo-200/75 tabular-nums">
                    {st.correct}/{st.attempts} верно
                  </div>
                </div>
              );
            })}
          </div>

          {/* Multiplication Heatmap 2..9 */}
          <div className="rounded-3xl border border-indigo-400/20 bg-[#1a1740] p-4 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-sm font-black text-white">
                Тепловая карта умножения (2×2 .. 9×9)
              </h2>
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-indigo-200">
                <span>🟩 ≥80%</span>
                <span>🟨 50–79%</span>
                <span>🟥 &lt;50%</span>
                <span className="text-emerald-300 font-bold">✓ Побеждён</span>
              </div>
            </div>

            <div className="min-w-[320px] grid grid-cols-9 gap-1 text-center font-mono-nums text-xs">
              <div className="p-1.5 font-black text-indigo-400">×</div>
              {[2, 3, 4, 5, 6, 7, 8, 9].map((col) => (
                <div key={`h_${col}`} className="p-1.5 font-black text-indigo-200">
                  {col}
                </div>
              ))}

              {[2, 3, 4, 5, 6, 7, 8, 9].map((row) => (
                <React.Fragment key={`r_${row}`}>
                  <div className="p-1.5 font-black text-indigo-200">{row}</div>
                  {[2, 3, 4, 5, 6, 7, 8, 9].map((col) => {
                    const s1 = state.factStats[`${row}x${col}`];
                    const s2 = row !== col ? state.factStats[`${col}x${row}`] : undefined;
                    const attempts = (s1?.attempts || 0) + (s2?.attempts || 0);
                    const correct = (s1?.correct || 0) + (s2?.correct || 0);
                    const pct = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
                    const mastered = isFactMasteredSrs(state.srsFacts, row, col);

                    let cellClass = 'bg-indigo-950/80 text-indigo-300/60';
                    if (pct !== null) {
                      if (pct >= 80) cellClass = 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/40';
                      else if (pct >= 50) cellClass = 'bg-amber-500/30 text-amber-200 border border-amber-400/40';
                      else cellClass = 'bg-rose-500/35 text-rose-200 border border-rose-400/40';
                    }
                    return (
                      <div
                        key={`${row}_${col}`}
                        title={`${row} × ${col}: ${attempts > 0 ? `${correct}/${attempts} (${pct}%)` : 'ещё не решалось'}${mastered ? ' · Побеждён!' : ''}`}
                        className={`relative rounded-lg py-1.5 text-[11px] font-bold ${cellClass}`}
                      >
                        <span>{pct !== null ? `${pct}%` : '·'}</span>
                        {mastered && (
                          <span
                            aria-label="Побеждён"
                            className="absolute -top-0.5 right-0.5 text-[9px] font-black text-emerald-300 leading-none"
                          >
                            ✓
                          </span>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Word Tower Stats Card */}
          {(() => {
            const wt = normalizeWordTowerState(state.wordTower);
            const wtAcc = getWordTowerAccuracy(wt);
            const {strongest, tricky} = getTopicBreakdown(wt);
            return (
              <div
                data-testid="parent-wt-stats"
                className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-[#2d1a46] to-[#1a1740] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-black text-amber-200">
                    🦉 Башня Слов (русский язык)
                  </h2>
                  <span className="text-[11px] font-bold text-violet-200 tabular-nums">
                    Этаж {wt.floor} · Построено: {wt.highestFloor}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-black/25 p-2.5">
                    <div className="text-[10.5px] text-violet-200">Точность</div>
                    <div className="font-mono-nums text-lg font-black text-white">
                      {wtAcc !== null ? `${wtAcc}%` : '—'}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-2.5">
                    <div className="text-[10.5px] text-violet-200">Слов</div>
                    <div className="font-mono-nums text-lg font-black text-amber-200">
                      {wt.completedWordsCount}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-2.5">
                    <div className="text-[10.5px] text-violet-200">Серия</div>
                    <div className="font-mono-nums text-lg font-black text-emerald-300">
                      {wt.bestCombo}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/20 px-3 py-2">
                    <div className="font-black text-emerald-200 mb-0.5">Любимые темы</div>
                    <div className="text-indigo-100/90">
                      {strongest.length > 0
                        ? strongest.map((t) => `${t.topic} (${t.pct}%)`).join(', ')
                        : 'Пока собирается статистика'}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-amber-500/10 border border-amber-400/20 px-3 py-2">
                    <div className="font-black text-amber-200 mb-0.5">Стоит потренировать</div>
                    <div className="text-indigo-100/90">
                      {tricky.length > 0
                        ? tricky.map((t) => `${t.topic} (${t.pct}%)`).join(', ')
                        : 'Пока нет сложных орфограмм'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Focus Labyrinth Stats Card */}
          {(() => {
            const todayKey = getLocalDateKey();
            const fl = normalizeFocusLabyrinthState(state.focusLabyrinth, todayKey);
            const breakdown = getFocusRuleAccuracyBreakdown(fl);
            return (
              <div
                data-testid="parent-fl-stats"
                className="rounded-3xl border border-sky-300/30 bg-gradient-to-br from-[#0e2a4a] to-[#1a1740] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-black text-sky-200">
                    🌊 Парк Приключений (Аква-Трасса и Парк)
                  </h2>
                  <span className="text-[11px] font-bold text-cyan-200 tabular-nums">
                    Этап {fl.stage} · Заездов: {fl.totalRunsCompleted}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {breakdown.map((entry) => (
                    <div
                      key={entry.kind}
                      className="rounded-2xl bg-black/25 border border-white/10 p-2.5 text-center"
                    >
                      <div className="text-[10.5px] font-bold text-sky-100 truncate">
                        {entry.icon} {entry.kind === 'stroop' ? 'Цвет букв (Струп)' : entry.shortLabel}
                      </div>
                      <div className="font-mono-nums text-base font-black text-white mt-0.5">
                        {entry.pct !== null ? `${entry.pct}%` : '—'}
                      </div>
                      <div className="text-[10px] text-indigo-200/75 tabular-nums">
                        {entry.correct}/{entry.attempts} верно
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

        </div>
      )}

      {/* TAB 2: Дела и Время (Parent Lock + Daily Limit + Strength Summary + Sleep Schedule) */}
      {tab === 'daily' && (
        <div className="space-y-4">
          <ParentLockControlCard
            state={state}
            onUpdateState={onUpdateState}
            onStatus={showStatus}
          />
          {/* Daily Screen Time Limit Card */}
          {(() => {
            const todayKey = getLocalDateKey();
            const limitStatus = getDailyLimitStatus(state, todayKey);
            return (
              <div
                data-testid="parent-daily-limit-card"
                className="rounded-3xl border border-emerald-300/30 bg-gradient-to-br from-[#0d3330] to-[#1a1740] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-sm font-black text-emerald-200">
                      ⏳ Дневной лимит игрового времени
                    </h2>
                    <div className="text-[11px] font-bold text-indigo-100/85 tabular-nums mt-0.5">
                      Использовано: {formatMinutesRu(limitStatus.usedSeconds)} / {limitStatus.totalMinutes} мин
                      {limitStatus.bonusMinutes > 0 ? ` (включая +${limitStatus.bonusMinutes} мин)` : ''}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    data-testid="parent-daily-limit-toggle"
                    checked={limitStatus.enabled}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      audioEngine.playSfx('tap');
                      onUpdateState((prev) => ({...prev, dailyLimitEnabled: checked}));
                      showStatus(
                        checked
                          ? 'Дневной лимит времени включён.'
                          : 'Дневной лимит времени временно отключён.'
                      );
                    }}
                    className="h-5 w-5 shrink-0 accent-emerald-400 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {DAILY_LIMIT_OPTIONS.map((mins) => {
                    const active = limitStatus.baseMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('tap');
                          onUpdateState((prev) => ({...prev, dailyLimitMinutes: mins}));
                          showStatus(`Базовый лимит: ${mins} мин в день.`);
                        }}
                        className={`game-btn rounded-xl py-2 text-xs font-black transition ${
                          active
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-indigo-950/80 text-indigo-100 border border-white/10'
                        }`}
                      >
                        {mins} м
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="parent-add-15-min"
                    onClick={() => {
                      audioEngine.playSfx('diamond');
                      onUpdateState((prev) => ({
                        ...prev,
                        dailyUsage: addDailyBonusMinutes(prev.dailyUsage, 15, getLocalDateKey()),
                      }));
                      showStatus('Добавлено +15 минут на сегодня!');
                    }}
                    className="game-btn min-w-0 rounded-2xl bg-emerald-400 px-2.5 py-2.5 text-xs font-black text-slate-950 leading-tight"
                  >
                    +15 мин на сегодня
                  </button>
                  <button
                    type="button"
                    data-testid="parent-add-30-min"
                    onClick={() => {
                      audioEngine.playSfx('diamond');
                      onUpdateState((prev) => ({
                        ...prev,
                        dailyUsage: addDailyBonusMinutes(prev.dailyUsage, 30, getLocalDateKey()),
                      }));
                      showStatus('Добавлено +30 минут на сегодня!');
                    }}
                    className="game-btn min-w-0 rounded-2xl bg-amber-400 px-2.5 py-2.5 text-xs font-black text-slate-950 leading-tight"
                  >
                    +30 мин на сегодня
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Single-Quest Living Quest Card: Guitar only */}
          {(() => {
            const guitarCount = Math.max(0, Math.floor(state.realLifeQuests?.guitarCount ?? 0));
            const milestoneProgress = Math.min(5, guitarCount);
            const milestoneDone = guitarCount >= 5;
            return (
              <div
                data-testid="parent-live-quests-card"
                className="rounded-3xl border border-amber-300/35 bg-gradient-to-br from-[#2d1e47] via-[#1f1842] to-[#1a1740] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-black text-amber-200">
                    Живые квесты
                  </h2>
                  <span className="text-[11px] font-extrabold text-amber-100 tabular-nums">
                    +60 💎, +3 🪵
                  </span>
                </div>

                <div className="rounded-2xl border border-white/10 bg-indigo-950/70 p-3 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white">
                        🎸 Гитара (10–15 мин)
                      </div>
                      <div className="mt-0.5 text-[11px] font-bold text-indigo-200/90 tabular-nums">
                        {milestoneProgress}/5 → Звёздная Гитара Барда
                        {milestoneDone && guitarCount > 5 ? ` · всего занятий: ${guitarCount}` : ''}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-xl px-2 py-1 text-[10.5px] font-black tabular-nums ${
                        milestoneDone
                          ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                          : 'bg-amber-400/20 text-amber-200 border border-amber-300/35'
                      }`}
                    >
                      {milestoneDone ? 'Открыто ✓' : `${milestoneProgress}/5`}
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/90">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300"
                      style={{width: `${Math.min(100, (milestoneProgress / 5) * 100)}%`}}
                    />
                  </div>

                  <button
                    type="button"
                    data-testid="parent-guitar-quest-btn"
                    onClick={() => {
                      const nextCount = guitarCount + 1;
                      audioEngine.playSfx(nextCount === 5 ? 'victory' : 'diamond');
                      onUpdateState((prev) => {
                        const updatedGuitarCount =
                          Math.max(0, Math.floor(prev.realLifeQuests?.guitarCount ?? 0)) + 1;
                        const nextOwned =
                          updatedGuitarCount >= 5
                            ? Array.from(new Set([...prev.ownedItems, 'weapon_bard_guitar']))
                            : prev.ownedItems;
                        return {
                          ...prev,
                          diamonds: prev.diamonds + 60,
                          wood: prev.wood + 3,
                          ownedItems: nextOwned,
                          realLifeQuests: {
                            ...(prev.realLifeQuests || {}),
                            guitarCount: updatedGuitarCount,
                          },
                        };
                      });
                      showStatus(
                        nextCount === 5
                          ? '🎸 5/5! Звёздная Гитара Барда открыта! (+60 💎, +3 🪵)'
                          : `Занятие на гитаре засчитано (${Math.min(5, nextCount)}/5): +60 💎, +3 🪵!`
                      );
                    }}
                    className="game-btn w-full rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-2.5 text-xs font-black text-slate-950 shadow hover:brightness-105"
                  >
                    Засчитать занятие 🎸 (+60 💎, +3 🪵)
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Compact Today's Strength Card */}
          {(() => {
            const todayUsage = normalizeDailyUsage(state.dailyUsage, getLocalDateKey());
            return (
              <div
                data-testid="parent-today-strength-card"
                className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-[#231d47] to-[#1a1740] p-4 space-y-2.5"
              >
                <div className="text-sm font-black text-amber-200">
                  ✨ Сегодня Арина стала сильнее на:
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-indigo-950/75 border border-white/10 p-2.5">
                    <div className="text-[10.5px] font-bold text-indigo-200">Дрова</div>
                    <div className="font-mono-nums text-base font-black text-orange-300">
                      +{todayUsage.todayEarnedWood} 🪵
                    </div>
                  </div>
                  <div className="rounded-2xl bg-indigo-950/75 border border-white/10 p-2.5">
                    <div className="text-[10.5px] font-bold text-indigo-200">Задачки</div>
                    <div className="font-mono-nums text-base font-black text-emerald-300">
                      +{todayUsage.todayProblemsSolved}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-indigo-950/75 border border-white/10 p-2.5">
                    <div className="text-[10.5px] font-bold text-indigo-200">Парк</div>
                    <div className="font-mono-nums text-base font-black text-sky-300">
                      {todayUsage.focusRunsToday}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-indigo-300/20 bg-indigo-950/60 px-3 py-2 text-[11px] font-bold text-indigo-100/90">
                  🌙 Сонный Костёр: с 20:00 до 07:30 лагерь мягко переходит в вечерний уютный ритм и напоминает Арине отдохнуть.
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 4: Система — Theme, Birthday, Audio, Password */}
      {tab === 'system' && (
        <div className="space-y-4">
          {/* Seasonal Forest Theme Card */}
          {(() => {
            const setting = normalizeSeasonalThemeSetting(state.seasonalTheme);
            const activeTheme = resolveSeasonalTheme(setting);
            return (
              <div
                data-testid="parent-seasonal-theme-card"
                className="rounded-3xl border border-sky-300/30 bg-gradient-to-br from-[#17284a] to-[#1a1740] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-black text-white">
                    <Palette className="w-4 h-4 text-sky-300" />
                    <span>Оформление леса</span>
                  </div>
                  <span className="text-[11px] font-bold text-sky-200">
                    Сейчас: {activeTheme === 'new_year' ? 'Новогоднее 🎄' : 'Обычное 🌲'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {SEASONAL_THEME_OPTIONS.map((opt) => {
                    const isSelected = setting === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`parent-theme-${opt.id}-btn`}
                        onClick={() => {
                          audioEngine.playSfx('tap');
                          onUpdateState((prev) => ({
                            ...prev,
                            seasonalTheme: opt.id,
                          }));
                          showStatus(`Оформление леса: ${opt.label}.`);
                        }}
                        className={`game-btn min-w-0 rounded-xl px-1.5 py-2.5 text-[11px] font-black transition leading-tight ${
                          isSelected
                            ? 'bg-sky-400 text-slate-950'
                            : 'bg-indigo-950/80 text-indigo-100 border border-white/10'
                        }`}
                      >
                        <span className="block text-sm leading-none mb-0.5">{opt.emoji}</span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-indigo-200/80 leading-relaxed">
                  В режиме «Авто по дате» новогодний снег, гирлянда и ёлочка включаются с 20 декабря по 10 января, а с 11 января автоматически возвращается обычный лес.
                </p>
              </div>
            );
          })()}

          {/* Local Birthday Secret Card */}
          {(() => {
            const [bMonth = '', bDay = ''] = (state.birthdayDate ?? '').split('-');
            const selectedMonthMeta = MONTHS_RU.find((m) => m.value === bMonth);
            const maxDays = selectedMonthMeta?.days ?? 31;
            const updateBirthday = (mm: string, dd: string) => {
              if (!mm || !dd) {
                onUpdateState((prev) => ({...prev, birthdayDate: undefined}));
                showStatus('День рождения очищен.');
                return;
              }
              const clampedDay = String(Math.min(Number(dd), MONTHS_RU.find((m) => m.value === mm)?.days ?? 31)).padStart(2, '0');
              const value = `${mm}-${clampedDay}`;
              onUpdateState((prev) => ({...prev, birthdayDate: value}));
              showStatus(`Сохранено: День рождения — ${formatBirthdayRu(value)} 🎂`);
            };
            return (
              <div
                data-testid="parent-birthday-card"
                className="rounded-3xl border border-pink-300/30 bg-gradient-to-br from-[#2d1c48] to-[#1a1740] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-black text-white">
                    <span>🎂</span>
                    <span>Секретный «День Рождения»</span>
                  </div>
                  <span className="text-[11px] font-bold text-pink-200">
                    {formatBirthdayRu(state.birthdayDate)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <select
                    data-testid="parent-birthday-month"
                    value={bMonth}
                    onChange={(e) => {
                      const nextM = e.target.value;
                      if (!nextM) {
                        updateBirthday('', '');
                      } else {
                        updateBirthday(nextM, bDay || '01');
                      }
                    }}
                    className="rounded-xl border border-white/15 bg-indigo-950/90 px-2.5 py-2 font-bold text-white"
                  >
                    <option value="">Месяц…</option>
                    {MONTHS_RU.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    data-testid="parent-birthday-day"
                    value={bDay}
                    disabled={!bMonth}
                    onChange={(e) => updateBirthday(bMonth, e.target.value)}
                    className="rounded-xl border border-white/15 bg-indigo-950/90 px-2.5 py-2 font-bold text-white disabled:opacity-45"
                  >
                    <option value="">День…</option>
                    {Array.from({length: maxDays}, (_, idx) => {
                      const dVal = String(idx + 1).padStart(2, '0');
                      return (
                        <option key={dVal} value={dVal}>
                          {idx + 1}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <p className="text-[11px] text-indigo-200/80 leading-relaxed">
                  Хранится только локально на устройстве и в резервной копии `.json`. В этот день в Лагере появится торт со свечами (+100 💎 и +5 🪵 раз в год!).
                </p>
              </div>
            );
          })()}

          {/* Audio Settings */}
          <div className="rounded-3xl border border-indigo-400/20 bg-[#1a1740] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-black text-white">
              <Volume2 className="w-4 h-4 text-amber-300" />
              Настройки музыки и звуков
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center justify-between gap-3 rounded-2xl bg-indigo-950/70 p-3">
                <span className="font-bold text-indigo-100">Громкость музыки</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={state.audio.musicVolume}
                  onChange={(e) => {
                    const vol = Number(e.target.value);
                    onUpdateState((prev) => {
                      const nextAudio = {...prev.audio, musicVolume: vol};
                      audioEngine.updateSettings(nextAudio);
                      return {...prev, audio: nextAudio};
                    });
                  }}
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-2xl bg-indigo-950/70 p-3">
                <span className="font-bold text-indigo-100">Громкость эффектов</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={state.audio.sfxVolume}
                  onChange={(e) => {
                    const vol = Number(e.target.value);
                    onUpdateState((prev) => {
                      const nextAudio = {...prev.audio, sfxVolume: vol};
                      audioEngine.updateSettings(nextAudio);
                      return {...prev, audio: nextAudio};
                    });
                  }}
                />
              </label>
            </div>
          </div>

          {/* Parent Password & Hint Card */}
          <form
            data-testid="parent-password-settings-card"
            onSubmit={handleSaveNewPassword}
            className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-[#231a49] to-[#171338] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-black text-amber-200">
                🔐 Пароль и подсказка
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="parent-new-password"
                  className="block text-[11px] font-bold text-indigo-200 mb-1"
                >
                  Новый пароль
                </label>
                <div className="relative flex items-center">
                  <input
                    id="parent-new-password"
                    data-testid="parent-new-password-input"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPasswordInput}
                    onChange={(e) => {
                      setNewPasswordInput(e.target.value);
                      setPasswordFormError(null);
                      setPasswordSavedNotice(false);
                    }}
                    placeholder="Минимум 4 символа"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-indigo-400/30 bg-[#110e2c] pl-3 pr-9 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <button
                    type="button"
                    aria-label={showNewPassword ? 'Скрыть новый пароль' : 'Показать новый пароль'}
                    onClick={() => setShowNewPassword((v) => !v)}
                    className="game-btn absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-lg text-indigo-300 hover:text-white"
                  >
                    {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="parent-confirm-password"
                  className="block text-[11px] font-bold text-indigo-200 mb-1"
                >
                  Повторите новый пароль
                </label>
                <input
                  id="parent-confirm-password"
                  data-testid="parent-confirm-password-input"
                  type={showNewPassword ? 'text' : 'password'}
                  value={confirmPasswordInput}
                  onChange={(e) => {
                    setConfirmPasswordInput(e.target.value);
                    setPasswordFormError(null);
                    setPasswordSavedNotice(false);
                  }}
                  placeholder="Повторите пароль"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-indigo-400/30 bg-[#110e2c] px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-300"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="parent-hint-input"
                className="block text-[11px] font-bold text-indigo-200 mb-1"
              >
                Подсказка к паролю
              </label>
              <input
                id="parent-hint-input"
                data-testid="parent-hint-input"
                type="text"
                value={hintInput}
                onChange={(e) => {
                  setHintInput(e.target.value);
                  setPasswordFormError(null);
                  setPasswordSavedNotice(false);
                }}
                placeholder="Например: любимая шутка семьи (можно оставить пустым)"
                className="w-full rounded-xl border border-indigo-400/30 bg-[#110e2c] px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            {passwordFormError && (
              <div
                data-testid="parent-password-form-error"
                className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200"
              >
                {passwordFormError}
              </div>
            )}

            {passwordSavedNotice && (
              <div
                data-testid="parent-password-saved-notice"
                className="flex items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/18 px-3 py-2 text-xs font-black text-emerald-200"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Пароль и подсказка обновлены!</span>
              </div>
            )}

            <button
              type="submit"
              data-testid="parent-save-password-btn"
              className="game-btn w-full sm:w-auto rounded-2xl bg-emerald-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-300 shadow"
            >
              Сохранить новый пароль
            </button>

            <p className="text-[11px] text-indigo-200/80 leading-relaxed">
              Если новый пароль только из цифр, на входе откроется удобная цифровая клавиатура. Не забудь сделать резервную копию!
            </p>
          </form>

        </div>
      )}

      {/* TAB 3: Задания — Unlocks, New Year Gift Preview, Content Packs */}
      {tab === 'tasks' && (
        <div className="space-y-4">
          {/* Unlock toggles */}
          <div className="rounded-3xl border border-indigo-400/20 bg-[#1a1740] p-4 space-y-3">
            <div className="text-sm font-black text-white">
              Доступ к локациям и играм
            </div>
            <label className="flex items-center justify-between gap-3 rounded-2xl border border-pink-400/30 bg-indigo-950/70 px-3.5 py-2.5 cursor-pointer">
              <div className="min-w-0">
                <div className="text-xs font-black text-white">
                  Открыть все локации / Мастерскую сразу
                </div>
                <div className="text-[11px] text-indigo-200/85">
                  Открывает Башню Слов, Парк Приключений и Творческую Мастерскую (раскраски и гитару) без ожидания 5-го дня.
                </div>
              </div>
              <input
                type="checkbox"
                data-testid="parent-unlock-all-locations-toggle"
                checked={Boolean(state.unlockAllLocations)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  audioEngine.playSfx('tap');
                  onUpdateState((prev) => ({
                    ...prev,
                    unlockAllLocations: checked,
                  }));
                  showStatus(
                    checked
                      ? 'Все локации и Творческая Мастерская открыты!'
                      : 'Восстановлено открытие локаций по шагам и на День 5.'
                  );
                }}
                className="h-5 w-5 shrink-0 accent-pink-400 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-indigo-950/70 px-3.5 py-2.5 cursor-pointer">
              <div className="min-w-0">
                <div className="text-xs font-black text-white">
                  Открыть все тропы сразу
                </div>
                <div className="text-[11px] text-indigo-200/85">
                  Снимает замки с режимов в Кристальных Шахтах (во вкладке «Свой заход» они доступны всегда).
                </div>
              </div>
              <input
                type="checkbox"
                data-testid="parent-unlock-all-modes-toggle"
                checked={Boolean(state.unlockAllModes)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  audioEngine.playSfx('tap');
                  onUpdateState((prev) => ({
                    ...prev,
                    unlockAllModes: checked,
                  }));
                  showStatus(
                    checked
                      ? 'Все тропы в Кристальных Шахтах открыты!'
                      : 'Включено постепенное открытие троп по победам и ночам.'
                  );
                }}
                className="h-5 w-5 shrink-0 accent-emerald-400 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300/25 bg-indigo-950/70 px-3.5 py-2.5 cursor-pointer">
              <div className="min-w-0">
                <div className="text-xs font-black text-white">
                  Открыть все механики Башни Слов
                </div>
                <div className="text-[11px] text-indigo-200/85">
                  Сразу открывает все 5 игр русского языка (Сыщик Ошибок, Собери Слово, Пары-Магниты, Ударение).
                </div>
              </div>
              <input
                type="checkbox"
                data-testid="parent-unlock-all-wt-toggle"
                checked={Boolean(state.wordTower?.unlockAllMechanics)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  audioEngine.playSfx('tap');
                  onUpdateState((prev) => ({
                    ...prev,
                    wordTower: {
                      ...normalizeWordTowerState(prev.wordTower),
                      unlockAllMechanics: checked,
                    },
                  }));
                  showStatus(
                    checked
                      ? 'Все 5 механик в Башне Слов открыты!'
                      : 'Включено постепенное открытие механик по этажам.'
                  );
                }}
                className="h-5 w-5 shrink-0 accent-amber-400 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-2xl border border-sky-300/25 bg-indigo-950/70 px-3.5 py-2.5 cursor-pointer">
              <div className="min-w-0">
                <div className="text-xs font-black text-white">
                  Открыть все правила Парка Приключений
                </div>
                <div className="text-[11px] text-indigo-200/85">
                  Сразу открывает все 6 правил: Цвет/Форма, Цвет букв (Струп), Числа, Слова, Память и Два правила.
                </div>
              </div>
              <input
                type="checkbox"
                data-testid="parent-unlock-all-fl-toggle"
                checked={Boolean(state.focusLabyrinth?.unlockAllRules)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  audioEngine.playSfx('tap');
                  onUpdateState((prev) => ({
                    ...prev,
                    focusLabyrinth: {
                      ...normalizeFocusLabyrinthState(prev.focusLabyrinth, getLocalDateKey()),
                      unlockAllRules: checked,
                    },
                  }));
                  showStatus(
                    checked
                      ? 'Все 6 правил в Парке Приключений открыты!'
                      : 'Включено постепенное открытие правил по этапам.'
                  );
                }}
                className="h-5 w-5 shrink-0 accent-sky-400 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-2xl border border-rose-300/25 bg-indigo-950/70 px-3.5 py-2.5 cursor-pointer">
              <div className="min-w-0">
                <div className="text-xs font-black text-white">
                  Особые способности боссов
                </div>
                <div className="text-[11px] text-indigo-200/85">
                  Мягкие с Ночи 25, сложные с Ночи 40
                </div>
              </div>
              <input
                type="checkbox"
                data-testid="parent-boss-powers-toggle"
                checked={state.bossPowersEnabled ?? true}
                onChange={(e) => {
                  const checked = e.target.checked;
                  audioEngine.playSfx('tap');
                  onUpdateState((prev) => ({
                    ...prev,
                    bossPowersEnabled: checked,
                  }));
                  showStatus(
                    checked
                      ? 'Способности боссов включены (мягкие с Ночи 25, сложные с Ночи 40).'
                      : 'Способности боссов временно отключены.'
                  );
                }}
                className="h-5 w-5 shrink-0 accent-rose-400 cursor-pointer"
              />
            </label>
            {onPreviewNewYearGift && (
              <button
                type="button"
                data-testid="parent-preview-ny-gift-btn"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  onPreviewNewYearGift();
                }}
                className="game-btn inline-flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300/45 bg-amber-400/15 px-3.5 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 w-full sm:w-auto"
              >
                <Gift className="w-4 h-4" />
                <span>Предпросмотр Новогоднего подарка</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 4 continued: Story Replay, Tour Replay & Safe Reset */}
      {tab === 'system' && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-indigo-400/20 bg-[#1a1740] p-4 space-y-3">
            <div className="text-sm font-black text-white">
              Обучение и управление прогрессом
            </div>
            <div className="flex flex-wrap gap-2">
              {onOpenStory && (
                <button
                  type="button"
                  data-testid="parent-story-btn"
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    onOpenStory();
                  }}
                  className="game-btn inline-flex items-center gap-1.5 rounded-2xl bg-indigo-900 px-3.5 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-indigo-800"
                >
                  <BookOpen className="w-4 h-4" />
                  История игры
                </button>
              )}
              {onReplayTour && (
                <button
                  type="button"
                  data-testid="parent-replay-tour-btn"
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    onReplayTour();
                  }}
                  className="game-btn inline-flex items-center gap-1.5 rounded-2xl bg-indigo-900 px-3.5 py-2.5 text-xs font-extrabold text-sky-200 hover:bg-indigo-800"
                >
                  <RefreshCw className="w-4 h-4" />
                  Пройти обучение заново (для проверки)
                </button>
              )}
              {onResetGame && (
                <button
                  type="button"
                  data-testid="parent-reset-game-btn"
                  onClick={() => {
                    audioEngine.playSfx('miss');
                    setResetStep(1);
                  }}
                  className="game-btn inline-flex items-center gap-1.5 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-extrabold text-rose-200 hover:bg-rose-500/25 sm:ml-auto"
                >
                  <Trash2 className="w-4 h-4" />
                  Новая игра (сбросить прогресс)
                </button>
              )}
            </div>
            <p className="text-[11px] text-indigo-300/80">
              Кнопка сброса защищена двойным подтверждением — случайно потерять прогресс нельзя.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3 continued: Content Packs */}
      {tab === 'tasks' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreatePack}
            className="rounded-3xl border border-indigo-400/20 bg-[#1a1740] p-4 space-y-3"
          >
            <h2 className="font-display text-base font-black text-white">
              Создать свой набор заданий
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="pack-name" className="block text-xs font-bold text-indigo-200 mb-1">
                  Название набора
                </label>
                <input
                  id="pack-name"
                  type="text"
                  value={packName}
                  onChange={(e) => setPackName(e.target.value)}
                  placeholder="Например: Домашка на пятницу"
                  className="w-full rounded-xl border border-indigo-400/30 bg-[#110e2c] px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <div className="text-xs font-bold text-indigo-200 mb-1">Тип набора</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPackMode('custom-lines')}
                    className={`game-btn rounded-xl py-2 text-xs font-bold ${
                      packMode === 'custom-lines'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-indigo-950 text-indigo-200'
                    }`}
                  >
                    Свои примеры
                  </button>
                  <button
                    type="button"
                    onClick={() => setPackMode('rules')}
                    className={`game-btn rounded-xl py-2 text-xs font-bold ${
                      packMode === 'rules'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-indigo-950 text-indigo-200'
                    }`}
                  >
                    По правилам
                  </button>
                </div>
              </div>
            </div>

            {packMode === 'custom-lines' ? (
              <div>
                <label htmlFor="pack-lines" className="block text-xs font-bold text-indigo-200 mb-1">
                  Примеры или задачи (по одной в строке: <code>пример=ответ</code>)
                </label>
                <textarea
                  id="pack-lines"
                  rows={4}
                  value={packLines}
                  onChange={(e) => setPackLines(e.target.value)}
                  className="w-full rounded-2xl border border-indigo-400/30 bg-[#110e2c] p-3 text-xs font-mono-nums text-white"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {(['+', '-', '×', '÷'] as MathOperation[]).map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() =>
                        setPackOps((prev) =>
                          prev.includes(op) && prev.length > 1
                            ? prev.filter((o) => o !== op)
                            : Array.from(new Set([...prev, op]))
                        )
                      }
                      className={`game-btn rounded-xl px-3 py-1.5 text-sm font-black ${
                        packOps.includes(op)
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-indigo-950 text-indigo-300'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[2, 3, 4, 5, 6, 7, 8, 9].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() =>
                        setPackTables((prev) =>
                          prev.includes(t) && prev.length > 1
                            ? prev.filter((x) => x !== t)
                            : Array.from(new Set([...prev, t]))
                        )
                      }
                      className={`game-btn rounded-xl px-2.5 py-1 text-xs font-black ${
                        packTables.includes(t)
                          ? 'bg-indigo-500 text-white'
                          : 'bg-indigo-950 text-indigo-300'
                      }`}
                    >
                      ×{t}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['classic', 'Классика'],
                      ['missing', 'Пропуск'],
                      ['find-operator', 'Найди знак'],
                      ['true-false', 'Правда / Ложь'],
                      ['logic-life', 'Логика и жизнь'],
                      ['order-ops', 'Порядок действий'],
                    ] as Array<[QuestionFormat, string]>
                  ).map(([fmt, lbl]) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() =>
                        setPackFormats((prev) =>
                          prev.includes(fmt) && prev.length > 1
                            ? prev.filter((f) => f !== fmt)
                            : Array.from(new Set([...prev, fmt]))
                        )
                      }
                      className={`game-btn rounded-xl px-2.5 py-1 text-xs font-bold ${
                        packFormats.includes(fmt)
                          ? 'bg-violet-500 text-white'
                          : 'bg-indigo-950 text-indigo-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="game-btn inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-4 py-2.5 text-xs font-black text-slate-950"
            >
              <Plus className="w-4 h-4" />
              Сохранить набор
            </button>
          </form>

          {/* Existing packs */}
          <div className="space-y-2">
            {state.contentPacks.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-indigo-400/20 bg-[#1a1740] p-3"
              >
                <div>
                  <div className="text-sm font-black text-white">{p.name}</div>
                  <div className="text-xs text-indigo-200">{p.description}</div>
                </div>
                <button
                  type="button"
                  aria-label={`Удалить набор ${p.name}`}
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      contentPacks: prev.contentPacks.filter((x) => x.id !== p.id),
                    }))
                  }
                  className="game-btn rounded-xl p-2 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4 continued: Backup & App Updates */}
      {tab === 'system' && (
        <div className="space-y-4">
          {/* Backup & App Updates */}
          <div
            data-testid="parent-backup-card"
            className="rounded-3xl border border-indigo-400/25 bg-[#1a1740] p-4 space-y-3"
          >
            <div>
              <h2 className="font-display text-sm font-black text-white">
                💾 Резервная копия
              </h2>
              <p className="text-[11px] text-indigo-200/80 mt-0.5 leading-relaxed">
                Сохраните прогресс Арины в файл или перенесите его на другое устройство. Перед восстановлением покажем краткую сводку.
              </p>
            </div>
            <div className="space-y-2.5 rounded-2xl border border-sky-400/25 bg-[#120f2e] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black text-sky-200">
                  ☁️ Облачный бэкап (VPS)
                </div>
                <div
                  data-testid="parent-cloud-backup-status"
                  className="text-[10.5px] font-bold text-indigo-200/85"
                >
                  {cloudKeyInput.trim() && cloudUrlInput.trim()
                    ? `Последний облачный бэкап: ${formatCloudBackupTimeRu(lastCloudSavedAt)}`
                    : 'Введите URL сервера и секретный код'}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="cloud-backup-url" className="block text-[10.5px] font-bold text-indigo-200 mb-1">
                    URL сервера (общий с Push)
                  </label>
                  <input
                    id="cloud-backup-url"
                    data-testid="parent-cloud-url-input"
                    type="url"
                    value={cloudUrlInput}
                    onChange={(e) => handleCloudUrlChange(e.target.value)}
                    placeholder="https://arpush.yume-automate.ru"
                    className="w-full rounded-xl border border-indigo-400/30 bg-[#1a1740] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="cloud-backup-key" className="block text-[10.5px] font-bold text-indigo-200 mb-1">
                    Секретный код облачного бэкапа
                  </label>
                  <div className="relative">
                    <input
                      id="cloud-backup-key"
                      data-testid="parent-cloud-key-input"
                      type={showCloudKey ? 'text' : 'password'}
                      value={cloudKeyInput}
                      onChange={(e) => handleCloudKeyChange(e.target.value)}
                      placeholder="BACKUP_SECRET из .env"
                      autoComplete="off"
                      className="w-full rounded-xl border border-indigo-400/30 bg-[#1a1740] pl-3 pr-9 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      data-testid="parent-cloud-key-toggle"
                      onClick={() => setShowCloudKey((v) => !v)}
                      aria-label={showCloudKey ? 'Скрыть код' : 'Показать код'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-indigo-300 hover:text-white"
                    >
                      {showCloudKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  data-testid="parent-cloud-save-btn"
                  disabled={cloudBusy}
                  onClick={handleManualCloudUpload}
                  className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-sky-300 disabled:opacity-60"
                >
                  <span>{cloudBusy ? 'Сохранение…' : '☁️ Сохранить в облако сейчас'}</span>
                </button>
                <button
                  type="button"
                  data-testid="parent-cloud-restore-btn"
                  disabled={cloudBusy}
                  onClick={handleManualCloudFetch}
                  className="game-btn inline-flex items-center gap-1.5 rounded-xl border border-sky-300/40 bg-sky-950/80 px-3.5 py-2 text-xs font-bold text-sky-100 hover:bg-sky-900 disabled:opacity-60"
                >
                  <span>☁️ Восстановить с сервера</span>
                </button>
                {cloudStatusMsg && (
                  <span
                    data-testid="parent-cloud-inline-msg"
                    className="text-[11px] font-extrabold text-amber-200"
                  >
                    {cloudStatusMsg}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="parent-backup-download-btn"
                onClick={() => {
                  const json = exportPlayerStateJson(state);
                  const blob = new Blob([json], {type: 'application/json'});
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `arina-forest-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  showStatus('Резервная копия сохранена (.json).');
                }}
                className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2.5 text-xs font-black text-slate-950"
              >
                <Download className="w-4 h-4" />
                <span>Скачать сохранение (.json)</span>
              </button>

              <button
                type="button"
                data-testid="parent-backup-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-3.5 py-2.5 text-xs font-bold text-white border border-white/10"
              >
                <Upload className="w-4 h-4" />
                <span>Загрузить сохранение</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const inputEl = e.target;
                  const file = inputEl.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const preview = previewPlayerStateJson(String(reader.result || ''));
                    if (preview) {
                      setPendingCloudSavedAt(null);
                      setPendingImport(preview);
                    } else {
                      showStatus('Файл JSON повреждён или не подходит для игры.');
                    }
                    inputEl.value = '';
                  };
                  reader.readAsText(file);
                }}
              />

              <button
                type="button"
                onClick={handleCheckUpdates}
                className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2.5 text-xs font-black text-slate-950 sm:ml-auto"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Проверить обновления</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4 continued: Push Reminders */}
      {tab === 'system' && (
        <div className="rounded-3xl border border-indigo-400/25 bg-[#1a1740] p-4 space-y-4">
          <div
            className={`rounded-2xl border p-3 text-xs font-bold ${
              standalone
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
            }`}
          >
            {standalone
              ? 'Игра запущена как установленное PWA-приложение — уведомления поддерживаются!'
              : 'Вы сейчас в обычной вкладке браузера. На iPhone сначала добавьте игру на экран «Домой» (Поделиться → На экран «Домой»), затем откройте её с иконки для включения пушей.'}
          </div>

          <div>
            <label htmlFor="push-server-url" className="block text-xs font-bold text-indigo-200 mb-1">
              URL сервера Push-уведомлений (ваш VPS с HTTPS)
            </label>
            <input
              id="push-server-url"
              type="url"
              value={state.push.serverUrl}
              onChange={(e) => updatePush({serverUrl: e.target.value})}
              placeholder="https://push.example.ru"
              className="w-full rounded-xl border border-indigo-400/30 bg-[#110e2c] px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="push-time" className="block text-xs font-bold text-indigo-200 mb-1">
                Время ежедневного напоминания
              </label>
              <input
                id="push-time"
                type="time"
                value={state.push.reminderTime}
                onChange={(e) => updatePush({reminderTime: e.target.value})}
                className="w-full rounded-xl border border-indigo-400/30 bg-[#110e2c] px-3 py-2 text-sm text-white font-mono-nums"
              />
            </div>

            <div>
              <div className="text-xs font-bold text-indigo-200 mb-1">Дни недели</div>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((d) => {
                  const active = state.push.daysOfWeek.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? state.push.daysOfWeek.filter((x) => x !== d.id)
                          : [...state.push.daysOfWeek, d.id];
                        updatePush({daysOfWeek: next});
                      }}
                      className={`game-btn rounded-xl px-2.5 py-2 text-xs font-black ${
                        active ? 'bg-amber-400 text-slate-950' : 'bg-indigo-950 text-indigo-300'
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <div className="text-xs font-bold text-indigo-200">
                Готовые тексты ({DEFAULT_PUSH_MESSAGES.length} обычных + {NEW_YEAR_PUSH_MESSAGES.length} новогодних):
              </div>
              <span className="text-[10.5px] font-bold text-emerald-200/90">
                Меняются каждый день без повторов
              </span>
            </div>
            <div className="max-h-44 overflow-y-auto rounded-2xl border border-indigo-400/20 bg-[#110e2c]/70 p-2 space-y-1.5">
              {DEFAULT_PUSH_MESSAGES.map((msg, idx) => {
                const selected = state.push.customMessage === msg;
                return (
                  <button
                    key={`std-${idx}`}
                    type="button"
                    onClick={() =>
                      updatePush({selectedPresetIndex: idx, customMessage: msg})
                    }
                    className={`game-btn w-full text-left rounded-xl px-2.5 py-2 text-[11px] font-bold leading-snug transition ${
                      selected
                        ? 'bg-indigo-500 text-white border border-indigo-300/60'
                        : 'bg-indigo-950/75 text-indigo-100 border border-white/5 hover:bg-indigo-900/70'
                    }`}
                  >
                    <span className="text-indigo-300 mr-1.5 tabular-nums">{idx + 1}.</span>
                    <span>{msg}</span>
                  </button>
                );
              })}
              <div className="pt-1.5 pb-0.5 px-1 text-[10.5px] font-black text-sky-200">
                🎄 Праздничные (отправляются с 1 по 10 января):
              </div>
              {NEW_YEAR_PUSH_MESSAGES.map((msg, idx) => {
                const selected = state.push.customMessage === msg;
                return (
                  <button
                    key={`ny-${idx}`}
                    type="button"
                    onClick={() => updatePush({customMessage: msg})}
                    className={`game-btn w-full text-left rounded-xl px-2.5 py-2 text-[11px] font-bold leading-snug transition ${
                      selected
                        ? 'bg-sky-500 text-slate-950 border border-sky-200/70'
                        : 'bg-sky-950/60 text-sky-100 border border-sky-300/20 hover:bg-sky-900/60'
                    }`}
                  >
                    {msg}
                  </button>
                );
              })}
            </div>
            <label htmlFor="push-msg" className="block text-[11px] font-bold text-indigo-300/90">
              Свой текст для теста или закрепления (можно отредактировать):
            </label>
            <textarea
              id="push-msg"
              rows={2}
              value={state.push.customMessage}
              onChange={(e) => updatePush({customMessage: e.target.value})}
              className="w-full rounded-xl border border-indigo-400/30 bg-[#110e2c] p-3 text-xs text-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pushBusy}
              onClick={() => handleSubscribePush(false)}
              className="game-btn inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-4 py-2.5 text-xs font-black text-slate-950 disabled:opacity-50"
            >
              <Bell className="w-4 h-4" />
              Подключить пуши
            </button>
            <button
              type="button"
              disabled={pushBusy}
              onClick={() => handleSubscribePush(true)}
              className="game-btn inline-flex items-center gap-1.5 rounded-2xl bg-indigo-800 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
            >
              <RefreshCw className="w-4 h-4" />
              Обновить подписку
            </button>
            <button
              type="button"
              disabled={pushBusy}
              onClick={handleTestPush}
              className="game-btn inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              Тестовый пуш
            </button>
          </div>
        </div>
      )}

      {/* Backup Restore Confirmation Modal */}
      {pendingImport && (
        <div
          data-testid="parent-import-confirm-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Подтверждение восстановления сохранения"
        >
          <div className="w-full max-w-sm rounded-3xl border border-sky-400/45 bg-[#191742] p-5 text-center shadow-2xl space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
              <Upload className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-black text-white">
              Восстановить это сохранение?
            </h3>
            <p className="text-xs font-bold text-indigo-100/90 leading-relaxed">
              {pendingCloudSavedAt
                ? `Найдена облачная копия от ${formatCloudBackupTimeRu(pendingCloudSavedAt)}. Текущий прогресс будет заменён:`
                : 'Текущий прогресс будет заменён данными из файла:'}
            </p>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-2xl bg-indigo-950/90 border border-white/10 p-2.5">
                <div className="text-[10.5px] font-bold text-indigo-300">Ночь</div>
                <div className="font-mono-nums text-lg font-black text-orange-300">
                  Ночь {pendingImport.summary.nightsSurvived}
                </div>
              </div>
              <div className="rounded-2xl bg-indigo-950/90 border border-white/10 p-2.5">
                <div className="text-[10.5px] font-bold text-indigo-300">Алмазы</div>
                <div className="font-mono-nums text-lg font-black text-amber-300">
                  {pendingImport.summary.diamonds} 💎
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10.5px] font-bold text-indigo-100">
              <div className="rounded-xl bg-black/25 px-2 py-1.5">
                🪵 {pendingImport.summary.wood}
              </div>
              <div className="rounded-xl bg-black/25 px-2 py-1.5">
                🦊 {pendingImport.summary.friendsCount}
              </div>
              <div className="rounded-xl bg-black/25 px-2 py-1.5">
                🎨 {pendingImport.summary.artworksCount}
              </div>
              <div className="rounded-xl bg-black/25 px-2 py-1.5">
                👗 {pendingImport.summary.ownedItemsCount}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPendingImport(null);
                  setPendingCloudSavedAt(null);
                }}
                className="game-btn rounded-2xl bg-indigo-900 py-3 text-xs font-extrabold text-white hover:bg-indigo-800"
              >
                Отмена
              </button>
              <button
                type="button"
                data-testid="parent-import-confirm-btn"
                onClick={() => {
                  const chosenBase = pendingImport.state;
                  const savedCfg = loadCloudBackupConfig();
                  const effectiveKey = (cloudKeyInput.trim() || savedCfg.backupKey || chosenBase.cloudBackupKey || '').trim();
                  const effectiveUrl = (cloudUrlInput.trim() || savedCfg.serverUrl || chosenBase.push?.serverUrl || '').trim();
                  const chosen: PlayerState = {
                    ...chosenBase,
                    push: {...chosenBase.push, serverUrl: effectiveUrl || chosenBase.push.serverUrl},
                    cloudBackupKey: effectiveKey || chosenBase.cloudBackupKey,
                    lastCloudBackupAt: pendingCloudSavedAt ?? chosenBase.lastCloudBackupAt,
                  };
                  setPendingImport(null);
                  setPendingCloudSavedAt(null);
                  saveCloudBackupConfig({
                    serverUrl: effectiveUrl,
                    backupKey: effectiveKey,
                    lastBackupAt: chosen.lastCloudBackupAt,
                  });
                  savePlayerState(chosen);
                  onUpdateState(() => chosen);
                  audioEngine.playSfx('victory');
                  showStatus('Прогресс успешно восстановлен из резервной копии!');
                }}
                className="game-btn rounded-2xl bg-emerald-400 py-3 text-xs font-black text-slate-950 hover:bg-emerald-300"
              >
                Восстановить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1 Reset Warning Modal -> Step 2 Parent Password Confirmation */}
      {resetStep === 1 && onResetGame && (
        <div
          data-testid="parent-reset-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Подтверждение сброса игры"
        >
          <div className="w-full max-w-sm rounded-3xl border border-rose-400/50 bg-[#1c1438] p-5 text-center shadow-2xl space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-black text-white">
              Начать новую игру?
            </h3>
            <p className="text-xs font-bold text-indigo-100/90 leading-relaxed">
              {`Сейчас открыто ${state.ownedItems.length} вещей, накоплено ${state.diamonds} 💎 и пройдено Ночей: ${state.nightsSurvived}. При сбросе всё вернётся к 1-й ночи (кроме скачанной резервной копии JSON).`}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setResetStep(0)}
                className="game-btn rounded-2xl bg-indigo-900 py-3 text-xs font-extrabold text-white hover:bg-indigo-800"
              >
                Отмена
              </button>
              <button
                type="button"
                data-testid="parent-reset-step1-btn"
                onClick={() => setResetStep(2)}
                className="game-btn rounded-2xl bg-rose-500 py-3 text-xs font-black text-white hover:bg-rose-400"
              >
                Подтвердить паролем
              </button>
            </div>
          </div>
        </div>
      )}

      {resetStep === 2 && onResetGame && (
        <ParentPasswordModal
          isOpen={true}
          state={state}
          title="Подтверждение сброса"
          subtitle="Введите родительский пароль, чтобы сбросить весь прогресс"
          confirmLabel="Сбросить всё"
          onSuccess={() => {
            setResetStep(0);
            onResetGame();
          }}
          onCancel={() => setResetStep(0)}
        />
      )}
    </div>
  );
};
