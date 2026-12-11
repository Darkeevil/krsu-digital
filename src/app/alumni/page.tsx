import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Users, Map, HeartHandshake, Briefcase, CalendarDays, GraduationCap, Building2, Landmark, MessageCircle, Send } from "lucide-react";
import { Container, Section, LinkButton, Demo, Notice } from "@/components/ui";
import { EventCard, NewsCard, VacancyCard } from "@/components/cards";
import { EVENTS, STORIES, CLUBS, FAQ, NEWS } from "@/lib/seed";
import { db } from "@/lib/store";
import { OFFICIAL } from "@/lib/site";

export const metadata: Metadata = { title: "KRSU Alumni — Ассоциация выпускников", description: "Платформа Ассоциации выпускников КРСУ: вступление, каталог, наставничество, карьера, клубы и мероприятия." };

const MISSION = ["Взаимодействие выпускников с университетом", "Развитие профессионального сообщества", "Наставничество и профориентация студентов", "Содействие трудоустройству", "Международное сотрудничество и сеть выпускников", "Участие в развитии КРСУ и поддержка университетских инициатив"];
const FEATURES = [
  [Users, "Каталог выпускников", "Закрытый каталог для подтверждённых выпускников", "/alumni/directory"], [Map, "Карта сообщества", "География выпускников — только агрегированно", "/alumni/map"],
  [HeartHandshake, "Наставничество", "Найдите наставника или станьте им", "/alumni/mentorship"], [Briefcase, "KRSU Career Hub", "Вакансии, стажировки и практика", "/alumni/careers"],
  [Building2, "Клубы", "Региональные и профессиональные сообщества", "/alumni/clubs"], [CalendarDays, "Мероприятия", "Встречи, лекции, карьерные события", "/events"],
] as const;

