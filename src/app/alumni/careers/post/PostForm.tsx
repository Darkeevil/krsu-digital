"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, inputCls, Notice } from "@/components/ui";
import { api } from "@/components/client";

export function PostForm() {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null); const [ok, setOk] = useState(false);
  const router = useRouter();
  return (
    <form className="grid gap-5 sm:grid-cols-2" onSubmit={async (e) => {
      e.preventDefault(); const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
      setBusy(true); setErr(null);
      try { await api("/api/vacancies", fd); setOk(true); (e.target as HTMLFormElement).reset(); router.refresh(); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
    }}>
      <div className="sm:col-span-2"><Field id="p-title" label="Название" required><input id="p-title" name="title" required className={inputCls} /></Field></div>
      <Field id="p-city" label="Город" required><input id="p-city" name="city" required className={inputCls} /></Field>
      <Field id="p-format" label="Формат работы"><select id="p-format" name="format" className={inputCls}><option>Офис</option><option>Удалённо</option><option>Гибрид</option></select></Field>
      <Field id="p-type" label="Тип занятости"><select id="p-type" name="type" className={inputCls}><option>Полная занятость</option><option>Стажировка</option><option>Практика</option><option>Частичная</option></select></Field>
      <Field id="p-salary" label="Зарплата" hint="Необязательно"><input id="p-salary" name="salary" className={inputCls} /></Field>
      <div className="sm:col-span-2"><Field id="p-req" label="Требования" hint="Каждое с новой строки" required><textarea id="p-req" name="requirements" rows={3} required className={inputCls} /></Field></div>
      <div className="sm:col-span-2"><Field id="p-desc" label="Описание" required><textarea id="p-desc" name="description" rows={5} required minLength={20} className={inputCls} /></Field></div>
      <Field id="p-dl" label="Срок подачи" required><input id="p-dl" name="deadline" type="date" required className={inputCls} /></Field>
      <Field id="p-apply" label="Способ отклика" required><input id="p-apply" name="apply" required className={inputCls} placeholder="Через Career Hub / email отдела кадров" /></Field>
      {err && <div className="sm:col-span-2"><Notice tone="err">{err}</Notice></div>}
      {ok && <div className="sm:col-span-2"><Notice tone="ok">Вакансия отправлена на модерацию. Статус — ниже, решение принимает карьерный центр в /admin.</Notice></div>}
      <div className="sm:col-span-2"><Button type="submit" loading={busy}>Отправить на модерацию</Button></div>
    </form>
  );
}
