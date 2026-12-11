import Link from "next/link";
import { guard, Forbidden } from "@/lib/adminGuard";
import { db } from "@/lib/store";
import { EVENTS, NEWS } from "@/lib/seed";
import { Badge, Notice } from "@/components/ui";
import { fmtNum } from "@/lib/site";

export default async function Page() {
  const s = await guard("admin.access");
  if (!s) return <Forbidden perm="admin.access" />;
  const st = db();
  const regs = Object.values(st.registrations).flat().length;
  const kpi: [string, number | string, string][] = [
    ["Посещаемость (7 дней)", "—", "подключается к аналитике после согласия пользователей"], ["Публикаций", Object.values(st.cms.news).filter((n) => n.status === "published").length, "/admin/content"],
    ["Заявки выпускников (новые)", st.applications.filter((a) => a.status === "submitted").length, "/admin/applications"], ["Подтверждённых профилей", st.applications.filter((a) => a.status === "approved").length, "/admin/applications"],
    ["Мероприятий", EVENTS.length, "/events"], ["Регистраций", regs, "/events"], ["Вакансий на модерации", st.vacancies.filter((v) => v.status === "moderation").length, "/admin/moderation"],
    ["Запросов наставничества", st.mentorship.filter((m) => m.status === "pending").length, "/alumni/mentorship"], ["Обращений", st.submissions.length, "/admin/submissions"], ["Действий в журнале", st.audit.length, "/admin/audit"],
  ];
  return (
    <>
      <h1 className="t-h2">Dashboard</h1>
      <div className="mt-4"><Notice>Все показатели — демонстрационные (синтетические данные и действия на этом стенде).</Notice></div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{kpi.map(([l, v, h]) => <li key={l} className="border border-line bg-white p-5"><p className="t-caption text-muted">{l}</p><p className="mt-2 font-serif text-4xl text-navy">{typeof v === "number" ? fmtNum(v) : v}</p>{h.startsWith("/") ? <Link className="mt-2 inline-block t-caption text-navy underline" href={h}>Открыть</Link> : <p className="mt-2 t-caption text-muted">{h}</p>}</li>)}</ul>
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="border border-line bg-white p-6"><h2 className="t-h3">Активность пользователей <Badge tone="demo">агрегировано</Badge></h2>
          {Object.keys(st.analytics).length === 0 ? <p className="mt-3 text-sm text-muted">Событий пока нет: аналитика собирается только у посетителей, разрешивших её в баннере cookies.</p> :
            <ul className="mt-4 space-y-2">{Object.entries(st.analytics).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const max = Math.max(...Object.values(st.analytics)); return <li key={k} className="grid grid-cols-[170px_1fr_40px] items-center gap-3 text-sm"><span className="truncate">{k}</span><span className="h-2 bg-mist"><span className="block h-full bg-navy" style={{ width: `${(v / max) * 100}%` }} /></span><span className="text-right">{v}</span></li>; })}</ul>}
        </div>
        <div className="border border-line bg-white p-6"><h2 className="t-h3">Последние действия</h2><ul className="mt-4 divide-y divide-line text-sm">{st.audit.slice(0, 6).map((a, i) => <li key={i} className="py-2"><b>{a.action}</b> · {a.target} <span className="t-caption text-muted">({a.role})</span></li>)}{!st.audit.length && <li className="py-2 text-muted">Журнал пуст.</li>}</ul></div>
      </section>
      <p className="mt-8 t-caption text-muted">Материалов в медиацентре: {NEWS.length}. Управление банерами, меню, факультетами, документами, партнёрами, фотоальбомами и SEO — те же паттерны CMS (см. ADMIN_GUIDE.md).</p>
    </>
  );
}
