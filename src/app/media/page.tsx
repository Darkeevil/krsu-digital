import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Empty, inputCls, Button } from "@/components/ui";
import { NewsCard } from "@/components/cards";
import { NEWS } from "@/lib/seed";
import { db } from "@/lib/store";

export const metadata: Metadata = { title: "Медиацентр — новости КРСУ" };
const CATS = ["Новости университета", "Объявления", "Наука", "Образование", "Студенты", "Преподаватели", "Выпускники", "Международная деятельность", "Спорт", "Университет в СМИ"];
const PER = 12;

export default async function Page({ searchParams }: { searchParams: Promise<{ cat?: string; q?: string; page?: string; src?: string }> }) {
  const { cat, q, page, src } = await searchParams;
  const cms = db().cms.news;
  const all = NEWS.filter((n) => cms[n.slug]?.status === "published").map((n) => ({ ...n, title: cms[n.slug].title })).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const list = all.filter((n) => (!cat || n.category === cat) && (!q || n.title.toLowerCase().includes(q.toLowerCase())) && (!src || (src === "official" ? !n.demo : n.demo)));
  const p = Math.max(1, Number(page) || 1), pages = Math.max(1, Math.ceil(list.length / PER));
  const items = list.slice((p - 1) * PER, p * PER);
  const href = (o: Record<string, string | undefined>) => "/media?" + new URLSearchParams(Object.entries({ cat, q, src, ...o }).filter(([, v]) => v) as [string, string][]).toString();
  const [lead, ...rest] = items;
  return (
    <>
      <PageHeader crumbs={[{ label: "Медиацентр" }]} eyebrow="Newsroom" title="Медиацентр" lead={<>Новости, объявления, наука и жизнь университета. Официальные заголовки помечены <b>krsu.kg</b> и ведут к первоисточнику; демонстрационные статьи — меткой DEMO.</>} />
      <Container className="py-10">
        <form className="grid gap-3 sm:grid-cols-[1fr_auto]" role="search" action="/media">
          <label htmlFor="mq" className="sr-only">Поиск по новостям</label><input id="mq" name="q" defaultValue={q} type="search" placeholder="Поиск по заголовкам" className={inputCls} />
          {cat && <input type="hidden" name="cat" value={cat} />}<Button type="submit">Найти</Button>
        </form>
        <nav aria-label="Категории" className="mt-6 flex gap-2 overflow-x-auto pb-2">
          <Link href={href({ cat: undefined, page: undefined })} aria-current={!cat ? "page" : undefined} className={`shrink-0 border px-3 py-1.5 text-sm ${!cat ? "border-navy bg-navy text-white" : "border-line hover:border-navy"}`}>Все</Link>
          {CATS.map((c) => <Link key={c} href={href({ cat: c, page: undefined })} aria-current={cat === c ? "page" : undefined} className={`shrink-0 border px-3 py-1.5 text-sm ${cat === c ? "border-navy bg-navy text-white" : "border-line hover:border-navy"}`}>{c}</Link>)}
          <Link href={href({ src: src === "official" ? undefined : "official", page: undefined })} className={`shrink-0 border px-3 py-1.5 text-sm ${src === "official" ? "border-ok bg-ok text-white" : "border-line"}`}>Только krsu.kg</Link>
        </nav>
        {!lead ? <div className="mt-8"><Empty title="Материалы не найдены" action={<Link className="underline" href="/media">Сбросить фильтры</Link>} /></div> : (
          <>
            <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]"><NewsCard n={lead} big /><div className="grid gap-8">{rest.slice(0, 2).map((n) => <NewsCard key={n.slug} n={n} />)}</div></div>
            <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{rest.slice(2).map((n) => <NewsCard key={n.slug} n={n} />)}</div>
          </>
        )}
        {pages > 1 && (
          <nav aria-label="Страницы" className="mt-12 flex flex-wrap gap-2">{Array.from({ length: pages }, (_, i) => i + 1).map((i) => <Link key={i} href={href({ page: String(i) })} aria-current={i === p ? "page" : undefined} className={`flex size-11 items-center justify-center border ${i === p ? "border-navy bg-navy text-white" : "border-line hover:border-navy"}`}>{i}</Link>)}</nav>
        )}
        <p className="mt-10 t-caption text-muted">RSS: <Link href="/media/rss.xml" className="underline">/media/rss.xml</Link> · Фотоальбомы и видео подключаются из медиабиблиотеки CMS.</p>
      </Container>
    </>
  );
}
