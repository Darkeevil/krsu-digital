import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, PageHeader } from "@/components/ui";
import { MAIN_NAV } from "@/lib/site";
import { UNIVERSITY_PAGES } from "../content";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => Object.keys(UNIVERSITY_PAGES).map((slug) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const p = UNIVERSITY_PAGES[(await params).slug]; return p ? { title: p.title, description: p.lead } : {}; }

export default async function Page({ params }: P) {
  const { slug } = await params;
  const p = UNIVERSITY_PAGES[slug];
  if (!p) notFound();
  const links = MAIN_NAV[0].children!.flatMap((c) => c.links);
  return (
    <>
      <PageHeader crumbs={[{ label: "Университет", href: "/university" }, { label: p.title }]} eyebrow="Университет" title={p.title} lead={p.lead} />
      <Container className="grid gap-12 py-12 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Раздел «Университет»" className="hidden lg:block"><ul className="sticky top-28 space-y-1 border-l border-line">{links.map((l) => { const on = l.href === `/university/${slug}`; return <li key={l.href}><Link href={l.href} aria-current={on ? "page" : undefined} className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm ${on ? "border-burgundy font-semibold text-burgundy" : "border-transparent hover:text-navy"}`}>{l.label}</Link></li>; })}</ul></nav>
        <div className="prose-measure space-y-5 text-[1.0625rem]">{p.body}</div>
      </Container>
    </>
  );
}
