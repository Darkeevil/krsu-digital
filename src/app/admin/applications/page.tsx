import { guard, Forbidden } from "@/lib/adminGuard";
import { db } from "@/lib/store";
import { APP_LABEL, unitName, type AppStatus } from "@/lib/seed";
import { Badge, Notice } from "@/components/ui";
import { fmtDate } from "@/lib/site";
import { Review } from "./Review";
import Link from "next/link";

const TONE: Record<AppStatus, "neutral" | "ok" | "warn" | "err" | "navy"> = { draft: "neutral", submitted: "navy", review: "warn", clarify: "warn", approved: "ok", rejected: "err" };
export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; id?: string }> }) {
  const s = await guard("alumni.applications");
  if (!s) return <Forbidden perm="alumni.applications" />;
  const { status, id } = await searchParams;
  const apps = db().applications.filter((a) => !status || a.status === status);
  const cur = db().applications.find((a) => a.id === id);
  return (
    <>
      <h1 className="t-h2">Заявки и верификация выпускников</h1>
      <div className="mt-4"><Notice>Сверка идёт с <b>синтетическим реестром</b> через адаптер GraduatesRegistry (mock). Подключение к реальному реестру — после разрешения университета. Сканы документов не запрашиваются.</Notice></div>
      <nav aria-label="Фильтр по статусу" className="mt-6 flex flex-wrap gap-2"><Link href="/admin/applications" className={`border px-3 py-1.5 text-sm ${!status ? "border-navy bg-navy text-white" : "border-line bg-white"}`}>Все ({db().applications.length})</Link>{(Object.keys(APP_LABEL) as AppStatus[]).map((k) => <Link key={k} href={`?status=${k}`} className={`border px-3 py-1.5 text-sm ${status === k ? "border-navy bg-navy text-white" : "border-line bg-white"}`}>{APP_LABEL[k]} ({db().applications.filter((a) => a.status === k).length})</Link>)}</nav>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm"><caption className="sr-only">Заявки</caption>
            <thead className="bg-mist"><tr>{["Заявитель", "Выпуск", "Институт", "Реестр", "Статус", "Дата"].map((h) => <th key={h} scope="col" className="p-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{apps.map((a) => <tr key={a.id} className={`border-t border-line ${a.id === id ? "bg-ivory" : ""}`}><td className="p-3"><Link href={`?${status ? `status=${status}&` : ""}id=${a.id}`} className="font-semibold text-navy underline">{a.name}</Link></td><td className="p-3">{a.year}</td><td className="p-3">{unitName(a.unit)}</td><td className="p-3"><Badge tone={a.registryMatch === "match" ? "ok" : a.registryMatch === "partial" ? "warn" : "err"}>{{ match: "совпадение", partial: "частично", none: "нет записи" }[a.registryMatch]}</Badge></td><td className="p-3"><Badge tone={TONE[a.status]}>{APP_LABEL[a.status]}</Badge></td><td className="p-3">{fmtDate(a.createdAt, { day: "numeric", month: "short" })}</td></tr>)}</tbody>
          </table>
        </div>
        <aside className="h-fit border border-line bg-white p-5">
          {!cur ? <p className="text-muted">Выберите заявку, чтобы просмотреть и сопоставить сведения.</p> : <>
            <h2 className="t-h3 !text-xl">{cur.name}</h2>
            <dl className="mt-3 space-y-1.5 text-sm">{[["Email", cur.email], ["Телефон", cur.phone], ["Год выпуска", cur.year], ["Институт", unitName(cur.unit)], ["Специальность", cur.program], ["Организация", cur.company], ["Наставник", cur.mentor ? "готов" : "нет"]].map(([k, v]) => <div key={String(k)} className="grid grid-cols-[120px_1fr]"><dt className="text-muted">{k}</dt><dd>{String(v)}</dd></div>)}</dl>
            <div className="mt-4 border border-line bg-mist p-3 text-sm"><b>Сверка с реестром (mock):</b> {cur.registryMatch === "match" ? "ФИО и год выпуска совпадают." : cur.registryMatch === "partial" ? "ФИО найдено, год выпуска отличается." : "Записи в реестре не найдено — запросите уточнение."}</div>
            {cur.comments.length > 0 && <ul className="mt-4 space-y-2 text-sm">{cur.comments.map((c, i) => <li key={i} className="border-l-2 border-gold pl-3"><b>{c.by}</b>: {c.text}</li>)}</ul>}
            <Review id={cur.id} />
          </>}
        </aside>
      </div>
    </>
  );
}
