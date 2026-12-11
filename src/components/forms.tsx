"use client";
import { useState } from "react";
import { Button, Field, inputCls, Notice } from "./ui";
import { api, track } from "./client";

// Shared demo form: consultation / story / contact. Stores locally for moderation, sends nothing to KRSU.
export function SubmissionForm({ kind, fields, submitLabel = "Отправить", success }: { kind: "story" | "contact" | "consultation"; fields: { name: string; label: string; type?: string; textarea?: boolean; required?: boolean; options?: string[] }[]; submitLabel?: string; success: string }) {
  const [state, setState] = useState<"idle" | "loading" | "ok">("idle");
  const [err, setErr] = useState<string | null>(null);
  if (state === "ok") return <Notice tone="ok"><b>Заявка принята (демо).</b> {success}</Notice>;
  return (
    <form noValidate className="grid gap-4" onSubmit={async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const data = Object.fromEntries(fields.map((f) => [f.name, String(fd.get(f.name) ?? "")]));
      const missing = fields.find((f) => f.required && !data[f.name].trim());
      if (missing) return setErr(`Заполните поле «${missing.label}»`);
      if (!fd.get("consent")) return setErr("Нужно согласие на обработку данных");
      setErr(null); setState("loading");
      try { await api("/api/submissions", { kind, data, consent: true }); track("contact_request", { kind }); setState("ok"); } catch (e) { setErr((e as Error).message); setState("idle"); }
    }}>
      {fields.map((f) => (
        <Field key={f.name} id={`${kind}-${f.name}`} label={f.label} required={f.required}>
          {f.options ? <select id={`${kind}-${f.name}`} name={f.name} className={inputCls}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
            : f.textarea ? <textarea id={`${kind}-${f.name}`} name={f.name} rows={4} className={inputCls} required={f.required} />
              : <input id={`${kind}-${f.name}`} name={f.name} type={f.type ?? "text"} className={inputCls} required={f.required} autoComplete={f.name === "email" ? "email" : f.name === "name" ? "name" : f.name === "phone" ? "tel" : undefined} />}
        </Field>
      ))}
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" className="mt-1 size-5 accent-navy" />Согласен(на) на обработку персональных данных в соответствии с <a href="/privacy" className="underline">политикой конфиденциальности</a>.</label>
      {err && <Notice tone="err">{err}</Notice>}
      <div><Button type="submit" loading={state === "loading"}>{submitLabel}</Button></div>
      <p className="t-caption text-muted">Демо-режим: данные сохраняются только в локальной демо-базе и никуда не отправляются.</p>
    </form>
  );
}
