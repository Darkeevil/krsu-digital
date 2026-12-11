import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHeader, Demo, Notice, Badge } from "@/components/ui";
import { Track } from "@/components/client";
import { ApplyButton } from "./ApplyButton";
import { db } from "@/lib/store";
import { EMPLOYERS } from "@/lib/seed";
import { fmtDate } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params; return { title: db().vacancies.find((v) => v.slug === slug)?.title }; }
export default async function Page({ params }: P) {
  const { slug } = await params;
  const v = db().vacancies.find((x) => x.slug === slug);
  if (!v || v.status !== "published") notFound();
  const e = EMPLOYERS.find((x) => x.id === v.employer);
  return (
    <>
      <Track event="vacancy_view" />
      <PageHeader crumbs={[{ label: "Career Hub", href: "/alumni/careers" }, { label: v.title }]} eyebrow={`${v.type} · ${v.format}`} title={v.title} lead={`${e?.name} · ${v.city}`} />
      <Container className="grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <Notice>{v.description}</Notice>
          <section><h2 className="t-h3">Требования</h2><ul className="mt-3 list-disc space-y-1 pl-5">{v.requirements.map((r) => <li key={r}>{r}</li>)}</ul></section>
          <section><h2 className="t-h3">Способ отклика</h2><p className="mt-2 text-muted">{v.apply}</p></section>
        </div>
        <aside className="h-fit space-y-4 border border-line bg-ivory p-6">
          <dl className="space-y-3 text-sm">{[["Компания", e?.name], ["Город", v.city], ["Формат", v.format], ["Занятость", v.type], ["Зарплата", v.salary ?? "не указана"], ["Срок подачи", fmtDate(v.deadline)]].map(([k, val]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold">{val}</dd></div>)}</dl>
          <div className="flex gap-2"><Demo />{v.postedBy === "alumni" && <Badge tone="navy">от выпускника</Badge>}</div>
          <ApplyButton />
        </aside>
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "JobPosting", title: v.title, datePosted: new Date().toISOString().slice(0, 10), validThrough: v.deadline, employmentType: v.type === "Полная занятость" ? "FULL_TIME" : v.type === "Частичная" ? "PART_TIME" : "INTERN", hiringOrganization: { "@type": "Organization", name: e?.name }, jobLocation: { "@type": "Place", address: v.city } }) }} />
    </>
  );
}
