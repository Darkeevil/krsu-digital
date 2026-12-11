"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { ProgramCard } from "@/components/cards";
import { Button, Empty, inputCls, LinkButton } from "@/components/ui";
import { track } from "@/components/client";
import { PROGRAMS, UNITS } from "@/lib/seed";

const uniq = <T,>(a: T[]) => [...new Set(a)];
const LEVELS = uniq(PROGRAMS.map((p) => p.level));
const FORMS = uniq(PROGRAMS.map((p) => p.form));
const LANGS = uniq(PROGRAMS.map((p) => p.lang));
const UNIT_IDS = uniq(PROGRAMS.map((p) => p.unit));

type F = { q: string; level: string; unit: string; form: string; lang: string; years: string; maxCost: string; budget: boolean; intl: boolean };
const EMPTY: F = { q: "", level: "", unit: "", form: "", lang: "", years: "", maxCost: "", budget: false, intl: false };

export function Catalog({ initialLevel }: { initialLevel?: string }) {
  const [f, setF] = useState<F>({ ...EMPTY, level: initialLevel ?? "" });
  const [cmp, setCmp] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from localStorage after hydration
  useEffect(() => setCmp(JSON.parse(localStorage.getItem("compare") || "[]")), []);
  useEffect(() => { localStorage.setItem("compare", JSON.stringify(cmp)); }, [cmp]);
  useEffect(() => { if (f.q.length > 2) { const id = setTimeout(() => track("program_search"), 800); return () => clearTimeout(id); } }, [f.q]);

  const list = useMemo(() => PROGRAMS.filter((p) =>
    (!f.q || `${p.title} ${p.code} ${p.school}`.toLowerCase().includes(f.q.toLowerCase())) &&
    (!f.level || p.level === f.level) && (!f.unit || p.unit === f.unit) && (!f.form || p.form === f.form) && (!f.lang || p.lang === f.lang) &&
    (!f.years || String(p.years) === f.years) && (!f.maxCost || (p.tuitionDemo ?? Infinity) <= Number(f.maxCost)) && (!f.budget || p.budget) && (!f.intl || p.international)), [f]);

  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });
  const toggle = (slug: string) => setCmp((c) => (c.includes(slug) ? c.filter((x) => x !== slug) : c.length >= 3 ? c : [...c, slug]));
  const active = Object.entries(f).filter(([k, v]) => v && k !== "q").length;

  const filters = (
    <div className="grid gap-4">
      {[["level", "Уровень", LEVELS], ["unit", "Институт / подразделение", UNIT_IDS], ["form", "Форма обучения", FORMS], ["lang", "Язык обучения", LANGS], ["years", "Продолжительность", uniq(PROGRAMS.map((p) => String(p.years))).sort()]].map(([k, label, opts]) => (
        <div key={k as string} className="flex flex-col gap-1.5">
          <label htmlFor={`f-${k}`} className="text-sm font-semibold">{label as string}</label>
          <select id={`f-${k}`} value={f[k as keyof F] as string} onChange={set(k as keyof F)} className={inputCls}>
            <option value="">Все</option>
            {(opts as string[]).map((o) => <option key={o} value={o}>{k === "unit" ? UNITS.find((u) => u.id === o)?.name : k === "years" ? `${o} г.` : o}</option>)}
          </select>
        </div>
      ))}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-cost" className="text-sm font-semibold">Стоимость в год до, сом <span className="font-normal text-muted">(демо-значения)</span></label>
        <input id="f-cost" type="number" step={10000} min={0} value={f.maxCost} onChange={set("maxCost")} className={inputCls} placeholder="Например, 200000" />
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={f.budget} onChange={set("budget")} className="size-5 accent-navy" />Есть бюджетные места</label>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={f.intl} onChange={set("intl")} className="size-5 accent-navy" />Международная программа</label>
      <Button variant="ghost" onClick={() => setF(EMPTY)}>Сбросить фильтры</Button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside aria-label="Фильтры" className="hidden lg:block">{filters}</aside>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="q" className="sr-only">Поиск по программам</label>
          <input id="q" type="search" value={f.q} onChange={set("q")} placeholder="Название, код направления, школа…" className={`${inputCls} flex-1 !min-h-12`} />
          <Button variant="secondary" className="lg:hidden" onClick={() => setOpen(true)} aria-expanded={open}><SlidersHorizontal className="size-4" aria-hidden />Фильтры{active ? ` (${active})` : ""}</Button>
        </div>
        <p className="mt-4 text-sm text-muted" aria-live="polite">Найдено программ: <b className="text-graphite">{list.length}</b> из {PROGRAMS.length}. Перечень, стоимость и бюджетные места — демонстрационные; официальные данные публикует приёмная комиссия.</p>
        {list.length === 0 ? <div className="mt-6"><Empty title="Нет программ по выбранным фильтрам" text="Ослабьте условия поиска." action={<Button variant="secondary" onClick={() => setF(EMPTY)}>Сбросить</Button>} /></div> : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => <li key={p.slug}><ProgramCard p={p} compare={<label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-navy" checked={cmp.includes(p.slug)} disabled={!cmp.includes(p.slug) && cmp.length >= 3} onChange={() => toggle(p.slug)} />Сравнить</label>} /></li>)}
          </ul>
        )}
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Фильтры" className="fixed inset-0 z-50 overflow-y-auto bg-white p-5 lg:hidden">
          <div className="mb-4 flex items-center justify-between"><p className="t-h3">Фильтры</p><button onClick={() => setOpen(false)} aria-label="Закрыть" className="flex size-11 items-center justify-center"><X aria-hidden /></button></div>
          {filters}
          <Button className="mt-4 w-full" onClick={() => setOpen(false)}>Показать {list.length}</Button>
        </div>
      )}

      {cmp.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-5 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,.2)] backdrop-blur [padding-bottom:calc(.75rem+env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-3">
            <p className="text-sm font-semibold">К сравнению: {cmp.length} из 3</p>
            <ul className="flex flex-wrap gap-2">{cmp.map((s) => <li key={s}><button onClick={() => toggle(s)} className="flex items-center gap-1 border border-line px-2 py-1 text-sm hover:border-err" aria-label={`Убрать ${PROGRAMS.find((p) => p.slug === s)?.title} из сравнения`}>{PROGRAMS.find((p) => p.slug === s)?.title}<X className="size-3.5" aria-hidden /></button></li>)}</ul>
            <LinkButton href={`/education/compare?ids=${cmp.join(",")}`} size="sm" className="ml-auto">Сравнить</LinkButton>
          </div>
        </div>
      )}
      <p className="sr-only"><Link href="/education/compare">Сравнение программ</Link></p>
    </div>
  );
}
