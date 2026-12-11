import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Breadcrumbs, Demo, Notice, LinkButton } from "@/components/ui";
import { Avatar } from "@/components/cards";
import { STORIES, unitName } from "@/lib/seed";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params; return { title: STORIES.find((s) => s.slug === slug)?.title }; }
export default async function Page({ params }: P) {
  const { slug } = await params;
  const s = STORIES.find((x) => x.slug === slug);
  if (!s) notFound();
  return (
    <article>
      <header className="bg-ivory"><Container className="py-12">
        <Breadcrumbs items={[{ label: "Выпускники", href: "/alumni" }, { label: "Истории", href: "/alumni/stories" }, { label: s.title }]} />
        <p className="mt-8 t-eyebrow">{s.category} <Demo /></p>
        <h1 className="t-h1 mt-3 max-w-4xl">{s.title}</h1>
        <div className="mt-8 flex items-center gap-4"><Avatar name={s.name} size={64} /><div><p className="font-semibold">{s.name}</p><p className="text-sm text-muted">выпуск {s.year} · {unitName(s.unit)}</p></div></div>
      </Container></header>
      <Container className="prose-measure space-y-6 py-12 text-lg leading-relaxed">
        <Notice>{s.lead}</Notice>
        <p>Здесь размещается полная редакционная статья: путь выпускника после университета, ключевые решения, проекты и советы студентам. Текст проходит согласование с героем материала.</p>
        <blockquote className="border-l-4 border-gold py-2 pl-6 font-serif text-2xl leading-snug text-navy">«{s.quote}»<footer className="mt-2 font-sans text-sm text-muted">— демонстрационная цитата вымышленного персонажа</footer></blockquote>
        <div className="grid grid-cols-2 gap-3"><div className="concept-visual aspect-[4/3]" role="img" aria-label="Место для фотографии" /><div className="concept-visual aspect-[4/3]" role="img" aria-label="Место для фотографии" /></div>
        <LinkButton href="/alumni/stories#share" variant="secondary">Рассказать свою историю</LinkButton>
      </Container>
    </article>
  );
}
