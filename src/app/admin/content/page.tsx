import Link from "next/link";
import { guard, Forbidden } from "@/lib/adminGuard";
import { db } from "@/lib/store";
import { NEWS } from "@/lib/seed";
import { can } from "@/lib/rbac";
import { Badge, Notice } from "@/components/ui";
import { fmtDate } from "@/lib/site";
import { StatsEditor, HomeOrder, NewsEditor } from "./Editors";

const WF = { draft: "Черновик", review: "На согласовании", approved: "Одобрено", scheduled: "Запланировано", published: "Опубликовано", archived: "Архив" } as const;
export default async function Page({ searchParams }: { searchParams: Promise<{ news?: string }> }) {
  const s = await guard("content.edit");
  if (!s) return <Forbidden perm="content.edit" />;
  const { news } = await searchParams;
  const cms = db().cms;
  const cur = news ? cms.news[news] : null;
  return (
    <>
      <h1 className="t-h2">Управление контентом</h1>
      <div className="mt-4"><Notice>Изменения сразу видны на сайте (демо). В production публикация проходит workflow: Черновик → На согласовании → Одобрено → Запланировано / Опубликовано → Архив, с историей версий и восстановлением.</Notice></div>
      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="border border-line bg-white p-6"><h2 className="t-h3">Статистика на главной</h2><p className="mt-1 t-caption text-muted">Официальные показатели; дата обновления выводится рядом с цифрами.</p><StatsEditor stats={cms.stats} updated={cms.statsUpdated} /></div>
        <div className="border border-line bg-white p-6"><h2 className="t-h3">Порядок блоков главной</h2><HomeOrder order={cms.homeOrder} hidden={cms.hidden} /></div>
      </section>
      <section className="mt-8 grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-sm"><caption className="p-4 text-left t-h3">Новости и объявления</caption>
            <thead className="bg-mist"><tr>{["Заголовок", "Источник", "Статус", "Версий"].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody>{NEWS.slice(0, 40).map((n) => { const c = cms.news[n.slug]; return <tr key={n.slug} className={`border-t border-line ${news === n.slug ? "bg-ivory" : ""}`}><td className="max-w-md p-3"><Link className="text-navy underline" href={`?news=${n.slug}`}>{c.title}</Link></td><td className="p-3">{n.demo ? <Badge tone="demo">DEMO</Badge> : <Badge tone="ok">krsu.kg</Badge>}</td><td className="p-3">{WF[c.status]}</td><td className="p-3">{c.history.length}</td></tr>; })}</tbody>
          </table>
        </div>
        <aside className="h-fit border border-line bg-white p-5">
          {!cur ? <p className="text-muted">Выберите материал.</p> : <>
            <NewsEditor slug={news!} title={cur.title} status={cur.status} canPublish={can(s.role, "content.publish")} official={!NEWS.find((n) => n.slug === news)?.demo} />
            <h3 className="mt-6 font-semibold">История изменений</h3>
            <ol className="mt-2 divide-y divide-line text-sm">{cur.history.map((h, i) => <li key={i} className="py-2"><p>{h.title}</p><p className="t-caption text-muted">{fmtDate(h.at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {h.by} · {WF[h.status]}</p>{i > 0 && <NewsEditor.Restore slug={news!} index={i} />}</li>)}</ol>
            <Link href={`/media/${news}`} className="mt-4 inline-block text-sm underline" target="_blank">Предпросмотр на сайте</Link>
          </>}
        </aside>
      </section>
    </>
  );
}
