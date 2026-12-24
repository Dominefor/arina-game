import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import webpush from 'web-push';

dotenv.config();

const PORT = Number(process.env.PORT || 8080);
const DATA_DIR = path.resolve(process.env.DATA_DIR || '/app/data');
const SUBS_FILE = path.join(DATA_DIR, 'subscriptions.json');
const VAPID_FILE = path.join(DATA_DIR, 'vapid.json');
const BACKUP_FILE = path.join(DATA_DIR, 'backup-arina.json');
const BACKUP_PREV_FILE = path.join(DATA_DIR, 'backup-arina-prev.json');
const BACKUP_SECRET = (process.env.BACKUP_SECRET || '').trim();

fs.mkdirSync(DATA_DIR, {recursive: true});

const DEFAULT_PUSH_MESSAGES = [
  'Костёр скучает, Арина! Лисичка ждёт тебя на ещё одну ночь!',
  'Мудрая Сова принесла новое письмо на Доску Квестов — заглянешь?',
  'В Кристальных Шахтах заблестели свежие Уральские самоцветы!',
  'На поляне зажглись золотые светлячки — пора собрать алмазы!',
  'Оленёнок Огонёк греет лапки у костра и очень ждёт историю!',
  'В Башне Слов выросли новые облачка — построишь ещё один этаж?',
  'Парк Приключений открыл горки! Проверим скорость и внимание?',
  'Пора подкинуть дров в Костёр — скоро выйдет новый лесной друг!',
  'Загадочный Теневой Олень оставил след — загляни в Лесную Хронику.',
  'У Совиной Почты есть свежие квесты на сегодня и целую неделю!',
  'Сундук удачи в Домике Стиля уже ждёт бесплатного открытия!',
  'Кролик-изобретатель ищет помощницу в Кристальных Шахтах!',
  'Как насчёт 5 минут в Башне Слов? Сова приготовила добрые загадки.',
  'В Аква-Трассе Парка Приключений сегодня особенно весёлая волна!',
  'В Мольберте можно дораскрасить картину и повесить её в Башне Слов!',
  'Ещё чуть-чуть до нового самоцвета — Уральская коллекция растёт!',
  'Твой питомец соскучился по прогулке по звёздной поляне!',
  'Тройной Сундук Дня ждёт: Шахты, Башня и Парк зовут в поход!',
  'Сегодня отличный вечер для маленькой победы и пары звёздочек!',
  'Ёжик-повар уже варит лесной чай у Костра — забегай на огонёк!',
];

const NEW_YEAR_PUSH_MESSAGES = [
  '🎄 С Новым годом, Арина! Под ёлкой у Костра тебя ждёт праздничный сюрприз!',
  '❄️ Снежинки шепчут: загляни на зимнюю поляну за подарком и самоцветами!',
  '✨ Волшебные каникулы продолжаются — зверята у ёлочки очень ждут тебя!',
];

function isNewYearPushWindow(localDate) {
  const month = localDate.getUTCMonth() + 1;
  const day = localDate.getUTCDate();
  return month === 1 && day >= 1 && day <= 10;
}

function pickDailyPushMessage(record, localDate) {
  const custom = typeof record.schedule?.message === 'string' ? record.schedule.message.trim() : '';
  const allPresets = new Set([...DEFAULT_PUSH_MESSAGES, ...NEW_YEAR_PUSH_MESSAGES]);
  const rotateEnabled = Boolean(record.schedule?.rotateDaily) || !custom || allPresets.has(custom);
  if (!rotateEnabled && custom) {
    return custom;
  }

  const useNewYear = isNewYearPushWindow(localDate);
  const pool = useNewYear ? NEW_YEAR_PUSH_MESSAGES : DEFAULT_PUSH_MESSAGES;
  const prevKey = useNewYear ? 'lastNyMessageIndex' : 'lastMessageIndex';
  const prevIdx = typeof record[prevKey] === 'number' ? record[prevKey] : -1;

  let nextIdx = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && nextIdx === prevIdx) {
    nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  record[prevKey] = nextIdx;
  return pool[nextIdx];
}

function loadOrCreateVapidKeys() {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return {
      publicKey: process.env.VAPID_PUBLIC_KEY.trim(),
      privateKey: process.env.VAPID_PRIVATE_KEY.trim(),
    };
  }
  if (fs.existsSync(VAPID_FILE)) {
    try {
      const saved = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8'));
      if (saved.publicKey && saved.privateKey) return saved;
    } catch {
      // Regenerate below
    }
  }
  const generated = webpush.generateVAPIDKeys();
  fs.writeFileSync(VAPID_FILE, JSON.stringify(generated, null, 2));
  console.log('Generated new VAPID keys and saved to', VAPID_FILE);
  return generated;
}

const vapidKeys = loadOrCreateVapidKeys();
// Apple Web Push requires a real mailto: or valid https:// subject (never .example or localhost)
const rawSubject = (process.env.VAPID_SUBJECT || 'mailto:arina-forest-push@yandex.ru').trim();
if (rawSubject.includes('.example') || rawSubject.includes('localhost')) {
  throw new Error('Invalid VAPID_SUBJECT for Apple Push: avoid .example or localhost');
}

