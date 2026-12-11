"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button, inputCls } from "@/components/ui";

type Msg = { role: "user" | "bot"; text: string; sources?: { title: string; href: string }[] };
const SUGGEST = ["Как поступить в магистратуру?", "Какие документы нужны для поступления?", "Как вступить в Ассоциацию выпускников?", "Есть ли общежитие?", "Как стать наставником?"];

export function Chat({ initial }: { initial?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const ask = async (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }]); setQ(""); setBusy(true);
    try { const r = await fetch(`/api/assistant?q=${encodeURIComponent(text)}`).then((x) => x.json()); setMsgs((m) => [...m, { role: "bot", text: r.text, sources: r.sources }]); }
    catch { setMsgs((m) => [...m, { role: "bot", text: "Не удалось получить ответ. Повторите попытку." }]); }
    finally { setBusy(false); }
  };
  const asked = useRef(false); // StrictMode runs effects twice in dev
  useEffect(() => { if (initial && !asked.current) { asked.current = true; ask(initial); } }, [initial]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs]);
  return (
    <div className="border border-line">
      <div className="min-h-72 space-y-4 p-5" role="log" aria-live="polite" aria-label="Диалог с помощником">
        {msgs.length === 0 && <div><p className="text-muted">Попробуйте спросить:</p><ul className="mt-3 flex flex-wrap gap-2">{SUGGEST.map((s) => <li key={s}><button onClick={() => ask(s)} className="border border-line px-3 py-1.5 text-left text-sm hover:border-navy">{s}</button></li>)}</ul></div>}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] bg-navy px-4 py-3 text-white" : "max-w-[90%] bg-ivory px-4 py-3"}>
            <p>{m.text}</p>
            {m.sources && m.sources.length > 0 && <div className="mt-3 border-t border-line pt-2"><p className="t-caption font-semibold text-muted">Источники:</p><ul className="mt-1 space-y-1">{m.sources.map((s) => <li key={s.href + s.title}><Link href={s.href} className="text-sm text-navy underline">{s.title}</Link></li>)}</ul></div>}
          </div>
        ))}
        {busy && <div className="skeleton h-12 w-2/3" aria-label="Помощник отвечает" />}
        <div ref={end} />
      </div>
      <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <label htmlFor="cq" className="sr-only">Ваш вопрос</label>
        <input id="cq" value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} className={inputCls} placeholder="Ваш вопрос…" />
        <Button type="submit" loading={busy}>Спросить</Button>
      </form>
    </div>
  );
}
