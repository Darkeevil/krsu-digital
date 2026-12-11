import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { Catalog } from "./Catalog";

export const metadata: Metadata = { title: "Каталог образовательных программ", description: "Бакалавриат, специалитет, магистратура, аспирантура, ординатура, колледж и дополнительное образование КРСУ." };

export default async function Page({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const { level } = await searchParams;
  return (
    <>
      <PageHeader crumbs={[{ label: "Образование" }]} eyebrow="Образование" title="Каталог образовательных программ" lead="Фильтруйте по уровню, институту, форме и языку обучения. Отметьте до трёх программ, чтобы сравнить их." />
      <Container className="py-10 pb-28"><Catalog initialLevel={level} /></Container>
    </>
  );
}
