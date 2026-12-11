import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHeader, Notice, LinkButton } from "@/components/ui";
import { ActionButton } from "@/components/client";
import { EventCard } from "@/components/cards";
import { CLUBS, EVENTS } from "@/lib/seed";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { db } from "@/lib/store";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params; return { title: CLUBS.find((c) => c.slug === slug)?.name }; }

export default async function Page({ params }: P) {
  const { slug } = await params;
  const c = CLUBS.find((x) => x.slug === slug);
  if (!c) notFound();
  const s = await getSession();
  const requested = s && db().clubRequests.some((r) => r.club === slug && r.userId === s.id);
  const evs = EVENTS.filter((e) => e.category === "Встреча выпускников").slice(0, 2);
  return (
    <>
      <PageHeader crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Клубы", href: "/alumni/clubs" }, { label: c.name }]} eyebrow={`${c.region} · демо-клуб`} title={c.name} lead={c.description} />
      <Container className="grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          <section><h2 className="t-h3">Мероприятия клуба</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{evs.map((e) => <EventCard key={e.slug} e={e} />)}</div></section>
          <section><h2 className="t-h3">Новости клуба</h2><p className="mt-3 text-muted">Новостей пока нет. Координатор публикует их через CMS.</p></section>
          <section><h2 className="t-h3">Правила участия</h2><p className="mt-3 text-muted">{c.rules}</p></section>
        </div>
        <aside className="h-fit space-y-4 border border-line bg-ivory p-6">
          <dl className="space-y-2 text-sm"><div><dt className="text-muted">Координатор</dt><dd className="font-semibold">{c.coordinator}</dd></div><div><dt className="text-muted">Участников</dt><dd className="font-semibold">{c.members} (демо)</dd></div></dl>
          {!s ? <LinkButton href={`/login?next=/alumni/clubs/${slug}`} className="w-full">Войти, чтобы вступить</LinkButton>
            : !can(s.role, "alumni.directory") ? <Notice tone="info">Вступление доступно подтверждённым выпускникам.</Notice>
            : requested ? <Notice tone="ok">Запрос на вступление отправлен координатору.</Notice>
            : <ActionButton url={`/api/clubs/${slug}/join`} done="Запрос отправлен координатору">Запрос на вступление</ActionButton>}
        </aside>
      </Container>
    </>
  );
}
