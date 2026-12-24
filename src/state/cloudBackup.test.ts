import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialPlayerState} from './storage';
import {
  AUTO_BACKUP_INTERVAL_MS,
  fetchCloudBackup,
  hasMeaningfulProgress,
  normalizeBackupServerUrl,
  shouldAutoBackup,
  uploadCloudBackup,
} from './cloudBackup';

test('normalizeBackupServerUrl validates schemes and strips trailing slashes', () => {
  assert.equal(normalizeBackupServerUrl('https://arpush.yume-automate.ru///'), 'https://arpush.yume-automate.ru');
  assert.equal(normalizeBackupServerUrl('http://localhost:8080/'), 'http://localhost:8080');
  assert.equal(normalizeBackupServerUrl('javascript:alert(1)'), null);
  assert.equal(normalizeBackupServerUrl('not-a-url'), null);
  assert.equal(normalizeBackupServerUrl(''), null);
});

test('hasMeaningfulProgress detects night >= 2, wins >= 1, or diamonds > 0', () => {
  assert.equal(hasMeaningfulProgress({nightsSurvived: 1, diamonds: 0, stats: {expeditionsWon: 0} as never}), false);
  assert.equal(hasMeaningfulProgress({nightsSurvived: 2, diamonds: 0, stats: {expeditionsWon: 0} as never}), true);
  assert.equal(hasMeaningfulProgress({nightsSurvived: 1, diamonds: 0, stats: {expeditionsWon: 1} as never}), true);
  assert.equal(hasMeaningfulProgress({nightsSurvived: 1, diamonds: 15, stats: {expeditionsWon: 0} as never}), true);
});

test('shouldAutoBackup throttles by interval cleanly', () => {
  const now = 1_000_000;
  assert.equal(shouldAutoBackup(now, undefined), true);
  assert.equal(shouldAutoBackup(now, now - AUTO_BACKUP_INTERVAL_MS + 1000), false);
  assert.equal(shouldAutoBackup(now, now - AUTO_BACKUP_INTERVAL_MS), true);
});

test('uploadCloudBackup sends x-backup-key and handles 200/401/409/503/network errors gracefully', async () => {
  const sample = createInitialPlayerState();
  sample.nightsSurvived = 7;
  sample.diamonds = 123;

  let capturedHeader = '';
  let capturedForce = false;
  const okRes = await uploadCloudBackup({
    serverUrl: 'https://example.test/',
    backupKey: 'secret-123',
    state: sample,
    force: true,
    fetchImpl: (async (_url: RequestInfo | URL, init?: RequestInit) => {
      const headers = init?.headers as Record<string, string>;
      capturedHeader = headers['x-backup-key'];
      const body = JSON.parse(String(init?.body || '{}'));
      capturedForce = Boolean(body.force);
      return new Response(JSON.stringify({ok: true, savedAt: 424242}), {status: 200});
    }) as typeof fetch,
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.savedAt, 424242);
  assert.equal(capturedHeader, 'secret-123');
  assert.equal(capturedForce, true);

  for (const status of [401, 409, 503]) {
    const res = await uploadCloudBackup({
      serverUrl: 'https://example.test',
      backupKey: 'bad',
      state: sample,
      fetchImpl: (async () => new Response(JSON.stringify({ok: false}), {status})) as typeof fetch,
    });
    assert.equal(res.ok, false);
    assert.equal(res.status, status);
  }

  const netErr = await uploadCloudBackup({
    serverUrl: 'https://example.test',
    backupKey: 'secret-123',
    state: sample,
    fetchImpl: (async () => {
      throw new Error('offline');
    }) as typeof fetch,
  });
  assert.equal(netErr.ok, false);
});

test('fetchCloudBackup validates server state via previewPlayerStateJson and handles 404', async () => {
  const saved = createInitialPlayerState();
  saved.nightsSurvived = 12;
  saved.diamonds = 345;

  const ok = await fetchCloudBackup({
    serverUrl: 'https://example.test',
    backupKey: 'secret-123',
    fetchImpl: (async () =>
      new Response(JSON.stringify({ok: true, savedAt: 99999, state: saved}), {
        status: 200,
      })) as typeof fetch,
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.savedAt, 99999);
  assert.equal(ok.preview?.summary.nightsSurvived, 12);
  assert.equal(ok.preview?.summary.diamonds, 345);

  const missing = await fetchCloudBackup({
    serverUrl: 'https://example.test',
    backupKey: 'secret-123',
    fetchImpl: (async () => new Response(JSON.stringify({ok: false}), {status: 404})) as typeof fetch,
  });
  assert.equal(missing.ok, false);
  assert.equal(missing.status, 404);
});
