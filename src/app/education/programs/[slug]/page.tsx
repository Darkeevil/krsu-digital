import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { Container, PageHeader, LinkButton, Notice, Demo } from "@/components/ui";
import { ProgramCard } from "@/components/cards";
import { Track } from "@/components/client";
import { PROGRAMS, unitName, UNITS } from "@/lib/seed";
import { OFFICIAL, fmtNum } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug: _s } = await params; const p = PROGRAMS.find((x) => x.slug === _s);
  return p ? { title: `${p.title} — ${p.level}`, description: p.description } : {};
}

export default async function Page({ params }: P) {
  const { slug: _s } = await params; const p = PROGRAMS.find((x) => x.slug === _s);
  if (!p) notFound();
  const u = UNITS.find((x) => x.id === p.unit)!;
  const rows: [string, React.ReactNode][] = [
    ["Код направления", p.code], ["Уровень", p.level], ["Квалификация", p.qualification], ["Институт", unitName(p.unit)], ["Школа / кафедра", p.school],
    ["Срок обучения", `${p.years} ${p.years === 1 ? "год" : p.years < 5 ? "года" : "лет"}`], ["Форма", p.form], ["Язык", p.lang],
    ["Стоимость в год", p.tuitionDemo ? <span key="c">{fmtNum(p.tuitionDemo)} сом <Demo /> <span className="t-caption text-muted">не является официальной стоимостью</span></span> : "Уточняйте в приёмной комиссии"],
    ["Бюджетные места", p.budget ? "Предусмотрены (демо)" : "Нет подтверждённых данных"],
  ];
  return (
    <>
      <Track event="program_view" props={{ slug: p.slug }} />
      <PageHeader crumbs={[{ label: "Образование", href: "/education" }, { label: p.title }]} eyebrow={`${p.level} · ${p.code}`} title={p.title} lead={p.description}>
        <div className="flex flex-wrap gap-3"><LinkButton href={`/admissions?program=${p.slug}#assistant`} variant="accent">Как поступить</LinkButton><LinkButton href={`/education/compare?ids=${p.slug}`} variant="secondary">Сравнить</LinkButton></div>
      </PageHeader>
      <Container className="grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          <Notice>Карточка демонстрационная: описание, стоимость и бюджетные места — тестовые. Структура института взята с krsu.kg. Все поля редактируются в CMS (таблицы educational_programs, program_translations).</Notice>
          <section aria-labelledby="facts"><h2 id="facts" className="t-h3">Основные сведения</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line">{rows.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[220px_1fr]"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          </section>
          <section aria-labelledby="req"><h2 id="req" className="t-h3">Вступительные требования</h2><p className="mt-3 text-muted">Перечень вступительных испытаний и минимальные баллы публикует приёмная комиссия в правилах приёма текущего года. Демо не воспроизводит официальные правила.</p></section>
          <section aria-labelledby="plan"><h2 id="plan" className="t-h3">Учебный план</h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">{Array.from({ length: Math.min(p.years, 4) }, (_, i) => <li key={i} className="border border-line p-4"><p className="t-caption font-semibold text-burgundy">{i + 1} год</p><p className="mt-1 text-sm">{["Фундаментальные дисциплины", "Профильные модули", "Проектная практика", "Специализация и итоговая работа"][i]} <Demo /></p></li>)}</ol>
          </section>
          <section aria-labelledby="career"><h2 id="career" className="t-h3">Перспективы трудоустройства</h2><ul className="mt-4 flex flex-wrap gap-2">{p.careers.map((c) => <li key={c} className="border border-line px-3 py-1.5 text-sm">{c}</li>)}</ul></section>
          <section aria-labelledby="docs"><h2 id="docs" className="t-h3">Документы</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">{["Образовательная программа (PDF)", "Учебный план (PDF)", "Аннотации дисциплин (PDF)"].map((d) => <li key={d} className="flex items-center gap-3 py-3"><FileText className="size-5 text-burgundy" aria-hidden /><span>{d}</span><span className="ml-auto t-caption text-muted">появится после загрузки в CMS</span></li>)}</ul>
          </section>
        </div>
        <aside className="space-y-6">
          <div className="border border-line bg-ivory p-6"><p className="t-eyebrow">Контакты</p><p className="mt-2 font-semibold">{u.name}</p>{u.address && <p className="mt-1 text-sm text-muted">{u.address}</p>}{u.email && <p className="mt-1 text-sm"><a className="text-navy underline" href={`mailto:${u.email}`}>{u.email}</a></p>}<p className="mt-3 text-sm">Приёмная комиссия: <a href="tel:+996777431211" className="text-navy underline">{OFFICIAL.admissionsHotline}</a></p><a href={u.source} className="mt-3 inline-block t-caption text-muted underline">Источник: krsu.kg</a></div>
          <div><p className="t-eyebrow mb-4">Похожие программы</p><div className="grid gap-4">{PROGRAMS.filter((x) => x.unit === p.unit && x.slug !== p.slug).slice(0, 2).map((x) => <ProgramCard key={x.slug} p={x} />)}</div></div>
        </aside>
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "EducationalOccupationalProgram", name: p.title, educationalProgramMode: p.form, timeToComplete: `P${p.years}Y`, provider: { "@type": "CollegeOrUniversity", name: "КРСУ им. Б.Н. Ельцина" } }) }} />
    </>
  );
}
