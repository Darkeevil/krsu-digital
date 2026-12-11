"use client";
import { useState } from "react";
import { Badge, Demo, Empty, inputCls } from "@/components/ui";
import { RESEARCH, unitName } from "@/lib/seed";

const AREAS = [...new Set(RESEARCH.map((r) => r.area))];
export function Projects() {
  const [q, setQ] = useState(""); const [area, setArea] = useState(""); const [status, setStatus] = useState("");
  const list = RESEARCH.filter((r) => (!q || r.title.toLowerCase().includes(q.toLowerCase())) && (!area || r.area === area) && (!status || r.status === status));
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-[1fr_220px_180px]">
        <label className="sr-only" htmlFor="rq">Поиск проектов</label><input id="rq" type="search" placeholder="Поиск по названию" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
        <label className="sr-only" htmlFor="ra">Направление</label><select id="ra" value={area} onChange={(e) => setArea(e.target.value)} className={inputCls}><option value="">Все направления</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
        <label className="sr-only" htmlFor="rs">Статус</label><select id="rs" value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}><option value="">Любой статус</option><option>Активный</option><option>Завершён</option></select>
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite">Проектов: {list.length}</p>
      {list.length === 0 ? <div className="mt-4"><Empty title="Проекты не найдены" /></div> : (
        <ul className="mt-4 grid gap-5 md:grid-cols-2">{list.map((r) => (
          <li key={r.slug} id={r.slug} className="scroll-mt-28 border border-line bg-white p-6">
            <div className="flex flex-wrap gap-2"><Badge>{r.area}</Badge><Badge tone={r.status === "Активный" ? "ok" : "neutral"}>{r.status}</Badge><Demo /></div>
            <h3 className="mt-3 font-serif text-xl">{r.title}</h3>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="t-caption text-muted">Руководитель</dt><dd>{r.lead}</dd></div><div><dt className="t-caption text-muted">Команда</dt><dd>{r.team} чел.</dd></div>
              <div><dt className="t-caption text-muted">Период</dt><dd>{r.period}</dd></div><div><dt className="t-caption text-muted">Подразделение</dt><dd>{unitName(r.unit)}</dd></div>
              <div className="col-span-2"><dt className="t-caption text-muted">Партнёры</dt><dd>{r.partners.join(", ")}</dd></div>
            </dl>
            <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold text-navy">Результаты и публикации ({r.publications})</summary><p className="mt-2 text-muted">{r.results}</p></details>
          </li>
        ))}</ul>
      )}
    </>
  );
}
