import "server-only";
import { getSession } from "./auth";
import { can, type Perm, ROLE_LABEL } from "./rbac";

export async function guard(perm: Perm) {
  const s = await getSession();
  return can(s?.role, perm) ? s! : null;
}
export function Forbidden({ perm, role }: { perm: Perm; role?: string }) {
  return (
    <div className="border border-err/40 bg-[#f8e3e4] p-8" role="alert">
      <h1 className="t-h3">403 — недостаточно прав</h1>
      <p className="mt-2">Для этого раздела нужно право <code>{perm}</code>. {role && <>Ваша роль: {ROLE_LABEL[role as keyof typeof ROLE_LABEL] ?? role}.</>}</p>
    </div>
  );
}
