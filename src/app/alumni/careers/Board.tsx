"use client";
import { useState } from "react";
import { VacancyCard } from "@/components/cards";
import { Empty, inputCls } from "@/components/ui";
import type { Vacancy } from "@/lib/seed";

export function Board({ items, employers }: { items: Vacancy[]; employers: { id: string; name: string }[] }) {
  const [f, setF] = useState({ q: "", type: "", format: "", city: "", employer: "", salary: false });
  const list = items.filter((v) => (!f.q || v.title.toLowerCase().includes(f.q.toLowerCase())) && (!f.type || v.type === f.type) && (!f.format || v.format === f.format) && (!f.city || v.city === f.city) && (!f.employer || v.employer === f.employer) && (!f.salary || v.salary));
  const opt = (k: "type" | "format" | "city") => [...new Set(items.map((v) => v[k]))];
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2"><label htmlFor="vq" className="sr-only">Поиск</label><input id="vq" type="search" placeholder="Должность" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} className={inputCls} /></div>
        {(["type", "format", "city"] as const).map((k) => <div key={k}><label htmlFor={`v-${k}`} className="sr-only">{{ type: "Тип занятости", format: "Формат", city: "Город" }[k]}</label><select id={`v-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={inputCls}><option value="">{{ type: "Любой тип", format: "Любой формат", city: "Любой город" }[k]}</option>{opt(k).map((o) => <option key={o}>{o}</option>)}</select></div>)}
        <div><label htmlFor="v-em" className="sr-only">Компания</label><select id="v-em" value={f.employer} onChange={(e) => setF({ ...f, employer: e.target.value })} className={inputCls}><option value="">Все компании</option>{employers.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></div>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.salary} onChange={(e) => setF({ ...f, salary: e.target.checked })} className="size-5 accent-navy" />Только с указанной зарплатой</label>
      <p className="mt-4 text-sm text-muted" aria-live="polite">Найдено: {list.length}</p>
      {list.length === 0 ? <div className="mt-4"><Empty title="Нет вакансий" /></div> : <ul className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((v) => <li key={v.slug}><VacancyCard v={v} /></li>)}</ul>}
    </>
  );
}
