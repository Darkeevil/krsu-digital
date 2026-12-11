import type { Metadata } from "next";
import { Container, PageHeader, LinkButton, Notice, Badge } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { db } from "@/lib/store";
import { PostForm } from "./PostForm";

export const metadata: Metadata = { title: "Разместить вакансию" };
const LABEL = { published: ["Опубликована", "ok"], moderation: ["На модерации", "warn"], rejected: ["Отклонена", "err"] } as const;
export default async function Page() {
  const s = await getSession();
  const allowed = can(s?.role, "vacancy.submit");
  const mine = s ? db().vacancies.filter((v) => v.createdBy === s.id) : [];
  return (
    <>
      <PageHeader crumbs={[{ label: "Career Hub", href: "/alumni/careers" }, { label: "Разместить вакансию" }]} eyebrow="Работодателям и выпускникам" title="Разместить вакансию" lead="Вакансия уходит на модерацию карьерного центра и публикуется после проверки." />
      <Container className="max-w-3xl py-10">
        {!allowed ? <div className="space-y-4"><Notice tone="info">Размещать вакансии могут зарегистрированные работодатели и подтверждённые выпускники.</Notice><LinkButton href="/login?next=/alumni/careers/post">Войти</LinkButton></div> : (
          <>
            <PostForm />
            {mine.length > 0 && <section className="mt-12"><h2 className="t-h3">Мои вакансии</h2><ul className="mt-4 divide-y divide-line border-y border-line">{mine.map((v) => <li key={v.slug} className="flex items-center justify-between gap-3 py-3"><span>{v.title}</span><Badge tone={LABEL[v.status][1]}>{LABEL[v.status][0]}</Badge></li>)}</ul></section>}
          </>
        )}
      </Container>
    </>
  );
}