webpush.setVapidDetails(rawSubject, vapidKeys.publicKey, vapidKeys.privateKey);

function readSubscriptions() {
  if (!fs.existsSync(SUBS_FILE)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(SUBS_FILE, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeSubscriptions(list) {
  fs.writeFileSync(SUBS_FILE, JSON.stringify(list, null, 2));
}

async function sendNotificationSafe(record, payloadObj) {
  try {
    await webpush.sendNotification(
      record.subscription,
      JSON.stringify(payloadObj),
      {TTL: 3600}
    );
    return {ok: true};
  } catch (err) {
    const status = err?.statusCode;
    console.error('Push send error:', status, err?.body || err?.message);
    if (status === 404 || status === 410) {
      return {ok: false, expired: true};
    }
    return {ok: false, expired: false};
  }
}

function assertInsideDataDir(filePath) {
  const resolved = path.resolve(filePath);
  const base = DATA_DIR.endsWith(path.sep) ? DATA_DIR : DATA_DIR + path.sep;
  if (!resolved.startsWith(base)) {
    throw new Error('Invalid backup file path');
  }
  return resolved;
}

function writeJsonAtomic(filePath, data) {
  const target = assertInsideDataDir(filePath);
  const tmp = assertInsideDataDir(`${filePath}.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, target);
}

function extractProgressMetrics(state) {
  const nights = typeof state?.nightsSurvived === 'number' && Number.isFinite(state.nightsSurvived)
    ? state.nightsSurvived
    : 0;
  const totalWins = Math.max(
    typeof state?.stats?.expeditionsWon === 'number' && Number.isFinite(state.stats.expeditionsWon)
      ? state.stats.expeditionsWon
      : 0,
    typeof state?.totalWins === 'number' && Number.isFinite(state.totalWins)
      ? state.totalWins
      : 0
  );
  return {nightsSurvived: nights, totalWins};
}

function requireBackupAuth(req, res, next) {
  if (!BACKUP_SECRET) {
    return res.status(503).json({ok: false, error: 'Backup secret not configured'});
  }
  const provided = String(req.get('x-backup-key') || '');
  const expectedBuf = Buffer.from(BACKUP_SECRET, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return res.status(401).json({ok: false, error: 'Unauthorized'});
  }
  next();
}

const app = express();
const corsOptions = {
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-backup-key'],
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
const backupJsonParser = express.json({limit: '2mb'});
app.use((req, res, next) => {
  if (req.path === '/backup') return next();
  return express.json({limit: '256kb'})(req, res, next);
});

app.get('/health', (_req, res) => {
  const subs = readSubscriptions();
  res.json({ok: true, subscriptions: subs.length});
});

app.get('/vapid-public-key', (_req, res) => {
  res.json({publicKey: vapidKeys.publicKey});
});

app.post('/subscribe', (req, res) => {
  const {subscription, schedule} = req.body || {};
  if (!subscription || !subscription.endpoint || !subscription.keys) {
    return res.status(400).json({error: 'Invalid push subscription object'});
  }

  const list = readSubscriptions();
  const idx = list.findIndex((item) => item.subscription?.endpoint === subscription.endpoint);
  const record = {
    subscription,
    schedule: {
      time: schedule?.time || '17:30',
      daysOfWeek: Array.isArray(schedule?.daysOfWeek)
        ? schedule.daysOfWeek
        : [1, 2, 3, 4, 5, 6, 0],
      message:
        schedule?.message ||
        DEFAULT_PUSH_MESSAGES[0],
      rotateDaily:
        typeof schedule?.rotateDaily === 'boolean' ? schedule.rotateDaily : true,
      timezoneOffsetMinutes:
        typeof schedule?.timezoneOffsetMinutes === 'number'
          ? schedule.timezoneOffsetMinutes
          : -180,
    },
    lastSentKey: idx >= 0 ? list[idx].lastSentKey : null,
    lastMessageIndex: idx >= 0 ? list[idx].lastMessageIndex : -1,
    lastNyMessageIndex: idx >= 0 ? list[idx].lastNyMessageIndex : -1,
    updatedAt: new Date().toISOString(),
  };

  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.push(record);
  }
  writeSubscriptions(list);
  res.json({ok: true});
});

app.post('/test-push', async (req, res) => {
  const {endpoint, isTest, title, body} = req.body || {};
  const list = readSubscriptions();
  const record = endpoint
    ? list.find((item) => item.subscription?.endpoint === endpoint)
    : list[list.length - 1];

  if (!record) {
    return res.status(404).json({error: 'Subscription not found'});
  }

  // Respect isTest: true so test pushes deliver clean text without template prefixes
  const payload = isTest
    ? {
        title: title || 'Лес Арины: Тест',
        body: body || 'Тестовое уведомление успешно доставлено!',
        url: './',
        tag: 'arina-test-push',
      }
    : {
        title: title || 'Лес Арины: 99 Ночей',
        body: record.schedule.message,
        url: './',
        tag: 'arina-daily-reminder',
      };

  const result = await sendNotificationSafe(record, payload);
  if (result.expired) {
    writeSubscriptions(
      list.filter((item) => item.subscription?.endpoint !== record.subscription.endpoint)
    );
    return res.status(410).json({error: 'Push subscription expired'});
  }
  if (!result.ok) {
    return res.status(502).json({error: 'Failed to deliver push notification'});
  }
  res.json({ok: true});
});

app.delete('/unsubscribe', (req, res) => {
  const endpoint = req.body?.endpoint || req.query?.endpoint;
  if (!endpoint) {
    return res.status(400).json({error: 'Missing endpoint'});
  }
  const list = readSubscriptions();
  const filtered = list.filter((item) => item.subscription?.endpoint !== endpoint);
  writeSubscriptions(filtered);
  res.json({ok: true, remaining: filtered.length});
});

app.post('/backup', backupJsonParser, requireBackupAuth, (req, res) => {
  const {state, force} = req.body || {};
  if (
    !state ||
    typeof state !== 'object' ||
    Array.isArray(state) ||
    typeof state.diamonds !== 'number' ||
    !Number.isFinite(state.diamonds) ||
    typeof state.nightsSurvived !== 'number' ||
    !Number.isFinite(state.nightsSurvived)
  ) {
    return res.status(400).json({ok: false, error: 'Invalid state payload'});
  }

  const incoming = extractProgressMetrics(state);
  if (fs.existsSync(BACKUP_FILE)) {
    try {
      const existingRaw = JSON.parse(fs.readFileSync(BACKUP_FILE, 'utf8'));
      const existingMetrics = extractProgressMetrics(existingRaw?.state);
      const existingHasProgress =
        existingMetrics.nightsSurvived > 1 || existingMetrics.totalWins > 0;
      const incomingIsFresh = incoming.nightsSurvived <= 1 && incoming.totalWins === 0;
      if (!force && existingHasProgress && incomingIsFresh) {
        return res.status(409).json({
          ok: false,
          error: 'Refusing to overwrite progress with fresh state',
        });
      }
      fs.copyFileSync(BACKUP_FILE, BACKUP_PREV_FILE);
    } catch {
      // If existing file is unreadable, proceed to write fresh backup
    }
  }

  const savedAt = Date.now();
  try {
    writeJsonAtomic(BACKUP_FILE, {savedAt, state});
    return res.json({ok: true, savedAt});
  } catch (err) {
    console.error('Backup write error:', err?.message);
    return res.status(500).json({ok: false, error: 'Failed to save backup'});
  }
});

app.get('/backup', requireBackupAuth, (_req, res) => {
  if (!fs.existsSync(BACKUP_FILE)) {
    return res.status(404).json({ok: false, error: 'Backup not found'});
  }
  try {
    const raw = JSON.parse(fs.readFileSync(BACKUP_FILE, 'utf8'));
    if (!raw || typeof raw.state !== 'object' || !raw.state) {
      return res.status(500).json({ok: false, error: 'Backup file corrupted'});
    }
    return res.json({
      ok: true,
      savedAt: typeof raw.savedAt === 'number' ? raw.savedAt : null,
      state: raw.state,
    });
  } catch (err) {
    console.error('Backup read error:', err?.message);
    return res.status(500).json({ok: false, error: 'Failed to read backup'});
  }
});

// Check scheduled reminders every minute
setInterval(async () => {
  const list = readSubscriptions();
  if (list.length === 0) return;

  const nowUtcMs = Date.now();
  let dirty = false;
  const expiredEndpoints = new Set();

  for (const record of list) {
    const offsetMin = record.schedule?.timezoneOffsetMinutes ?? -180;
    // JS getTimezoneOffset() = UTC - local, so local = UTC - offsetMin
    const localDate = new Date(nowUtcMs - offsetMin * 60 * 1000);
    const day = localDate.getUTCDay();
    const hh = String(localDate.getUTCHours()).padStart(2, '0');
    const mm = String(localDate.getUTCMinutes()).padStart(2, '0');
    const currentHHMM = `${hh}:${mm}`;
    const sentKey = `${localDate.toISOString().slice(0, 10)}_${currentHHMM}`;

    const days = record.schedule?.daysOfWeek || [];
    if (
      days.includes(day) &&
      record.schedule?.time === currentHHMM &&
      record.lastSentKey !== sentKey
    ) {
      record.lastSentKey = sentKey;
      dirty = true;

      const bodyText = pickDailyPushMessage(record, localDate);
      const res = await sendNotificationSafe(record, {
        title: 'Лес Арины: 99 Ночей',
        body: bodyText,
        url: './',
        tag: 'arina-daily-reminder',
      });
      if (res.expired) {
        expiredEndpoints.add(record.subscription.endpoint);
      }
    }
  }

  if (expiredEndpoints.size > 0 || dirty) {
    const nextList = list.filter(
      (item) => !expiredEndpoints.has(item.subscription?.endpoint)
    );
    writeSubscriptions(nextList);
  }
}, 60 * 1000);

app.listen(PORT, () => {
  console.log(`Arina Forest Push Server listening on port ${PORT}`);
});
