import type { Metadata } from "next";
import { Container, PageHeader, Section, Notice } from "@/components/ui";
import { ALUMNI, MENTORS } from "@/lib/seed";
import { db } from "@/lib/store";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { Mentors } from "./Mentors";

export const metadata: Metadata = { title: "Наставничество — Alumni Mentorship" };

export default async function Page() {
  const s = await getSession();
  const st = db().mentorSettings;
  const mentors = MENTORS.map((m) => { const a = ALUMNI.find((x) => x.id === m.alumnusId)!; const set = st[m.alumnusId] ?? { available: m.available, capacity: m.capacity }; const open = db().mentorship.filter((r) => r.mentorId === m.alumnusId && r.status === "pending").length; return { id: a.id, name: a.name, year: a.year, industry: a.industry, role: a.role, topics: m.topics, formats: m.formats, available: set.available && open < set.capacity, verified: a.verified }; });
  return (
    <>
      <PageHeader dark crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Наставничество" }]} eyebrow="Alumni Mentorship" title="Наставничество" lead="Студенты и молодые выпускники находят наставника по профессии, формату и цели. Наставники сами управляют доступностью и лимитом заявок." />
      <Section>
        <Mentors mentors={mentors} canRequest={can(s?.role, "mentorship.request")} loggedIn={!!s} />
      </Section>
      <Section tone="ivory" title="Правила сообщества">
        <div className="grid gap-8 md:grid-cols-3">
          {[["Уважение и конфиденциальность", "Содержание консультаций не публикуется без согласия обеих сторон."], ["Без рекламы и продаж", "Наставничество бесплатно; коммерческие предложения запрещены."], ["Жалобы и блокировка", "Наставник может пожаловаться на запрос и заблокировать нежелательный контакт. Жалобы рассматривает модератор."]].map(([t, d]) => <div key={t} className="border-t-2 border-navy pt-4"><p className="font-semibold">{t}</p><p className="mt-2 text-sm text-muted">{d}</p></div>)}
        </div>
        <div className="mt-8"><Notice>Наставники — синтетические профили. Запросы сохраняются в демо-базе; наставник видит их в своём кабинете (демо-аккаунт «Наставник»).</Notice></div>
      </Section>
      <Container />
    </>
  );
}