export default function Page() {
  const vac = db().vacancies.filter((v) => v.status === "published").slice(0, 3);
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="concept-visual absolute inset-0 opacity-50" aria-hidden />
        <Container className="relative grid gap-10 py-20 sm:py-28 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="t-eyebrow !text-gold rise">Ассоциация выпускников КРСУ имени Б.Н. Ельцина · KRSU Alumni</p>
            <h1 className="t-display mt-5 rise rise-2">Один университет. Тысячи судеб. Общее будущее.</h1>
            <div className="mt-9 flex flex-wrap gap-3 rise rise-3">
              <LinkButton href="/alumni/join" variant="accent" size="lg">Вступить в Ассоциацию</LinkButton>
              <LinkButton href="/alumni/dashboard" variant="inverse" size="lg">Личный кабинет</LinkButton>
            </div>
          </div>
          <div className="border-l border-white/20 pl-6 text-white/85 rise rise-3">
            <p className="text-sm font-semibold text-gold">Как вступить — 3 шага (по правилам Ассоциации)</p>
            <ol className="mt-3 space-y-2">{["Заполнить анкету выпускника", "Подать заявление о вступлении — электронно или письменно", "Поддерживать актуальность контактных данных"].map((s, i) => <li key={s} className="flex gap-3"><span className="font-serif text-2xl text-gold">{i + 1}</span><span className="pt-1">{s}</span></li>)}</ol>
            <p className="mt-4 t-caption text-white/60">Источник: <a className="underline" href={OFFICIAL.alumni.source}>страница Ассоциации на krsu.kg</a></p>
          </div>
        </Container>
      </section>

      <Section eyebrow="Миссия" title="Зачем нужна Ассоциация">
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">{MISSION.map((m, i) => <li key={m} className="flex gap-4 bg-white p-6"><span className="font-serif text-3xl text-gold">0{i + 1}</span><span className="pt-1 font-semibold">{m}</span></li>)}</ul>
        <p className="mt-4 t-caption text-muted">Миссия и направления — по странице Ассоциации на krsu.kg. Юридический статус, условия членства и порядок управления не изменяются.</p>
      </Section>

      <Section tone="ivory" eyebrow="Платформа" title="Возможности для выпускников">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map(([I, t, d, h]) => <li key={h}><Link href={h} className="group flex h-full flex-col gap-2 border border-line bg-white p-6 hover:border-navy"><I className="size-7 text-burgundy" aria-hidden /><span className="t-h3 !text-xl group-hover:underline">{t}</span><span className="text-sm text-muted">{d}</span><ArrowRight className="mt-auto size-4 text-navy" aria-hidden /></Link></li>)}</ul>
        <div className="mt-6"><Notice>Показатели сообщества (число участников, стран, клубов) появятся после выгрузки из реестра Ассоциации. Демо не показывает вымышленных официальных цифр.</Notice></div>
      </Section>

      <Section eyebrow="Alumni Stories" title="Истории выпускников" action={<LinkButton href="/alumni/stories" variant="secondary">Все истории</LinkButton>}>
        <div className="grid gap-6 md:grid-cols-3">{STORIES.slice(0, 3).map((s) => <Link key={s.slug} href={`/alumni/stories/${s.slug}`} className="group border-t-2 border-gold pt-4"><p className="t-caption font-semibold text-burgundy">{s.category} <Demo /></p><p className="mt-2 font-serif text-2xl leading-snug group-hover:underline">{s.title}</p><p className="mt-3 text-sm text-muted">{s.name}, выпуск {s.year}</p></Link>)}</div>
      </Section>

      <Section tone="ivory" eyebrow="Календарь" title="Мероприятия для выпускников" action={<LinkButton href="/events" variant="secondary">Календарь</LinkButton>}>
        <div className="grid gap-5 md:grid-cols-3">{EVENTS.filter((e) => e.audience === "Выпускники").slice(0, 3).map((e) => <EventCard key={e.slug} e={e} />)}</div>
      </Section>

      <Section eyebrow="Сообщества" title="Региональные и профессиональные клубы" action={<LinkButton href="/alumni/clubs" variant="secondary">Все клубы</LinkButton>}>
        <ul className="flex flex-wrap gap-2">{CLUBS.map((c) => <li key={c.slug}><Link href={`/alumni/clubs/${c.slug}`} className="block border border-line px-4 py-2 text-sm font-semibold hover:border-navy hover:bg-ivory">{c.name}</Link></li>)}</ul>
        <p className="mt-3 t-caption text-muted">Демонстрационные клубы — не существующие подразделения Ассоциации.</p>
      </Section>

      <Section tone="navy" eyebrow="Студентам и работодателям" title="Возможности сообщества">
        <div className="grid gap-8 md:grid-cols-3">
          {[[GraduationCap, "Студентам", "Наставники из числа выпускников, «Спроси выпускника», стажировки.", "/alumni/mentorship"], [Briefcase, "Работодателям", "Публикация вакансий через модерацию, карьерные ярмарки.", "/alumni/careers#employers"], [Landmark, "Поддержка университета", "Фонд целевого капитала, наставничество, волонтёрство.", "/alumni/endowment"]].map(([I, t, d, h]) => { const Icon = I as typeof Users; return <Link key={t as string} href={h as string} className="group border-t border-white/25 pt-5"><Icon className="size-6 text-gold" aria-hidden /><p className="mt-3 t-h3 !text-xl text-white group-hover:underline">{t as string}</p><p className="mt-2 text-white/80">{d as string}</p></Link>; })}
        </div>
      </Section>

      <Section eyebrow="Career Hub" title="Свежие вакансии" action={<LinkButton href="/alumni/careers" variant="secondary">Career Hub</LinkButton>}>
        <div className="grid gap-5 md:grid-cols-3">{vac.map((v) => <VacancyCard key={v.slug} v={v} />)}</div>
      </Section>

      <Section tone="ivory" eyebrow="Новости" title="Новости Ассоциации">
        <div className="grid gap-10 md:grid-cols-3">{NEWS.filter((n) => n.category === "Выпускники").slice(0, 3).map((n) => <NewsCard key={n.slug} n={n} />)}</div>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Вопросы о платформе">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="divide-y divide-line border-y border-line">{FAQ.filter((f) => f.topic === "Выпускники").map((f) => <details key={f.q} className="group py-4"><summary className="flex cursor-pointer list-none justify-between gap-4 font-semibold">{f.q}<span className="text-2xl text-burgundy transition-transform group-open:rotate-45" aria-hidden>+</span></summary><p className="mt-3 text-muted">{f.a}</p></details>)}</div>
          <aside className="h-fit space-y-4 border border-line p-6">
            <p className="t-h3 !text-xl">Контакты Ассоциации</p>
            <p className="text-sm text-muted">{OFFICIAL.legalName}<br />{OFFICIAL.address}</p>
            <div className="flex flex-col gap-2">
              <a href={OFFICIAL.alumni.telegram} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 border border-line px-4 font-semibold hover:border-navy"><Send className="size-4" aria-hidden />Telegram-канал Ассоциации</a>
              <a href={OFFICIAL.alumni.whatsapp} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 border border-line px-4 font-semibold hover:border-navy"><MessageCircle className="size-4" aria-hidden />Чат в WhatsApp</a>
            </div>
            <Link href="/alumni/association" className="block text-sm font-semibold text-navy underline">Руководство, устав и документы</Link>
          </aside>
        </div>
      </Section>
    </>
  );
}
