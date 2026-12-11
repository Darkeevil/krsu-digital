# SECURITY_REPORT

Область: демо-приложение (Next.js) и целевая схема БД. Модель угроз — публичный сайт + закрытая зона выпускников + админка.

## Реализованные меры

| Угроза | Мера | Где |
|---|---|---|
| Подделка сессии | HMAC-SHA256 подпись cookie, сравнение `timingSafeEqual`; `SESSION_SECRET` обязателен в production | `lib/auth.ts`, `lib/secret.ts` |
| Кража cookie | httpOnly, SameSite=Lax, Secure (prod), срок 8 ч | `setSession` |
| CSRF | проверка `Origin` для всех мутаций в `handler()`; SameSite=Lax | `lib/auth.ts` |
| Повышение прав | проверка права на сервере в каждом API (`requirePerm`) и странице /admin (`guard`); proxy закрывает /admin без cookie | `rbac.ts`, `adminGuard.tsx`, `proxy.ts` |
| Массовая выгрузка ПДн | `alumni.export` только у super_admin; справочник постранично (12), без контактов | `rbac.ts`, `directory.ts` |
| Утечка скрытых полей / оракул | проекция без исходных company/city; поиск только по разрешённым полям | `directory.ts` + тест |
| Деанонимизация на карте | агрегация на сервере, порог k=3, без точных координат людей | `alumni/map` |
| ПДн в QR | токены HMAC (Alumni ID) и sha256 (билет); страница проверки показывает только «действителен / DEMO» | `alumniId.ts`, `verify/[token]` |
| Спам/перебор | rate limit 30 мутаций/мин на IP; 10 запросов на знакомство в сутки; блокировка пользователей | `handler()`, `connections` |
| Инъекции | zod-валидация всех входов; React экранирует вывод; JSON-LD через `JSON.stringify`; ICS экранируется | API, `ics/route.ts` |
| Open redirect | `next` на /login принимается только как относительный путь | `login` |
| Кликджекинг | `X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'` | `next.config.ts` |
| Утечки через заголовки | `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (камера/микрофон/геолокация off) | `next.config.ts` |
| Внешний ИИ | помощник работает на локальной базе знаний, вопросы не сохраняются и никуда не отправляются | `lib/assistant.ts` |
| Неизменяемость аудита | `REVOKE UPDATE, DELETE` на `audit_logs`; RLS на чтение | `0002_rls.sql` |
| Индексация демо | `X-Robots-Tag: noindex, nofollow`, robots.txt disallow, meta robots | `next.config.ts`, `robots.ts` |

## Остаточные риски (до production)

1. **Демо-вход без пароля** — выключить `DEMO_MODE=false`, внедрить SSO (OIDC) с MFA для админ-ролей.
2. **Rate limit в памяти и доверие `X-Forwarded-For`**: при нескольких инстансах не работает, заголовок подделывается клиентом, если перед приложением нет доверенного прокси, перезаписывающего его. Решение — лимиты на шлюзе / Redis.
3. **Нет CSP для скриптов** (только `frame-ancestors`): добавить nonce-based CSP после стабилизации.
4. **JSON-хранилище** не рассчитано на конкурентную запись нескольких процессов — только демо.
5. **Отзыв сессий** невозможен (stateless cookie) — в production серверные сессии или короткие токены.
6. Не проводились: пентест, SAST/DAST, `npm audit` в CI, проверка зависимостей на лицензии в CI.

## Персональные данные

В демо — только синтетика (`example.org`, метка demo). Реальные ПДн не собираются; формы пишут в локальную демо-базу.
Для пилота: правовое основание и согласия по законодательству КР, срок хранения, процедура удаления (`DELETE /api/account`, `purge_demo_data()`), DPA с хостингом.
