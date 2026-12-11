import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Empty, LinkButton } from "@/components/ui";
import { PROGRAMS, unitName } from "@/lib/seed";
import { fmtNum } from "@/lib/site";

export const metadata: Metadata = { title: "Сравнение программ" };

export default async function Page({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const ids = ((await searchParams).ids ?? "").split(",").filter(Boolean).slice(0, 3);
  const ps = ids.map((id) => PROGRAMS.find((p) => p.slug === id)).filter((p) => !!p);
  const rows: [string, (p: (typeof PROGRAMS)[number]) => React.ReactNode][] = [
    ["Уровень", (p) => p.level], ["Код", (p) => p.code], ["Институт", (p) => unitName(p.unit)], ["Квалификация", (p) => p.qualification], ["Срок", (p) => `${p.years} г.`],
    ["Форма", (p) => p.form], ["Язык", (p) => p.lang], ["Стоимость (демо)", (p) => (p.tuitionDemo ? `${fmtNum(p.tuitionDemo)} сом` : "—")], ["Бюджетные места", (p) => (p.budget ? "Да (демо)" : "Нет данных")],
    ["Международная", (p) => (p.international ? "Да" : "Нет")], ["Карьера", (p) => p.careers.join(", ")],
  ];
  return (
    <>
      <PageHeader crumbs={[{ label: "Образование", href: "/education" }, { label: "Сравнение" }]} title="Сравнение программ" lead="До трёх программ рядом. Выберите их в каталоге флажком «Сравнить»." />
      <Container className="py-10">
        {ps.length === 0 ? <Empty title="Программы не выбраны" action={<LinkButton href="/education">Открыть каталог</LinkButton>} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <caption className="sr-only">Сравнение образовательных программ</caption>
              <thead><tr><th scope="col" className="w-48 border-b-2 border-navy p-3 text-sm text-muted">Параметр</th>{ps.map((p) => <th key={p.slug} scope="col" className="border-b-2 border-navy p-3 font-serif text-xl"><Link href={`/education/programs/${p.slug}`} className="hover:underline">{p.title}</Link></th>)}</tr></thead>
              <tbody>{rows.map(([k, fn]) => <tr key={k} className="border-b border-line"><th scope="row" className="p-3 text-sm font-semibold text-muted">{k}</th>{ps.map((p) => <td key={p.slug} className="p-3">{fn(p)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </Container>
    </>
  );
}
