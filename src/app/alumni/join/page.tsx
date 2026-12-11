import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { Wizard } from "./Wizard";

export const metadata: Metadata = { title: "Анкета выпускника и вступление в Ассоциацию" };

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Вступить" }]} eyebrow="KRSU Alumni" title="Анкета выпускника" lead="Пять коротких шагов. Сначала — регистрация профиля, затем проверка и официальное решение о членстве в Ассоциации." />
      <Container className="py-12"><Wizard /></Container>
    </>
  );
}
