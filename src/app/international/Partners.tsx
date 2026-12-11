"use client";
import { useState } from "react";
import { WorldMap } from "@/components/WorldMap";
import { inputCls, Demo } from "@/components/ui";
import { PARTNERS } from "@/lib/seed";

const AREAS = [...new Set(PARTNERS.map((p) => p.area))];
export function Partners() {
  const [q, setQ] = useState(""); const [area, setArea] = useState(""); const [sel, setSel] = useState<string | null>(null);
  const list = PARTNERS.filter((p) => (!q || `${p.name} ${p.country}`.toLowerCase().includes(q.toLowerCase())) && (!area || p.area === area));
  const byCountry = Object.values(list.reduce<Record<string, { id: string; label: string; lat: number; lon: number; count: number; detail: string }>>((acc, p) => {
    const c = (acc[p.country] ??= { id: p.country, label: p.country, lat: p.lat, lon: p.lon, count: 0, detail: "" });
    c.count++; c.detail = [c.detail, p.area].filter(Boolean).join(", "); return acc;
  }, {}));
  const shown = sel ? list.filter((p) => p.country === sel) : list;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <label className="sr-only" htmlFor="pq">Страна или университет</label><input id="pq" type="search" placeholder="Страна или университет" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
          <label className="sr-only" htmlFor="pa">Направление сотрудничества</label><select id="pa" value={area} onChange={(e) => setArea(e.target.value)} className={inputCls}><option value="">Все направления</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
        </div>
        <WorldMap points={byCountry} selected={sel} onSelect={(id) => setSel(sel === id ? null : id)} unit="партнёров" />
      </div>
      <div>
        <div className="flex items-center justify-between"><p className="font-semibold">{sel ?? "Все страны"} · {shown.length}</p>{sel && <button className="text-sm text-navy underline" onClick={() => setSel(null)}>Сбросить</button>}</div>
        {/* Text alternative to the map */}
        <ul className="mt-3 max-h-[420px] divide-y divide-line overflow-y-auto border-y border-line" aria-label="Список партнёров">
          {shown.map((p) => <li key={p.name} className="py-3"><p className="font-semibold">{p.name}</p><p className="t-caption text-muted">{p.country} · {p.area} <Demo /></p></li>)}
        </ul>
      </div>
    </div>
  );
}
