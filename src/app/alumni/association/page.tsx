import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { Container, PageHeader, Notice } from "@/components/ui";
import { SubmissionForm } from "@/components/forms";
import { OFFICIAL } from "@/lib/site";

export const metadata: Metadata = { title: "Управление Ассоциацией выпускников" };
const SECTIONS = ["Миссия", "Руководство", "Органы управления", "Устав", "Документы", "Отчёты", "Планы деятельности", "Инициативы", "Выборы органов управления"];
export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Управление Ассоциацией" }]} eyebrow="Governance" title="Управление Ассоциацией" lead="Миссия, органы управления, устав, отчёты и планы. Члены Ассоциации участвуют в выборах органов управления." />
      <Container className="grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <Notice>Структура управления Ассоциации на официальной странице не описана. Разделы ниже заполняются документами Ассоциации после их предоставления; руководители и составы органов не придумываются. Источник: <a href={OFFICIAL.alumni.source} className="underline">krsu.kg</a>.</Notice>
          <ul className="divide-y divide-line border-y border-line">{SECTIONS.map((s) => <li key={s} className="flex items-center gap-3 py-4"><FileText className="size-5 text-burgundy" aria-hidden /><span className="font-semibold">{s}</span><span className="ml-auto t-caption text-muted">ожидает материалы</span></li>)}</ul>
          <Notice tone="info">Юридически значимое электронное голосование не реализуется без утверждённых правил, аудита безопасности и отдельного согласования. Портал публикует только информацию о выборах.</Notice>
        </div>
        <aside><h2 className="t-h3">Обратная связь</h2><div className="mt-4"><SubmissionForm kind="contact" success="Сообщение получит менеджер Ассоциации (в демо — видно в админ-панели)." fields={[{ name: "name", label: "Имя", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "message", label: "Сообщение", textarea: true, required: true }]} /></div></aside>
      </Container>
    </>
  );
}
