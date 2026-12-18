import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import webpush from 'web-push';

dotenv.config();

const PORT = Number(process.env.PORT || 8080);
const DATA_DIR = process.env.DATA_DIR || '/app/data';
const SUBS_FILE = path.join(DATA_DIR, 'subscriptions.json');
const VAPID_FILE = path.join(DATA_DIR, 'vapid.json');

fs.mkdirSync(DATA_DIR, {recursive: true});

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

const app = express();
app.use(cors());
app.use(express.json({limit: '256kb'}));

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
        'Костёр скучает, Арина! Лисичка ждёт тебя на ещё одну ночь!',
      timezoneOffsetMinutes:
        typeof schedule?.timezoneOffsetMinutes === 'number'
          ? schedule.timezoneOffsetMinutes
          : -180,
    },
    lastSentKey: idx >= 0 ? list[idx].lastSentKey : null,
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

      const res = await sendNotificationSafe(record, {
        title: 'Лес Арины: 99 Ночей',
        body: record.schedule.message,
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
