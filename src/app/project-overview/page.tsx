import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Notice } from "@/components/ui";

export const metadata: Metadata = { title: "О проекте KRSU Digital University" };
const ROWS: [string, string, string][] = [
  ["Навигация", "Длинное меню из ~12 пунктов верхнего уровня, дублирование разделов «Обучающимся»/«Студенту»", "8 пунктов + служебная панель по аудиториям, mega menu, хлебные крошки, карта сайта"],
  ["Поиск", "—", "Глобальный поиск Ctrl+K: опечатки, транслит, раскладка, подсветка, фильтры"],
  ["Программы", "Списки по уровням", "Каталог с 10 фильтрами, карточка программы, сравнение до 3"],
  ["Абитуриенты", "Набор страниц", "Сценарий поступления, интерактивный помощник, консультация"],
  ["Ассоциация выпускников", "Информационная страница с анкетой", "Платформа: анкета в 5 шагов, верификация, каталог, карта, клубы, наставничество, Career Hub, кабинет, цифровая карта"],
  ["Мероприятия", "Календарь в разделе «Обучающимся»", "Единый модуль: 3 вида, фильтры, регистрация, лист ожидания, ICS, QR"],
  ["CMS", "—", "Workflow публикаций, история версий, порядок блоков главной, RBAC (15 ролей), журнал"],
  ["Доступность", "—", "WCAG 2.2 AA как цель: skip-link, фокус, семантика, reduced motion, текстовые альтернативы карт"],
];

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "О проекте" }]} eyebrow="KRSU Digital University · KRSU Alumni" title="О демонстрационной концепции" lead="Независимый интерактивный Proof of Concept цифровой экосистемы КРСУ. Рабочие названия — не утверждённый ребрендинг." />
      <Container className="space-y-12 py-12">
        <Notice>Демонстрационная концепция. Не является официальным сайтом КРСУ. Официальные данные перенесены с krsu.kg 11.12.2026 и помечены; всё остальное — синтетические данные с меткой DEMO. Реальные заявки не собираются, платежи не проводятся, университетские системы не подключены.</Notice>
        <section><h2 className="t-h2">Что реализовано</h2>
          <ul className="mt-6 grid gap-3 text-[0.95rem] sm:grid-cols-2 lg:grid-cols-3">{["Публичный портал и главная", "Портал абитуриента и помощник", "Каталог программ, сравнение", "Студенческие сервисы и демо-кабинет", "Научный портал с каталогом проектов", "Международная деятельность и карта партнёров", "Медиацентр: категории, поиск, архив, RSS", "KRSU Alumni — все модули", "Мероприятия с регистрацией", "Глобальный поиск и помощник", "Админ-панель / CMS / RBAC", "Design System", "Режим презентации", "Многоязычность интерфейса (ru; ky/en — черновик)", "API (OpenAPI), схема PostgreSQL, миграции", "Документация для IT-отдела"].map((x) => <li key={x} className="border-l-2 border-gold bg-ivory px-4 py-3">{x}</li>)}</ul>
        </section>
        <section><h2 className="t-h2">Отличия от действующего сайта</h2>
          <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><caption className="sr-only">Сравнение</caption><thead><tr className="border-b-2 border-navy"><th scope="col" className="p-3">Область</th><th scope="col" className="p-3">Сейчас (krsu.kg)</th><th scope="col" className="p-3">В концепции</th></tr></thead><tbody>{ROWS.map(([a, b, c]) => <tr key={a} className="border-b border-line"><th scope="row" className="p-3 font-semibold">{a}</th><td className="p-3 text-muted">{b}</td><td className="p-3">{c}</td></tr>)}</tbody></table></div>
          <p className="mt-3 t-caption text-muted">Наблюдения о текущем сайте — по публично доступным страницам; подробности и гипотезы разделены в docs/CURRENT_SITE_AUDIT.md.</p>
        </section>
        <section><h2 className="t-h2">Для IT-отдела</h2><ul className="mt-4 flex flex-wrap gap-2">{[["Design System", "/design-system"], ["Режим презентации", "/presentation"], ["Админ-панель", "/admin"], ["Карта сайта", "/site-map"]].map(([l, h]) => <li key={h}><Link href={h} className="block border border-line px-4 py-2 hover:border-navy">{l}</Link></li>)}</ul><p className="mt-4 text-muted">Исходный код, документация (docs/), OpenAPI, миграции PostgreSQL и инструкция по развёртыванию — в репозитории проекта.</p></section>
      </Container>
    </>
  );
}
