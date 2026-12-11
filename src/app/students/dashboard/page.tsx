import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container, Demo, Notice, Badge } from "@/components/ui";
import { EventCard } from "@/components/cards";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/store";
import { EVENTS, MENTORS, ALUMNI } from "@/lib/seed";
import { OFFICIAL } from "@/lib/site";

export const metadata: Metadata = { title: "Кабинет студента (демо)" };

const SCHEDULE = [["09:00", "Математический анализ", "ауд. 312"], ["10:40", "Английский язык", "ауд. 105"], ["13:00", "Программирование", "комп. класс 2"], ["14:40", "История", "ауд. 201"]];

export default async function Page() {
  const s = await getSession();
  if (!s) redirect("/login?next=/students/dashboard");
  const mine = Object.entries(db().registrations).filter(([, r]) => r.some((x) => x.userId === s.id)).map(([k]) => EVENTS.find((e) => e.slug === k)!).filter(Boolean);
  const reqs = db().mentorship.filter((r) => r.userId === s.id);
  return (
    <Container className="py-10">
      <p className="t-eyebrow">Student Dashboard <Demo /></p>
      <h1 className="t-h1 mt-2">Здравствуйте, {s.name.split(" ")[0]}</h1>
      <div className="mt-6"><Notice>Расписание и объявления — тестовые. Официальные академические данные (оценки, расписание, справки) — только в <a className="underline" href={OFFICIAL.studentCabinet}>личном кабинете студента КРСУ</a>. Демо не создаёт оценок и академических записей.</Notice></div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="sch" className="border border-line p-6 lg:col-span-2">
          <h2 id="sch" className="t-h3">Сегодня <Demo /></h2>
          <ol className="mt-4 divide-y divide-line">{SCHEDULE.map(([t, n, r]) => <li key={t} className="grid grid-cols-[70px_1fr_auto] gap-3 py-3"><span className="font-semibold text-burgundy">{t}</span><span>{n}</span><span className="t-caption text-muted">{r}</span></li>)}</ol>
        </section>
        <section aria-labelledby="ann" className="border border-line p-6">
          <h2 id="ann" className="t-h3">Объявления</h2>
          <ul className="mt-4 space-y-3 text-sm">{["Запись на спортивные секции открыта (демо)", "Приём заявок на программу наставничества (демо)", "Изменение аудитории по истории — ауд. 201 (демо)"].map((a) => <li key={a} className="border-l-2 border-gold pl-3">{a}</li>)}</ul>
        </section>
      </div>
      <section aria-labelledby="ql" className="mt-6 border border-line p-6"><h2 id="ql" className="t-h3">Быстрые ссылки</h2><ul className="mt-4 flex flex-wrap gap-2">{[["Расписание (официальное)", "https://www.krsu.kg/obuchayushhimsya/raspisanie/"], ["Библиотека", "https://www.krsu.kg/obrazovanie/biblioteka/"], ["Найти наставника", "/alumni/mentorship"], ["Вакансии и стажировки", "/alumni/careers"], ["Все сервисы", "/students"]].map(([l, h]) => <li key={l}><Link href={h} className="block border border-line px-4 py-2 text-sm hover:border-navy">{l}</Link></li>)}</ul></section>
      <section aria-labelledby="ev" className="mt-10"><h2 id="ev" className="t-h2">Мои мероприятия</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">{(mine.length ? mine : EVENTS.filter((e) => e.audience === "Студенты").slice(0, 3)).map((e) => <EventCard key={e.slug} e={e} />)}</div>
        {!mine.length && <p className="mt-3 t-caption text-muted">Вы ещё не зарегистрированы — показаны рекомендации.</p>}
      </section>
      <section aria-labelledby="mr" className="mt-10"><h2 id="mr" className="t-h2">Мои запросы наставникам</h2>
        {reqs.length === 0 ? <p className="mt-3 text-muted">Запросов нет. <Link className="underline" href="/alumni/mentorship">Найти наставника</Link></p> : (
          <ul className="mt-4 divide-y divide-line border-y border-line">{reqs.map((r) => { const m = ALUMNI.find((a) => a.id === r.mentorId); return <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span><b>{m?.name}</b> — {r.goal}</span><Badge tone={r.status === "accepted" ? "ok" : r.status === "declined" ? "err" : "neutral"}>{({ pending: "Ожидает", accepted: "Принят", declined: "Отклонён", done: "Завершён" } as const)[r.status]}</Badge></li>; })}</ul>
        )}
        <p className="sr-only">{MENTORS.length}</p>
      </section>
    </Container>
  );
}
