import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Container, PageHeader, LinkButton, Empty, inputCls, Button, Notice } from "@/components/ui";
import { AlumniCard } from "@/components/cards";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { directory, type DirFilter } from "@/lib/directory";
import { UNITS, COUNTRIES, INDUSTRIES } from "@/lib/seed";
import { Connect } from "./Connect";

export const metadata: Metadata = { title: "Каталог выпускников (защищённый)" };
const SKILLS = ["Python", "Управление проектами", "Публичные выступления", "Международное право", "UX-исследования", "Клиническая практика", "Финансовое моделирование", "Переговоры", "Аналитика данных", "BIM", "Преподавание", "Стратегия"];

export default async function Page({ searchParams }: { searchParams: Promise<DirFilter> }) {
  const s = await getSession();
  const crumbs = [{ label: "Выпускники", href: "/alumni" }, { label: "Каталог" }];
  if (!can(s?.role, "alumni.directory")) return (
    <>
      <PageHeader crumbs={crumbs} eyebrow="KRSU Alumni" title="Каталог выпускников" lead="Каталог доступен только подтверждённым выпускникам и наставникам." />
      <Container className="py-16"><div className="mx-auto max-w-lg text-center"><Lock className="mx-auto size-10 text-burgundy" aria-hidden /><p className="t-h3 mt-4">Требуется вход подтверждённого выпускника</p><p className="mt-2 text-muted">{s ? "Ваша роль не даёт доступа к каталогу." : "Войдите, чтобы увидеть профили."} Профили не индексируются поисковиками и не попадают в общий поиск портала.</p><div className="mt-6 flex justify-center gap-3"><LinkButton href="/login?next=/alumni/directory">Войти</LinkButton><LinkButton href="/alumni/join" variant="secondary">Анкета выпускника</LinkButton></div></div></Container>
    </>
  );
  const f = await searchParams;
  const r = directory(f);
  const href = (o: Partial<DirFilter>) => "/alumni/directory?" + new URLSearchParams(Object.entries({ ...f, ...o }).filter(([, v]) => v) as [string, string][]).toString();
  const sel = (name: keyof DirFilter, label: string, opts: [string, string][]) => (
    <div><label htmlFor={`d-${name}`} className="text-sm font-semibold">{label}</label><select id={`d-${name}`} name={name} defaultValue={f[name] ?? ""} className={`${inputCls} mt-1`}><option value="">Все</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  );
  return (
    <>
      <PageHeader crumbs={crumbs} eyebrow="KRSU Alumni" title="Каталог выпускников" lead="Найдите коллег по году выпуска, факультету, стране, отрасли или навыкам. Контакты не показываются — отправьте запрос на знакомство." />
      <Container className="py-10">
        <form action="/alumni/directory" className="grid gap-4 border border-line bg-ivory p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2"><label htmlFor="d-q" className="text-sm font-semibold">Имя, компания, должность, интересы</label><input id="d-q" name="q" type="search" defaultValue={f.q} className={`${inputCls} mt-1`} /></div>
          {sel("year", "Год выпуска", Array.from({ length: 27 }, (_, i) => String(2025 - i)).map((y) => [y, y]))}
          {sel("unit", "Факультет", UNITS.filter((u) => u.kind !== "research").map((u) => [u.id, u.name]))}
          {sel("country", "Страна", COUNTRIES.map((c) => [c.code, c.name]))}
          {sel("industry", "Отрасль", INDUSTRIES.map((i) => [i, i]))}
          {sel("skill", "Навык", SKILLS.map((x) => [x, x]))}
          <label className="flex min-h-11 items-end gap-3 pb-2 text-sm"><input type="checkbox" name="mentor" value="1" defaultChecked={f.mentor === "1"} className="size-5 accent-navy" />Готов к наставничеству</label>
          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4"><Button type="submit">Применить</Button><Link href="/alumni/directory" className="px-3 py-2 text-sm underline">Сбросить</Link></div>
        </form>
        <p className="mt-6 text-sm text-muted" aria-live="polite">Найдено профилей: <b className="text-graphite">{r.total}</b> · все профили синтетические</p>
        {r.items.length === 0 ? <div className="mt-6"><Empty title="Никого не нашли" text="Измените фильтры." /></div> : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{r.items.map((a) => <li key={a.id}><AlumniCard a={a} action={a.id !== s?.alumnusId && <Connect to={a.id} name={a.name} />} /></li>)}</ul>
        )}
        {r.pages > 1 && <nav aria-label="Страницы" className="mt-10 flex flex-wrap gap-2">{Array.from({ length: r.pages }, (_, i) => i + 1).map((i) => <Link key={i} href={href({ page: String(i) })} aria-current={i === r.page ? "page" : undefined} className={`flex size-11 items-center justify-center border ${i === r.page ? "border-navy bg-navy text-white" : "border-line hover:border-navy"}`}>{i}</Link>)}</nav>}
        <div className="mt-10"><Notice tone="info">Защита данных: серверная проверка прав, постраничная выдача (12 профилей), без выгрузки и без email/телефона в ответах API; лимит 10 запросов на знакомство в сутки. Массовый экспорт доступен только Super Admin и журналируется.</Notice></div>
      </Container>
    </>
  );
}
