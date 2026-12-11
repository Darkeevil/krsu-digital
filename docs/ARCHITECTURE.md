# ARCHITECTURE

## Обзор

```mermaid
flowchart LR
  B[Браузер] -->|HTML/RSC| N[Next.js 16 App Router]
  B -->|fetch JSON| A[Route Handlers /api/*]
  N --> P[proxy.ts: флаги модулей, ?lang, защита /admin]
  A --> H[handler(): CSRF origin, rate limit, zod → 400, HttpError]
  H --> R[RBAC: requirePerm / can]
  R --> S[(Демо-хранилище JSON\nDEMO_STATE_PATH)]
  N --> S
  S -. целевое .-> PG[(PostgreSQL 16+\ndb/migrations + RLS)]
  A -. интерфейсы .-> I[src/lib/integrations.ts\nмоки внешних систем]
```

## Слои

| Слой | Файлы | Ответственность |
|---|---|---|
| Маршрутизация и рендер | `src/app/**/page.tsx` | Серверные компоненты; данные читаются напрямую из `db()`/seed |
| Интерактив | `*.tsx` с `"use client"` (Catalog, Events, Wizard, Board, SearchOverlay, …) | Фильтры, формы, диалоги; запросы через `api()` из `components/client.tsx` |
| API | `src/app/api/**/route.ts` | Мутации и защищённые чтения; все обёрнуты `handler()` |
| Безопасность | `lib/auth.ts`, `lib/secret.ts`, `lib/rbac.ts`, `lib/adminGuard.tsx`, `proxy.ts` | Сессия (HMAC-cookie), права, CSRF, rate limit, guard для /admin |
| Домен | `lib/directory.ts` (проекция без контактов), `lib/search.ts`, `lib/assistant.ts`, `lib/alumniId.ts` | Бизнес-правила приватности и поиска |
| Данные | `lib/seed.ts` (детерминированный сид), `lib/store.ts` (состояние, аудит, сброс) | Демо-хранилище, атомарная запись tmp+rename |
| Конфигурация | `lib/flags.ts`, `lib/site.ts`, `.env` | Флаги модулей, официальные данные, i18n-словарь |

## Ключевые решения

- **Сессии без паролей в демо** (`DEMO_MODE`): cookie `krsu_demo_session` = base64url(JSON) + HMAC-SHA256, httpOnly, SameSite=Lax, Secure в production, 8 ч. В production заменяется SSO.
- **Права проверяются на сервере** в каждом route handler (`requirePerm`) и на каждой странице /admin (`guard`). UI только скрывает кнопки.
- **Приватность по построению**: справочник отдаёт проекцию без email/телефона; карта агрегируется на сервере с порогом k=3; QR содержат непрозрачные токены (HMAC/sha256), а не ПДн.
- **Детерминированный сид**: каждая коллекция со своим зерном, перемешивание Fisher–Yates — данные одинаковы на сервере и в клиентском бандле (иначе hydration mismatch).
- **i18n**: язык в cookie `lang` (через `?lang=` в proxy), словарь интерфейса ru/ky/en; контент — ru.
- **Флаги модулей**: `FEATURE_<MODULE>=false` → proxy переписывает маршрут на `/module-disabled`.
- **SEO**: весь демо-домен `noindex` (заголовок + robots.txt disallow + meta), sitemap с hreflang-альтернативами, JSON-LD (CollegeOrUniversity, BreadcrumbList, EducationalOccupationalProgram, Event, JobPosting, Article).

## Переход к production

1. Реализовать репозитории поверх PostgreSQL с тем же интерфейсом, что `db()` (по одному модулю за раз, начиная с alumni).
2. Перенести rate limit в шлюз/Redis; доверять `X-Forwarded-For` только от своего прокси.
3. Заменить демо-вход на SSO (OIDC) университета; `DEMO_MODE=false`.
4. Подключить адаптеры из `integrations.ts` по INTEGRATION_PLAN.
