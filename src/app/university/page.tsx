import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui";
import { MAIN_NAV } from "@/lib/site";

export const metadata: Metadata = { title: "Университет" };

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Университет" }]} eyebrow="Университет" title="О КРСУ" lead="Сведения об университете, управление, документы и кампус." />
      <Section>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {MAIN_NAV[0].children!.map((c) => (
            <div key={c.title} className="border-t-2 border-navy pt-4">
              <h2 className="t-h3">{c.title}</h2>
              <ul className="mt-4 space-y-2">{c.links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-navy hover:underline">{l.label}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
