import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { db } from "@/lib/store";
import { Events } from "./Events";

export const metadata: Metadata = { title: "Мероприятия КРСУ", description: "Конференции, лекции, встречи выпускников, дни открытых дверей, карьерные ярмарки." };

export default function Page() {
  const seats = Object.fromEntries(Object.entries(db().registrations).map(([k, v]) => [k, v.filter((r) => r.status === "registered").length]));
  return (
    <>
      <PageHeader crumbs={[{ label: "Мероприятия" }]} eyebrow="University Events" title="Мероприятия" lead="Единый календарь университета и Ассоциации выпускников. Регистрация, лист ожидания и экспорт в календарь (ICS)." />
      <Container className="py-10"><Events seats={seats} /></Container>
    </>
  );
}
