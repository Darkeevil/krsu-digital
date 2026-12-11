# DESIGN_SYSTEM

Живая витрина: `/design-system`. Токены — `src/app/globals.css` (`@theme`), компоненты — `src/components/ui.tsx`, `cards.tsx`.
Герб и логотип КРСУ не изменялись и не изобретались: в шапке — текстовый знак «КРСУ» до получения брендбука.

## Принципы

Академичность без архаики · тексты и данные важнее декора · честные плейсхолдеры вместо стоковых фото · доступность как требование · спокойная анимация.

## Цвет

| Токен | HEX | Назначение |
|---|---|---|
| navy | #10243B | основной, шапка, кнопки |
| deep | #193A59 | фоны секций, hover |
| burgundy | #782D40 | акцент, даты, CTA «Вступить» |
| gold | #C5A46D | декоративные линии, номера (только на navy или крупно) |
| ivory | #F5F2EB | фон секций |
| mist | #E7ECF1 | нейтральный фон, hover |
| graphite | #222B35 | основной текст |
| text-2 | #4A5563 | вторичный текст |
| border | #D5DBE2 | границы |
| success / warning / error | #1F6F4A / #8A5A00 / #A3262F | статусы (с фоном-подложкой) |
| disabled | #8B95A1 | неактивное |
| focus | #1D5FBF | кольцо фокуса 3 px |

Все текстовые пары ≥ 4.5:1 (unit-тест `contrast`).

## Типографика

Manrope (интерфейс, текст) + PT Serif (заголовки, цитаты), subset cyrillic + cyrillic-ext (кыргызские ң ө ү).
Классы: `t-display`, `t-h1`, `t-h2`, `t-h3`, `t-eyebrow`, `t-caption`; длина строки текста ≤ 72 символов.

## Компоненты

Button (primary / secondary / accent / ghost, loading, aria-busy) · LinkButton · Badge · Demo (метка DEMO) · Notice (info / ok / warn / err) ·
Field (label, hint, error, связка aria) · inputCls · Card · Section · PageHeader · Breadcrumbs (+ JSON-LD) · Empty · Skeleton ·
NewsCard · EventCard · ProgramCard · AlumniCard (только публичная проекция) · VacancyCard · Avatar (монограмма, без фото) ·
SearchOverlay (Ctrl+K) · WorldMap · ConsentBanner · Toast.

## Сетка и отступы

Контейнер 1280 px, поля 20/32 px; шкала отступов Tailwind (4 px); элементы сетки могут сжиматься (`.grid > * { min-width: 0 }`).
Брейкпоинты: sm 640, md 768, lg 1024, xl 1280 (полное меню), 2xl 1536.

## Движение

`.rise` (появление 200–400 мс, ease-out), skeleton-shimmer; всё отключается при `prefers-reduced-motion: reduce`. Без параллакса и перехвата скролла.
