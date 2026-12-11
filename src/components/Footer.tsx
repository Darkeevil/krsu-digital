import Link from "next/link";
import { OFFICIAL, MAIN_NAV } from "@/lib/site";

export function Footer() {
  return (
    <footer className="bg-navy text-white/80">
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.3fr_2fr]">
          <div>
            <p className="font-serif text-3xl font-bold text-white">КРСУ</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed">{OFFICIAL.fullName}</p>
            <address className="mt-6 space-y-1 text-sm not-italic">
              <p>{OFFICIAL.address}</p>
              <p>Горячая линия приёмной комиссии: <a className="text-white hover:underline" href="tel:+996777431211">{OFFICIAL.admissionsHotline}</a></p>
            </address>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">{OFFICIAL.social.map((s) => <li key={s.name}><a href={s.href} rel="noopener noreferrer" target="_blank" className="hover:text-white hover:underline">{s.name}</a></li>)}</ul>
          </div>
          <nav aria-label="Разделы сайта" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {MAIN_NAV.slice(0, 8).map((n) => (
              <div key={n.href}><Link href={n.href} className="text-sm font-semibold text-white hover:underline">{n.label}</Link></div>
            ))}
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>Демонстрационная концепция · не является официальным сайтом КРСУ · официальный сайт: <a href={OFFICIAL.site} className="text-white underline">krsu.kg</a></p>
          <ul className="flex flex-wrap gap-4">
            <li><Link href="/site-map" className="hover:text-white">Карта сайта</Link></li>
            <li><Link href="/project-overview" className="hover:text-white">О проекте</Link></li>
            <li><Link href="/design-system" className="hover:text-white">Design System</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Конфиденциальность</Link></li>
            <li><Link href="/presentation" className="hover:text-white">Режим презентации</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
