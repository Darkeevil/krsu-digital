"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";
import { Button, inputCls, Notice } from "@/components/ui";
import { api, useToast } from "@/components/client";

const BLOCK_LABEL: Record<string, string> = { quick: "Быстрые ссылки", programs: "Образовательные направления", institutes: "Институты", news: "Новости", events: "Мероприятия", research: "Наука", international: "Международная деятельность", alumni: "Выпускники", careers: "Карьера", partners: "Партнёры", campus: "Кампус" };

function useSave() { const { toast, node } = useToast(); const router = useRouter(); const [busy, setBusy] = useState(false); return { node, busy, save: async (url: string, body: unknown) => { setBusy(true); try { await api(url, body); toast("Сохранено"); router.refresh(); } catch (e) { toast((e as Error).message, "err"); } finally { setBusy(false); } } }; }

export function StatsEditor({ stats, updated }: { stats: { value: number; label: string }[]; updated: string }) {
  const [s, setS] = useState(stats); const [d, setD] = useState(updated); const { save, busy, node } = useSave();
  return (
    <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); save("/api/admin/cms", { stats: s, statsUpdated: d }); }}>
      {s.map((x, i) => <div key={i} className="grid grid-cols-[120px_1fr] gap-2"><label className="sr-only" htmlFor={`sv${i}`}>Значение {i + 1}</label><input id={`sv${i}`} type="number" min={0} value={x.value} onChange={(e) => setS(s.map((y, j) => (j === i ? { ...y, value: Number(e.target.value) } : y)))} className={inputCls} /><label className="sr-only" htmlFor={`sl${i}`}>Подпись {i + 1}</label><input id={`sl${i}`} value={x.label} onChange={(e) => setS(s.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} className={inputCls} /></div>)}
      <div><label htmlFor="sd" className="text-sm font-semibold">Дата данных</label><input id="sd" type="date" value={d} onChange={(e) => setD(e.target.value)} className={`${inputCls} mt-1`} /></div>
      <Button type="submit" loading={busy}>Сохранить</Button>{node}
    </form>
  );
}

export function HomeOrder({ order, hidden }: { order: string[]; hidden: string[] }) {
  const [o, setO] = useState(order); const [h, setH] = useState(hidden); const { save, busy, node } = useSave();
  const move = (i: number, d: number) => { const n = [...o]; [n[i], n[i + d]] = [n[i + d], n[i]]; setO(n); };
  return (
    <div className="mt-4">
      <ol className="divide-y divide-line border-y border-line">{o.map((k, i) => (
        <li key={k} className={`flex items-center gap-2 py-2 ${h.includes(k) ? "opacity-50" : ""}`}><span className="w-6 text-sm text-muted">{i + 1}</span><span className="flex-1 text-sm font-semibold">{BLOCK_LABEL[k]}</span>
          <button className="flex size-9 items-center justify-center hover:bg-mist disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Поднять «${BLOCK_LABEL[k]}»`}><ArrowUp className="size-4" aria-hidden /></button>
          <button className="flex size-9 items-center justify-center hover:bg-mist disabled:opacity-30" disabled={i === o.length - 1} onClick={() => move(i, 1)} aria-label={`Опустить «${BLOCK_LABEL[k]}»`}><ArrowDown className="size-4" aria-hidden /></button>
          <button className="flex size-9 items-center justify-center hover:bg-mist" onClick={() => setH(h.includes(k) ? h.filter((x) => x !== k) : [...h, k])} aria-label={h.includes(k) ? `Показать «${BLOCK_LABEL[k]}»` : `Скрыть «${BLOCK_LABEL[k]}»`} aria-pressed={h.includes(k)}>{h.includes(k) ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}</button>
        </li>
      ))}</ol>
      <Button className="mt-4" loading={busy} onClick={() => save("/api/admin/cms", { homeOrder: o, hidden: h })}>Сохранить порядок</Button>{node}
    </div>
  );
}

const ST = [["draft", "Черновик"], ["review", "На согласовании"], ["approved", "Одобрено"], ["scheduled", "Запланировано"], ["published", "Опубликовано"], ["archived", "Архив"]];
export function NewsEditor({ slug, title, status, canPublish, official }: { slug: string; title: string; status: string; canPublish: boolean; official: boolean }) {
  const [t, setT] = useState(title); const [s, setS] = useState(status); const { save, busy, node } = useSave();
  return (
    <form key={slug} className="space-y-3" onSubmit={(e) => { e.preventDefault(); save(`/api/admin/news/${slug}`, { title: t, status: s }); }}>
      {official && <Notice>Официальный материал krsu.kg: смысл не изменяется, правки — только по согласованию с Управлением информационной политики.</Notice>}
      <label htmlFor="nt" className="block text-sm font-semibold">Заголовок</label><textarea id="nt" rows={3} value={t} onChange={(e) => setT(e.target.value)} className={inputCls} />
      <label htmlFor="ns" className="block text-sm font-semibold">Статус</label><select id="ns" value={s} onChange={(e) => setS(e.target.value)} className={inputCls}>{ST.map(([v, l]) => <option key={v} value={v} disabled={!canPublish && (v === "published" || v === "scheduled")}>{l}</option>)}</select>
      {!canPublish && <p className="t-caption text-muted">Ваша роль может отправить на согласование, но не публиковать.</p>}
      <Button type="submit" loading={busy}>Сохранить версию</Button>{node}
    </form>
  );
}
NewsEditor.Restore = function Restore({ slug, index }: { slug: string; index: number }) {
  const { save, busy, node } = useSave();
  return <><button className="t-caption font-semibold text-navy underline disabled:opacity-50" disabled={busy} onClick={() => save(`/api/admin/news/${slug}`, { restore: index })}>Восстановить как черновик</button>{node}</>;
};
