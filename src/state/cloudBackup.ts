import type {PlayerState} from '../types/game';
import {previewPlayerStateJson, type ImportBackupPreview} from './storage';

export const CLOUD_BACKUP_CONFIG_KEY = 'arina_cloud_backup_cfg_v1';
export const AUTO_BACKUP_INTERVAL_MS = 5 * 60 * 1000;

export interface CloudBackupConfig {
  serverUrl: string;
  backupKey: string;
  lastBackupAt?: number;
}

export function loadCloudBackupConfig(): CloudBackupConfig {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {serverUrl: '', backupKey: ''};
  }
  try {
    const raw = window.localStorage.getItem(CLOUD_BACKUP_CONFIG_KEY);
    if (!raw) return {serverUrl: '', backupKey: ''};
    const parsed = JSON.parse(raw) as Partial<CloudBackupConfig>;
    return {
      serverUrl: typeof parsed.serverUrl === 'string' ? parsed.serverUrl.trim() : '',
      backupKey: typeof parsed.backupKey === 'string' ? parsed.backupKey : '',
      lastBackupAt:
        typeof parsed.lastBackupAt === 'number' && Number.isFinite(parsed.lastBackupAt)
          ? parsed.lastBackupAt
          : undefined,
    };
  } catch {
    return {serverUrl: '', backupKey: ''};
  }
}

export function saveCloudBackupConfig(partial: Partial<CloudBackupConfig>): CloudBackupConfig {
  const cur = loadCloudBackupConfig();
  const next: CloudBackupConfig = {
    serverUrl:
      partial.serverUrl !== undefined ? partial.serverUrl.trim() : cur.serverUrl,
    backupKey:
      partial.backupKey !== undefined ? partial.backupKey : cur.backupKey,
    lastBackupAt:
      partial.lastBackupAt !== undefined ? partial.lastBackupAt : cur.lastBackupAt,
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(CLOUD_BACKUP_CONFIG_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function normalizeBackupServerUrl(raw: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return trimmed.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function hasMeaningfulProgress(state: Pick<PlayerState, 'nightsSurvived' | 'diamonds' | 'stats'>): boolean {
  const nights = state.nightsSurvived ?? 0;
  const wins = state.stats?.expeditionsWon ?? 0;
  const diamonds = state.diamonds ?? 0;
  return nights >= 2 || wins >= 1 || diamonds > 0;
}

export function shouldAutoBackup(
  nowMs: number,
  lastSentAtMs: number | undefined,
  intervalMs = AUTO_BACKUP_INTERVAL_MS
): boolean {
  if (!lastSentAtMs || !Number.isFinite(lastSentAtMs)) return true;
  return nowMs - lastSentAtMs >= intervalMs;
}

export function formatCloudBackupTimeRu(ts?: number | null): string {
  if (!ts || !Number.isFinite(ts)) return 'ещё не выполнялся';
  try {
    const d = new Date(ts);
    return d.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'неизвестно';
  }
}

export {mirrorStateToIndexedDb, readStateFromIndexedDb} from './storage';

export interface UploadCloudBackupResult {
  ok: boolean;
  savedAt?: number;
  status?: number;
  error?: string;
}

export async function uploadCloudBackup(params: {
  serverUrl: string;
  backupKey: string;
  state: PlayerState;
  force?: boolean;
  fetchImpl?: typeof fetch;
}): Promise<UploadCloudBackupResult> {
  const baseUrl = normalizeBackupServerUrl(params.serverUrl);
  const key = (params.backupKey || '').trim();
  if (!baseUrl || !key) {
    return {ok: false, error: 'Укажите URL сервера и секретный код бэкапа.'};
  }
  const doFetch = params.fetchImpl ?? fetch;
  try {
    const res = await doFetch(`${baseUrl}/backup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-backup-key': key,
      },
      body: JSON.stringify({
        state: params.state,
        force: Boolean(params.force),
      }),
    });
    const data = (await res.json().catch(() => null)) as
      | {ok?: boolean; savedAt?: number; error?: string}
      | null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          res.status === 401
            ? 'Неверный секретный код бэкапа.'
            : res.status === 503
            ? 'На сервере не настроен BACKUP_SECRET.'
            : res.status === 409
            ? 'На сервере уже есть более полный прогресс.'
            : data?.error || `Ошибка сервера (${res.status}).`,
      };
    }
    return {
      ok: true,
      status: res.status,
      savedAt: typeof data?.savedAt === 'number' ? data.savedAt : Date.now(),
    };
  } catch {
    return {ok: false, error: 'Нет связи с сервером бэкапа.'};
  }
}

export interface FetchCloudBackupResult {
  ok: boolean;
  savedAt?: number | null;
  preview?: ImportBackupPreview;
  status?: number;
  error?: string;
}

export async function fetchCloudBackup(params: {
  serverUrl: string;
  backupKey: string;
  fetchImpl?: typeof fetch;
}): Promise<FetchCloudBackupResult> {
  const baseUrl = normalizeBackupServerUrl(params.serverUrl);
  const key = (params.backupKey || '').trim();
  if (!baseUrl || !key) {
    return {ok: false, error: 'Укажите URL сервера и секретный код бэкапа.'};
  }
  const doFetch = params.fetchImpl ?? fetch;
  try {
    const res = await doFetch(`${baseUrl}/backup`, {
      method: 'GET',
      headers: {
        'x-backup-key': key,
      },
    });
    const data = (await res.json().catch(() => null)) as
      | {ok?: boolean; savedAt?: number | null; state?: unknown; error?: string}
      | null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          res.status === 401
            ? 'Неверный секретный код бэкапа.'
            : res.status === 404
            ? 'На сервере ещё нет сохранённого бэкапа.'
            : res.status === 503
            ? 'На сервере не настроен BACKUP_SECRET.'
            : data?.error || `Ошибка сервера (${res.status}).`,
      };
    }
    if (!data?.state || typeof data.state !== 'object') {
      return {ok: false, error: 'Некорректные данные бэкапа на сервере.'};
    }
    const preview = previewPlayerStateJson(JSON.stringify(data.state));
    if (!preview) {
      return {ok: false, error: 'Файл сохранения на сервере повреждён.'};
    }
    return {
      ok: true,
      status: res.status,
      savedAt: typeof data.savedAt === 'number' ? data.savedAt : null,
      preview,
    };
  } catch {
    return {ok: false, error: 'Нет связи с сервером бэкапа.'};
  }
}
