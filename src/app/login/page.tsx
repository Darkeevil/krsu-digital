import type { Metadata } from "next";
import { Container, PageHeader, Notice } from "@/components/ui";
import { DEMO_ACCOUNTS, getSession } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/rbac";
import { Accounts } from "./Accounts";

export const metadata: Metadata = { title: "Вход (демо-аккаунты)" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const s = await getSession();
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : undefined; // open-redirect guard
  return (
    <>
      <PageHeader crumbs={[{ label: "Вход" }]} title="Вход в личный кабинет" lead="В демо вход выполняется выбором роли — без паролей. В production — единый вход университета (SSO: OIDC/SAML) и MFA для административных ролей." />
      <Container className="py-10">
        {s && <div className="mb-6"><Notice tone="info">Вы вошли как <b>{s.name}</b> ({ROLE_LABEL[s.role]}).</Notice></div>}
        <Accounts accounts={DEMO_ACCOUNTS.map((a) => ({ id: a.id, title: a.title, note: a.note, role: ROLE_LABEL[a.role] }))} next={safeNext} loggedIn={!!s} />
        <div className="mt-10 max-w-2xl space-y-2 text-sm text-muted">
          <p><b>Восстановление пароля</b> в production выполняется через университетский провайдер идентификации; портал не хранит пароли.</p>
          <p>Демо-аккаунты отключаются переменной <code>DEMO_MODE=false</code>. Общие тестовые пароли в production не используются.</p>
        </div>
      </Container>
    </>
  );
}
