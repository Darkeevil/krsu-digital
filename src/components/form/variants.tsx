"use client";
import { useEffect, useRef, useState } from "react";
import { SECTIONS, type Field } from "@/lib/alumniForm";
import { Fields, SendError, SOCIAL, SocialIcon, Success, sendLabel, useAlumniForm, type Skin } from "./core";

const ERR = "mt-1.5 text-sm font-medium text-red-700";
const sec = (i: number) => SECTIONS[i].fields as Field[];

/* 1 · По ТЗ: one card, three numbered sections, filled fields as on krsu.kg */
const filled: Skin = { label: "mb-1.5 block text-sm font-semibold text-ink", control: "block h-14 w-full rounded-lg border border-transparent bg-field px-4 text-base text-black placeholder:text-black/40 transition focus:border-krsu-blue focus:bg-white focus:outline-none aria-[invalid]:border-red-600 aria-[invalid]:bg-red-50/40 [&:is(textarea)]:h-auto [&:is(textarea)]:py-3", error: ERR };

export function V1() {
  const f = useAlumniForm(1);
  return (
    <div className="rounded-3xl bg-white p-5 shadow-[0_10px_40px_rgba(34,46,154,0.10)] ring-1 ring-black/5 sm:p-10">
      {f.done ? <Success f={f} className="py-6" /> : (
        <form noValidate onSubmit={(e) => { e.preventDefault(); f.submit("v1"); }}>
          <h2 className="text-2xl font-bold text-ink sm:text-[28px]">Вступить в Ассоциацию выпускников КРСУ</h2>
          <p className="mt-2 text-ink/65">Заполнение займёт около 2 минут. Поля со звёздочкой обязательны.</p>
          {SECTIONS.map((s, i) => (
            <fieldset key={s.id} className="mt-8">
              {i > 0 && <hr className="-mt-1 mb-7 border-black/8" />}
              <legend className="mb-5 flex items-center gap-3 text-lg font-bold text-ink">
                <span className="grid size-8 place-items-center rounded-full bg-krsu-blue/10 text-sm text-krsu-blue">0{i + 1}</span>{s.title}
              </legend>
              <Fields f={f} fields={sec(i)} skin={filled} scope="v1" cols={2} />
            </fieldset>
          ))}
          <div className="mt-6"><SendError f={f} /></div>
          <button disabled={f.sending} className="mt-6 h-14 w-full rounded-full bg-krsu-blue px-10 text-lg font-semibold text-white shadow-lg shadow-krsu-blue/25 transition hover:bg-[#00479a] disabled:opacity-60 sm:w-auto">{sendLabel(f, "Отправить анкету")}</button>
        </form>
      )}
    </div>
  );
}

/* 2 · Пошагово: a three-step wizard with progress */
const outlined: Skin = { label: "mb-1.5 block text-sm font-semibold text-ink", control: "block h-13 w-full rounded-xl border-2 border-black/10 bg-white px-4 text-base placeholder:text-black/35 transition focus:border-krsu-blue focus:outline-none aria-[invalid]:border-red-600 [&:is(textarea)]:h-auto [&:is(textarea)]:py-3", error: ERR };

