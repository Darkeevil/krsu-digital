import Link from "next/link";
import { cloneElement, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type BtnVariant = "primary" | "secondary" | "ghost" | "accent" | "inverse";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-navy text-white hover:bg-deep active:bg-graphite",
  secondary: "border border-navy text-navy hover:bg-mist active:bg-line",
  ghost: "text-navy hover:bg-mist",
  accent: "bg-burgundy text-white hover:bg-[#62233a]",
  inverse: "bg-white text-navy hover:bg-ivory",
};
export const btn = (v: BtnVariant = "primary", size: "md" | "lg" | "sm" = "md") =>
  cx("inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:bg-mist disabled:text-[var(--color-disabled)] disabled:border-transparent rounded-[3px]",
    size === "lg" ? "min-h-12 px-6 text-base" : size === "sm" ? "min-h-9 px-3 text-sm" : "min-h-11 px-5 text-[0.95rem]", BTN[v]);

export function Button({ variant = "primary", size = "md", loading, className, children, ...p }: ComponentProps<"button"> & { variant?: BtnVariant; size?: "md" | "lg" | "sm"; loading?: boolean }) {
  return (
    <button {...p} aria-busy={loading || undefined} disabled={p.disabled || loading} className={cx(btn(variant, size), className)}>
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  );
}
export function LinkButton({ variant = "primary", size = "md", className, ...p }: ComponentProps<typeof Link> & { variant?: BtnVariant; size?: "md" | "lg" | "sm" }) {
  return <Link {...p} className={cx(btn(variant, size), className)} />;
}

export function Container({ className, ...p }: ComponentProps<"div">) {
  return <div {...p} className={cx("mx-auto w-full max-w-[1280px] px-5 sm:px-8", className)} />;
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "demo" | "ok" | "warn" | "err" | "navy"; children: ReactNode }) {
  const t = { neutral: "bg-mist text-graphite", demo: "bg-[#fbf3e2] text-[#6b4a12] border border-[#e6d3ad]", ok: "bg-[#e3f1ea] text-ok", warn: "bg-[#fbf0dc] text-warn", err: "bg-[#f8e3e4] text-err", navy: "bg-navy text-white" }[tone];
  return <span className={cx("inline-flex items-center rounded-[3px] px-2 py-0.5 text-xs font-semibold whitespace-nowrap", t)}>{children}</span>;
}
export const Demo = () => <Badge tone="demo">DEMO</Badge>;

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Хлебные крошки" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li><Link href="/" className="hover:text-navy hover:underline">Главная</Link></li>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden />
            {it.href ? <Link href={it.href} className="hover:text-navy hover:underline">{it.label}</Link> : <span aria-current="page" className="text-graphite">{it.label}</span>}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ label: "Главная", href: "/" }, ...items].map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.label, item: x.href })) }) }} />
    </nav>
  );
}

export function PageHeader({ eyebrow, title, lead, crumbs, children, dark }: { eyebrow?: string; title: string; lead?: ReactNode; crumbs?: { label: string; href?: string }[]; children?: ReactNode; dark?: boolean }) {
  return (
    <header className={cx("border-b border-line", dark ? "bg-navy text-white" : "bg-ivory")}>
      <Container className="py-10 sm:py-14">
        {crumbs && <div className={dark ? "[&_*]:text-white/80" : ""}><Breadcrumbs items={crumbs} /></div>}
        {eyebrow && <p className={cx("t-eyebrow mt-6", dark && "!text-gold")}>{eyebrow}</p>}
        <h1 className="t-h1 mt-3 max-w-4xl rise">{title}</h1>
        {lead && <div className={cx("mt-5 max-w-3xl text-lg rise rise-2", dark ? "text-white/85" : "text-muted")}>{lead}</div>}
        {children && <div className="mt-7 rise rise-3">{children}</div>}
      </Container>
    </header>
  );
}

export function Section({ title, eyebrow, action, children, className, id, tone }: { title?: string; eyebrow?: string; action?: ReactNode; children: ReactNode; className?: string; id?: string; tone?: "ivory" | "navy" | "white" }) {
  return (
    <section id={id} aria-labelledby={title && id ? `${id}-h` : undefined} className={cx("py-14 sm:py-20", tone === "ivory" && "bg-ivory", tone === "navy" && "bg-navy text-white", className)}>
      <Container>
        {(title || action) && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
            <div>
              {eyebrow && <p className={cx("t-eyebrow mb-2", tone === "navy" && "!text-gold")}>{eyebrow}</p>}
              {title && <h2 id={id ? `${id}-h` : undefined} className="t-h2">{title}</h2>}
            </div>
            {action}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}

export function Card({ href, children, className }: { href?: string; children: ReactNode; className?: string }) {
  const cls = cx("group block h-full border border-line bg-white p-5 transition-[border-color,transform] duration-200", href && "hover:border-navy focus-within:border-navy", className);
  return href ? <Link href={href} className={cls}>{children}</Link> : <div className={cls}>{children}</div>;
}

export function Field({ label, hint, error, required, children, id }: { label: string; hint?: string; error?: string; required?: boolean; children: ReactNode; id: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}{required && <span className="text-err" aria-hidden> *</span>}</label>
      {/* link hint/error to the control so screen readers announce them with the field (WCAG 1.3.1, 3.3.1) */}
      {isValidElement(children) ? cloneElement(children as ReactElement<Record<string, unknown>>, { "aria-describedby": error ? `${id}-err` : hint ? `${id}-hint` : undefined, "aria-invalid": error ? true : undefined }) : children}
      {hint && !error && <p id={`${id}-hint`} className="t-caption text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="t-caption font-semibold text-err">{error}</p>}
    </div>
  );
}
export const inputCls = "min-h-11 w-full rounded-[3px] border border-[#9aa5b1] bg-white px-3 py-2 text-base text-graphite placeholder:text-[#6b7480] hover:border-navy focus:border-navy aria-[invalid=true]:border-err disabled:bg-mist disabled:text-[var(--color-disabled)]";

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-line bg-white p-10 text-center">
      <p className="t-h3">{title}</p>
      {text && <p className="mt-2 text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Notice({ children, tone = "demo" }: { children: ReactNode; tone?: "demo" | "info" | "err" | "ok" }) {
  const t = { demo: "border-[#e6d3ad] bg-[#fbf6ea]", info: "border-line bg-mist", err: "border-err/40 bg-[#f8e3e4]", ok: "border-ok/40 bg-[#e3f1ea]" }[tone];
  return <div role={tone === "err" ? "alert" : "note"} className={cx("border-l-4 p-4 text-sm", t)}>{children}</div>;
}
