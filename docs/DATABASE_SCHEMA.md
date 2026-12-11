# DATABASE_SCHEMA

Целевая БД: PostgreSQL 16+ (проверено на 17). Миграции: `db/migrations/0001_init.sql` (48 таблиц, enum-типы, индексы, триггеры
`updated_at`, функция `purge_demo_data()`), `0002_rls.sql` (Row Level Security, представление `alumni_directory`, append-only аудит).
Расширения: `pg_trgm` (поиск с опечатками), `citext` (e-mail без учёта регистра).

Проверка: обе миграции применены на чистой БД PostgreSQL 17 (PGlite) 11.12.2026 без ошибок; `select purge_demo_data()` выполняется.

## Группы таблиц

| Группа | Таблицы |
|---|---|
| Пользователи и доступ | users, profiles, roles, permissions, role_permissions, user_roles, user_consents |
| Структура и программы | faculties, departments, educational_programs, program_translations |
| Контент и CMS | university_pages, page_sections, menus, menu_items, media_assets, documents, news_categories, news, content_versions, site_settings |
| Наука и международное | research_projects, international_partners |
| Выпускники | alumni_profiles, alumni_privacy_settings, alumni_applications, alumni_verifications, alumni_memberships, alumni_clubs, club_memberships, alumni_stories, connection_requests, user_blocks |
| Наставничество | mentor_profiles, mentorship_requests, mentorship_sessions |
| Карьера | employers, vacancies, vacancy_applications |
| Мероприятия | events, event_registrations, event_waitlists |
| Фонд | support_projects (без платёжных данных) |
| Служебные | notifications, contact_requests, audit_logs, analytics_daily |

Каждая таблица с синтетикой имеет `is_demo boolean`; `purge_demo_data()` удаляет все демо-записи одной командой.

## ER-диаграмма (ядро платформы выпускников)

```mermaid
erDiagram
  users ||--o| profiles : has
  users ||--o{ user_roles : has
  roles ||--o{ user_roles : grants
  roles ||--o{ role_permissions : has
  permissions ||--o{ role_permissions : in
  users ||--o{ user_consents : gives
  users ||--o| alumni_profiles : is
  alumni_profiles ||--|| alumni_privacy_settings : controls
  users ||--o{ alumni_applications : submits
  alumni_applications ||--o{ alumni_verifications : reviewed_by
  alumni_profiles ||--o| alumni_memberships : holds
  faculties ||--o{ departments : has
  faculties ||--o{ educational_programs : offers
  educational_programs ||--o{ program_translations : localized
  alumni_profiles }o--|| faculties : graduated_from
  alumni_clubs ||--o{ club_memberships : has
  alumni_profiles ||--o{ club_memberships : joins
  alumni_profiles ||--o{ connection_requests : sends
  users ||--o{ user_blocks : blocks
  alumni_profiles ||--o| mentor_profiles : mentors_as
  mentor_profiles ||--o{ mentorship_requests : receives
  mentorship_requests ||--o{ mentorship_sessions : results_in
  employers ||--o{ vacancies : posts
  vacancies ||--o{ vacancy_applications : receives
  events ||--o{ event_registrations : has
  events ||--o{ event_waitlists : has
  users ||--o{ event_registrations : registers
  news_categories ||--o{ news : groups
  news ||--o{ content_versions : versioned
  users ||--o{ audit_logs : acts
```

## Приватность и RLS (`0002_rls.sql`)

- `app_uid()` / `app_can(perm)` читают контекст из `set_config('app.user_id', …)`, который ставит приложение на каждую транзакцию.
- `alumni_profiles`: владелец видит всё; подтверждённые выпускники — только через представление `alumni_directory`
  (без email/телефона, с учётом `alumni_privacy_settings`); `alumni.export` — только super_admin.
- `alumni_applications`: заявитель видит свои; менеджеры с `alumni.applications` — все.
- `audit_logs`: чтение — только с `audit.view`; вставка разрешена; `REVOKE UPDATE, DELETE` — журнал неизменяем для роли приложения.

## Сид

Демо-данные генерируются детерминированно в `src/lib/seed.ts` (100 выпускников, 20 наставников, 30 программ, 30 вакансий,
20 мероприятий, 40 новостей, 15 историй, 12 клубов…). Перенос сида в SQL — задача пилота 1 (генератор INSERT из того же модуля).
