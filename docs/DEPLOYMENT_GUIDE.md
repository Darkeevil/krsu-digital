# DEPLOYMENT_GUIDE

**Не публикуйте демо на домене krsu.kg** и не выдавайте его за официальный сайт. Демо закрыто от индексации.

## Требования

Node.js 22 LTS · 512 MB RAM · постоянный диск для `DEMO_STATE_PATH` (или volume) · HTTPS-прокси (nginx/Caddy/Traefik).

## Переменные окружения

См. `.env.example`. Обязательно: `SESSION_SECRET` (16+ символов, случайный; без него production-сервер отказывает в работе с сессиями), `SITE_URL`.

## Вариант 1 — Node

```bash
npm ci && npm run build
SESSION_SECRET=… SITE_URL=https://demo.example.org npm start   # :3000
```

## Вариант 2 — Docker

```bash
docker build -t krsu-digital .
docker run -p 3000:3000 -e SESSION_SECRET=… -e SITE_URL=… -v krsu-data:/app/data krsu-digital
# или вместе с PostgreSQL (схема применяется при первом старте):
SESSION_SECRET=… docker compose up --build
```

Образ: многоэтапная сборка на node:22-alpine, непривилегированный пользователь, healthcheck. (В среде разработки демона Docker не было — образ не собирался; проверьте первую сборку.)

## Вариант 3 — Vercel / serverless

Работает, но JSON-хранилище эфемерно (данные сбрасываются при холодном старте) — подходит только для показа. Задайте `DEMO_STATE_PATH=/tmp/demo-state.json`.

## Обратный прокси

Прокси должен **перезаписывать** `X-Forwarded-For` (rate limit использует его), терминировать TLS, включать HSTS. Пример nginx:
`proxy_set_header X-Forwarded-For $remote_addr;`

## Чек-лист перед показом

1. `npm run typecheck && npm run lint && npm test && npm run build` — зелёные.
2. `npm run e2e` на собранном приложении.
3. `/presentation` → «Сбросить демо».
4. Проверить метку «Демонстрационная концепция…» и `X-Robots-Tag: noindex`.

## База данных (пилот)

`psql $DATABASE_URL -f db/migrations/0001_init.sql -f db/migrations/0002_rls.sql`. Приложение пока использует JSON-хранилище (см. ARCHITECTURE → переход к production).
