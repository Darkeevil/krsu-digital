import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Section, LinkButton, Notice } from "@/components/ui";
import { SubmissionForm } from "@/components/forms";
import { EventCard } from "@/components/cards";
import { Assistant } from "./Assistant";
import { FAQ, EVENTS, PROGRAMS } from "@/lib/seed";
import { OFFICIAL } from "@/lib/site";

export const metadata: Metadata = { title: "Поступление 2026 — портал абитуриента", description: "Как поступить в КРСУ: выбор программы, приёмная кампания, документы, общежития, стипендии, иностранным абитуриентам." };

const TOPICS = [
  ["Выбор специальности", "Каталог с фильтрами по уровню, институту и языку.", "/education"], ["Приёмная кампания", "Правила приёма и сроки — на официальной странице.", "https://www.krsu.kg/postupayushhim/priemnaya-kampaniya/"],
  ["Вступительные испытания", "Формат испытаний зависит от уровня и программы.", "#assistant"], ["Необходимые документы", "Перечень публикует приёмная комиссия.", "#assistant"],
  ["Стоимость обучения", "Официальные тарифы — в приёмной комиссии.", "#contacts"], ["Бюджетные места", "Сведения о бюджетных местах — раздел «Поступающим».", "https://www.krsu.kg/postupayushhim/"],
  ["Общежития", "Порядок заселения и проживания.", "/students#housing"], ["Стипендии", "Академические и социальные стипендии.", "/students#scholarships"],
  ["Дни открытых дверей", "Ближайшие встречи с институтами.", "#open-days"], ["Иностранным абитуриентам", "Признание документов, визовая поддержка.", "#international"],
];

export default async function Page({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const { program } = await searchParams;
  return (
    <>
      <PageHeader dark crumbs={[{ label: "Абитуриентам" }]} eyebrow="Поступление 2026" title="Ваш путь в КРСУ" lead={<>Пошаговый сценарий поступления: от выбора программы до подачи документов через официальную систему приёмной комиссии. Горячая линия: <a href="tel:+996777431211" className="text-white underline">{OFFICIAL.admissionsHotline}</a>.</>}>
        <div className="flex flex-wrap gap-3"><LinkButton href="#assistant" variant="accent" size="lg">Помощник по поступлению</LinkButton><LinkButton href="/education" variant="inverse" size="lg">Выбрать программу</LinkButton></div>
      </PageHeader>

      <Section id="steps" title="Всё о поступлении" eyebrow="Разделы">
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-5">
          {TOPICS.map(([t, d, h]) => <li key={t} className="bg-white"><Link href={h} className="group block h-full p-5 hover:bg-ivory"><p className="font-semibold group-hover:underline">{t}</p><p className="mt-1 t-caption text-muted">{d}</p></Link></li>)}
        </ul>
      </Section>

      <Section id="assistant" tone="ivory" eyebrow="Интерактивно" title="Помощник по поступлению"><Assistant initialProgram={program} /></Section>

      <Section id="open-days" eyebrow="Встречи" title="Дни открытых дверей">
        <div className="grid gap-5 md:grid-cols-3">{EVENTS.filter((e) => e.audience === "Абитуриенты").map((e) => <EventCard key={e.slug} e={e} />)}</div>
      </Section>

      <Section id="international" tone="navy" eyebrow="International applicants" title="Иностранным абитуриентам">
        <div className="grid gap-8 md:grid-cols-3">
          {[["Признание документов", "Документы об образовании, полученные за рубежом, проходят процедуру признания."], ["Отдел по работе с иностранными студентами", "Консультации по визам, регистрации и проживанию — Управление международных связей."], ["Программы на английском", `${PROGRAMS.filter((p) => p.lang.includes("англ")).length} программ в демо-каталоге с частичным обучением на английском.`]].map(([t, d]) => <div key={t} className="border-t border-white/25 pt-4"><p className="font-semibold text-white">{t}</p><p className="mt-2 text-white/80">{d}</p></div>)}
        </div>
        <LinkButton href="/international" variant="inverse" className="mt-8">Международная деятельность</LinkButton>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Частые вопросы">
        <div className="max-w-3xl divide-y divide-line border-y border-line">
          {FAQ.filter((f) => f.topic === "Поступление").map((f) => (
            <details key={f.q} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{f.q}<span className="text-2xl text-burgundy transition-transform group-open:rotate-45" aria-hidden>+</span></summary><p className="mt-3 text-muted">{f.a}</p></details>
          ))}
        </div>
      </Section>

      <Section id="contacts" tone="ivory" eyebrow="Связь" title="Консультация приёмной комиссии">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="text-lg">Горячая линия: <a href="tel:+996777431211" className="font-semibold text-navy underline">{OFFICIAL.admissionsHotline}</a></p>
            <p className="text-muted">Адрес: {OFFICIAL.address}</p>
            <Notice>Демонстрационная заявка на консультацию. Подача документов в демо не имитируется — она возможна только через официальную систему приёмной комиссии.</Notice>
          </div>
          <SubmissionForm kind="consultation" success="Менеджер свяжется с вами — в production. В демо заявка видна в админ-панели." fields={[{ name: "name", label: "Имя", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "phone", label: "Телефон", type: "tel" }, { name: "level", label: "Уровень", options: ["Бакалавриат", "Специалитет", "Магистратура", "Аспирантура", "Ординатура", "Колледж"] }, { name: "message", label: "Вопрос", textarea: true }]} />
        </div>
      </Section>
      <Container />
    </>
  );
}
