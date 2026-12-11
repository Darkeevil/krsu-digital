import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Breadcrumbs, Demo, Badge, Notice, LinkButton } from "@/components/ui";
import { NewsCard } from "@/components/cards";
import { Track } from "@/components/client";
import { Share } from "./Share";
import { NEWS } from "@/lib/seed";
import { db } from "@/lib/store";
import { fmtDate } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug: _s } = await params; const n = NEWS.find((x) => x.slug === _s); return n ? { title: n.title, description: n.lead, openGraph: { type: "article", title: n.title } } : {}; }

export default async function Page({ params }: P) {
  const { slug } = await params;
  const n = NEWS.find((x) => x.slug === slug);
  const c = db().cms.news[slug];
  if (!n || !c || c.status !== "published") notFound();
  const related = NEWS.filter((x) => x.category === n.category && x.slug !== n.slug && db().cms.news[x.slug]?.status === "published").slice(0, 3);
  return (
    <article>
      <Track event="news_view" />
      <header className="border-b border-line bg-ivory"><Container className="py-10 sm:py-14">
        <Breadcrumbs items={[{ label: "Медиацентр", href: "/media" }, { label: n.category, href: `/media?cat=${encodeURIComponent(n.category)}` }]} />
        <p className="mt-6 flex flex-wrap items-center gap-2 text-sm"><span className="font-semibold text-burgundy">{n.category}</span><span aria-hidden>·</span><time dateTime={n.date}>{fmtDate(n.date)}</time><span aria-hidden>·</span><span className="text-muted">{n.author}</span>{n.demo ? <Demo /> : <Badge tone="ok">официальный заголовок</Badge>}</p>
        <h1 className="t-h1 mt-4 max-w-4xl">{c.title}</h1>
        <p className="mt-5 max-w-3xl text-lg text-muted">{n.lead}</p>
      </Container></header>
      <Container className="grid gap-12 py-12 lg:grid-cols-[1fr_280px]">
        <div className="prose-measure space-y-5 text-lg leading-relaxed">
          {n.demo ? n.body.map((p, i) => <p key={i}>{p}</p>) : (
            <Notice>Текст официальной новости не переписывается в демо. <a href={n.source} className="font-semibold underline">Читать на krsu.kg</a> — в production полный текст импортируется без изменения смысла (см. CONTENT_MIGRATION.md).</Notice>
          )}
          {n.demo && <div className="concept-visual aspect-[16/9]" role="img" aria-label="Место для фотографии из галереи статьи" />}
          <p className="t-caption text-muted">Источники: {n.source ? <a className="underline" href={n.source}>krsu.kg — Новости</a> : "демонстрационный материал"}</p>
        </div>
        <aside className="space-y-6"><Share title={c.title} /><LinkButton href="/media" variant="secondary" className="w-full">Все новости</LinkButton></aside>
      </Container>
      {related.length > 0 && <section aria-labelledby="rel" className="border-t border-line bg-ivory"><Container className="py-12"><h2 id="rel" className="t-h2">Связанные материалы</h2><div className="mt-8 grid gap-10 md:grid-cols-3">{related.map((r) => <NewsCard key={r.slug} n={r} />)}</div></Container></section>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: c.title, datePublished: n.date, author: { "@type": "Organization", name: n.author } }) }} />
    </article>
  );
}
