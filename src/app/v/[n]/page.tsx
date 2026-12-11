import { notFound } from "next/navigation";
import { KrsuPage, VARIANT_NAMES } from "@/components/KrsuPage";
import { V1, V2, V3, V4, V5 } from "@/components/form/variants";

const FORMS = [V1, V2, V3, V4, V5];
export const dynamicParams = false;
export const generateStaticParams = () => FORMS.map((_, i) => ({ n: String(i + 1) }));
export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  return { title: `Вариант ${n}: ${VARIANT_NAMES[+n - 1]} · Ассоциация выпускников КРСУ (демо)` };
}

export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  const Form = FORMS[n - 1];
  if (!Form) notFound();
  return <KrsuPage n={n} form={<Form />} />;
}
