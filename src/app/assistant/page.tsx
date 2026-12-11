import type { Metadata } from "next";
import { Container, PageHeader, Notice } from "@/components/ui";
import { Chat } from "./Chat";

export const metadata: Metadata = { title: "Помощник университета (демо)" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return (
    <>
      <PageHeader crumbs={[{ label: "Помощник" }]} eyebrow="Демо-модуль" title="Помощник университета" lead="Помогает найти программу, правила поступления, контакты, документы, мероприятия, информацию об Ассоциации и карьерные возможности." />
      <Container className="max-w-3xl py-10">
        <Notice>Это демонстрационный поиск по утверждённой базе знаний, а не генеративный ИИ. Каждый ответ содержит ссылки на источники. Если ответа нет — помощник так и говорит. Персональные данные не передаются внешним AI-провайдерам.</Notice>
        <div className="mt-8"><Chat initial={q} /></div>
      </Container>
    </>
  );
}
