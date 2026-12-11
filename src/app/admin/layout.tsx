import Link from "next/link";
import type { Metadata } from "next";
import { LayoutDashboard, FileCheck2, PenSquare, ShieldCheck, Inbox, KeyRound, ScrollText, Settings } from "lucide-react";
import { getSession } from "@/lib/auth";
import { can, ROLE_LABEL } from "@/lib/rbac";
import { Badge } from "@/components/ui";

export const metadata: Metadata = { title: "Админ-панель" };
const NAV = [["/admin", "Dashboard", LayoutDashboard, "admin.access"], ["/admin/applications", "Заявки и верификация", FileCheck2, "alumni.applications"], ["/admin/content", "Контент (CMS)", PenSquare, "content.edit"], ["/admin/moderation", "Модерация вакансий", ShieldCheck, "vacancy.moderate"], ["/admin/submissions", "Обращения и формы", Inbox, "alumni.applications"], ["/admin/roles", "Роли и права", KeyRound, "admin.access"], ["/admin/audit", "Журнал действий", ScrollText, "audit.view"], ["/admin/settings", "Настройки и демо", Settings, "settings.manage"]] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  return (
    <div className="bg-[#f7f8fa]">
      <div className="mx-auto grid max-w-[1440px] gap-0 lg:grid-cols-[250px_1fr]">
        <aside className="border-b border-line bg-white lg:min-h-[calc(100dvh-120px)] lg:border-r lg:border-b-0">
          <div className="p-5"><p className="font-serif text-xl font-bold text-navy">КРСУ · CMS</p>{s && <p className="mt-1 t-caption text-muted">{s.name} · {ROLE_LABEL[s.role]}</p>}<div className="mt-2"><Badge tone="demo">DEMO-среда</Badge></div></div>
          <nav aria-label="Админ-разделы"><ul className="flex overflow-x-auto lg:block">{NAV.map(([h, l, I, p]) => { const ok = can(s?.role, p); return <li key={h} className="shrink-0"><Link href={h} className={`flex items-center gap-3 px-5 py-3 text-sm ${ok ? "hover:bg-mist" : "text-[var(--color-disabled)]"}`} aria-disabled={!ok || undefined}><I className="size-4" aria-hidden />{l}</Link></li>; })}</ul></nav>
        </aside>
        <div className="min-w-0 p-5 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
