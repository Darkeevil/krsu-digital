import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, inputCls, Button, Empty } from "@/components/ui";
import { search, INDEX, POPULAR } from "@/lib/search";

export const metadata: Metadata = { title: "Поиск по порталу" };
const TYPES = [...new Set(INDEX.map((d) => d.type))];

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const { q = "", type } = await searchParams;
  const res = search(q.slice(0, 100), type, 50);
  return (
    <>
      <PageHeader crumbs={[{ label: "Поиск" }]} title="Поиск по порталу" lead="Страницы, программы, новости, документы, мероприятия, вакансии, научные проекты и публичные материалы Ассоциации. Профили выпускников ищутся только в защищённом каталоге." />
      <Container className="py-10">
        <form role="search" action="/search" className="grid gap-3 sm:grid-cols-[1fr_220px_auto]">
          <label htmlFor="sq" className="sr-only">Запрос</label><input id="sq" name="q" type="search" defaultValue={q} className={inputCls} placeholder="Например: лечебное дело, stipendii, общежитие" />
          <label htmlFor="st" className="sr-only">Тип</label><select id="st" name="type" defaultValue={type ?? ""} className={inputCls}><option value="">Все типы</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <Button type="submit">Искать</Button>
        </form>
        {!q ? <div className="mt-8"><p className="font-semibold">Популярные запросы</p><ul className="mt-3 flex flex-wrap gap-2">{POPULAR.map((p) => <li key={p}><Link className="block border border-line px-3 py-1.5 text-sm hover:border-navy" href={`/search?q=${encodeURIComponent(p)}`}>{p}</Link></li>)}</ul></div>
          : res.length === 0 ? <div className="mt-8"><Empty title={`По запросу «${q}» ничего не найдено`} text="Проверьте написание или спросите помощника." action={<Link className="underline" href={`/assistant?q=${encodeURIComponent(q)}`}>Спросить помощника</Link>} /></div> : (
            <>
              <p className="mt-6 text-sm text-muted" aria-live="polite">Найдено: {res.length}</p>
              <ol className="mt-4 divide-y divide-line border-y border-line">{res.map((r, i) => <li key={r.href + i}><Link href={r.href} className="group flex items-baseline justify-between gap-4 py-4"><span className="font-semibold group-hover:underline">{r.title}</span><span className="t-caption shrink-0 text-muted">{r.type}</span></Link></li>)}</ol>
            </>
          )}
      </Container>
    </>
  );
}
