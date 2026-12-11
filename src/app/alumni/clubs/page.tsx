import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Demo, Notice } from "@/components/ui";
import { CLUBS } from "@/lib/seed";

export const metadata: Metadata = { title: "Клубы выпускников" };
export default function Page() {
  const groups = [["Региональные", CLUBS.filter((c) => c.region !== "Профессиональный")], ["Профессиональные", CLUBS.filter((c) => c.region === "Профессиональный")]] as const;
  return (
    <>
      <PageHeader crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Клубы" }]} eyebrow="KRSU Alumni" title="Клубы и сообщества" lead="Региональные и профессиональные сообщества выпускников. Новые клубы создаются через административную панель по заявке координатора." />
      <Container className="space-y-12 py-10">
        <Notice>Все клубы ниже — демонстрационные примеры, а не существующие подразделения Ассоциации.</Notice>
        {groups.map(([t, list]) => (
          <section key={t} aria-labelledby={`g-${t}`}><h2 id={`g-${t}`} className="t-h2">{t}</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <li key={c.slug}><Link href={`/alumni/clubs/${c.slug}`} className="group flex h-full flex-col border border-line p-6 hover:border-navy"><p className="t-caption font-semibold text-burgundy">{c.region} <Demo /></p><p className="mt-2 t-h3 !text-xl group-hover:underline">{c.name}</p><p className="mt-2 flex-1 text-sm text-muted">Координатор: {c.coordinator}</p><p className="mt-4 text-sm font-semibold">{c.members} участников (демо)</p></Link></li>)}</ul>
          </section>
        ))}
      </Container>
    </>
  );
}
