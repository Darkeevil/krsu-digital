"use client";
import { useState, type ReactNode } from "react";
import { EMPTY, FACULTIES, OTHER, RECORD, TUNDUK_URL, YEARS, formatPhone, validate, type Errors, type Field, type FormData } from "@/lib/alumniForm";

/** Form state for one variant; `submit` posts to /api/apply, which forwards to the Telegram bot. */
export function useAlumniForm(variant: number) {
  const [d, setD] = useState<FormData>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const errors: Errors = validate(d);
  const shown: Errors = Object.fromEntries(Object.entries(errors).filter(([k]) => touched[k as Field]));

  const set = <K extends Field>(k: K, v: FormData[K]) =>
    setD((p) => {
      const n = { ...p, [k]: v };
      if (k === "faculty") { n.specialty = ""; n.specialtyOther = ""; }
      if (k === "phone") n.phone = formatPhone(String(v));
      return n;
    });
  const blur = (k: Field) => setTouched((t) => ({ ...t, [k]: true }));

  /** Marks `fields` touched; returns true when they are valid, else focuses the first invalid one. */
  const check = (fields: Field[], scope: string) => {
    setTouched((t) => ({ ...t, ...Object.fromEntries(fields.map((f) => [f, true])) }));
    const bad = fields.find((f) => validate(d, fields)[f]);
    if (bad) document.getElementById(`${scope}-${bad}`)?.focus();
    return !bad;
  };
  const submit = async (scope: string) => {
    if (sending || !check(Object.keys(EMPTY) as Field[], scope)) return;
    setSending(true); setSendError("");
    try {
      const r = await fetch("/api/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, variant }) });
      if (r.ok) setDone(true);
      else setSendError((await r.json().catch(() => null))?.error ?? "Не удалось отправить анкету. Попробуйте ещё раз.");
    } catch { setSendError("Нет связи с сервером. Проверьте интернет и попробуйте ещё раз."); }
    finally { setSending(false); }
  };
  const reset = () => { setD(EMPTY); setTouched({}); setDone(false); };
  return { d, set, blur, errors: shown, check, submit, done, reset, sending, sendError };
}
export type FormApi = ReturnType<typeof useAlumniForm>;

export type Skin = { label: string; control: string; error: string; hint?: string; check?: string };

const LABELS: Record<Field, string> = {
  fio: "Фамилия, имя, отчество", phone: "Номер телефона", email: "Электронная почта",
  year: "Год выпуска", faculty: "Факультет / институт", specialty: "Специальность / направление", specialtyOther: "Факультет и специальность",
  org: "Организация, в которой вы работаете", about: "Дополнительная информация", record: "Имеется ли у вас судимость?", consentRecord: "", consent: "",
};

/** Renders the given fields with a variant's skin. `scope` keeps ids unique per variant. */
export function Fields({ f, fields, skin, scope, cols = 1 }: { f: FormApi; fields: Field[]; skin: Skin; scope: string; cols?: 1 | 2 }) {
  const { d } = f;
  const free = d.faculty === OTHER || d.specialty === OTHER;
  const visible = fields.filter((k) => (k === "specialty" ? d.faculty !== OTHER : k === "specialtyOther" ? free : true));
  const wide: Field[] = ["fio", "specialty", "specialtyOther", "org", "about", "record", "consentRecord", "consent"];
  return (
    <div className={cols === 2 ? "grid gap-x-6 gap-y-5 sm:grid-cols-2" : "grid gap-5"}>
      {visible.map((k) => {
        const id = `${scope}-${k}`, err = f.errors[k], errId = `${id}-err`;
        const common = { id, name: k, "aria-invalid": !!err || undefined, "aria-describedby": err ? errId : undefined, onBlur: () => f.blur(k) };
        let control: ReactNode;
        if (k === "year" || k === "faculty" || k === "specialty") {
          const opts = k === "year" ? YEARS : k === "faculty" ? Object.keys(FACULTIES) : [...(FACULTIES[d.faculty] ?? []), OTHER];
          const ph = k === "year" ? "Выберите год" : k === "faculty" ? "Выберите факультет" : d.faculty ? "Выберите специальность" : "Сначала выберите факультет";
          control = (
            <select {...common} required disabled={k === "specialty" && !d.faculty} value={d[k]} onChange={(e) => f.set(k, e.target.value)} className={`${skin.control} select-chevron pr-10 disabled:opacity-50 ${d[k] ? "" : "text-black/45"}`}>
              <option value="" disabled>{ph}</option>
              {opts.map((o) => <option key={o} value={o} className="text-black">{o === OTHER && k === "faculty" ? "Другой / факультет прежних лет" : o === OTHER ? "Другое — укажу сам" : o}</option>)}
            </select>
          );
        } else if (k === "about") {
          control = <textarea {...common} rows={3} value={d.about} onChange={(e) => f.set("about", e.target.value)} placeholder="Расскажите о себе, если хотите: должность, опыт, чем готовы помочь студентам" className={`${skin.control} resize-y`} />;
        } else if (k === "record") {
          return (
            <fieldset key={k} className={cols === 2 ? "sm:col-span-2" : ""} aria-describedby={err ? errId : undefined}>
              <legend className={skin.label}>{LABELS.record}<span aria-hidden className="text-krsu-blue"> *</span></legend>
              <div className="flex flex-wrap gap-2.5">
                {RECORD.map((v) => (
                  <label key={v} className={`flex h-11 min-w-24 cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-5 text-base font-semibold transition has-[:checked]:border-krsu-blue has-[:checked]:bg-krsu-blue has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-krsu-blue ${err ? "border-red-600" : "border-black/15"}`}>
                    <input type="radio" name={id} value={v} checked={d.record === v} onChange={() => { f.set("record", v); f.blur("record"); }} className="sr-only" id={v === RECORD[0] ? id : undefined} />{v}
                  </label>
                ))}
              </div>
              {err && <p id={errId} className={skin.error}>{err}</p>}
              <p className="mt-3 text-sm leading-snug text-ink/70">
                Справку о несудимости можно получить онлайн на госпортале «Түндүк»: войдите в личный кабинет и оформите заявку МВД.
              </p>
              <a href={TUNDUK_URL} target="_blank" rel="noreferrer" className="mt-2.5 inline-flex h-11 items-center gap-2 rounded-full bg-[#00a19a] px-5 text-sm font-bold text-white transition hover:bg-[#008a84]">
                Получить справку в «Түндүк» <span aria-hidden>↗</span>
              </a>
            </fieldset>
          );
        } else if (k === "consent" || k === "consentRecord") {
          return (
            <div key={k} className={cols === 2 ? "sm:col-span-2" : ""}>
              <label className={`flex cursor-pointer items-start gap-3 text-sm leading-snug ${skin.check ?? ""}`}>
                <input {...common} type="checkbox" checked={d[k]} onChange={(e) => { f.set(k, e.target.checked); f.blur(k); }} className="mt-0.5 size-5 shrink-0 accent-krsu-blue" />
                {k === "consent"
                  ? <span>Я согласен(на) на обработку моих персональных данных Ассоциацией выпускников КРСУ и подтверждаю, что ознакомлен(а) с <a href="https://www.krsu.kg/" target="_blank" rel="noreferrer" className="underline underline-offset-2">политикой конфиденциальности</a></span>
                  : <span>Я согласен(на) на обработку сведений о наличии или отсутствии у меня судимости Ассоциацией выпускников КРСУ</span>}
              </label>
              {err && <p id={errId} className={skin.error}>{err}</p>}
            </div>
          );
        } else {
          const t = { fio: ["text", "name", "Иванов Иван Иванович", "text"], phone: ["tel", "tel", "+996 555 123 456", "tel"], email: ["email", "email", "name@example.com", "email"], specialtyOther: ["text", "off", "Например: Юридический факультет, юриспруденция", "text"], org: ["text", "organization", "Название организации или текущий статус", "text"] }[k as "fio"];
          control = <input {...common} type={t[0]} autoComplete={t[1]} placeholder={t[2]} inputMode={t[3] as "text"} required value={String(d[k])} onChange={(e) => f.set(k, e.target.value)} className={skin.control} />;
        }
        return (
          <div key={k} className={cols === 2 && wide.includes(k) ? "sm:col-span-2" : ""}>
            <label htmlFor={id} className={skin.label}>
              {LABELS[k]}{k === "about" ? <span className={skin.hint ?? "font-normal opacity-60"}> · необязательно</span> : <span aria-hidden className="text-krsu-blue"> *</span>}
            </label>
            {control}
            {err && <p id={errId} className={skin.error}>{err}</p>}
          </div>
        );
      })}
    </div>
  );
}

export function Success({ f, className = "" }: { f: FormApi; className?: string }) {
  return (
    <div role="status" className={`rise text-center ${className}`}>
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </div>
      <h3 className="mt-5 text-2xl font-bold text-ink">Спасибо, {f.d.fio.trim().split(/\s+/)[1] ?? f.d.fio.trim()}!</h3>
      <p className="mx-auto mt-2 max-w-md text-ink/75">Ваша анкета принята. Добро пожаловать в сообщество выпускников КРСУ — новости Ассоциации ждут вас в WhatsApp и Telegram.</p>
      <button type="button" onClick={f.reset} className="mt-6 rounded-full border border-krsu-blue px-6 py-2.5 text-sm font-semibold text-krsu-blue hover:bg-krsu-blue/5">Заполнить ещё раз</button>
    </div>
  );
}

/** Submit button label and send error, shared by all variants. */
export function SendError({ f }: { f: FormApi }) {
  return f.sendError ? <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{f.sendError}</p> : null;
}
export const sendLabel = (f: FormApi, label: string) => (f.sending ? "Отправляем…" : label);

export const SOCIAL = [
  { name: "WhatsApp", sub: "Чат выпускников", href: "https://chat.whatsapp.com/KZifIIOHVIKL46iAPH5XnC", color: "#25D366", path: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z" },
  { name: "Telegram", sub: "Канал Ассоциации", href: "https://t.me/alumniassociation312", color: "#229ED9", path: "M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3Z" },
  { name: "Instagram", sub: "@krsuedu", href: "https://www.instagram.com/krsuedu/", color: "#E1306C", path: "M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21.9 8c0-1.6-.4-3-1.6-4.2C19.1 2.6 17.6 2.2 16 2.1c-1.6-.1-6.4-.1-8 0-1.6.1-3 .4-4.2 1.6C2.6 4.9 2.2 6.4 2.1 8c-.1 1.6-.1 6.4 0 8 .1 1.6.4 3 1.6 4.2 1.2 1.2 2.6 1.6 4.2 1.6 1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6 1.2-1.2 1.6-2.6 1.6-4.2.1-1.6.1-6.4 0-8Zm-2.1 9.7a3.2 3.2 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.6.4s-4.4.1-5.6-.4a3.2 3.2 0 0 1-1.8-1.8C4.5 16.4 4.6 13.4 4.6 12s-.1-4.4.4-5.6A3.2 3.2 0 0 1 6.8 4.6C8.1 4.1 11.1 4.2 12.5 4.2s4.4-.1 5.6.4a3.2 3.2 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.6s.1 4.4-.4 5.7Z" },
];
export function SocialIcon({ path, className = "size-5" }: { path: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d={path} /></svg>;
}
