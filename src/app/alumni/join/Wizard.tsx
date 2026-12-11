"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button, Field, inputCls, Notice } from "@/components/ui";
import { api, track } from "@/components/client";
import { UNITS, INDUSTRIES, COUNTRIES } from "@/lib/seed";

const STEPS = ["Основные данные", "Образование", "Профессиональный профиль", "Конфиденциальность", "Отправка"];
type D = Record<string, string | boolean>;
const INIT: D = { name: "", phone: "", email: "", year: "", unit: "", program: "", company: "", extra: "", country: "KG", city: "", position: "", industry: "", skills: "", interests: "", mentor: false, events: true, support: false, visibility: "community", consent: false };
const REQUIRED: Record<number, [string, string][]> = { 0: [["name", "ФИО"], ["phone", "Телефон"], ["email", "Email"]], 1: [["year", "Год выпуска"], ["unit", "Факультет / институт"], ["program", "Специальность"]], 2: [["company", "Организация"]], 3: [], 4: [] };

export function Wizard() {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<D>(INIT);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<{ id: string } | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverErr, setServerErr] = useState<string | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from localStorage after hydration
  useEffect(() => { const s = localStorage.getItem("alumni-draft"); if (s) setD({ ...INIT, ...JSON.parse(s) }); }, []);
  useEffect(() => { if (!sent) localStorage.setItem("alumni-draft", JSON.stringify(d)); }, [d, sent]); // draft status = autosaved locally

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setD({ ...d, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });
  const validate = (s: number) => {
    const e: Record<string, string> = {};
    for (const [k, l] of REQUIRED[s]) if (!String(d[k]).trim()) e[k] = `Заполните поле «${l}»`;
    if (s === 0 && d.email && !/^\S+@\S+\.\S+$/.test(String(d.email))) e.email = "Неверный формат email";
    if (s === 0 && d.phone && !/^\+?[0-9 ()-]{7,20}$/.test(String(d.phone))) e.phone = "Телефон в формате +996 …";
    if (s === 1 && d.year && (+d.year < 1995 || +d.year > 2026)) e.year = "Год выпуска: 1995–2026";
    if (s === 4 && !d.consent) e.consent = "Необходимо согласие с политикой конфиденциальности";
    setErrs(e);
    if (Object.keys(e).length) setTimeout(() => document.getElementById(`w-${Object.keys(e)[0]}`)?.focus(), 0);
    return !Object.keys(e).length;
  };
  const next = () => validate(step) && setStep(step + 1);
  const submit = async () => {
    if (!validate(4)) return;
    setBusy(true); setServerErr(null);
    try {
      const r = await api<{ id: string }>("/api/alumni/applications", { ...d, year: Number(d.year), consent: true });
      track("alumni_application"); localStorage.removeItem("alumni-draft"); setSent(r);
    } catch (e) { setServerErr((e as Error).message); } finally { setBusy(false); }
  };

  const inp = (k: string, label: string, opts: { type?: string; required?: boolean; hint?: string; auto?: string } = {}) => (
    <Field id={`w-${k}`} label={label} required={opts.required} error={errs[k]} hint={opts.hint}>
      <input id={`w-${k}`} type={opts.type ?? "text"} value={String(d[k])} onChange={set(k)} className={inputCls} aria-invalid={!!errs[k]} aria-describedby={errs[k] ? `w-${k}-err` : opts.hint ? `w-${k}-hint` : undefined} autoComplete={opts.auto} />
    </Field>
  );

  if (sent) return (
    <div className="space-y-6">
      <Notice tone="ok"><b>Анкета отправлена (демо).</b> Номер заявки: <code>{sent.id}</code>. Статус: «Отправлена». Регистрация аккаунта не означает членство в Ассоциации — заявка проходит проверку.</Notice>
      <div className="border border-line p-6">
        <p className="t-h3 !text-xl">Подтверждение электронной почты</p>
        <p className="mt-2 text-sm text-muted">В production на {String(d.email)} уходит письмо со ссылкой. В демо письмо не отправляется — подтвердите кнопкой ниже.</p>
        {confirmed ? <p className="mt-4 flex items-center gap-2 font-semibold text-ok"><Check className="size-5" aria-hidden />Email подтверждён (демо)</p> : <Button className="mt-4" variant="secondary" onClick={() => setConfirmed(true)}>Подтвердить email (демо)</Button>}
      </div>
      <ol className="flex flex-wrap gap-2 text-sm">{["Черновик", "Отправлена", "На рассмотрении", "Требуется уточнение", "Одобрена / Отклонена"].map((s, i) => <li key={s} className={`border px-3 py-1.5 ${i === 1 ? "border-navy bg-navy text-white" : "border-line text-muted"}`}>{s}</li>)}</ol>
      <p className="text-sm text-muted">Заявление о вступлении можно подать и письменно — согласно действующим правилам Ассоциации.</p>
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
      <ol aria-label="Шаги регистрации" className="flex gap-2 overflow-x-auto lg:flex-col">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={`flex shrink-0 items-center gap-3 border-l-2 py-2 pl-3 text-sm ${i === step ? "border-burgundy font-semibold" : i < step ? "border-ok text-ok" : "border-line text-muted"}`}>
            <span className={`flex size-7 items-center justify-center rounded-full text-xs ${i < step ? "bg-ok text-white" : i === step ? "bg-burgundy text-white" : "bg-mist"}`}>{i < step ? <Check className="size-4" aria-hidden /> : i + 1}</span>{s}
          </li>
        ))}
      </ol>
      <form noValidate onSubmit={(e) => { e.preventDefault(); if (step < 4) next(); else submit(); }} className="space-y-6">
        <h2 className="t-h2">{STEPS[step]}</h2>
        <p className="t-caption text-muted">Черновик сохраняется автоматически в этом браузере. Поля, отмеченные *, обязательны (как в действующей анкете).</p>
        {step === 0 && <div className="grid gap-5 sm:grid-cols-2">{inp("name", "ФИО", { required: true, auto: "name" })}{inp("phone", "Телефон", { type: "tel", required: true, auto: "tel" })}{inp("email", "Email", { type: "email", required: true, auto: "email" })}</div>}
        {step === 1 && <div className="grid gap-5 sm:grid-cols-2">
          {inp("year", "Год выпуска", { type: "number", required: true })}
          <Field id="w-unit" label="Факультет / институт" required error={errs.unit}><select id="w-unit" value={String(d.unit)} onChange={set("unit")} className={inputCls} aria-invalid={!!errs.unit}><option value="">Выберите…</option>{UNITS.filter((u) => u.kind !== "research").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
          {inp("program", "Специальность / направление", { required: true })}
          <p className="t-caption text-muted sm:col-span-2">Если вашего факультета нет в списке (структура менялась), выберите ближайший и укажите название в «Дополнительной информации».</p>
        </div>}
        {step === 2 && <div className="grid gap-5 sm:grid-cols-2">
          {inp("company", "Организация, в которой вы работаете", { required: true, auto: "organization" })}{inp("position", "Должность")}
          <Field id="w-country" label="Страна"><select id="w-country" value={String(d.country)} onChange={set("country")} className={inputCls}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></Field>
          {inp("city", "Город")}
          <Field id="w-industry" label="Профессиональная отрасль"><select id="w-industry" value={String(d.industry)} onChange={set("industry")} className={inputCls}><option value="">—</option>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select></Field>
          {inp("skills", "Навыки", { hint: "Через запятую" })}{inp("interests", "Профессиональные интересы")}
          <div className="sm:col-span-2"><Field id="w-extra" label="Дополнительная информация"><textarea id="w-extra" rows={3} value={String(d.extra)} onChange={set("extra")} className={inputCls} /></Field></div>
          <fieldset className="grid gap-2 sm:col-span-2"><legend className="mb-1 text-sm font-semibold">Готовность участвовать</legend>
            {[["mentor", "Готов(а) стать наставником"], ["events", "Готов(а) участвовать в мероприятиях"], ["support", "Готов(а) поддерживать проекты университета"]].map(([k, l]) => <label key={k} className="flex min-h-10 items-center gap-3"><input type="checkbox" checked={!!d[k]} onChange={set(k)} className="size-5 accent-navy" />{l}</label>)}
          </fieldset>
        </div>}
        {step === 3 && <fieldset className="grid gap-3"><legend className="mb-2 font-semibold">Кто видит ваш профиль после подтверждения</legend>
          {[["community", "Подтверждённые выпускники (рекомендуется)", "Имя, год, факультет, сфера и навыки. Телефон и email скрыты всегда."], ["hidden", "Никто — профиль скрыт из каталога", "Вы сможете изменить это в личном кабинете."]].map(([v, l, h]) => <label key={v} className={`flex gap-3 border p-4 ${d.visibility === v ? "border-navy bg-ivory" : "border-line"}`}><input type="radio" name="vis" value={v} checked={d.visibility === v} onChange={set("visibility")} className="mt-1 size-5 accent-navy" /><span><span className="font-semibold">{l}</span><span className="block text-sm text-muted">{h}</span></span></label>)}
        </fieldset>}
        {step === 4 && <div className="space-y-5">
          <dl className="divide-y divide-line border-y border-line text-sm">{[["ФИО", d.name], ["Email", d.email], ["Телефон", d.phone], ["Год выпуска", d.year], ["Институт", UNITS.find((u) => u.id === d.unit)?.name], ["Специальность", d.program], ["Организация", d.company], ["Видимость", d.visibility === "community" ? "Подтверждённые выпускники" : "Скрыт"]].map(([k, v]) => <div key={String(k)} className="grid grid-cols-[160px_1fr] py-2"><dt className="text-muted">{String(k)}</dt><dd className="font-semibold">{String(v ?? "—")}</dd></div>)}</dl>
          <label className="flex items-start gap-3"><input id="w-consent" type="checkbox" checked={!!d.consent} onChange={set("consent")} className="mt-1 size-5 accent-navy" aria-invalid={!!errs.consent} aria-describedby={errs.consent ? "w-consent-err" : undefined} /><span>Я согласен(на) с <a href="/privacy" className="underline">политикой конфиденциальности</a> и обработкой персональных данных <span className="text-err" aria-hidden>*</span></span></label>
          {errs.consent && <p id="w-consent-err" role="alert" className="t-caption font-semibold text-err">{errs.consent}</p>}
          <Notice>Демо: анкета сохраняется в локальной демо-базе и видна в админ-панели. В университет ничего не отправляется. Сканы паспорта или диплома не запрашиваются.</Notice>
        </div>}
        {serverErr && <Notice tone="err">{serverErr}</Notice>}
        <div className="flex flex-wrap gap-3 border-t border-line pt-6">
          {step > 0 && <Button type="button" variant="secondary" onClick={() => setStep(step - 1)}>Назад</Button>}
          <Button type="submit" variant={step === 4 ? "accent" : "primary"} loading={busy}>{step < 4 ? "Далее" : "Отправить заявку"}</Button>
        </div>
      </form>
    </div>
  );
}
