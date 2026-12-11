import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Section, Demo, Notice } from "@/components/ui";
import { Avatar } from "@/components/cards";
import { SubmissionForm } from "@/components/forms";
import { STORIES, STORY_CATS, unitName } from "@/lib/seed";

export const metadata: Metadata = { title: "Истории выпускников" };
export default async function Page({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const list = STORIES.filter((s) => !cat || s.category === cat);
  return (
    <>
      <PageHeader crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Истории" }]} eyebrow="Alumni Stories" title="Истории выпускников" lead="Редакционный раздел о карьерах и проектах выпускников." />
      <Container className="py-10">
        <Notice>Все истории и персонажи — вымышленные демо-материалы. Реальные истории публикуются только с согласия выпускника и после модерации; цитаты не приписываются реальным людям.</Notice>
        <nav aria-label="Категории" className="mt-6 flex gap-2 overflow-x-auto pb-2">{["", ...STORY_CATS].map((c) => <Link key={c} href={c ? `/alumni/stories?cat=${encodeURIComponent(c)}` : "/alumni/stories"} aria-current={(cat ?? "") === c ? "page" : undefined} className={`shrink-0 border px-3 py-1.5 text-sm ${(cat ?? "") === c ? "border-navy bg-navy text-white" : "border-line"}`}>{c || "Все"}</Link>)}</nav>
        <ul className="mt-8 grid gap-10 md:grid-cols-2 lg:grid-cols-3">{list.map((s) => (
          <li key={s.slug}><Link href={`/alumni/stories/${s.slug}`} className="group block border-t-2 border-gold pt-5"><div className="flex items-center gap-3"><Avatar name={s.name} size={44} /><div><p className="font-semibold">{s.name}</p><p className="t-caption text-muted">выпуск {s.year} · {unitName(s.unit)}</p></div></div><p className="mt-4 t-caption font-semibold text-burgundy">{s.category} <Demo /></p><p className="mt-1 font-serif text-2xl leading-snug group-hover:underline">{s.title}</p></Link></li>
        ))}</ul>
      </Container>
      <Section id="share" tone="ivory" title="Рассказать свою историю">
        <div className="max-w-2xl"><SubmissionForm kind="story" submitLabel="Отправить на модерацию" success="История поступит редактору Ассоциации на модерацию. Публикация — только с вашего согласия." fields={[{ name: "name", label: "Имя", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "year", label: "Год выпуска" }, { name: "category", label: "Категория", options: STORY_CATS }, { name: "story", label: "Ваша история", textarea: true, required: true }]} /></div>
      </Section>
    </>
  );
}
