import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui";
import { MAIN_NAV } from "@/lib/site";

export const metadata: Metadata = { title: "Карта сайта" };
const EXTRA = [["Сервисы", [["Поиск", "/search"], ["Помощник", "/assistant"], ["Мероприятия", "/events"], ["Вход", "/login"]]], ["Проект", [["О проекте", "/project-overview"], ["Design System", "/design-system"], ["Режим презентации", "/presentation"], ["Админ-панель", "/admin"], ["Конфиденциальность", "/privacy"]]]] as const;

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Карта сайта" }]} title="Карта сайта" />
      <Section>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {MAIN_NAV.map((n) => <div key={n.href}><h2 className="font-semibold"><Link href={n.href} className="hover:underline">{n.label}</Link></h2><ul className="mt-3 space-y-1.5 text-sm">{n.children?.flatMap((c) => c.links).map((l) => <li key={l.href}><Link href={l.href} className="text-muted hover:text-navy hover:underline">{l.label}</Link></li>)}</ul></div>)}
          {EXTRA.map(([t, ls]) => <div key={t}><h2 className="font-semibold">{t}</h2><ul className="mt-3 space-y-1.5 text-sm">{ls.map(([l, h]) => <li key={h}><Link href={h} className="text-muted hover:text-navy hover:underline">{l}</Link></li>)}</ul></div>)}
        </div>
      </Section>
    </>
  );
}
