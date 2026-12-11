"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Clock } from "lucide-react";
import type { Doc } from "@/lib/search";

const POPULAR = ["Лечебное дело", "Приёмная комиссия", "Общежитие", "Программная инженерия", "Ассоциация выпускников", "Стипендии"];

function Hl({ text, q }: { text: string; q: string }) {
  const terms = q.trim().toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return <>{text.split(re).map((p, i) => (re.test(p) ? <mark key={i} className="bg-[#f3e6c8] text-inherit">{p}</mark> : p))}</>;
}

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [found, setRes] = useState<Doc[]>([]);
  const res = q.trim() ? found : [];
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [recent] = useState<string[]>(() => JSON.parse(localStorage.getItem("recent-search") || "[]")); // overlay renders client-only
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    if (!q.trim()) return;
    const c = new AbortController();
    const id = setTimeout(() => fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: c.signal }).then((r) => r.json()).then((d) => { setRes(d.results); setActive(0); setLoading(false); }).catch(() => {}), 140);
    return () => { clearTimeout(id); c.abort(); };
  }, [q]);

  const go = (href: string) => {
    const r = [q, ...recent.filter((x) => x !== q)].filter(Boolean).slice(0, 5);
    localStorage.setItem("recent-search", JSON.stringify(r));
    onClose(); router.push(href);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, res.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); go(res[active] ? res[active].href : `/search?q=${encodeURIComponent(q)}`); }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-navy/60 p-3 sm:p-10" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Поиск по порталу" onClick={(e) => e.stopPropagation()} className="mx-auto max-w-2xl bg-white shadow-2xl [animation:rise_200ms_ease-out_both]">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 text-muted" aria-hidden />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setLoading(!!e.target.value.trim()); }} onKeyDown={onKey} placeholder="Программы, новости, документы, мероприятия…"
            role="combobox" aria-expanded={res.length > 0} aria-controls="search-list" aria-activedescendant={res[active] ? `sr-${active}` : undefined} aria-label="Поисковый запрос"
            className="min-h-16 flex-1 bg-transparent text-lg outline-none" />
          <button onClick={onClose} className="flex size-10 items-center justify-center" aria-label="Закрыть поиск"><X className="size-5" aria-hidden /></button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2" aria-live="polite">
          {!q && (
            <div className="space-y-5 p-3">
              {recent.length > 0 && <div><p className="t-caption font-semibold text-muted">Недавние запросы</p><div className="mt-2 flex flex-wrap gap-2">{recent.map((r) => <button key={r} onClick={() => setQ(r)} className="flex items-center gap-1 border border-line px-3 py-1.5 text-sm hover:border-navy"><Clock className="size-3.5" aria-hidden />{r}</button>)}</div></div>}
              <div><p className="t-caption font-semibold text-muted">Популярные запросы</p><div className="mt-2 flex flex-wrap gap-2">{POPULAR.map((r) => <button key={r} onClick={() => setQ(r)} className="border border-line px-3 py-1.5 text-sm hover:border-navy">{r}</button>)}</div></div>
              <p className="t-caption text-muted">Поддерживаются опечатки, транслит (medicina) и неверная раскладка. ↑↓ — выбор, Enter — открыть, Esc — закрыть.</p>
            </div>
          )}
          {q && loading && res.length === 0 && <div className="space-y-2 p-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-10" />)}</div>}
          {q && !loading && res.length === 0 && <p className="p-6 text-center text-muted">Ничего не найдено. Попробуйте другой запрос или <button className="font-semibold text-navy underline" onClick={() => go(`/assistant?q=${encodeURIComponent(q)}`)}>спросите помощника</button>.</p>}
          <ul id="search-list" role="listbox" aria-label="Результаты">
            {res.map((r, i) => (
              <li key={r.href + i} id={`sr-${i}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => go(r.href)}
                className={`flex cursor-pointer items-baseline justify-between gap-4 px-3 py-3 ${i === active ? "bg-mist" : ""}`}>
                <span className="font-medium"><Hl text={r.title} q={q} /></span>
                <span className="t-caption shrink-0 text-muted">{r.type}</span>
              </li>
            ))}
          </ul>
          {res.length > 0 && <button onClick={() => go(`/search?q=${encodeURIComponent(q)}`)} className="m-2 text-sm font-semibold text-burgundy hover:underline">Все результаты →</button>}
        </div>
      </div>
    </div>
  );
}
