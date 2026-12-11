"use client";
// Small shared client components.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui";

// ── Analytics: aggregated events only, opt-in, no personal data ──
export type AnalyticsEvent = "program_search" | "program_view" | "apply_click" | "news_view" | "event_register" | "alumni_application" | "verification" | "club_join" | "mentorship_request" | "vacancy_view" | "vacancy_apply" | "contact_request";
export function track(event: AnalyticsEvent, props: Record<string, string> = {}) {
  if (typeof window === "undefined" || localStorage.getItem("consent-analytics") !== "yes") return;
  navigator.sendBeacon?.("/api/analytics", JSON.stringify({ event, props }));
}
export function Track({ event, props }: { event: AnalyticsEvent; props?: Record<string, string> }) {
  useEffect(() => { track(event, props); }, [event, props]);
  return null;
}

export function ConsentBannerInner() {
  const [show, setShow] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from localStorage after hydration
  useEffect(() => { setShow(!localStorage.getItem("consent-analytics")); }, []);
  if (!show) return null;
  const set = (v: "yes" | "no") => { localStorage.setItem("consent-analytics", v); setShow(false); };
  return (
    <div role="region" aria-label="Настройки cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl border border-line bg-white p-5 shadow-xl sm:bottom-5 [padding-bottom:calc(1.25rem+env(safe-area-inset-bottom))]">
      <p className="text-sm">Мы используем только необходимые cookies. Необязательная аналитика (агрегированная, без персональных данных и рекламных систем) включается только с вашего согласия.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => set("no")}>Только необходимые</Button>
        <Button size="sm" onClick={() => set("yes")}>Разрешить аналитику</Button>
      </div>
    </div>
  );
}

export function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => { const p = Math.min(1, (t - t0) / 900); setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
      setN(0); requestAnimationFrame(step);
    });
    io.observe(el); return () => io.disconnect();
  }, [value]);
  // aria-label keeps the true number for screen readers while digits animate
  return <span ref={ref} aria-label={new Intl.NumberFormat("ru-RU").format(value)}><span aria-hidden>{new Intl.NumberFormat("ru-RU").format(n)}</span></span>;
}

// POST JSON helper used by every demo form; returns parsed body or throws with server message.
export async function api<T = unknown>(url: string, body?: unknown, method = "POST"): Promise<T> {
  const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `Ошибка ${r.status}`);
  return d as T;
}

export function useToast() {
  const [msg, setMsg] = useState<{ text: string; tone: "ok" | "err" } | null>(null);
  useEffect(() => { if (!msg) return; const id = setTimeout(() => setMsg(null), 4000); return () => clearTimeout(id); }, [msg]);
  const node = msg ? <div role="status" className={`fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 px-5 py-3 text-sm font-semibold text-white shadow-lg [animation:rise_200ms_ease-out_both] ${msg.tone === "ok" ? "bg-ok" : "bg-err"}`}>{msg.text}</div> : null;
  return { toast: (text: string, tone: "ok" | "err" = "ok") => setMsg({ text, tone }), node };
}

// Generic action button that calls an API and refreshes server data.
export function ActionButton({ url, body, method = "POST", children, variant = "primary", size = "md", confirm: confirmText, done }: { url: string; body?: unknown; method?: string; children: React.ReactNode; variant?: "primary" | "secondary" | "ghost" | "accent"; size?: "sm" | "md" | "lg"; confirm?: string; done?: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast, node } = useToast();
  return (
    <>
      <Button variant={variant} size={size} loading={loading} onClick={async () => {
        if (confirmText && !window.confirm(confirmText)) return;
        setLoading(true);
        try { await api(url, body, method); toast(done || "Готово"); router.refresh(); } catch (e) { toast((e as Error).message, "err"); } finally { setLoading(false); }
      }}>{children}</Button>
      {node}
    </>
  );
}
