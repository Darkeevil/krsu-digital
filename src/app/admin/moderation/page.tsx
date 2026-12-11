import { guard, Forbidden } from "@/lib/adminGuard";
import { db } from "@/lib/store";
import { EMPLOYERS } from "@/lib/seed";
import { Badge } from "@/components/ui";
import { ActionButton } from "@/components/client";

export default async function Page() {
  const s = await guard("vacancy.moderate");
  if (!s) return <Forbidden perm="vacancy.moderate" />;
  const list = [...db().vacancies].sort((a, b) => (a.status === "moderation" ? -1 : 1) - (b.status === "moderation" ? -1 : 1));
  return (
    <>
      <h1 className="t-h2">Модерация вакансий</h1>
      <p className="mt-2 text-muted">Вакансии работодателей и выпускников публикуются только после проверки.</p>
      <ul className="mt-6 divide-y divide-line border border-line bg-white">{list.slice(0, 40).map((v) => (
        <li key={v.slug} className="flex flex-wrap items-center gap-3 p-4">
          <div className="min-w-0 flex-1"><p className="font-semibold">{v.title}</p><p className="t-caption text-muted">{EMPLOYERS.find((e) => e.id === v.employer)?.name} · {v.city} · {v.postedBy === "alumni" ? "от выпускника" : "от работодателя"}</p></div>
          <Badge tone={v.status === "published" ? "ok" : v.status === "rejected" ? "err" : "warn"}>{{ published: "Опубликована", moderation: "На модерации", rejected: "Отклонена" }[v.status]}</Badge>
          {v.status !== "published" && <ActionButton size="sm" url={`/api/vacancies/${v.slug}`} method="PATCH" body={{ status: "published" }} done="Опубликовано">Опубликовать</ActionButton>}
          {v.status !== "rejected" && <ActionButton size="sm" variant="secondary" url={`/api/vacancies/${v.slug}`} method="PATCH" body={{ status: "rejected" }} done="Отклонено">Отклонить</ActionButton>}
        </li>
      ))}</ul>
    </>
  );
}
