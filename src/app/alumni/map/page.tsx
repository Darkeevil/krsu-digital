import type { Metadata } from "next";
import { Container, PageHeader, Notice } from "@/components/ui";
import { ALUMNI, COUNTRIES, CLUBS, EVENTS } from "@/lib/seed";
import { db } from "@/lib/store";
import { AlumniMap } from "./AlumniMap";

export const metadata: Metadata = { title: "Карта сообщества выпускников" };

export default function Page() {
  const priv = db().privacy;
  // Aggregation happens on the server: the client never receives individual records or cities.
  const MIN = 3; // k-anonymity threshold: countries with fewer people are grouped as "Другие страны"
  const counts = COUNTRIES.map((c) => ({ ...c, n: ALUMNI.filter((a) => a.country === c.code && priv[a.id]?.visible !== false).length }));
  const points = counts.filter((c) => c.n >= MIN).map((c) => ({ id: c.code, label: c.name, lat: c.lat, lon: c.lon, count: c.n, clubs: CLUBS.filter((k) => k.country === c.code).map((k) => ({ slug: k.slug, name: k.name })), events: EVENTS.filter((e) => /Москв/.test(e.title) && c.code === "RU" || /Европ/.test(e.title) && c.code === "DE").map((e) => ({ slug: e.slug, title: e.title })) }));
  const other = counts.filter((c) => c.n > 0 && c.n < MIN).reduce((a, c) => a + c.n, 0);
  return (
    <>
      <PageHeader crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Карта" }]} eyebrow="KRSU Alumni" title="География сообщества" lead="Агрегированные данные по странам. Точные адреса и местоположение отдельных людей не показываются." />
      <Container className="py-10">
        <AlumniMap points={points} other={other} />
        <div className="mt-6"><Notice>Данные демонстрационные (100 синтетических профилей). Страны, где меньше {MIN} человек, объединены в «Другие страны» — чтобы нельзя было вычислить конкретного выпускника.</Notice></div>
      </Container>
    </>
  );
}
