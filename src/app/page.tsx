import Link from "next/link";
import { ArrowRight, GraduationCap, BookOpen, Users, Briefcase, Globe2, FlaskConical, Building2, CalendarDays } from "lucide-react";
import { Container, LinkButton, Section, Badge, Demo } from "@/components/ui";
import { NewsCard, EventCard, ProgramCard } from "@/components/cards";
import { CountUp } from "@/components/client";
import { db } from "@/lib/store";
import { NEWS, EVENTS, PROGRAMS, UNITS, RESEARCH, STORIES, VACANCIES, PARTNERS } from "@/lib/seed";
import { OFFICIAL, fmtDate } from "@/lib/site";

const QUICK = [
  { icon: GraduationCap, label: "Поступление 2026", text: "Шаги, сроки, помощник", href: "/admissions" },
  { icon: BookOpen, label: "Каталог программ", text: "Фильтры и сравнение", href: "/education" },
  { icon: Users, label: "Студентам", text: "Расписание, сервисы, МФЦ", href: "/students" },
  { icon: Briefcase, label: "Карьера", text: "Вакансии и стажировки", href: "/alumni/careers" },
  { icon: Globe2, label: "Иностранным абитуриентам", text: "Мобильность и обмен", href: "/international" },
  { icon: CalendarDays, label: "Мероприятия", text: "Календарь университета", href: "/events" },
];

