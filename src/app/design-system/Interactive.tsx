"use client";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui";
import { useToast } from "@/components/client";

const TABS = ["Обзор", "Программа", "Контакты"];
export function Interactive() {
  const [tab, setTab] = useState(0); const [drawer, setDrawer] = useState(false); const [page, setPage] = useState(2);
  const modal = useRef<HTMLDialogElement>(null); const { toast, node } = useToast();
  const onKey = (e: React.KeyboardEvent) => { if (e.key === "ArrowRight") setTab((tab + 1) % 3); if (e.key === "ArrowLeft") setTab((tab + 2) % 3); };
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <div role="tablist" aria-label="Пример вкладок" className="flex border-b border-line" onKeyDown={onKey}>{TABS.map((t, i) => <button key={t} role="tab" id={`t${i}`} aria-selected={tab === i} aria-controls={`p${i}`} tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)} className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${tab === i ? "border-burgundy text-burgundy" : "border-transparent text-muted hover:text-navy"}`}>{t}</button>)}</div>
        <div role="tabpanel" id={`p${tab}`} aria-labelledby={`t${tab}`} className="bg-white p-5 [animation:rise_250ms_ease-out_both]" key={tab}>Содержимое вкладки «{TABS[tab]}». Стрелки ← → переключают вкладки.</div>
        <div className="mt-6 divide-y divide-line border-y border-line bg-white">{["Accordion 1", "Accordion 2"].map((a) => <details key={a} className="group px-4 py-3"><summary className="cursor-pointer font-semibold">{a}</summary><p className="mt-2 text-sm text-muted">Нативный &lt;details&gt; — доступен без JS.</p></details>)}</div>
      </div>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => modal.current?.showModal()}>Modal</Button>
          <Button variant="secondary" onClick={() => setDrawer(true)}>Drawer</Button>
          <Button variant="ghost" onClick={() => toast("Toast: действие выполнено")}>Toast</Button>
          <span className="group relative"><Button variant="ghost" aria-describedby="tip">Tooltip</Button><span id="tip" role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap bg-graphite px-2 py-1 text-xs text-white opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">Подсказка</span></span>
        </div>
        <nav aria-label="Пример пагинации" className="flex gap-2">{[1, 2, 3, 4].map((i) => <button key={i} aria-current={page === i ? "page" : undefined} onClick={() => setPage(i)} className={`flex size-11 items-center justify-center border ${page === i ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-navy"}`}>{i}</button>)}</nav>
      </div>
      <dialog ref={modal} aria-labelledby="mt" className="m-auto w-[min(92vw,480px)] p-0 backdrop:bg-navy/60"><div className="p-6"><h2 id="mt" className="t-h3">Modal</h2><p className="mt-2 text-muted">Нативный &lt;dialog&gt;: фокус удерживается, Esc закрывает.</p><div className="mt-5 flex justify-end"><Button onClick={() => modal.current?.close()}>Закрыть</Button></div></div></dialog>
      {drawer && <div className="fixed inset-0 z-50 bg-navy/50" onClick={() => setDrawer(false)}><aside role="dialog" aria-modal="true" aria-label="Drawer" onClick={(e) => e.stopPropagation()} className="absolute inset-y-0 right-0 w-[min(90vw,380px)] bg-white p-6 [animation:rise_250ms_ease-out_both]"><div className="flex justify-between"><p className="t-h3">Drawer</p><button autoFocus onClick={() => setDrawer(false)} aria-label="Закрыть" className="flex size-10 items-center justify-center"><X aria-hidden /></button></div><p className="mt-4 text-muted">Боковая панель для фильтров и мобильных меню.</p></aside></div>}
      {node}
    </div>
  );
}
