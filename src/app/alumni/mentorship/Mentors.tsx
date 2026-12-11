"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/cards";
import { Badge, Button, Demo, Empty, inputCls } from "@/components/ui";
import { api, track, useToast } from "@/components/client";

type M = { id: string; name: string; year: number; industry: string; role: string; topics: string[]; formats: string[]; available: boolean; verified: boolean };
export function Mentors({ mentors, canRequest, loggedIn }: { mentors: M[]; canRequest: boolean; loggedIn: boolean }) {
  const [q, setQ] = useState(""); const [ind, setInd] = useState(""); const [onlyFree, setOnlyFree] = useState(true);
  const [target, setTarget] = useState<M | null>(null); const [quick, setQuick] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  const [goal, setGoal] = useState(""); const [format, setFormat] = useState("Онлайн-встреча"); const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const { toast, node } = useToast(); const router = useRouter();
  const list = mentors.filter((m) => (!q || `${m.name} ${m.role} ${m.topics.join(" ")}`.toLowerCase().includes(q.toLowerCase())) && (!ind || m.industry === ind) && (!onlyFree || m.available));
  const open = (m: M, qk = false) => { setTarget(m); setQuick(qk); setErr(null); setGoal(""); dlg.current?.showModal(); };
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-[1fr_220px_auto]">
        <label className="sr-only" htmlFor="mq">Поиск</label><input id="mq" type="search" placeholder="Профессия, тема консультации" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
        <label className="sr-only" htmlFor="mi">Отрасль</label><select id="mi" value={ind} onChange={(e) => setInd(e.target.value)} className={inputCls}><option value="">Все отрасли</option>{[...new Set(mentors.map((m) => m.industry))].map((i) => <option key={i}>{i}</option>)}</select>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} className="size-5 accent-navy" />Принимают заявки</label>
      </div>
      {!canRequest && <p className="mt-4 text-sm text-muted">{loggedIn ? "Запросы доступны студентам и выпускникам." : <><Link className="underline" href="/login?next=/alumni/mentorship">Войдите</Link>, чтобы отправить запрос.</>}</p>}
      {list.length === 0 ? <div className="mt-6"><Empty title="Наставники не найдены" /></div> : (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((m) => (
          <li key={m.id} className="flex flex-col border border-line bg-white p-5">
            <div className="flex gap-4"><Avatar name={m.name} /><div><p className="font-semibold">{m.name}</p><p className="t-caption text-muted">{m.role} · выпуск {m.year}</p></div></div>
            <p className="mt-4 t-caption font-semibold text-muted">Консультирует</p><ul className="mt-1 flex flex-wrap gap-1.5">{m.topics.map((t) => <li key={t}><Badge>{t}</Badge></li>)}</ul>
            <p className="mt-3 t-caption text-muted">Формат: {m.formats.join(", ")}</p>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">{m.available ? <Badge tone="ok">Принимает заявки</Badge> : <Badge tone="warn">Нет мест</Badge>}<Demo /></div>
            {canRequest && m.available && <div className="mt-4 flex gap-2"><Button size="sm" onClick={() => open(m)}>Запросить встречу</Button><Button size="sm" variant="ghost" onClick={() => open(m, true)}>Спроси выпускника</Button></div>}
          </li>
        ))}</ul>
      )}
      <dialog ref={dlg} aria-labelledby="mdlg" className="m-auto w-[min(92vw,540px)] p-0 backdrop:bg-navy/60">
        <form method="dialog" className="space-y-4 p-6" onSubmit={async (e) => {
          e.preventDefault(); if (!target) return; setBusy(true); setErr(null);
          try { await api("/api/mentorship", { mentorId: target.id, goal, format: quick ? "Переписка" : format, quick }); track("mentorship_request"); dlg.current?.close(); toast("Запрос отправлен. Статус — в вашем кабинете."); router.refresh(); }
          catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
        }}>
          <h2 id="mdlg" className="t-h3 !text-xl">{quick ? "Спроси выпускника" : "Запрос наставнику"}: {target?.name}</h2>
          {quick && <p className="text-sm text-muted">Короткий карьерный вопрос — ответ в переписке.</p>}
          <label htmlFor="mg" className="block text-sm font-semibold">{quick ? "Ваш вопрос" : "Цель общения"}</label>
          <textarea id="mg" rows={4} value={goal} onChange={(e) => setGoal(e.target.value)} required minLength={10} maxLength={600} className={inputCls} />
          {!quick && <><label htmlFor="mf" className="block text-sm font-semibold">Формат консультации</label><select id="mf" value={format} onChange={(e) => setFormat(e.target.value)} className={inputCls}>{(target?.formats ?? []).map((f) => <option key={f}>{f}</option>)}</select></>}
          {err && <p role="alert" className="text-sm text-err">{err}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => dlg.current?.close()}>Отмена</Button><Button type="submit" loading={busy}>Отправить</Button></div>
        </form>
      </dialog>
      {node}
    </>
  );
}
