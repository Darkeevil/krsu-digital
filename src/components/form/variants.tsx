"use client";
import { useEffect, useRef, type RefObject } from "react";
import { SECTIONS, validate, type Field } from "@/lib/alumniForm";
import { Fields, SendError, SOCIAL, SocialIcon, Success, sendLabel, useAlumniForm, type Skin } from "./core";

const ERR = "mt-1.5 text-sm font-medium text-red-700";
const sec = (i: number) => SECTIONS[i].fields as Field[];

/** The page's own "Вступить в Ассоциацию" button opens the variant's dialog. */
function useCtaOpens(dlg: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const open = (e: MouseEvent) => { if ((e.target as Element).closest('a[href="#form"]')) { e.preventDefault(); dlg.current?.showModal(); } };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, [dlg]);
}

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

/* 2 · С прогрессом (1 + 3): sticky panel with section progress and contacts, the numbered card form on the right */
export function V2() {
  const f = useAlumniForm(2);
  const ready = SECTIONS.map((s) => Object.keys(validate(f.d, s.fields)).length === 0);
  const n = ready.filter(Boolean).length;
  return (
    <div className="grid overflow-clip rounded-3xl bg-white shadow-[0_10px_40px_rgba(34,46,154,0.12)] ring-1 ring-black/5 xl:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="krsu-header p-5 text-white sm:p-7">
        <div className="xl:sticky xl:top-6">
          <p className="text-sm font-semibold text-white/80">Анкета выпускника</p>
          <h2 className="mt-1 text-2xl font-bold leading-tight">Вступить в Ассоциацию</h2>
          <p className="mt-5 text-sm text-white/85" aria-live="polite">{f.done ? "Анкета отправлена" : `Заполнено блоков: ${n} из 3`}</p>
          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/25"><span className="block h-full rounded-full bg-white transition-all duration-500" style={{ width: `${f.done ? 100 : (n / 3) * 100}%` }} /></span>
          <ol className="mt-5 grid grid-cols-3 gap-2 xl:grid-cols-1">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#v2-${s.id}`} className="flex flex-col items-start gap-2 rounded-xl p-2 text-xs font-semibold leading-tight hyphens-auto [overflow-wrap:anywhere] transition hover:bg-white/10 sm:text-sm xl:flex-row xl:items-center xl:gap-3 xl:px-3 xl:py-2.5">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold transition ${ready[i] || f.done ? "bg-white text-krsu-navy" : "ring-2 ring-white/50"}`}>
                    {ready[i] || f.done ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : `0${i + 1}`}
                  </span>
                  {s.title}<span className="sr-only">{ready[i] ? " — заполнено" : ""}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-6 hidden border-t border-white/20 pt-5 xl:block">
            <p className="text-sm font-semibold text-white/80">Мы в соцсетях</p>
            <div className="mt-3 flex gap-2.5">
              {SOCIAL.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noreferrer" aria-label={`${s.name}: ${s.sub}`} className="grid size-11 place-items-center rounded-full bg-white transition hover:scale-105" style={{ color: s.color }}><SocialIcon path={s.path} /></a>
              ))}
            </div>
          </div>
        </div>
      </aside>
      <div className="p-5 sm:p-10">
        {f.done ? <Success f={f} className="py-10" /> : (
          <form noValidate onSubmit={(e) => { e.preventDefault(); f.submit("v2"); }}>
            <p className="text-ink/65">Заполнение займёт около 2 минут. Поля со звёздочкой обязательны.</p>
            {SECTIONS.map((s, i) => (
              <fieldset key={s.id} id={`v2-${s.id}`} className="mt-8 scroll-mt-6">
                {i > 0 && <hr className="-mt-1 mb-7 border-black/8" />}
                <legend className="mb-5 flex items-center gap-3 text-lg font-bold text-ink">
                  <span className="grid size-8 place-items-center rounded-full bg-krsu-blue/10 text-sm text-krsu-blue">0{i + 1}</span>{s.title}
                </legend>
                <Fields f={f} fields={sec(i)} skin={filled} scope="v2" cols={2} />
              </fieldset>
            ))}
            <div className="mt-6"><SendError f={f} /></div>
            <button disabled={f.sending} className="mt-6 h-14 w-full rounded-full bg-krsu-blue px-10 text-lg font-semibold text-white shadow-lg shadow-krsu-blue/25 transition hover:bg-[#00479a] disabled:opacity-60 sm:w-auto">{sendLabel(f, "Отправить анкету")}</button>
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

/* 4 · Боковая панель (3 + 5): invitation with perks; the form slides in from the right (bottom sheet on phones) */
export function V4() {
  const f = useAlumniForm(4);
  const dlg = useRef<HTMLDialogElement>(null);
  useCtaOpens(dlg);
  return (
    <div className="krsu-header grid gap-8 rounded-3xl p-6 text-white sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
      <div>
        <h2 className="text-2xl font-bold leading-tight sm:text-3xl">Присоединяйтесь к сообществу выпускников КРСУ</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {PERKS.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-snug">
              <svg className="mt-0.5 size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{p}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-4 lg:justify-items-end">
        <button type="button" onClick={() => dlg.current?.showModal()} className="h-14 rounded-full bg-white px-8 text-lg font-bold text-krsu-navy shadow-lg transition hover:bg-white/90">Заполнить анкету →</button>
        <div className="flex gap-2.5">
          {SOCIAL.map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noreferrer" aria-label={`${s.name}: ${s.sub}`} className="grid size-12 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25"><SocialIcon path={s.path} /></a>
          ))}
        </div>
      </div>
      <dialog ref={dlg} aria-labelledby="v4-title" onClick={(e) => e.target === dlg.current && dlg.current?.close()}
        className="m-0 mt-auto max-h-[92dvh] w-full max-w-none rounded-t-3xl bg-white p-0 text-black backdrop:bg-[#0d1340]/60 backdrop:backdrop-blur-sm open:sheet-in sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-none sm:max-w-xl sm:rounded-none sm:rounded-l-3xl sm:open:drawer-in">
        <div className="krsu-header sticky top-0 z-10 flex items-center justify-between px-5 py-4 text-white sm:px-8 sm:py-5">
          <div>
            <h2 id="v4-title" className="text-lg font-bold sm:text-xl">Анкета выпускника</h2>
            <p className="text-sm text-white/80">Около 2 минут · три блока</p>
          </div>
          <button type="button" onClick={() => dlg.current?.close()} aria-label="Закрыть" className="grid size-10 place-items-center rounded-full bg-white/15 text-xl hover:bg-white/25">×</button>
        </div>
        <div className="px-5 pb-8 pt-6 sm:px-8">
          {f.done ? <Success f={f} className="py-10" /> : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); f.submit("v4"); }} className="grid gap-8">
              {SECTIONS.map((s, i) => (
                <fieldset key={s.id}>
                  <legend className="mb-4 flex items-center gap-2.5 text-base font-bold text-krsu-navy">
                    <span className="grid size-7 place-items-center rounded-lg bg-krsu-navy text-xs text-white">0{i + 1}</span>{s.title}
                  </legend>
                  <Fields f={f} fields={sec(i)} skin={clean} scope="v4" />
                </fieldset>
              ))}
              <SendError f={f} />
              <button disabled={f.sending} className="sticky bottom-3 h-14 rounded-xl bg-krsu-blue text-lg font-semibold text-white shadow-xl shadow-krsu-blue/30 hover:bg-[#00479a] disabled:opacity-60">{sendLabel(f, "Отправить заявку")}</button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}

/* 5 · Окно: a short invitation; the form opens in a dialog (bottom sheet on phones) */
export function V5() {
  const f = useAlumniForm(5);
  const dlg = useRef<HTMLDialogElement>(null);
  useCtaOpens(dlg);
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
