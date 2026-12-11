import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { Home, User, IdCard, Users, CalendarDays, Briefcase, HeartHandshake, UserPlus, Bookmark, Bell, Shield, Settings } from "lucide-react";
import { Container, Badge, Demo, Notice, LinkButton } from "@/components/ui";
import { Avatar, EventCard, VacancyCard } from "@/components/cards";
import { ActionButton } from "@/components/client";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/store";
import { cardToken } from "@/lib/alumniId";
import { ALUMNI, CLUBS, EVENTS, MENTORS, unitName, APP_LABEL, COUNTRIES } from "@/lib/seed";
import { fmtDate } from "@/lib/site";
import { PrivacyForm, MentorSettings } from "./Forms";

export const metadata: Metadata = { title: "Личный кабинет выпускника" };
const TABS = [["", "Обзор", Home], ["profile", "Мой профиль", User], ["card", "Цифровая карта", IdCard], ["communities", "Мои сообщества", Users], ["events", "Мои мероприятия", CalendarDays], ["careers", "Карьера", Briefcase], ["mentorship", "Наставничество", HeartHandshake], ["connections", "Знакомства", UserPlus], ["saved", "Избранное", Bookmark], ["notifications", "Уведомления", Bell], ["privacy", "Конфиденциальность", Shield], ["account", "Аккаунт", Settings]] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const s = await getSession();
  if (!s) redirect("/login?next=/alumni/dashboard");
  if (!s.alumnusId) return <Container className="py-16"><Notice tone="info">Кабинет выпускника доступен ролям «Выпускник» и «Наставник». Вы вошли как {s.name}.</Notice><LinkButton href="/login" className="mt-6">Сменить демо-аккаунт</LinkButton></Container>;
  const { tab = "" } = await searchParams;
  const st = db();
  const a = { ...ALUMNI.find((x) => x.id === s.alumnusId)!, name: s.name };
  const priv = st.privacy[a.id] ?? { visible: true, ...a.privacy };
  const myEvents = Object.entries(st.registrations).flatMap(([k, r]) => r.filter((x) => x.userId === s.id).map((x) => ({ e: EVENTS.find((ev) => ev.slug === k)!, status: x.status }))).filter((x) => x.e);
  const myClubs = st.clubRequests.filter((r) => r.userId === s.id).map((r) => CLUBS.find((c) => c.slug === r.club)!);
  const incoming = st.connections.filter((c) => c.to === a.id);
  const outgoing = st.connections.filter((c) => c.from === s.id);
  const isMentor = MENTORS.some((m) => m.alumnusId === a.id) && s.role === "mentor";
  const inbox = st.mentorship.filter((r) => r.mentorId === a.id);
  const vac = st.vacancies.filter((v) => v.status === "published" && (v.city === a.city || v.postedBy === "alumni")).slice(0, 3);
  const notes = [...incoming.filter((c) => c.status === "pending").map((c) => `Новый запрос на знакомство (${fmtDate(c.at)})`), ...(isMentor ? inbox.filter((r) => r.status === "pending").map((r) => `Запрос наставнику от ${r.from}`) : []), ...myEvents.filter((x) => x.status === "registered").map((x) => `Вы зарегистрированы: ${x.e.title}`), "Новые вакансии в вашем городе (демо)"];
  const app = st.applications.find((x) => x.email === a.email);
  const membership = app ? APP_LABEL[app.status] : a.verified ? "Профиль подтверждён · членство: демо-статус «Одобрена»" : "Профиль не подтверждён";
  const completeness = [a.company, a.city, a.skills.length, a.role, a.interests.length].filter(Boolean).length * 20;
  const qr = tab === "card" ? await QRCode.toString(`${process.env.SITE_URL || "http://localhost:3000"}/alumni/verify/${cardToken(a.id)}`, { type: "svg", margin: 1, color: { dark: "#10243B", light: "#FFFFFF" } }) : "";

  return (
    <div className="pb-24 lg:pb-0">
      <div className="border-b border-line bg-ivory"><Container className="flex flex-wrap items-center gap-5 py-8">
        <Avatar name={a.name} size={72} />
        <div><p className="t-eyebrow">Личный кабинет выпускника <Demo /></p><h1 className="t-h2 mt-1">Здравствуйте, {a.name.split(" ")[0]}!</h1><p className="text-sm text-muted">Выпуск {a.year} · {unitName(a.unit)}</p></div>
      </Container></div>
      <Container className="grid gap-10 py-8 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Разделы кабинета" className="hidden lg:block"><ul className="sticky top-28 space-y-0.5">{TABS.map(([k, l, I]) => <li key={k}><Link href={k ? `?tab=${k}` : "?"} aria-current={tab === k ? "page" : undefined} className={`flex items-center gap-3 px-3 py-2.5 text-sm ${tab === k ? "bg-navy text-white" : "hover:bg-mist"}`}><I className="size-4" aria-hidden />{l}{k === "notifications" && notes.length > 0 && <span className="ml-auto rounded-full bg-burgundy px-1.5 text-xs text-white">{notes.length}</span>}</Link></li>)}</ul></nav>

        <div className="min-w-0 space-y-8">
          {tab === "" && <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="border border-line p-5"><p className="t-caption text-muted">Статус профиля</p><p className="mt-1 font-semibold">{a.verified ? "Подтверждён" : "На проверке"}</p><div className="mt-3 h-2 bg-mist" role="progressbar" aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100} aria-label="Заполненность профиля"><div className="h-full bg-ok" style={{ width: `${completeness}%` }} /></div><p className="mt-1 t-caption text-muted">Заполнено на {completeness}%</p></div>
              <div className="border border-line p-5"><p className="t-caption text-muted">Членство</p><p className="mt-1 font-semibold">{membership}</p></div>
              <div className="border border-line p-5"><p className="t-caption text-muted">Уведомления</p><p className="mt-1 font-semibold">{notes.length} новых</p><Link href="?tab=notifications" className="mt-2 inline-block text-sm underline">Открыть</Link></div>
            </div>
            <section><h2 className="t-h3">Ближайшие мероприятия</h2><div className="mt-4 grid gap-4 md:grid-cols-2">{(myEvents.length ? myEvents.map((x) => x.e) : EVENTS.filter((e) => e.audience === "Выпускники")).slice(0, 2).map((e) => <EventCard key={e.slug} e={e} />)}</div></section>
            <section><h2 className="t-h3">Рекомендованные сообщества</h2><ul className="mt-4 flex flex-wrap gap-2">{CLUBS.filter((c) => c.country === a.country || c.name.startsWith(a.industry)).concat(CLUBS.slice(6, 8)).slice(0, 4).map((c) => <li key={c.slug}><Link href={`/alumni/clubs/${c.slug}`} className="block border border-line px-4 py-2 text-sm hover:border-navy">{c.name}</Link></li>)}</ul></section>
            <section><h2 className="t-h3">Карьерные возможности</h2><div className="mt-4 grid gap-4 md:grid-cols-3">{vac.map((v) => <VacancyCard key={v.slug} v={v} />)}</div></section>
          </>}

          {tab === "profile" && <section className="space-y-4"><h2 className="t-h2">Мой профиль</h2>
            <dl className="divide-y divide-line border-y border-line">{[["Имя", a.name], ["Год выпуска", a.year], ["Институт", unitName(a.unit)], ["Специальность", a.program], ["Должность", a.role], ["Компания", a.company], ["Страна, город", `${COUNTRIES.find((c) => c.code === a.country)?.name}, ${a.city}`], ["Отрасль", a.industry], ["Навыки", a.skills.join(", ")], ["Интересы", a.interests.join(", ")]].map(([k, v]) => <div key={String(k)} className="grid gap-1 py-3 sm:grid-cols-[200px_1fr]"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
            <p className="t-caption text-muted">В production профиль редактируется здесь же; изменения ключевых полей (год, факультет) требуют повторной верификации.</p></section>}

          {tab === "card" && <section><h2 className="t-h2">Цифровая карта выпускника</h2>
            <div className="mt-6 max-w-md overflow-hidden bg-navy text-white shadow-xl">
              <div className="flex items-center justify-between px-6 pt-5"><span className="font-serif text-2xl font-bold">КРСУ · Alumni</span><span className="border border-gold px-2 py-0.5 text-xs font-bold text-gold">DEMO</span></div>
              <div className="flex gap-5 px-6 py-5"><Avatar name={a.name} size={84} /><div><p className="text-lg font-semibold">{a.name}</p><p className="text-sm text-white/80">{unitName(a.unit)}</p><p className="text-sm text-white/80">Выпуск {a.year}</p><p className="mt-2 text-xs font-semibold text-gold">{a.verified ? "Профиль подтверждён" : "На проверке"}</p></div></div>
              <div className="flex items-end justify-between bg-white px-6 py-4 text-navy"><p className="max-w-[55%] text-[0.7rem] leading-snug text-muted">Демонстрационная карта. Не является удостоверением и не подтверждает образование.</p><div className="w-28" dangerouslySetInnerHTML={{ __html: qr }} /></div>
            </div>
            <p className="mt-4 max-w-md text-sm text-muted">QR содержит только непрозрачный токен; при сканировании сервер показывает статус карты (действует / отозвана) без персональных данных. <Link className="underline" href={`/alumni/verify/${cardToken(a.id)}`}>Проверить</Link></p></section>}

          {tab === "communities" && <section><h2 className="t-h2">Мои сообщества</h2>{myClubs.length ? <ul className="mt-4 divide-y divide-line border-y border-line">{myClubs.map((c) => <li key={c.slug} className="flex justify-between py-3"><Link href={`/alumni/clubs/${c.slug}`} className="underline">{c.name}</Link><Badge tone="warn">заявка у координатора</Badge></li>)}</ul> : <p className="mt-3 text-muted">Вы ещё не вступили в клубы. <Link href="/alumni/clubs" className="underline">Выбрать клуб</Link></p>}</section>}

          {tab === "events" && <section><h2 className="t-h2">Мои мероприятия</h2>{myEvents.length ? <ul className="mt-4 divide-y divide-line border-y border-line">{myEvents.map(({ e, status }) => <li key={e.slug} className="flex flex-wrap items-center justify-between gap-3 py-3"><Link href={`/events/${e.slug}`} className="underline">{e.title}</Link><span className="flex items-center gap-2 text-sm">{fmtDate(e.start)} <Badge tone={status === "registered" ? "ok" : "warn"}>{status === "registered" ? "зарегистрирован" : "лист ожидания"}</Badge></span></li>)}</ul> : <p className="mt-3 text-muted">Нет регистраций. <Link href="/events" className="underline">Календарь</Link></p>}</section>}

          {tab === "careers" && <section><h2 className="t-h2">Карьерные возможности</h2><div className="mt-4 grid gap-4 md:grid-cols-3">{vac.map((v) => <VacancyCard key={v.slug} v={v} />)}</div><LinkButton href="/alumni/careers/post" variant="secondary" className="mt-6">Опубликовать вакансию своей компании</LinkButton></section>}

          {tab === "mentorship" && <section className="space-y-6"><h2 className="t-h2">Наставничество</h2>
            {isMentor ? <>
              <MentorSettings initial={st.mentorSettings[a.id] ?? { available: MENTORS.find((m) => m.alumnusId === a.id)!.available, capacity: MENTORS.find((m) => m.alumnusId === a.id)!.capacity }} />
              <h3 className="t-h3">Входящие запросы</h3>
              <ul className="divide-y divide-line border-y border-line">{inbox.map((r) => <li key={r.id} className="space-y-2 py-4"><div className="flex flex-wrap items-center justify-between gap-2"><span><b>{r.from}</b> · {r.format}</span><Badge tone={r.status === "accepted" ? "ok" : r.status === "declined" ? "err" : r.status === "done" ? "navy" : "warn"}>{({ pending: "ожидает", accepted: "принят", declined: "отклонён", done: "встреча состоялась" } as const)[r.status]}</Badge></div><p className="text-sm text-muted">{r.goal}</p>{r.feedback && <p className="text-sm">Отзыв: {r.feedback}</p>}
                {r.status === "pending" && <div className="flex flex-wrap gap-2"><ActionButton size="sm" url={`/api/mentorship/${r.id}`} method="PATCH" body={{ action: "accept" }} done="Запрос принят">Принять</ActionButton><ActionButton size="sm" variant="secondary" url={`/api/mentorship/${r.id}`} method="PATCH" body={{ action: "decline" }} done="Отклонено">Отклонить</ActionButton><ActionButton size="sm" variant="ghost" url={`/api/mentorship/${r.id}`} method="PATCH" body={{ action: "report" }} confirm="Пожаловаться и заблокировать отправителя?" done="Жалоба отправлена, контакт заблокирован">Пожаловаться</ActionButton></div>}
                {r.status === "accepted" && <ActionButton size="sm" variant="secondary" url={`/api/mentorship/${r.id}`} method="PATCH" body={{ action: "done" }} done="Встреча отмечена">Отметить встречу</ActionButton>}</li>)}</ul>
            </> : <>
              <p className="text-muted">Хотите помогать студентам? Отметьте готовность к наставничеству в анкете — после подтверждения профиль появится в каталоге наставников.</p>
              {st.mentorship.filter((r) => r.userId === s.id).map((r) => <div key={r.id} className="border border-line p-4 text-sm"><b>{ALUMNI.find((x) => x.id === r.mentorId)?.name}</b> — {r.goal} <Badge>{r.status}</Badge>{r.status === "done" && !r.feedback && <div className="mt-2"><ActionButton size="sm" url={`/api/mentorship/${r.id}`} method="PATCH" body={{ action: "feedback", text: "Спасибо, было полезно!" }} done="Спасибо за отзыв">Оставить отзыв «Было полезно»</ActionButton></div>}</div>)}
              <LinkButton href="/alumni/mentorship">Найти наставника</LinkButton>
            </>}
          </section>}

          {tab === "connections" && <section className="space-y-6"><h2 className="t-h2">Запросы на знакомство</h2>
            <div><h3 className="t-h3">Входящие</h3>{incoming.length ? <ul className="mt-3 divide-y divide-line border-y border-line">{incoming.map((c) => <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><span className="text-sm">{c.message}</span>{c.status === "pending" ? <span className="flex gap-2"><ActionButton size="sm" url={`/api/connections/${c.id}`} method="PATCH" body={{ status: "accepted" }}>Принять</ActionButton><ActionButton size="sm" variant="secondary" url={`/api/connections/${c.id}`} method="PATCH" body={{ status: "declined" }}>Отклонить</ActionButton></span> : <Badge>{c.status}</Badge>}</li>)}</ul> : <p className="mt-2 text-muted">Нет входящих.</p>}</div>
            <div><h3 className="t-h3">Исходящие</h3>{outgoing.length ? <ul className="mt-3 divide-y divide-line border-y border-line">{outgoing.map((c) => <li key={c.id} className="flex justify-between py-3 text-sm"><span>{ALUMNI.find((x) => x.id === c.to)?.name}</span><Badge tone={c.status === "accepted" ? "ok" : "neutral"}>{({ pending: "ожидает", accepted: "принят", declined: "отклонён" } as const)[c.status]}</Badge></li>)}</ul> : <p className="mt-2 text-muted">Нет исходящих. <Link href="/alumni/directory" className="underline">Каталог</Link></p>}</div>
          </section>}

          {tab === "saved" && <section><h2 className="t-h2">Избранные материалы</h2><p className="mt-3 text-muted">Сохраняйте новости, вакансии и истории — функция избранного (таблица favorites) запланирована на этап 2. <Demo /></p></section>}

          {tab === "notifications" && <section><h2 className="t-h2">Уведомления</h2><ul className="mt-4 divide-y divide-line border-y border-line">{notes.map((n, i) => <li key={i} className="flex gap-3 py-3"><Bell className="mt-0.5 size-4 text-burgundy" aria-hidden />{n}</li>)}</ul><p className="mt-3 t-caption text-muted">Каналы доставки (email, Telegram) настраиваются после интеграции; в демо — только в кабинете.</p></section>}

          {tab === "privacy" && <section><h2 className="t-h2">Настройки конфиденциальности</h2><PrivacyForm initial={priv} /></section>}

          {tab === "account" && <section className="space-y-6"><h2 className="t-h2">Настройки аккаунта</h2>
            <dl className="divide-y divide-line border-y border-line text-sm"><div className="grid grid-cols-[200px_1fr] py-3"><dt className="text-muted">Вход</dt><dd>Демо-аккаунт (в production — SSO университета)</dd></div><div className="grid grid-cols-[200px_1fr] py-3"><dt className="text-muted">Согласия</dt><dd>Обработка данных: дано · аналитика: настраивается в баннере cookies</dd></div></dl>
            <div className="border border-err/40 p-5"><h3 className="font-semibold text-err">Удалить аккаунт</h3><p className="mt-1 text-sm text-muted">Профиль скрывается из каталога, цифровая карта отзывается, ваши запросы и регистрации удаляются. В production данные удаляются в сроки политики хранения.</p><div className="mt-4"><ActionButton variant="accent" url="/api/account" method="DELETE" confirm="Удалить демо-аккаунт? Сессия завершится." done="Аккаунт удалён">Удалить аккаунт</ActionButton></div></div>
          </section>}
        </div>
      </Container>

      {/* Mobile bottom navigation for the cabinet */}
      <nav aria-label="Кабинет (мобильная навигация)" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="flex overflow-x-auto">{TABS.map(([k, l, I]) => <li key={k} className="shrink-0"><Link href={k ? `?tab=${k}` : "?"} aria-current={tab === k ? "page" : undefined} className={`flex min-h-14 min-w-[76px] flex-col items-center justify-center gap-0.5 px-2 text-[0.68rem] ${tab === k ? "text-burgundy" : "text-muted"}`}><I className="size-5" aria-hidden />{l}</Link></li>)}</ul>
      </nav>
    </div>
  );
}
