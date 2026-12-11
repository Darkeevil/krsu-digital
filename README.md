# KRSU Digital University & KRSU Alumni — демонстрационная концепция

> **Демонстрационная концепция. Не является официальным сайтом КРСУ.**
> Независимый интерактивный Proof of Concept редизайна сайта КРСУ им. Б.Н. Ельцина с приоритетным модулем
> Ассоциации выпускников. Реальные заявки не собираются, платежи не принимаются, университетские системы не подключены.

## Быстрый старт

```bash
npm ci
cp .env.example .env.local      # задайте SESSION_SECRET (16+ символов)
npm run dev                     # http://localhost:3000
```

Production-сборка и проверка:

```bash
npm run build && npm start      # prod-сервер на :3000
npm run typecheck && npm run lint && npm test   # tsc, eslint, vitest (32 теста)
npx playwright install chromium && npm run e2e  # e2e (11 сценариев, нужен запущенный build)
```

Docker (приложение + PostgreSQL с целевой схемой): `SESSION_SECRET=… docker compose up --build`.

## Демо-доступ

Откройте `/presentation` или `/login` и выберите роль — паролей нет (демо-сессия, подписанная HMAC).
Роли: Выпускник, Студент, Наставник, Работодатель, Администратор (super_admin), Менеджер Ассоциации, Редактор института.
Сброс демо-данных: `/presentation` → «Сбросить демо» (право `demo.reset`).

## Что внутри

| Область | Где |
|---|---|
| Публичный портал, приёмная кампания, каталог программ, наука, международная деятельность, медиацентр, мероприятия | `src/app/*` |
| KRSU Alumni: анкета (5 шагов), верификация, справочник, карта, клубы, наставничество, Career Hub, истории, Alumni ID (DEMO), фонд, кабинет | `src/app/alumni/*` |
| Админ-панель / CMS / RBAC (15 ролей) | `src/app/admin/*`, `src/lib/rbac.ts` |
| API (route handlers, zod, CSRF-проверка, rate limit) | `src/app/api/*`, `docs/openapi.yaml` |
| Схема PostgreSQL, RLS | `db/migrations/*.sql` |
| Документация | `docs/` (начните с [HANDOVER](docs/HANDOVER.md) и [PROJECT_STATUS](docs/PROJECT_STATUS.md)) |

## Стек

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · zod · qrcode · lucide-react · Vitest · Playwright.
Хранилище демо — JSON-файл (`DEMO_STATE_PATH`); целевое — PostgreSQL 16+ (`db/migrations`).

## Ограничения

Полный список — в [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md#известные-ограничения). Главное: это не официальный сайт,
переводы ky/en — черновые, фото и логотип университета не используются, Lighthouse не измерялся.
