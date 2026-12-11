"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { inputCls, Notice } from "@/components/ui";
import { track } from "@/components/client";
import { PROGRAMS } from "@/lib/seed";

const LEVELS = [...new Set(PROGRAMS.map((p) => p.level))];
const PREREQ: Record<string, string> = {
  Бакалавриат: "аттестат о среднем общем образовании (или диплом СПО)", Специалитет: "аттестат о среднем общем образовании", Колледж: "аттестат об основном или среднем общем образовании",
  Магистратура: "диплом бакалавра или специалиста", Аспирантура: "диплом магистра или специалиста", Ординатура: "диплом специалиста медицинского профиля", "Доп. образование": "документ о среднем профессиональном или высшем образовании",
};
const SRC = "https://www.krsu.kg/postupayushhim/priemnaya-kampaniya/";

export function Assistant({ initialProgram }: { initialProgram?: string }) {
  const init = PROGRAMS.find((p) => p.slug === initialProgram);
  const [level, setLevel] = useState(init?.level ?? "");
  const [prog, setProg] = useState(init?.slug ?? "");
  const [cit, setCit] = useState("KG");
  const p = PROGRAMS.find((x) => x.slug === prog);
  const steps = level ? [
    { t: "Выберите программу", d: p ? `Выбрано: ${p.title} (${p.code}).` : "Выберите программу в списке выше или в каталоге.", done: !!p },
    { t: "Проверьте требования к предыдущему образованию", d: `Для уровня «${level}» обычно требуется ${PREREQ[level]}. Точный перечень — в правилах приёма.`, done: false },
    ...(cit !== "KG" ? [{ t: cit === "RU" ? "Гражданам России" : "Иностранным гражданам", d: "Документы об образовании, полученные за рубежом, могут требовать признания (нострификации). Консультирует Отдел по работе с иностранными студентами.", done: false }] : []),
    { t: "Подготовьте документы", d: "Перечень документов публикуется приёмной комиссией на текущий год.", done: false },
    { t: level === "Магистратура" || level === "Аспирантура" || level === "Ординатура" ? "Пройдите вступительные испытания" : "Участвуйте в конкурсе", d: "Формат испытаний и сроки устанавливаются правилами приёма. Демо их не воспроизводит.", done: false },
    { t: "Подайте документы через официальный канал", d: "Подача документов выполняется только через официальную систему приёмной комиссии. Этот помощник заявления не подаёт.", done: false },
  ] : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <div className="grid content-start gap-4">
        <div className="flex flex-col gap-1.5"><label htmlFor="a-level" className="text-sm font-semibold">1. Уровень образования</label>
          <select id="a-level" className={inputCls} value={level} onChange={(e) => { setLevel(e.target.value); setProg(""); }}><option value="">Выберите…</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></div>
        <div className="flex flex-col gap-1.5"><label htmlFor="a-prog" className="text-sm font-semibold">2. Программа</label>
          <select id="a-prog" className={inputCls} value={prog} disabled={!level} onChange={(e) => { setProg(e.target.value); track("apply_click", { slug: e.target.value }); }}><option value="">Выберите…</option>{PROGRAMS.filter((x) => x.level === level).map((x) => <option key={x.slug} value={x.slug}>{x.title}</option>)}</select></div>
        <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">3. Гражданство</legend>
          {[["KG", "Кыргызская Республика"], ["RU", "Российская Федерация"], ["OTHER", "Другое государство"]].map(([v, l]) => <label key={v} className="flex min-h-10 items-center gap-3 text-sm"><input type="radio" name="cit" value={v} checked={cit === v} onChange={() => setCit(v)} className="size-5 accent-navy" />{l}</label>)}
        </fieldset>
      </div>
      <div aria-live="polite">
        {!level ? <div className="flex h-full min-h-48 items-center justify-center border border-dashed border-line p-8 text-center text-muted">Выберите уровень образования — помощник покажет шаги.</div> : (
          <>
            <ol className="relative space-y-6 border-l-2 border-line pl-8">
              {steps.map((s, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[2.6rem] top-0 bg-white">{s.done ? <CheckCircle2 className="size-6 text-ok" aria-label="Выполнено" /> : <Circle className="size-6 text-line" aria-hidden />}</span>
                  <p className="font-semibold">{i + 1}. {s.t}</p><p className="mt-1 text-sm text-muted">{s.d}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6"><Notice>Помощник показывает структуру процесса и не заменяет правила приёма. Источник: <a href={SRC} className="underline">Приёмная кампания на krsu.kg</a>. {p && <Link href={`/education/programs/${p.slug}`} className="underline">Карточка программы</Link>}</Notice></div>
          </>
        )}
      </div>
    </div>
  );
}
