"use client";
import { useRef, useState } from "react";
import { Button, inputCls } from "@/components/ui";
import { api, useToast } from "@/components/client";

// Native <dialog>: focus trap, Esc and backdrop handling come from the platform.
export function Connect({ to, name }: { to: string; name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { toast, node } = useToast();
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => ref.current?.showModal()}>Познакомиться</Button>
      <dialog ref={ref} aria-labelledby={`c-${to}`} className="m-auto w-[min(92vw,520px)] p-0 backdrop:bg-navy/60">
        <form method="dialog" className="space-y-4 p-6" onSubmit={async (e) => {
          e.preventDefault(); setBusy(true); setErr(null);
          try { await api("/api/connections", { to, message: msg }); ref.current?.close(); setMsg(""); toast("Запрос отправлен. Контакты откроются, если выпускник примет его."); }
          catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
        }}>
          <h2 id={`c-${to}`} className="t-h3 !text-xl">Запрос на знакомство: {name}</h2>
          <label htmlFor={`m-${to}`} className="block text-sm font-semibold">Сообщение</label>
          <textarea id={`m-${to}`} rows={4} required minLength={10} maxLength={500} value={msg} onChange={(e) => setMsg(e.target.value)} className={inputCls} placeholder="Кратко: кто вы и о чём хотите поговорить" />
          {err && <p role="alert" className="text-sm text-err">{err}</p>}
          <p className="t-caption text-muted">Следуйте правилам сообщества: без рекламы и массовых рассылок. Выпускник может отклонить запрос или пожаловаться.</p>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => ref.current?.close()}>Отмена</Button><Button type="submit" loading={busy}>Отправить</Button></div>
        </form>
      </dialog>
      {node}
    </>
  );
}
