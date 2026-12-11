"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, CalendarDays } from "lucide-react";
import { EventCard } from "@/components/cards";
import { Empty, inputCls, Demo } from "@/components/ui";
import { EVENTS } from "@/lib/seed";
import { fmtDate } from "@/lib/site";

const u = <K extends keyof (typeof EVENTS)[number]>(k: K) => [...new Set(EVENTS.map((e) => e[k] as string))];
const WD = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export function Events({ seats }: { seats: Record<string, number> }) {
  const [view, setView] = useState<"cards" | "list" | "calendar">("cards");
  const [f, setF] = useState({ category: "", audience: "", format: "", place: "", organizer: "", from: "" });
  const [month, setMonth] = useState(() => { const d = new Date(EVENTS[0].start); return { y: d.getFullYear(), m: d.getMonth() }; });
  const list = useMemo(() => EVENTS.filter((e) => (!f.category || e.category === f.category) && (!f.audience || e.audience === f.audience) && (!f.format || e.format === f.format) && (!f.place || e.place === f.place) && (!f.organizer || e.organizer === f.organizer) && (!f.from || e.start >= f.from)), [f]);

  const first = new Date(month.y, month.m, 1); const offset = (first.getDay() + 6) % 7; const days = new Date(month.y, month.m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, i) => i - offset + 1);
  const on = (d: number) => list.filter((e) => { const x = new Date(e.start); return x.getFullYear() === month.y && x.getMonth() === month.m && x.getDate() === d; });

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {([["category", "Категория"], ["audience", "Аудитория"], ["format", "Формат"], ["place", "Место"], ["organizer", "Организатор"]] as const).map(([k, l]) => (
          <div key={k}><label htmlFor={`e-${k}`} className="text-sm font-semibold">{l}</label><select id={`e-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={`${inputCls} mt-1`}><option value="">Все</option>{u(k).map((o) => <option key={o}>{o}</option>)}</select></div>
        ))}
        <div><label htmlFor="e-from" className="text-sm font-semibold">С даты</label><input id="e-from" type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} className={`${inputCls} mt-1`} /></div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">Мероприятий: {list.length}</p>
        <div role="group" aria-label="Режим отображения" className="flex border border-line">
          {([["cards", "Карточки", LayoutGrid], ["list", "Список", List], ["calendar", "Календарь", CalendarDays]] as const).map(([v, l, I]) => <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`flex min-h-11 items-center gap-2 px-4 text-sm ${view === v ? "bg-navy text-white" : "hover:bg-mist"}`}><I className="size-4" aria-hidden /><span className="sr-only sm:not-sr-only">{l}</span></button>)}
        </div>
      </div>
      <div className="mt-6">
        {list.length === 0 ? <Empty title="Нет мероприятий по фильтрам" /> : view === "cards" ? (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((e) => <li key={e.slug}><EventCard e={e} regs={seats[e.slug] ?? 0} /></li>)}</ul>
        ) : view === "list" ? (
          <ul className="divide-y divide-line border-y border-line">{list.map((e) => <li key={e.slug}><Link href={`/events/${e.slug}`} className="group grid gap-1 py-4 sm:grid-cols-[180px_1fr_auto] sm:items-center"><time dateTime={e.start} className="text-sm font-semibold text-burgundy">{fmtDate(e.start, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</time><span className="font-semibold group-hover:underline">{e.title}</span><span className="t-caption text-muted">{e.category} · {e.format} <Demo /></span></Link></li>)}</ul>
        ) : (
          <div>
            <div className="mb-3 flex items-center gap-3">
              <button className="min-h-11 border border-line px-4" onClick={() => setMonth(({ y, m }) => (m ? { y, m: m - 1 } : { y: y - 1, m: 11 }))} aria-label="Предыдущий месяц">←</button>
              <p className="min-w-44 text-center font-serif text-xl" aria-live="polite">{fmtDate(new Date(month.y, month.m, 15).toISOString(), { month: "long", year: "numeric" })}</p>
              <button className="min-h-11 border border-line px-4" onClick={() => setMonth(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))} aria-label="Следующий месяц">→</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] table-fixed border-collapse"><caption className="sr-only">Календарь мероприятий</caption>
                <thead><tr>{WD.map((d) => <th key={d} scope="col" className="border-b border-line p-2 text-left text-sm text-muted">{d}</th>)}</tr></thead>
                <tbody>{Array.from({ length: cells.length / 7 }, (_, r) => <tr key={r}>{cells.slice(r * 7, r * 7 + 7).map((d, i) => <td key={i} className={`h-28 border border-line p-1.5 align-top ${d < 1 || d > days ? "bg-mist/50" : ""}`}>{d >= 1 && d <= days && <><span className="text-sm text-muted">{d}</span>{on(d).map((e) => <Link key={e.slug} href={`/events/${e.slug}`} className="mt-1 block truncate bg-navy px-1.5 py-1 text-xs text-white hover:bg-burgundy" title={e.title}>{e.title}</Link>)}</>}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
