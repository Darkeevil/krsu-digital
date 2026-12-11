import Link from "next/link";
import { CalendarDays, MapPin, ArrowUpRight, BadgeCheck } from "lucide-react";
import { Badge, Card, Demo } from "./ui";
import { fmtDate } from "@/lib/site";
import { unitName, type EventItem, type News, type Program, type Alumnus, type Vacancy, EMPLOYERS, COUNTRIES } from "@/lib/seed";

export function NewsCard({ n, big }: { n: News; big?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col border-t-2 border-navy pt-4">
      <div className="flex items-center gap-2 t-caption text-muted"><span className="font-semibold text-burgundy">{n.category}</span><span aria-hidden>·</span><time dateTime={n.date}>{fmtDate(n.date)}</time>{n.demo ? <Demo /> : <Badge tone="ok">krsu.kg</Badge>}</div>
      <h3 className={`mt-3 font-serif ${big ? "text-3xl leading-tight sm:text-[2.4rem]" : "text-xl leading-snug"}`}>
        <Link href={`/media/${n.slug}`} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-4">{n.title}</Link>
      </h3>
      {big && <p className="mt-3 text-muted">{n.lead}</p>}
    </article>
  );
}

export function EventCard({ e, regs }: { e: EventItem; regs?: number }) {
  const d = new Date(e.start);
  const left = regs === undefined ? null : Math.max(0, e.capacity - regs);
  return (
    <Card href={`/events/${e.slug}`}>
      <div className="flex gap-4">
        <div className="flex w-16 shrink-0 flex-col items-center border border-line py-2 text-navy" aria-hidden>
          <span className="font-serif text-3xl leading-none">{fmtDate(e.start, { day: "numeric" })}</span>
          <span className="t-caption mt-1 font-semibold">{fmtDate(e.start, { month: "short" })}</span>
        </div>
        <div className="min-w-0">
          <p className="t-caption font-semibold text-burgundy">{e.category} · {e.format}</p>
          <h3 className="mt-1 font-semibold leading-snug group-hover:underline">{e.title}</h3>
          <p className="mt-2 flex items-center gap-1.5 t-caption text-muted"><CalendarDays className="size-3.5" aria-hidden /><time dateTime={e.start}>{fmtDate(e.start, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</time></p>
          <p className="mt-1 flex items-center gap-1.5 t-caption text-muted"><MapPin className="size-3.5" aria-hidden />{e.place}</p>
          <div className="mt-3 flex gap-2"><Demo />{left !== null && (left === 0 ? <Badge tone="warn">Лист ожидания</Badge> : <Badge tone="ok">Мест: {left}</Badge>)}</div>
        </div>
      </div>
      <span className="sr-only">{d.toISOString()}</span>
    </Card>
  );
}

export function ProgramCard({ p, compare }: { p: Program; compare?: React.ReactNode }) {
  return (
    <div className="group relative flex h-full flex-col border border-line bg-white p-5 transition-colors hover:border-navy">
      <div className="flex items-start justify-between gap-3">
        <p className="t-caption font-semibold text-burgundy">{p.level} · {p.code}</p>
        <Demo />
      </div>
      <h3 className="mt-2 t-h3 !text-[1.2rem]"><Link href={`/education/programs/${p.slug}`} className="hover:underline">{p.title}</Link></h3>
      <p className="mt-1 t-caption text-muted">{unitName(p.unit)}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div><dt className="t-caption text-muted">Срок</dt><dd className="font-semibold">{p.years} {p.years === 1 ? "год" : p.years < 5 ? "года" : "лет"}</dd></div>
        <div><dt className="t-caption text-muted">Форма</dt><dd className="font-semibold">{p.form}</dd></div>
        <div><dt className="t-caption text-muted">Язык</dt><dd className="font-semibold">{p.lang}</dd></div>
        <div><dt className="t-caption text-muted">Бюджет</dt><dd className="font-semibold">{p.budget ? "Есть (демо)" : "Нет данных"}</dd></div>
      </dl>
      <div className="mt-auto flex items-center justify-between pt-4">{compare}<Link href={`/education/programs/${p.slug}`} className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">Подробнее<ArrowUpRight className="size-4" aria-hidden /></Link></div>
    </div>
  );
}

export const initials = (name: string) => name.split(" ").map((x) => x[0]).slice(0, 2).join("");
export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  // No generated faces of real or synthetic people: monogram only.
  return <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-full bg-deep font-serif text-white" style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials(name)}</span>;
}

export type PublicAlumnus = Omit<Alumnus, "email" | "phone" | "company" | "city" | "privacy"> & { shownCompany: string | null; shownCity: string | null };
export function AlumniCard({ a, action }: { a: PublicAlumnus; action?: React.ReactNode }) {
  const c = COUNTRIES.find((x) => x.code === a.country);
  return (
    <div className="flex h-full flex-col border border-line bg-white p-5">
      <div className="flex items-start gap-4">
        <Avatar name={a.name} />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-semibold">{a.name}{a.verified && <BadgeCheck className="size-4 text-ok" aria-label="Профиль подтверждён" />}</p>
          <p className="t-caption text-muted">{a.year} · {unitName(a.unit)}</p>
          <p className="mt-1 text-sm">{a.role}{a.shownCompany ? `, ${a.shownCompany}` : ""}</p>
          <p className="t-caption text-muted">{[a.shownCity, c?.name].filter(Boolean).join(", ")} · {a.industry}</p>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-1.5">{a.skills.map((s) => <li key={s}><Badge>{s}</Badge></li>)}</ul>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">{a.mentor && <Badge tone="navy">Наставник</Badge>}<Demo />{action && <div className="ml-auto">{action}</div>}</div>
    </div>
  );
}

export function VacancyCard({ v }: { v: Vacancy }) {
  const e = EMPLOYERS.find((x) => x.id === v.employer);
  return (
    <Card href={`/alumni/careers/${v.slug}`}>
      <p className="t-caption font-semibold text-burgundy">{v.type} · {v.format}</p>
      <h3 className="mt-1 font-semibold group-hover:underline">{v.title}</h3>
      <p className="mt-1 text-sm text-muted">{e?.name} · {v.city}</p>
      <div className="mt-3 flex flex-wrap gap-2">{v.salary && <Badge>{v.salary}</Badge>}<Badge tone="neutral">до {fmtDate(v.deadline, { day: "numeric", month: "short" })}</Badge>{v.postedBy === "alumni" && <Badge tone="navy">от выпускника</Badge>}<Demo /></div>
    </Card>
  );
}
