import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { EventCard } from "@/components/cards";
import { EVENTS } from "@/lib/seed";
import { Partners } from "./Partners";

export const metadata: Metadata = { title: "Международная деятельность", description: "Партнёры, академическая мобильность, программы обмена и совместные программы КРСУ." };

const BLOCKS = [["Академическая мобильность", "Входящая и исходящая мобильность студентов и преподавателей (разделы krsu.kg)."], ["Программы обмена", "Семестровые и летние программы с университетами-партнёрами."], ["Совместные программы", "Программы двойных дипломов и совместные модули."], ["Международные проекты", "Исследовательские и образовательные проекты с зарубежными партнёрами."], ["Иностранным студентам", "Отдел по работе с иностранными студентами: визы, регистрация, адаптация."], ["Контакты", "Управление международных связей КРСУ."]];

export default function Page() {
  return (
    <>
      <PageHeader dark crumbs={[{ label: "Международная деятельность" }]} eyebrow="International" title="Международная деятельность" lead="Карта партнёрств, мобильность и совместные программы. Записи партнёров на карте — демонстрационные до получения подтверждённого перечня." />
      <Section title="Карта международных партнёрств" eyebrow="Интерактивно"><Partners /></Section>
      <Section tone="ivory" title="Направления">
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">{BLOCKS.map(([t, d]) => <li key={t} className="bg-white p-6"><p className="font-semibold">{t}</p><p className="mt-2 text-sm text-muted">{d}</p></li>)}</ul>
      </Section>
      <Section title="Международные мероприятия"><div className="grid gap-5 md:grid-cols-3">{EVENTS.filter((e) => /Международ|иностран/i.test(e.title + e.category)).map((e) => <EventCard key={e.slug} e={e} />)}</div></Section>
    </>
  );
}