export function V2() {
  const f = useAlumniForm(2);
  const [step, setStep] = useState(0);
  const head = useRef<HTMLHeadingElement>(null);
  const go = (n: number) => { setStep(n); requestAnimationFrame(() => head.current?.focus()); };
  const last = step === SECTIONS.length - 1;
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_40px_rgba(34,46,154,0.10)] ring-1 ring-black/5">
      <div className="krsu-header px-5 py-6 text-white sm:px-10">
        <p className="text-sm font-semibold text-white/80">Анкета выпускника</p>
        <h2 className="mt-1 text-2xl font-bold">Вступить в Ассоциацию</h2>
        {!f.done && (
          <ol className="mt-5 grid grid-cols-3 gap-2" aria-label="Шаги анкеты">
            {SECTIONS.map((s, i) => (
              <li key={s.id} aria-current={i === step ? "step" : undefined}>
                <span className={`block h-1.5 rounded-full transition ${i <= step ? "bg-white" : "bg-white/30"}`} />
                <span className={`mt-2 text-xs sm:block sm:text-sm ${i === step ? "block font-bold" : "hidden text-white/70"}`}>{i + 1}. {s.title}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="p-5 sm:p-10">
        {f.done ? <Success f={f} /> : (
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (!last) { if (f.check(sec(step), "v2")) go(step + 1); } else f.submit("v2"); }}>
            <h3 ref={head} tabIndex={-1} className="mb-6 text-xl font-bold text-ink outline-none">Шаг {step + 1} из 3 · {SECTIONS[step].title}</h3>
            <div key={step} className="rise"><Fields f={f} fields={sec(step)} skin={outlined} scope="v2" /></div>
            {last && <div className="mt-6"><SendError f={f} /></div>}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              {step > 0 ? <button type="button" onClick={() => go(step - 1)} className="h-12 rounded-full px-6 font-semibold text-krsu-blue hover:bg-krsu-blue/5">← Назад</button> : <span />}
              <button disabled={f.sending} className="h-13 rounded-full bg-krsu-blue px-10 text-base font-semibold text-white hover:bg-[#00479a] disabled:opacity-60">{last ? sendLabel(f, "Отправить анкету") : "Далее →"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* 3 · С преимуществами: why join + contacts on the left, form on the right */
const clean: Skin = { label: "mb-1.5 block text-[13px] font-bold uppercase tracking-wide text-ink/70", control: "block h-12 w-full rounded-lg border border-black/15 bg-white px-3.5 text-base placeholder:text-black/35 transition focus:border-krsu-blue focus:ring-4 focus:ring-krsu-blue/15 focus:outline-none aria-[invalid]:border-red-600 [&:is(textarea)]:h-auto [&:is(textarea)]:py-2.5", error: ERR };
const PERKS = ["Мероприятия и проекты Ассоциации", "Связи с выпускниками разных поколений", "Наставничество и выступления для студентов", "Новости КРСУ и Ассоциации первыми"];

export function V3() {
  const f = useAlumniForm(3);
  return (
    <div className="grid overflow-hidden rounded-3xl bg-white shadow-[0_10px_40px_rgba(34,46,154,0.12)] ring-1 ring-black/5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="krsu-header relative p-6 text-white sm:p-8">
        <h2 className="text-2xl font-bold leading-tight">Присоединяйтесь к сообществу выпускников КРСУ</h2>
        <ul className="mt-6 grid gap-3.5">
          {PERKS.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-snug">
              <svg className="mt-0.5 size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{p}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm font-semibold text-white/80">Мы в соцсетях</p>
        <ul className="mt-3 grid gap-2.5">
          {SOCIAL.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-white/12 px-3.5 py-2.5 ring-1 ring-white/20 transition hover:bg-white/20">
                <span className="grid size-9 place-items-center rounded-lg bg-white" style={{ color: s.color }}><SocialIcon path={s.path} /></span>
                <span className="leading-tight"><span className="block font-bold">{s.name}</span><span className="text-sm text-white/75">{s.sub}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </aside>
      <div className="p-5 sm:p-8">
        {f.done ? <Success f={f} className="py-10" /> : (
          <form noValidate onSubmit={(e) => { e.preventDefault(); f.submit("v3"); }} className="grid gap-7">
            {SECTIONS.map((s, i) => (
              <fieldset key={s.id}>
                <legend className="mb-4 text-base font-bold text-krsu-navy">{s.title}</legend>
                <Fields f={f} fields={sec(i)} skin={clean} scope="v3" />
              </fieldset>
            ))}
            <SendError f={f} />
            <button disabled={f.sending} className="h-13 rounded-xl bg-krsu-blue text-base font-semibold text-white hover:bg-[#00479a] disabled:opacity-60">{sendLabel(f, "Отправить заявку")}</button>
          </form>
        )}
      </div>
    </div>
  );
}

/* 4 · Минимализм: editorial layout, underline fields, big section numbers */
const line: Skin = { label: "block text-sm text-ink/60", control: "block h-12 w-full rounded-none border-0 border-b-2 border-black/15 bg-transparent px-0 text-lg text-black placeholder:text-black/30 transition focus:border-krsu-blue focus:outline-none aria-[invalid]:border-red-600 [&:is(select)]:bg-[position:right_0.25rem_center] [&:is(textarea)]:h-auto [&:is(textarea)]:py-2", error: ERR };

export function V4() {
  const f = useAlumniForm(4);
  return (
    <div className="border-y-2 border-ink py-8 sm:py-12">
      {f.done ? <Success f={f} /> : (
        <form noValidate onSubmit={(e) => { e.preventDefault(); f.submit("v4"); }}>
          <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">Анкета выпускника <span className="text-krsu-blue">КРСУ</span></h2>
          {SECTIONS.map((s, i) => (
            <fieldset key={s.id} className="mt-10 grid gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
              <legend className="contents">
                <span className="text-5xl font-extrabold leading-none text-krsu-blue/15 sm:text-6xl">0{i + 1}</span>
              </legend>
              <div>
                <p className="mb-5 text-xs font-bold uppercase tracking-[0.15em] text-ink">{s.title}</p>
                <Fields f={f} fields={sec(i)} skin={line} scope="v4" cols={2} />
              </div>
            </fieldset>
          ))}
          <div className="mt-10 grid justify-items-start gap-4 sm:pl-[136px]">
            <SendError f={f} />
            <button disabled={f.sending} className="group inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 text-base font-semibold text-white transition hover:bg-black disabled:opacity-60">
              {sendLabel(f, "Отправить анкету")} <span aria-hidden className="transition group-hover:translate-x-1">→</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* 5 · Окно: a short invitation; the form opens in a dialog (bottom sheet on phones) */
export function V5() {
  const f = useAlumniForm(5);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { // the page's own "Вступить в Ассоциацию" button opens the dialog too
    const open = (e: MouseEvent) => { if ((e.target as Element).closest('a[href="#form"]')) { e.preventDefault(); dlg.current?.showModal(); } };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);
  return (
    <div className="krsu-header rounded-3xl p-6 text-white sm:p-10">
      <h2 className="text-2xl font-bold sm:text-3xl">Станьте частью Ассоциации</h2>
      <p className="mt-3 max-w-lg text-white/85">Одна короткая анкета из трёх блоков — около 2 минут. Поддерживайте связь с университетом и выпускниками разных поколений.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => dlg.current?.showModal()} className="h-14 rounded-full bg-white px-8 text-lg font-bold text-krsu-navy shadow-lg transition hover:bg-white/90">Заполнить анкету</button>
        {SOCIAL.map((s) => (
          <a key={s.name} href={s.href} target="_blank" rel="noreferrer" aria-label={`${s.name}: ${s.sub}`} className="grid size-12 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25"><SocialIcon path={s.path} /></a>
        ))}
      </div>
      <dialog ref={dlg} aria-labelledby="v5-title" onClick={(e) => e.target === dlg.current && dlg.current?.close()}
        className="m-0 mt-auto max-h-[92dvh] w-full max-w-none rounded-t-3xl bg-white p-0 text-black backdrop:bg-[#0d1340]/60 backdrop:backdrop-blur-sm open:sheet-in sm:m-auto sm:max-h-[88dvh] sm:max-w-2xl sm:rounded-3xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/8 bg-white px-5 py-4 sm:px-8">
          <h2 id="v5-title" className="text-lg font-bold text-ink">Анкета выпускника</h2>
          <button type="button" onClick={() => dlg.current?.close()} aria-label="Закрыть" className="grid size-10 place-items-center rounded-full bg-field text-xl text-ink hover:bg-black/10">×</button>
        </div>
        <div className="px-5 pb-8 pt-5 sm:px-8">
          {f.done ? <Success f={f} className="py-6" /> : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); f.submit("v5"); }} className="grid gap-7">
              {SECTIONS.map((s, i) => (
                <fieldset key={s.id}>
                  <legend className="mb-4 text-sm font-bold uppercase tracking-wide text-krsu-blue">0{i + 1} · {s.title}</legend>
                  <Fields f={f} fields={sec(i)} skin={filled} scope="v5" cols={2} />
                </fieldset>
              ))}
              <SendError f={f} />
              <button disabled={f.sending} className="sticky bottom-3 h-14 rounded-full bg-krsu-blue text-lg font-semibold text-white shadow-xl shadow-krsu-blue/30 hover:bg-[#00479a] disabled:opacity-60">{sendLabel(f, "Отправить анкету")}</button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
