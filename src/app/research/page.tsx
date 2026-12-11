import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { UNITS } from "@/lib/seed";
import { Projects } from "./Projects";

export const metadata: Metadata = { title: "Наука и инновации", description: "Научные институты и центры, проекты, публикации, гранты и конференции КРСУ." };

const SECTIONS = ["Научная деятельность", "Исследовательские центры", "Лаборатории", "Научные проекты", "Публикации", "Конференции", "Гранты", "Научные конкурсы", "Молодые учёные", "Инновационные разработки", "Международное научное сотрудничество"];

export default function Page() {
  return (
    <>
      <PageHeader dark crumbs={[{ label: "Наука" }]} eyebrow="Наука и инновации" title="Научный портал" lead="Научно-исследовательские институты и центры, проекты и публикации. Каталог проектов демонстрационный; интеграция с ORCID/Crossref — после согласования API." />
      <Section title="Научные институты и центры" eyebrow="Структура (krsu.kg)">
        <ul className="grid gap-px bg-line sm:grid-cols-3">{UNITS.filter((u) => u.kind === "research").map((u) => <li key={u.id} className="bg-white p-6"><p className="font-serif text-xl">{u.name}</p><a href={u.source} className="mt-2 inline-block t-caption text-muted underline">Источник: krsu.kg</a></li>)}</ul>
        <ul className="mt-8 flex flex-wrap gap-2">{SECTIONS.map((s) => <li key={s} className="border border-line px-3 py-1.5 text-sm">{s}</li>)}</ul>
        <p className="mt-3 t-caption text-muted">Разделы научного портала. Цифровая платформа «Наука» КРСУ: <a href="https://www.krsu.kg/nauka-i-innovacii/nauka-rulit/" className="underline">krsu.kg/nauka-i-innovacii/nauka-rulit/</a></p>
      </Section>
      <Section id="projects" tone="ivory" title="Каталог научных проектов" eyebrow="Демо-данные"><Projects /></Section>
    </>
  );
}
