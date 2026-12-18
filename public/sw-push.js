// Web Push handler imported by Workbox SW via importScripts(['./sw-push.js'])

self.addEventListener('push', (event) => {
  let payload = {
    title: 'Лес Арины: 99 Ночей',
    body: 'Костёр скучает, Арина! Пора покорить ещё одну ночь в лесу.',
    url: './',
    tag: 'arina-forest-reminder',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = {
        ...payload,
        ...parsed,
      };
    } catch {
      const text = event.data.text();
      if (text) payload.body = text;
    }
  }

  const options = {
    body: payload.body,
    icon: './pwa-192x192.png',
    badge: './pwa-192x192.png',
    tag: payload.tag || 'arina-forest-reminder',
    renotify: true,
    data: {
      url: payload.url || './',
    },
  };

  // Apple iOS Web Push requires showNotification to be awaited immediately inside waitUntil
  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
