import type { Metadata } from "next";
import { Container, PageHeader, Section, Button, Badge, Demo, Field, inputCls, Notice, Empty, Breadcrumbs } from "@/components/ui";
import { NewsCard, EventCard, ProgramCard, AlumniCard, VacancyCard } from "@/components/cards";
import { NEWS, EVENTS, PROGRAMS, ALUMNI, VACANCIES } from "@/lib/seed";
import { Interactive } from "./Interactive";

export const metadata: Metadata = { title: "Design System" };

const COLORS = [["Primary · Academic Navy", "#10243B", "white"], ["Secondary · Deep Blue", "#193A59", "white"], ["Accent · Burgundy", "#782D40", "white"], ["Heritage Gold (декор)", "#C5A46D", "#10243B"], ["Surface · Warm Ivory", "#F5F2EB", "#222B35"], ["Soft Gray", "#E7ECF1", "#222B35"], ["Text · Graphite", "#222B35", "white"], ["Text secondary", "#4A5563", "white"], ["Border", "#D5DBE2", "#222B35"], ["Success", "#1F6F4A", "white"], ["Warning", "#8A5A00", "white"], ["Error", "#A3262F", "white"], ["Disabled", "#8B95A1", "white"], ["Focus", "#1D5FBF", "white"]];

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Design System" }]} eyebrow="Для IT-отдела" title="Design System КРСУ" lead="Токены, типографика и компоненты демо-концепции «Modern Academic Heritage». Исходники — src/components, документация — DESIGN_SYSTEM.md." />
      <Section title="Цвета и токены" eyebrow="Tokens">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{COLORS.map(([n, hex, fg]) => <li key={n} className="border border-line"><div className="flex h-20 items-end p-3 text-sm font-semibold" style={{ background: hex, color: fg }}>Aa</div><div className="p-3"><p className="text-sm font-semibold">{n}</p><p className="font-mono t-caption text-muted">{hex}</p></div></li>)}</ul>
        <p className="mt-4 t-caption text-muted">Контраст текста: Navy/белый 15.4:1, Burgundy/белый 9.6:1, Text secondary/белый 7.6:1 (WCAG AA/AAA). Gold — только декоративно или на navy.</p>
      </Section>
      <Section tone="ivory" title="Типографика" eyebrow="Manrope + PT Serif">
        <div className="space-y-5">
          <p className="t-display">Display · Традиции</p><p className="t-h1">H1 · Образование будущего</p><p className="t-h2">H2 · Наука и инновации</p><p className="t-h3">H3 · Каталог программ</p>
          <p className="prose-measure">Body 17px · Manrope. Кыргызские буквы: Ңң Өө Үү — «Кыргыз-Орус Славян университети», «Үйрөнүү», «Өнүгүү», «Жаңылыктар».</p>
          <p className="t-caption text-muted">Caption 13px · вспомогательный текст</p>
        </div>
      </Section>
      <Section title="Кнопки и состояния" eyebrow="Interactive">
        <div className="flex flex-wrap items-center gap-3"><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="accent">Accent</Button><Button variant="ghost">Ghost</Button><Button disabled>Disabled</Button><Button loading>Loading</Button><Button size="sm">Small</Button><Button size="lg">Large</Button></div>
        <p className="mt-3 t-caption text-muted">Hover / Focus (Tab) / Active — проверьте клавиатурой. Focus ring: 3px #1D5FBF.</p>
        <div className="mt-6 flex flex-wrap gap-2"><Badge>Neutral</Badge><Badge tone="ok">Success</Badge><Badge tone="warn">Warning</Badge><Badge tone="err">Error</Badge><Badge tone="navy">Navy</Badge><Demo /></div>
      </Section>
      <Section tone="ivory" title="Формы" eyebrow="Inputs">
        <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
          <Field id="ds1" label="Input" hint="Подсказка"><input id="ds1" className={inputCls} placeholder="Текст" /></Field>
          <Field id="ds2" label="Error state" error="Неверный email" required><input id="ds2" aria-invalid className={inputCls} defaultValue="bad@" /></Field>
          <Field id="ds3" label="Select"><select id="ds3" className={inputCls}><option>Бакалавриат</option><option>Магистратура</option></select></Field>
          <Field id="ds4" label="Disabled"><input id="ds4" disabled className={inputCls} value="Недоступно" readOnly /></Field>
          <label className="flex items-center gap-3"><input type="checkbox" defaultChecked className="size-5 accent-navy" />Checkbox</label>
          <fieldset className="flex gap-4"><legend className="sr-only">Radio</legend><label className="flex items-center gap-2"><input type="radio" name="r" defaultChecked className="size-5 accent-navy" />Radio A</label><label className="flex items-center gap-2"><input type="radio" name="r" className="size-5 accent-navy" />Radio B</label></fieldset>
        </div>
      </Section>
      <Section title="Обратная связь и состояния" eyebrow="Feedback">
        <div className="grid gap-4 md:grid-cols-2"><Notice>Notice · demo</Notice><Notice tone="ok">Success</Notice><Notice tone="err">Error state</Notice><Notice tone="info">Info</Notice></div>
        <div className="mt-6 grid gap-4 md:grid-cols-2"><Empty title="Empty state" text="Ничего не найдено" /><div className="space-y-2 border border-line p-5" aria-label="Skeleton / loading"><div className="skeleton h-6 w-2/3" /><div className="skeleton h-4" /><div className="skeleton h-4 w-1/2" /></div></div>
        <div className="mt-6"><Breadcrumbs items={[{ label: "Раздел", href: "#" }, { label: "Страница" }]} /></div>
      </Section>
      <Section tone="ivory" title="Интерактивные компоненты" eyebrow="Tabs · Accordion · Modal · Drawer · Tooltip · Toast · Pagination"><Interactive /></Section>
      <Section title="Карточки" eyebrow="Cards">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"><NewsCard n={NEWS[12]} /><EventCard e={EVENTS[0]} regs={10} /><ProgramCard p={PROGRAMS[0]} /><AlumniCard a={{ ...ALUMNI[0], shownCompany: ALUMNI[0].company, shownCity: ALUMNI[0].city }} /><VacancyCard v={VACANCIES[0]} /></div>
        <p className="mt-6 t-caption text-muted">Также: Faculty / Mentor / Research / Document / Statistics / Timeline / Calendar / Data Table — см. /university/structure, /alumni/mentorship, /research, /university/documents, главную, /admissions, /events (календарь), /admin/applications.</p>
      </Section>
      <Container />
    </>
  );
}
