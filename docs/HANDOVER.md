# HANDOVER — передача проекта IT-отделу

## С чего начать

1. README → запуск. 2. PROJECT_STATUS → что готово и ограничения. 3. ARCHITECTURE → устройство. 4. DATABASE_SCHEMA + `db/migrations` → целевая БД. 5. INTEGRATION_PLAN → что нужно от университета.

## Карта кода

| Путь | Что |
|---|---|
| `src/app/` | Страницы (App Router) и API (`api/**/route.ts`) |
| `src/components/` | UI-кит (`ui.tsx`), карточки, шапка/подвал, поиск, карта |
| `src/lib/auth.ts`, `secret.ts`, `rbac.ts`, `adminGuard.tsx` | Сессии, права, защита |
| `src/lib/seed.ts`, `store.ts` | Демо-данные и хранилище (заменяется PostgreSQL) |
| `src/lib/search.ts`, `assistant.ts`, `directory.ts`, `alumniId.ts`, `flags.ts`, `integrations.ts` | Доменная логика, флаги, интерфейсы интеграций |
| `src/proxy.ts` | Флаги модулей, язык, защита /admin |
| `db/migrations/` | Схема PostgreSQL + RLS |
| `tests/`, `e2e/` | Vitest, Playwright |
| `docs/` | Документация |

## Матрица ролей и прав

| Роль | admin.access | content.edit | content.publish | content.faculty | alumni.applications | alumni.directory | alumni.export | vacancy.moderate | vacancy.submit | event.manage | event.register | mentorship.request | mentorship.respond | audit.view | settings.manage | demo.reset |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| super_admin | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| university_admin | ✓ | ✓ | ✓ | | ✓ | ✓ | | ✓ | | ✓ | ✓ | | | ✓ | ✓ | ✓ |
| it_admin | ✓ | | | | | | | | | | | | | ✓ | ✓ | ✓ |
| content_editor | ✓ | ✓ | | | | | | | | | ✓ | | | | | |
| faculty_editor | ✓ | | | ✓ | | | | | | | ✓ | | | | | |
| admissions_manager | ✓ | ✓ | | | | | | | | | ✓ | | | | | |
| alumni_manager | ✓ | | | | ✓ | ✓ | | | | ✓ | ✓ | | | | | |
| career_manager | ✓ | | | | | | | ✓ | | ✓ | ✓ | | | | | |
| event_manager | ✓ | | | | | | | | | ✓ | ✓ | | | | | |
| moderator | ✓ | | | | | | | ✓ | | | ✓ | | | | | |
| employer | | | | | | | | | ✓ | | ✓ | | | | | |
| mentor | | | | | | ✓ | | | ✓ | | ✓ | ✓ | ✓ | | | |
| verified_alumni | | | | | | ✓ | | | ✓ | | ✓ | ✓ | | | | |
| student | | | | | | | | | | | ✓ | ✓ | | | | |
| public | | | | | | | | | | | | | | | | |

Источник истины — `src/lib/rbac.ts` (страница `/admin/roles` строится из него; матрица покрыта тестами).

## Реестр зависимостей и лицензий

| Пакет | Версия | Лицензия | Назначение |
|---|---|---|---|
| next | 16.5.1 | MIT | Фреймворк |
| react, react-dom | 19.3.1 | MIT | UI |
| zod | 4.6.7 | MIT | Валидация |
| qrcode | 1.5.4 | MIT | QR (SVG на сервере) |
| lucide-react | 1.90.0 | ISC | Иконки |
| tailwindcss, @tailwindcss/turbopack | 4.3.3 | MIT | Стили |
| typescript | 5.9.3 | Apache-2.0 | dev |
| eslint, eslint-config-next | 10.16.0 / 16.5.1 | MIT | dev |
| vitest | 5.1.2 | MIT | dev, unit |
| @playwright/test | 1.66.0 | Apache-2.0 | dev, e2e |
| Шрифты Manrope, PT Serif | — | SIL OFL 1.1 | через `next/font/google`, self-hosted при сборке |

Лицензии GPL/AGPL среди прямых зависимостей отсутствуют.

## Реестр источников контента

| Данные | Источник | Дата | Статус |
|---|---|---|---|
| Полное наименование, адрес, горячая линия приёмной, соцсети | krsu.kg (главная, футер) | 11.12.2026 | официальные, со ссылкой |
| Статистика 8557 / 1512 / 14 / 165 | krsu.kg (главная) | 11.12.2026 | официальные; редактируются в CMS |
| Институты, школы, адреса, e-mail подразделений | krsu.kg/obrazovanie/fakultety/ и меню «Образование» | 11.12.2026 | официальные |
| Миссия и шаги вступления в Ассоциацию, ссылки WhatsApp/Telegram | krsu.kg/molodezh/associaciya-vypusknikov/ | 11.12.2026 | пересказ, со ссылкой |
| 10 заголовков новостей (без текста) | krsu.kg (главная) | 10–11.12.2026 | официальные заголовки, ссылка на оригинал |
| Программы, стоимость, выпускники, наставники, клубы, вакансии, мероприятия, истории, проекты, партнёры, FAQ | синтетика (`seed.ts`) | — | **DEMO** |
| Руководство, Учёный совет, документы, лицензии | — | — | плейсхолдер «данные будут перенесены» со ссылкой на krsu.kg |

## Открытые вопросы к КРСУ

Доступ к реестру выпускников · SSO · хостинг и домен пилота · владелец контента Ассоциации · утверждённые правила членства и органы управления · фотобанк и брендбук · переводчики ky/en · платёжный провайдер фонда.
