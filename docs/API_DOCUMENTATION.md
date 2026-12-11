# API_DOCUMENTATION

Машиночитаемая спецификация: [openapi.yaml](openapi.yaml) (OpenAPI 3.1).

## Общие правила

- Базовый путь `/api`. Формат — JSON (кроме ICS и RSS).
- **Аутентификация**: cookie `krsu_demo_session` (httpOnly, HMAC). Получить — `POST /api/demo/login` (только при `DEMO_MODE≠false`).
- **CSRF**: мутации (POST/PATCH/DELETE) с заголовком `Origin` чужого хоста → `403`.
- **Rate limit**: 30 мутаций в минуту на IP → `429`.
- **Валидация**: zod. Ошибка → `400 {"error":"Проверьте поля формы","issues":[…]}`.
- **Ошибки**: `401` нет сессии, `403` нет права, `404` не найдено, `409` конфликт состояния, `429` лимит. Тело всегда `{"error": "…"}`.

## Эндпоинты

| Метод и путь | Право | Назначение |
|---|---|---|
| `GET /search?q=&type=&limit≤50` | — | Глобальный поиск по публичным материалам (опечатки, транслит, раскладка) |
| `GET /assistant?q=` | — | Ответ помощника по базе знаний (без внешнего ИИ, вопрос не сохраняется) |
| `POST /analytics` `{event}` | — | Агрегированный счётчик (только после согласия на cookies) |
| `POST /demo/login` `{id}` / `POST /demo/logout` | — | Демо-вход по роли / выход |
| `POST /demo/reset` | demo.reset | Сброс демо-данных к сиду |
| `POST /alumni/applications` | — | Анкета выпускника → статус `submitted` (членство не даёт) |
| `PATCH /alumni/applications/{id}` `{action: review\|clarify\|approve\|reject\|comment, comment?}` | alumni.applications | Верификация заявки; пишет аудит |
| `GET /directory?q=&year=&unit=&country=&industry=&mentor=&skill=&page=` | alumni.directory | Справочник: проекция **без** email/телефона, с учётом настроек приватности, по 12 записей |
| `POST /connections` `{to, message}` | alumni.directory | Запрос на знакомство (лимит 10/сутки) |
| `PATCH /connections/{id}` `{status: accepted\|declined}` | адресат | Ответ на запрос |
| `POST /clubs/{slug}/join` | alumni.directory | Заявка в клуб |
| `POST /mentorship` `{mentorId, goal, format}` | mentorship.request | Запрос наставнику (учитывает доступность и лимит) |
| `PATCH /mentorship/{id}` `{action: accept\|decline\|done\|feedback\|report, text?}` | наставник / автор | Жизненный цикл запроса |
| `POST /mentorship/settings` `{available, capacity}` | mentorship.respond | Доступность наставника |
| `POST /vacancies` | vacancy.submit | Вакансия → статус `moderation` |
| `PATCH /vacancies/{slug}` `{status}` | vacancy.moderate | Модерация |
| `POST /events/{slug}/register` / `DELETE` | event.register | Регистрация (или лист ожидания) / отмена с продвижением листа ожидания |
| `GET /events/{slug}/ics` | — | iCalendar-файл мероприятия |
| `POST /submissions` `{kind: story\|contact\|consultation, data, consent:true}` | — | Обращения и истории → модерация |
| `POST /privacy` `{visible, email, phone, company, city}` | сессия | Настройки видимости профиля |
| `DELETE /account` | сессия | Удаление демо-аккаунта и связанных данных |
| `POST /admin/cms` `{stats?, homeOrder?, hidden?}` | content.edit | Статистика и порядок блоков главной |
| `POST /admin/news/{slug}` `{title?, status?, restore?}` | content.edit | Правка новости, workflow, восстановление версии |
| `GET /media/rss.xml` | — | RSS медиацентра |

## Пример

```bash
curl -c c.txt -H 'content-type: application/json' -d '{"id":"u-alumni"}' http://localhost:3000/api/demo/login
curl -b c.txt 'http://localhost:3000/api/directory?unit=med&page=1'
```
