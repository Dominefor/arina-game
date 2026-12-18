import React, {useRef, useState} from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Download,
  Lock,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {DEFAULT_PUSH_MESSAGES, exportPlayerStateJson, importPlayerStateJson} from '../../state/storage';
import type {ContentPack, MathOperation, PlayerState, PushSettings, QuestionFormat} from '../../types/game';
import {isRunningStandalone} from '../pwa/PWAInstallBanner';

interface ParentDashboardProps {
  state: PlayerState;
  onUpdateState: (updater: (prev: PlayerState) => PlayerState) => void;
  onBack: () => void;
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

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  state,
  onUpdateState,
  onBack,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  const [tab, setTab] = useState<'stats' | 'packs' | 'push'>('stats');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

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

  const showStatus = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg((cur) => (cur === msg ? null : cur));
    }, 4000);
  };

  // Parent Gate: 16 * 7 = 112 OR hold button 1.5s
  const startHold = () => {
    if (holdTimerRef.current) return;
    const startedAt = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - startedAt) / 1500) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        stopHold();
        setUnlocked(true);
      }
    }, 40);
  };

  const stopHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(0);
  };

  if (!unlocked) {
    return (
      <div className="px-4 py-8 max-w-md mx-auto">
        <div className="rounded-3xl border border-indigo-400/30 bg-[#1a1742] p-6 shadow-2xl space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-black text-white">
            Раздел для родителей
          </h1>
          <p className="text-xs text-indigo-200">
            Решите пример или удерживайте кнопку 1.5 секунды
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (gateInput.trim() === '112') {
                setUnlocked(true);
              } else {
                setGateError(true);
              }
            }}
            className="space-y-2.5"
          >
            <label htmlFor="parent-gate-input" className="block text-sm font-black text-amber-300 font-mono-nums">
              16 × 7 = ?
            </label>
            <input
              id="parent-gate-input"
              type="number"
              inputMode="numeric"
              value={gateInput}
              onChange={(e) => {
                setGateInput(e.target.value);
                setGateError(false);
              }}
              placeholder="Ответ"
              className="w-full rounded-2xl border border-indigo-400/30 bg-[#110e2c] px-4 py-2.5 text-center text-lg font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            {gateError && (
              <div className="text-xs font-bold text-rose-400">
                Неверно, попробуйте ещё раз!
              </div>
            )}
            <button
              type="submit"
              className="game-btn w-full rounded-2xl bg-emerald-400 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-300"
            >
              Войти
            </button>
          </form>

          <div className="pt-2 border-t border-white/10">
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              className="game-btn relative w-full overflow-hidden rounded-2xl border border-indigo-400/30 bg-indigo-950 py-3 text-xs font-bold text-indigo-200"
            >
              <div
                className="absolute inset-y-0 left-0 bg-indigo-500/40 transition-none"
                style={{width: `${holdProgress}%`}}
              />
              <span className="relative z-10">
                {holdProgress > 0 ? `Удерживайте... ${holdProgress}%` : 'Или удерживайте эту кнопку 1.5 сек'}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-indigo-300 hover:text-white underline"
          >
            Вернуться в лагерь
          </button>
        </div>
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
        <button
          type="button"
          onClick={onBack}
          className="game-btn rounded-xl border border-indigo-400/30 bg-indigo-950 px-3.5 py-2 text-xs font-bold text-white"
        >
          Вернуться в игру
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setTab('stats')}
          className={`game-btn flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-extrabold ${
            tab === 'stats' ? 'bg-indigo-500 text-white' : 'bg-[#1a1740] text-indigo-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Статистика
        </button>
        <button
          type="button"
          onClick={() => setTab('packs')}
          className={`game-btn flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-extrabold ${
            tab === 'packs' ? 'bg-indigo-500 text-white' : 'bg-[#1a1740] text-indigo-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Задания
        </button>
        <button
          type="button"
          onClick={() => setTab('push')}
          className={`game-btn flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-extrabold ${
            tab === 'push' ? 'bg-indigo-500 text-white' : 'bg-[#1a1740] text-indigo-200'
          }`}
        >
          <Bell className="w-4 h-4" />
          Пуши
        </button>
      </div>

      {/* TAB 1: Stats & Multiplication Heatmap + Audio */}
      {tab === 'stats' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {(
              [
                ['+', 'Сложение'],
                ['-', 'Вычитание'],
                ['×', 'Умножение'],
                ['÷', 'Деление'],
                ['attention', 'Внимательность'],
              ] as Array<[MathOperation | 'attention', string]>
            ).map(([key, label]) => {
              const st = state.opStats[key] || {attempts: 0, correct: 0};
              const pct = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : null;
              return (
                <div
                  key={key}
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
              <div className="flex items-center gap-3 text-[11px] text-indigo-200">
                <span>🟩 ≥80%</span>
                <span>🟨 50–79%</span>
                <span>🟥 &lt;50%</span>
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

                    let cellClass = 'bg-indigo-950/80 text-indigo-300/60';
                    if (pct !== null) {
                      if (pct >= 80) cellClass = 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/40';
                      else if (pct >= 50) cellClass = 'bg-amber-500/30 text-amber-200 border border-amber-400/40';
                      else cellClass = 'bg-rose-500/35 text-rose-200 border border-rose-400/40';
                    }
                    return (
                      <div
                        key={`${row}_${col}`}
                        title={`${row} × ${col}: ${attempts > 0 ? `${correct}/${attempts} (${pct}%)` : 'ещё не решалось'}`}
                        className={`rounded-lg py-1.5 text-[11px] font-bold ${cellClass}`}
                      >
                        {pct !== null ? `${pct}%` : '·'}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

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
        </div>
      )}

      {/* TAB 2: Content Packs + Backup + Updates */}
      {tab === 'packs' && (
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

          {/* Backup & App Updates */}
          <div className="rounded-3xl border border-indigo-400/20 bg-[#1a1740] p-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const json = exportPlayerStateJson(state);
                const blob = new Blob([json], {type: 'application/json'});
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `arina-forest-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                showStatus('Резервная копия JSON скачана.');
              }}
              className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-3 py-2 text-xs font-bold text-white"
            >
              <Download className="w-4 h-4" />
              Экспорт JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-3 py-2 text-xs font-bold text-white"
            >
              <Upload className="w-4 h-4" />
              Импорт JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const imported = importPlayerStateJson(String(reader.result || ''));
                  if (imported) {
                    onUpdateState(() => imported);
                    showStatus('Прогресс успешно восстановлен из JSON!');
                  } else {
                    showStatus('Файл JSON повреждён или не подходит.');
                  }
                };
                reader.readAsText(file);
              }}
            />

            <button
              type="button"
              onClick={handleCheckUpdates}
              className="game-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 ml-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Проверить обновления
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Push Reminders */}
      {tab === 'push' && (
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

          <div>
            <div className="text-xs font-bold text-indigo-200 mb-1.5">
              Готовые добрые тексты напоминаний:
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {DEFAULT_PUSH_MESSAGES.map((msg, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    updatePush({selectedPresetIndex: idx, customMessage: msg})
                  }
                  className={`game-btn rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                    state.push.customMessage === msg
                      ? 'bg-indigo-500 text-white'
                      : 'bg-indigo-950 text-indigo-200'
                  }`}
                >
                  Вариант {idx + 1}
                </button>
              ))}
            </div>
            <label htmlFor="push-msg" className="sr-only">
              Текст напоминания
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
    </div>
  );
};
