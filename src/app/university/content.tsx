import { FileText, ExternalLink } from "lucide-react";
import { UNITS } from "@/lib/seed";
import { OFFICIAL } from "@/lib/site";
import { Notice, Badge } from "@/components/ui";

const K = "https://www.krsu.kg";
const Src = ({ href, label = "Официальный источник" }: { href: string; label?: string }) => <a href={href} className="inline-flex items-center gap-1 font-semibold text-navy underline" target="_blank" rel="noopener noreferrer">{label}<ExternalLink className="size-3.5" aria-hidden /></a>;
const Pending = ({ href, what }: { href: string; what: string }) => <Notice>{what} переносятся только после проверки источника. До этого страница ведёт на официальный раздел: <Src href={href} />. Демо не создаёт вымышленных сведений.</Notice>;
const Docs = ({ items }: { items: [string, string][] }) => <ul className="divide-y divide-line border-y border-line">{items.map(([t, h]) => <li key={t}><a href={h} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 py-4"><FileText className="size-5 shrink-0 text-burgundy" aria-hidden /><span className="group-hover:underline">{t}</span><span className="ml-auto t-caption text-muted">krsu.kg</span></a></li>)}</ul>;

export const UNIVERSITY_PAGES: Record<string, { title: string; lead: string; body: React.ReactNode }> = {
  about: { title: "Об университете", lead: OFFICIAL.fullName + ".", body: <><p>КРСУ — {OFFICIAL.legalName}. Университет реализует программы колледжа, бакалавриата, специалитета, магистратуры, аспирантуры, докторантуры (PhD), интернатуры и ординатуры (по меню официального сайта).</p><p>Ключевые показатели (krsu.kg, {OFFICIAL.checkedAt}): 8 557 обучающихся, 1 512 сотрудников, 14 корпусов, 165 направлений.</p><Notice>Расширенное описание университета переносится из раздела «Сведения об образовательной организации»: <Src href={`${K}/vikon/sveden/`} />.</Notice></> },
  history: { title: "История", lead: "Хронология университета.", body: <Pending href={`${K}/universitet/`} what="Даты и события истории университета" /> },
  mission: { title: "Миссия и ценности", lead: "Миссия, ценности и принципы университета.", body: <Pending href={`${K}/universitet/`} what="Формулировки миссии и ценностей" /> },
  strategy: { title: "Стратегия развития", lead: "Программа и стратегия развития университета.", body: <Pending href={`${K}/universitet/`} what="Положения стратегии развития" /> },
  leadership: { title: "Руководство", lead: "Ректорат университета.", body: <><Pending href={`${K}/universitet/`} what="ФИО, должности и фотографии руководства" /><p className="t-caption text-muted">Фотографии руководства не генерируются. Карточки заполняются из CMS после согласования с Управлением информационной политики.</p></> },
  council: { title: "Учёный совет", lead: "Состав и решения Учёного совета.", body: <Pending href={`${K}/universitet/`} what="Состав Учёного совета и решения" /> },
  structure: {
    title: "Структура университета", lead: "Институты, академии, колледж и научные подразделения (по данным krsu.kg/obrazovanie/fakultety/).",
    body: <div className="not-prose space-y-6">{UNITS.map((u) => (
      <section key={u.id} id={u.id} className="scroll-mt-28 border border-line p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="font-serif text-2xl">{u.name}</h2><Badge tone="ok">krsu.kg</Badge></div>
        {u.schools.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">{u.schools.map((s) => <li key={s}>{s}</li>)}</ul>}
        <p className="mt-3 text-sm">{u.address && <>{u.address}. </>}{u.email && <a className="text-navy underline" href={`mailto:${u.email}`}>{u.email}</a>}</p>
        <p className="mt-2 t-caption"><Src href={u.source} label="Страница подразделения" /></p>
      </section>
    ))}<section id="college" className="sr-only">Колледж — см. выше</section></div>,
  },
  documents: { title: "Документы", lead: "Устав, положения, нормативные документы.", body: <Docs items={[["Все документы", `${K}/universitet/`], ["Положения по образовательной деятельности", `${K}/universitet/`], ["Устав", `${K}/universitet/`], ["Свидетельство о государственной регистрации", `${K}/universitet/`]]} /> },
  licenses: { title: "Лицензии и аккредитации", lead: "Лицензии, государственная, общественная и международная аккредитация.", body: <><Docs items={[["Лицензии", `${K}/universitet/`], ["Государственная аккредитация (аттестация)", `${K}/universitet/`], ["Общественная аккредитация", `${K}/universitet/`], ["Международная аккредитация", `${K}/universitet/`]]} /><Notice>Рейтинги и аккредитации отображаются только с документальным подтверждением.</Notice></> },
  partners: { title: "Партнёры", lead: "Стратегические и академические партнёры.", body: <Pending href={`${K}/mezhdunarodnaya-deyatelnost/`} what="Перечень партнёров и логотипы" /> },
  campus: { title: "Кампусы и корпуса", lead: "14 корпусов университета.", body: <><ul className="divide-y divide-line border-y border-line">{[["Главный корпус", "г. Бишкек, ул. Киевская, 44"], ["Политехнический институт", "г. Бишкек, ул. Анкара, 76"], ["Социо-гуманитарный институт, Академия образования", "г. Бишкек, пр. Чуй, 272"], ["Институт клинической медицины", "г. Бишкек, мкр. Аламедин-1, 31/1"]].map(([n, a]) => <li key={n} className="grid gap-1 py-4 sm:grid-cols-[1fr_1fr]"><span className="font-semibold">{n}</span><span className="text-muted">{a}</span></li>)}</ul><p className="t-caption text-muted">Адреса — со страниц институтов на krsu.kg. Полный список 14 корпусов и виртуальный тур — после предоставления материалов.</p></> },
  vacancies: { title: "Вакансии университета", lead: "Работа в КРСУ.", body: <Pending href={`${K}/universitet/`} what="Вакансии университета" /> },
  anticorruption: { title: "Противодействие коррупции", lead: "Куда обращаться и как сообщить о нарушении.", body: <><p>На официальном сайте опубликован материал «Противодействие коррупции: куда обращаться?» (11 декабря 2026).</p><Pending href={`${K}/universitet/`} what="Каналы обращений и нормативные документы" /></> },
  contacts: { title: "Контакты", lead: "Адрес, телефоны и реквизиты.", body: <><dl className="divide-y divide-line border-y border-line">{[["Адрес", OFFICIAL.address], ["Горячая линия приёмной комиссии", OFFICIAL.admissionsHotline], ["Официальный сайт", "www.krsu.kg"], ["Telegram", "t.me/krsu_official"]].map(([k, v]) => <div key={k} className="grid gap-1 py-4 sm:grid-cols-[260px_1fr]"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl><p><Src href={`${K}/universitet/kontakty-i-rekvizity/`} label="Контакты и реквизиты на krsu.kg" /></p></> },
};
