import type { Metadata } from "next";
import { PageHeader, Section, LinkButton, Badge, Demo } from "@/components/ui";
import { EventCard } from "@/components/cards";
import { db } from "@/lib/store";
import { EMPLOYERS, EVENTS } from "@/lib/seed";
import { Board } from "./Board";

export const metadata: Metadata = { title: "KRSU Career Hub — вакансии и стажировки" };
export default function Page() {
  const vac = db().vacancies.filter((v) => v.status === "published");
  return (
    <>
      <PageHeader dark crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Career Hub" }]} eyebrow="KRSU Career Hub" title="Карьерная платформа" lead="Вакансии, стажировки и практика от проверенных работодателей и выпускников. Каждая публикация проходит модерацию карьерного центра.">
        <div className="flex flex-wrap gap-3"><LinkButton href="/alumni/careers/post" variant="accent">Разместить вакансию</LinkButton><LinkButton href="/alumni/mentorship" variant="inverse">Карьерная консультация</LinkButton></div>
      </PageHeader>
      <Section title="Вакансии, стажировки, практика"><Board items={vac} employers={EMPLOYERS.map((e) => ({ id: e.id, name: e.name }))} /></Section>
      <Section tone="ivory" title="Карьерные мероприятия и мастер-классы"><div className="grid gap-5 md:grid-cols-3">{EVENTS.filter((e) => ["Карьерная ярмарка", "Мастер-класс", "Вебинар"].includes(e.category)).slice(0, 3).map((e) => <EventCard key={e.slug} e={e} />)}</div></Section>
      <Section id="employers" title="Работодатели">
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-5">{EMPLOYERS.map((e) => <li key={e.id} className="bg-white p-5"><p className="font-semibold">{e.name}</p><p className="mt-1 t-caption text-muted">{e.industry} · {e.city}</p><div className="mt-2 flex gap-1.5">{e.verified ? <Badge tone="ok">проверен</Badge> : <Badge tone="warn">на проверке</Badge>}<Demo /></div></li>)}</ul>
        <div className="mt-8 grid gap-8 md:grid-cols-3">{[["Подготовка резюме", "Шаблоны и разбор резюме с карьерным консультантом."], ["Карьерные консультации", "Индивидуальные встречи с наставниками и карьерным центром."], ["Работодателям", "Регистрация компании, публикация вакансий через модерацию, участие в ярмарках."]].map(([t, d]) => <div key={t} className="border-t-2 border-navy pt-4"><p className="font-semibold">{t}</p><p className="mt-2 text-sm text-muted">{d}</p></div>)}</div>
      </Section>
    </>
  );
}