export default function Home() {
  const { cms, registrations } = db();
  const news = NEWS.filter((n) => cms.news[n.slug]?.status === "published").sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const featured = news.find((n) => n.featured) ?? news[0];

  const blocks: Record<string, React.ReactNode> = {
    quick: (
      <section aria-label="Быстрые ссылки" className="border-b border-line">
        <Container><ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {QUICK.map((q) => (
            <li key={q.href} className="border-line [&:not(:last-child)]:border-r max-md:[&:nth-child(2n)]:border-r-0 max-xl:md:[&:nth-child(3n)]:border-r-0 max-xl:border-b">
              <Link href={q.href} className="group flex h-full flex-col gap-2 p-5 transition-colors hover:bg-ivory">
                <q.icon className="size-6 text-burgundy" aria-hidden /><span className="font-semibold group-hover:underline">{q.label}</span><span className="t-caption text-muted">{q.text}</span>
              </Link>
            </li>
          ))}
        </ul></Container>
      </section>
    ),
    programs: (
      <Section id="programs" eyebrow="Образование" title="165 направлений — от колледжа до PhD" action={<LinkButton href="/education" variant="secondary">Весь каталог <ArrowRight className="size-4" aria-hidden /></LinkButton>}>
        <div className="mb-8 flex flex-wrap gap-2">{["Бакалавриат", "Специалитет", "Магистратура", "Аспирантура", "Ординатура", "Колледж", "Доп. образование"].map((l) => <Link key={l} href={`/education?level=${encodeURIComponent(l)}`} className="border border-line px-4 py-2 text-sm font-semibold hover:border-navy hover:bg-ivory">{l}</Link>)}</div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[PROGRAMS[3], PROGRAMS[13], PROGRAMS[18], PROGRAMS[9]].map((p) => <ProgramCard key={p.slug} p={p} />)}</div>
      </Section>
    ),
    institutes: (
      <Section id="institutes" tone="ivory" eyebrow="Структура" title="Институты и академии" action={<LinkButton href="/university/structure" variant="secondary">Вся структура</LinkButton>}>
        <ol className="grid gap-px bg-line sm:grid-cols-2">
          {UNITS.slice(0, 4).map((u, i) => (
            <li key={u.id} className="bg-ivory">
              <Link href={`/university/structure#${u.id}`} className="group flex h-full gap-5 bg-white p-6 transition-colors hover:bg-ivory sm:p-8">
                <span className="font-serif text-4xl text-gold" aria-hidden>0{i + 1}</span>
                <span className="min-w-0"><span className="block font-serif text-xl sm:text-2xl leading-snug group-hover:underline">{u.name}</span><span className="mt-2 block text-sm text-muted">{u.schools.slice(0, 3).join(" · ")}</span></span>
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    ),
    news: (
      <Section id="news" eyebrow="Медиацентр" title="Новости" action={<LinkButton href="/media" variant="secondary">Все новости</LinkButton>}>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <NewsCard n={featured} big />
          <div className="grid gap-8">{news.filter((n) => n !== featured).slice(0, 3).map((n) => <NewsCard key={n.slug} n={n} />)}</div>
        </div>
      </Section>
    ),
    events: (
      <Section id="events" tone="ivory" eyebrow="Календарь" title="Ближайшие мероприятия" action={<LinkButton href="/events" variant="secondary">Календарь</LinkButton>}>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{EVENTS.slice(0, 3).map((e) => <EventCard key={e.slug} e={e} regs={registrations[e.slug]?.filter((r) => r.status === "registered").length ?? 0} />)}</div>
      </Section>
    ),
    research: (
      <Section id="research" eyebrow="Наука и инновации" title="Исследования, которые работают на регион">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1"><p className="text-lg text-muted">Научно-исследовательские институты и центры КРСУ — от Высокогорной обсерватории до Института стратегического анализа и прогноза.</p><LinkButton href="/research" className="mt-6">Научный портал</LinkButton></div>
          <ul className="grid gap-px bg-line lg:col-span-2 sm:grid-cols-2">{RESEARCH.slice(0, 4).map((r) => <li key={r.slug} className="bg-white p-5"><FlaskConical className="size-5 text-burgundy" aria-hidden /><p className="mt-3 font-semibold">{r.title}</p><p className="mt-1 t-caption text-muted">{r.area} · {r.period} <Demo /></p></li>)}</ul>
        </div>
      </Section>
    ),
    international: (
      <Section id="international" tone="navy" eyebrow="Международная деятельность" title="Университет двух стран и открытого мира">
        <div className="grid gap-10 lg:grid-cols-2">
          <p className="text-lg text-white/85">Входящая и исходящая академическая мобильность, программы обмена, совместные образовательные программы. Карта партнёрств строится на подтверждённом перечне Управления международных связей.</p>
          <div className="grid grid-cols-2 gap-px bg-white/15">
            {[[String(PARTNERS.length), "партнёров на демо-карте"], ["4", "типа сотрудничества"], ["2", "направления мобильности"], ["3", "языка портала"]].map(([v, l]) => <div key={l} className="bg-navy p-5"><p className="font-serif text-4xl text-gold">{v}</p><p className="mt-1 text-sm text-white/80">{l}</p></div>)}
          </div>
        </div>
        <LinkButton href="/international" variant="inverse" className="mt-10">Карта партнёрств <ArrowRight className="size-4" aria-hidden /></LinkButton>
      </Section>
    ),
    alumni: (
      <Section id="alumni" eyebrow="KRSU Alumni" title="Один университет. Тысячи судеб. Общее будущее.">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-lg text-muted">Ассоциация выпускников объединяет выпускников с университетом: наставничество, карьерные возможности, региональные клубы и поддержка студентов.</p>
            <div className="mt-6 flex flex-wrap gap-3"><LinkButton href="/alumni/join" variant="accent">Вступить в Ассоциацию</LinkButton><LinkButton href="/alumni" variant="secondary">Платформа выпускников</LinkButton></div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">{STORIES.slice(0, 2).map((s) => (
            <Link key={s.slug} href={`/alumni/stories/${s.slug}`} className="group border-l-2 border-gold bg-ivory p-6">
              <p className="t-caption font-semibold text-burgundy">{s.category} <Demo /></p>
              <p className="mt-2 font-serif text-xl leading-snug group-hover:underline">{s.title}</p>
              <p className="mt-3 t-caption text-muted">{s.name} · выпуск {s.year}</p>
            </Link>
          ))}</div>
        </div>
      </Section>
    ),
    careers: (
      <Section id="careers" tone="ivory" eyebrow="KRSU Career Hub" title="Карьерные возможности" action={<LinkButton href="/alumni/careers" variant="secondary">Все вакансии</LinkButton>}>
        <ul className="divide-y divide-line border-y border-line">{VACANCIES.filter((v) => v.status === "published").slice(0, 5).map((v) => (
          <li key={v.slug}><Link href={`/alumni/careers/${v.slug}`} className="group flex flex-wrap items-center justify-between gap-3 py-4"><span className="font-semibold group-hover:underline">{v.title}</span><span className="flex items-center gap-2 t-caption text-muted">{v.type} · {v.city} <Demo /></span></Link></li>
        ))}</ul>
      </Section>
    ),
    partners: (
      <Section id="partners" eyebrow="Партнёры" title="Стратегические партнёры">
        <p className="max-w-3xl text-muted">Логотипы партнёров публикуются после подтверждения прав на использование. Ниже — места для подтверждённого перечня из раздела «Партнёры».</p>
        <ul className="mt-8 grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <li key={i} className="flex h-24 items-center justify-center bg-white t-caption text-muted">Партнёр {i + 1} · <Demo /></li>)}</ul>
      </Section>
    ),
    campus: (
      <Section id="campus" tone="ivory" eyebrow="Кампус" title="14 корпусов в Бишкеке и новый кампус">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="concept-visual flex aspect-[16/10] items-end p-5 text-sm text-white/80"><Building2 className="mr-2 size-5" aria-hidden />Концептуальная визуализация — место для фотографии кампуса из медиаархива КРСУ</div>
          <div>
            <p className="text-lg text-muted">Строительство нового кампуса КРСУ обсуждалось в Минстрое России (новость от {fmtDate("2026-12-10T09:00:00Z")}). Раздел «Развитие кампуса» публикует утверждённые материалы и виртуальный тур при их наличии.</p>
            <div className="mt-6 flex flex-wrap gap-3"><LinkButton href="/university/campus">Корпуса и адреса</LinkButton><LinkButton href="/university/contacts" variant="secondary">Контакты</LinkButton></div>
          </div>
        </div>
      </Section>
    ),
  };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="concept-visual absolute inset-0 opacity-60" aria-hidden />
        <div className="absolute inset-y-0 right-0 hidden w-[38%] border-l border-white/10 lg:block" aria-hidden>
          <div className="flex h-full flex-col justify-end p-10 text-white/60"><p className="font-serif text-[9rem] leading-none text-gold/25">КРСУ</p><p className="t-caption mt-3">Концептуальный визуал. В production — фотография кампуса или студенческой жизни из медиаархива КРСУ.</p></div>
        </div>
        <Container className="relative py-20 sm:py-28 lg:py-32">
          <p className="t-eyebrow !text-gold rise">Кыргызско-Российский Славянский университет им. Б.Н. Ельцина</p>
          <h1 className="t-display mt-5 max-w-[14ch] rise rise-2">Традиции образования. Возможности будущего.</h1>
          <p className="mt-6 max-w-xl text-lg text-white/85 rise rise-3">Университет двух стран в центре Бишкека: институты, научные школы, международная мобильность и сообщество выпускников по всему миру.</p>
          <div className="mt-9 flex flex-wrap gap-3 rise rise-3">
            <LinkButton href="/admissions" variant="accent" size="lg">Поступить в КРСУ</LinkButton>
            <LinkButton href="/education" variant="inverse" size="lg">Найти программу</LinkButton>
            <LinkButton href="/university/about" size="lg" className="border border-white/40 !bg-transparent hover:!bg-white/10">Об университете</LinkButton>
          </div>
        </Container>
      </section>

      {/* Stats — official figures, editable in CMS */}
      <section aria-labelledby="stats-h" className="border-b border-line bg-white">
        <h2 id="stats-h" className="sr-only">КРСУ в цифрах</h2>
        <Container className="grid grid-cols-2 lg:grid-cols-4">
          {cms.stats.map((s, i) => (
            <div key={s.label} className={`py-8 ${i ? "lg:border-l" : ""} ${i % 2 ? "border-l" : ""} border-line px-5 sm:px-8`}>
              <p className="font-serif text-5xl text-navy sm:text-6xl"><CountUp value={s.value} /></p>
              <p className="mt-1 font-semibold text-muted">{s.label}</p>
            </div>
          ))}
        </Container>
        <Container><p className="pb-4 t-caption text-muted">Источник: <a href={OFFICIAL.site} className="underline">krsu.kg</a>, данные на {fmtDate(cms.statsUpdated)}. Редактируется в CMS. <Badge tone="ok">официальные данные</Badge></p></Container>
      </section>

      {cms.homeOrder.filter((k) => !cms.hidden.includes(k)).map((k) => <div key={k}>{blocks[k]}</div>)}

      <Section id="contacts" eyebrow="Контакты" title="Связаться с университетом" tone="white">
        <div className="grid gap-8 md:grid-cols-3">
          <div><p className="font-semibold">Адрес</p><p className="mt-1 text-muted">{OFFICIAL.address}</p></div>
          <div><p className="font-semibold">Приёмная комиссия</p><p className="mt-1"><a href="tel:+996777431211" className="text-navy underline">{OFFICIAL.admissionsHotline}</a></p></div>
          <div><p className="font-semibold">Официальный сайт</p><p className="mt-1"><a href={OFFICIAL.site} className="text-navy underline">www.krsu.kg</a></p></div>
        </div>
      </Section>
    </>
  );
}
