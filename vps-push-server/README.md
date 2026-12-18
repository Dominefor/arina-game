# Push-сервер для «Лес Арины: 99 Ночей»

Изолированный Node.js сервер для отправки фоновых Web Push уведомлений на iPhone (Apple Web Push `web.push.apple.com`). Подходит для запуска на своём VPS (включая серверы в РФ).

## Быстрый запуск через Docker

1. Скопируйте `.env.example` в `.env` и укажите ваш реальный email в `VAPID_SUBJECT=mailto:...`:
   ```bash
   cp .env.example .env
   ```
2. Запустите контейнер:
   ```bash
   docker compose up -d --build
   ```
3. Настройте HTTPS через Nginx / Caddy на порт `127.0.0.1:8080` (iOS Safari принимает Web Push только с HTTPS-сервера).
4. В самой игре откройте **Родителям → Пуши**, вставьте ваш HTTPS URL сервера (например, `https://push.mydomain.ru`), выберите время и нажмите **«Подключить пуши»**.

## Эндпоинты
- `GET /health` — проверка работы и числа подписок
- `GET /vapid-public-key` — публичный VAPID-ключ
- `POST /subscribe` — сохранение подписки и расписания
- `POST /test-push` — отправка тестового пуша (`isTest: true`)
- `DELETE /unsubscribe` — удаление подписки
