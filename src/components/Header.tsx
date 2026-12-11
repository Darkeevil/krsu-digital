"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, User, X } from "lucide-react";
import { MAIN_NAV, UTILITY_NAV, LANGS, t, type Lang } from "@/lib/site";
import { SearchOverlay } from "./SearchOverlay";

export function Header({ lang, user }: { lang: Lang; user: { name: string; role: string; home: string } | null }) {
  const [open, setOpen] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);

  const [prevPath, setPrevPath] = useState(path);
  if (prevPath !== path) { setPrevPath(path); setOpen(null); setMobile(false); } // close menus on navigation
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); }
      if (e.key === "Escape") { setOpen(null); setMobile(false); }
    };
    const click = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null); };
    window.addEventListener("keydown", k); window.addEventListener("click", click);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("click", click); };
  }, []);
  useEffect(() => { document.body.classList.toggle("overflow-hidden", mobile); }, [mobile]);

  const setLang = (l: Lang) => router.push(`${path}?lang=${l}`); // proxy stores the cookie and redirects back

  return (
    <>
      {/* Utility bar */}
      <div className="hidden bg-navy text-sm text-white/85 lg:block">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-8 py-2">
          <nav aria-label="Для аудиторий"><ul className="flex gap-6">{UTILITY_NAV.map((u) => <li key={u.href}><Link className="hover:text-white hover:underline" href={u.href}>{u.label}</Link></li>)}</ul></nav>
          <div className="flex items-center gap-5">
            <div role="group" aria-label="Язык" className="flex gap-1">
              {LANGS.map((l) => (
                <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code} aria-label={l.draft ? `${l.label} — черновой перевод` : l.label}
                  className={`rounded-[3px] px-2 py-0.5 ${lang === l.code ? "bg-white/15 text-white" : "hover:text-white"}`}>{l.label}{l.draft && <sup aria-hidden>*</sup>}</button>
              ))}
            </div>
            <Link href={user ? user.home : "/login"} className="flex items-center gap-1.5 hover:text-white"><User className="size-4" aria-hidden />{user ? user.name : t(lang, "cabinet")}</Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="mx-auto flex max-w-[1280px] items-center gap-6 px-5 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3 py-3" aria-label="КРСУ — на главную">
            {/* Official emblem goes here once brand files are provided; we don't redraw it. */}
            <span className="font-serif text-[1.65rem] font-bold leading-none tracking-tight text-navy">КРСУ</span>
            <span className="hidden max-w-[15rem] border-l border-line pl-3 text-[0.72rem] font-semibold leading-tight text-muted 2xl:block">Кыргызско-Российский Славянский университет им. Б.Н. Ельцина</span>
          </Link>

          <nav ref={navRef} aria-label="Основная навигация" className="hidden flex-1 xl:block">
            <ul className="flex items-center justify-end gap-0.5">
              {MAIN_NAV.map((n, i) => {
                const active = path === n.href || path.startsWith(n.href + "/");
                return (
                  <li key={n.href} onMouseEnter={() => n.children && setOpen(i)} onMouseLeave={() => setOpen(null)}>
                    {n.children ? (
                      <button aria-expanded={open === i} aria-controls={`mega-${i}`} onClick={() => setOpen(open === i ? null : i)}
                        className={`flex items-center gap-1 whitespace-nowrap px-2 py-6 text-[0.9rem] font-semibold 2xl:px-3 ${active ? "text-burgundy" : "text-graphite hover:text-navy"}`}>
                        {n.label}<ChevronDown className={`size-3.5 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`} aria-hidden />
                      </button>
                    ) : (
                      <Link href={n.href} aria-current={active ? "page" : undefined} className={`block whitespace-nowrap px-2 py-6 text-[0.9rem] font-semibold 2xl:px-3 ${active ? "text-burgundy" : "text-graphite hover:text-navy"}`}>{n.label}</Link>
                    )}
                    {n.children && open === i && (
                      <div id={`mega-${i}`} className="absolute inset-x-0 top-full border-y border-line bg-white shadow-[0_24px_40px_-24px_rgba(16,36,59,.35)] [animation:rise_220ms_ease-out_both]">
                        <div className="mx-auto grid max-w-[1280px] grid-cols-4 gap-8 px-8 py-9">
                          <div className="border-r border-line pr-6">
                            <p className="t-h3 font-serif !font-normal text-navy">{n.label}</p>
                            <Link href={n.href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-burgundy hover:underline">Обзор раздела →</Link>
                          </div>
                          {n.children.map((c) => (
                            <div key={c.title}>
                              <p className="t-eyebrow">{c.title}</p>
                              <ul className="mt-3 space-y-2">{c.links.map((l) => <li key={l.href}><Link href={l.href} className="text-[0.95rem] text-graphite hover:text-navy hover:underline">{l.label}</Link></li>)}</ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1 xl:ml-0">
            <button onClick={() => setSearch(true)} className="flex min-h-11 items-center gap-2 rounded-[3px] px-3 text-sm text-muted hover:bg-mist hover:text-navy" aria-label={`${t(lang, "search")} (Ctrl+K)`}>
              <Search className="size-5" aria-hidden /><kbd className="hidden rounded border border-line px-1.5 text-[0.7rem] 2xl:inline">Ctrl K</kbd>
            </button>
            <button onClick={() => setMobile(true)} className="flex size-11 items-center justify-center xl:hidden" aria-label={t(lang, "menu")} aria-expanded={mobile}><Menu className="size-6" aria-hidden /></button>
          </div>
        </div>
      </header>

      {mobile && (
        <div role="dialog" aria-modal="true" aria-label="Меню" className="fixed inset-0 z-50 overflow-y-auto bg-white xl:hidden [animation:rise_200ms_ease-out_both]">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <span className="font-serif text-2xl font-bold text-navy">КРСУ</span>
            <button onClick={() => setMobile(false)} className="flex size-11 items-center justify-center" aria-label="Закрыть меню" autoFocus><X className="size-6" aria-hidden /></button>
          </div>
          <nav aria-label="Мобильная навигация" className="px-5 pb-[calc(2rem+env(safe-area-inset-bottom))]">
            {MAIN_NAV.map((n) => (
              <details key={n.href} className="border-b border-line">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-lg font-semibold">{n.label}<ChevronDown className="size-4" aria-hidden /></summary>
                <ul className="space-y-1 pb-4">
                  <li><Link href={n.href} className="block py-2 font-semibold text-burgundy">Обзор раздела</Link></li>
                  {n.children?.flatMap((c) => c.links).map((l) => <li key={l.href}><Link href={l.href} className="block py-2 text-graphite">{l.label}</Link></li>)}
                </ul>
              </details>
            ))}
            <ul className="mt-6 grid grid-cols-2 gap-2 text-sm">{UTILITY_NAV.map((u) => <li key={u.href}><Link href={u.href} className="block bg-mist p-3 font-semibold">{u.label}</Link></li>)}</ul>
            <div className="mt-6 flex gap-2">{LANGS.map((l) => <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code} className={`min-h-11 flex-1 border ${lang === l.code ? "border-navy bg-navy text-white" : "border-line"}`}>{l.label}</button>)}</div>
            <Link href={user ? user.home : "/login"} className="mt-4 flex min-h-12 items-center justify-center gap-2 bg-navy font-semibold text-white"><User className="size-4" aria-hidden />{user ? user.name : t(lang, "cabinet")}</Link>
          </nav>
        </div>
      )}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </>
  );
}
