"use client";
import { useState } from "react";
import Link from "next/link";
import { WorldMap } from "@/components/WorldMap";
import { inputCls } from "@/components/ui";

type Pt = { id: string; label: string; lat: number; lon: number; count: number; clubs: { slug: string; name: string }[]; events: { slug: string; title: string }[] };
const REGIONS: Record<string, string[]> = { "Центральная Азия": ["KG", "KZ", "UZ"], Россия: ["RU"], Европа: ["DE", "GB"], "Северная Америка": ["US", "CA"], "Азия и Ближний Восток": ["CN", "KR", "TR", "AE"] };

export function AlumniMap({ points, other }: { points: Pt[]; other: number }) {
  const [q, setQ] = useState(""); const [region, setRegion] = useState(""); const [sel, setSel] = useState<string | null>(null);
  const list = points.filter((p) => (!q || p.label.toLowerCase().includes(q.toLowerCase())) && (!region || REGIONS[region].includes(p.id)));
  const cur = points.find((p) => p.id === sel);
  const total = points.reduce((a, p) => a + p.count, 0) + other;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <label className="sr-only" htmlFor="mq">Поиск страны</label><input id="mq" type="search" placeholder="Поиск страны" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
          <label className="sr-only" htmlFor="mr">Регион</label><select id="mr" value={region} onChange={(e) => setRegion(e.target.value)} className={inputCls}><option value="">Все регионы</option>{Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}</select>
        </div>
        <WorldMap points={list} selected={sel} onSelect={(id) => setSel(sel === id ? null : id)} />
      </div>
      <div>
        {cur ? (
          <div className="border border-line p-5">
            <p className="t-caption text-muted">Страна</p><p className="t-h3">{cur.label}</p><p className="mt-1">{cur.count} выпускников (демо)</p>
            <p className="mt-4 font-semibold">Клубы региона</p>
            {cur.clubs.length ? <ul className="mt-1 space-y-1">{cur.clubs.map((c) => <li key={c.slug}><Link href={`/alumni/clubs/${c.slug}`} className="text-navy underline">{c.name}</Link></li>)}</ul> : <p className="text-sm text-muted">Клуба пока нет — <Link href="/alumni/clubs" className="underline">предложить</Link></p>}
            <p className="mt-4 font-semibold">Мероприятия региона</p>
            {cur.events.length ? <ul className="mt-1 space-y-1">{cur.events.map((e) => <li key={e.slug}><Link href={`/events/${e.slug}`} className="text-navy underline">{e.title}</Link></li>)}</ul> : <p className="text-sm text-muted">Пока нет.</p>}
            <button className="mt-4 text-sm underline" onClick={() => setSel(null)}>Закрыть</button>
          </div>
        ) : <p className="text-sm text-muted">Выберите страну на карте или в таблице.</p>}
        <table className="mt-5 w-full text-sm"><caption className="mb-2 text-left font-semibold">Выпускники по странам (текстовая версия карты)</caption>
          <thead><tr className="border-b border-line text-left text-muted"><th scope="col" className="py-2">Страна</th><th scope="col" className="py-2 text-right">Человек</th></tr></thead>
          <tbody>{list.sort((a, b) => b.count - a.count).map((p) => <tr key={p.id} className="border-b border-line"><td className="py-2"><button className="text-left text-navy underline" onClick={() => setSel(p.id)}>{p.label}</button></td><td className="py-2 text-right">{p.count}</td></tr>)}
            {other > 0 && !q && !region && <tr className="border-b border-line"><td className="py-2">Другие страны</td><td className="py-2 text-right">{other}</td></tr>}</tbody>
          <tfoot><tr><td className="py-2 font-semibold">Всего</td><td className="py-2 text-right font-semibold">{total}</td></tr></tfoot>
        </table>
      </div>
    </div>
  );
}
