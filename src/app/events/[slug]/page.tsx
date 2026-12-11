import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import crypto from "node:crypto";
import { CalendarDays, MapPin, Users, Mic } from "lucide-react";
import { Container, PageHeader, Demo, Badge, LinkButton, Notice } from "@/components/ui";
import { ActionButton } from "@/components/client";
import { EVENTS } from "@/lib/seed";
import { db } from "@/lib/store";
import { getSession } from "@/lib/auth";
import { fmtDate } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug: _s } = await params; const e = EVENTS.find((x) => x.slug === _s); return e ? { title: e.title, description: e.description } : {}; }

export default async function Page({ params }: P) {
  const { slug } = await params;
  const e = EVENTS.find((x) => x.slug === slug);
  if (!e) notFound();
  const s = await getSession();
  const regs = db().registrations[e.slug] ?? [];
  const taken = regs.filter((r) => r.status === "registered").length;
  const mine = s && regs.find((r) => r.userId === s.id);
  const waitPos = mine?.status === "waitlist" ? regs.filter((r) => r.status === "waitlist").findIndex((r) => r.userId === s!.id) + 1 : 0;
  // Ticket QR carries an opaque token only — no name or contacts. Production: server-side check-in endpoint validates it.
  const ticket = mine?.status === "registered" ? await QRCode.toString(`KRSU-DEMO-TICKET:${crypto.createHash("sha256").update(`${e.slug}:${s!.id}`).digest("hex").slice(0, 16)}`, { type: "svg", margin: 1, color: { dark: "#10243B", light: "#FFFFFF" } }) : null;

  return (
    <>
      <PageHeader crumbs={[{ label: "Мероприятия", href: "/events" }, { label: e.title }]} eyebrow={`${e.category} · ${e.audience}`} title={e.title} lead={e.description} />
      <Container className="grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <div className="concept-visual aspect-[16/7]" role="img" aria-label="Обложка мероприятия (концептуальная)" />
          <dl className="grid gap-5 sm:grid-cols-2">
            {[[CalendarDays, "Дата и время", `${fmtDate(e.start, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })} — ${fmtDate(e.end, { hour: "2-digit", minute: "2-digit" })} (Бишкек)`], [MapPin, "Место", `${e.place} · ${e.format}`], [Users, "Организатор", e.organizer], [Mic, "Спикеры", e.speakers.join(", ")]].map(([I, k, v]) => {
              const Icon = I as typeof CalendarDays;
              return <div key={k as string} className="flex gap-3"><Icon className="mt-1 size-5 shrink-0 text-burgundy" aria-hidden /><div><dt className="t-caption text-muted">{k as string}</dt><dd className="font-semibold">{v as string}</dd></div></div>;
            })}
          </dl>
          <section aria-labelledby="prog"><h2 id="prog" className="t-h3">Программа</h2><ol className="mt-4 divide-y divide-line border-y border-line">{e.program.map((p, i) => <li key={p} className="flex gap-4 py-3"><span className="font-serif text-xl text-gold">{String(i + 1).padStart(2, "0")}</span>{p}</li>)}</ol></section>
        </div>
        <aside className="h-fit space-y-5 border border-line bg-ivory p-6 lg:sticky lg:top-28">
          <div className="flex items-center justify-between"><p className="font-semibold">Регистрация</p><Demo /></div>
          <p className="text-sm">Мест: {e.capacity} · занято: {Math.min(taken, e.capacity)} {taken >= e.capacity && <Badge tone="warn">мест нет — лист ожидания</Badge>}</p>
          {!s ? <><p className="text-sm text-muted">Войдите под демо-аккаунтом, чтобы зарегистрироваться.</p><LinkButton href={`/login?next=/events/${e.slug}`} className="w-full">Войти</LinkButton></>
            : mine ? (
              <>
                <Notice tone="ok">{mine.status === "registered" ? "Вы зарегистрированы." : `Вы в листе ожидания: позиция ${waitPos}. При освобождении места регистрация подтвердится автоматически.`}</Notice>
                {ticket && <figure className="bg-white p-4 text-center"><div className="mx-auto w-40" dangerouslySetInnerHTML={{ __html: ticket }} /><figcaption className="mt-2 t-caption text-muted">QR-билет для отметки на входе (демо, без персональных данных)</figcaption></figure>}
                <ActionButton url={`/api/events/${e.slug}/register`} method="DELETE" variant="secondary" confirm="Отменить участие?" done="Участие отменено">Отменить участие</ActionButton>
              </>
            ) : <ActionButton url={`/api/events/${e.slug}/register`} done={taken >= e.capacity ? "Вы добавлены в лист ожидания" : "Вы зарегистрированы"}>{taken >= e.capacity ? "Встать в лист ожидания" : "Зарегистрироваться"}</ActionButton>}
          <a href={`/api/events/${e.slug}/ics`} className="block text-sm font-semibold text-navy underline">Добавить в календарь (.ics)</a>
        </aside>
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Event", name: e.title, startDate: e.start, endDate: e.end, eventAttendanceMode: e.format === "Онлайн" ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode", location: { "@type": "Place", name: e.place }, organizer: { "@type": "Organization", name: e.organizer } }) }} />
    </>
  );
}
