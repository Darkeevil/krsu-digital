import { guard, Forbidden } from "@/lib/adminGuard";
import { ROLES, ROLE_LABEL, PERMS, MATRIX } from "@/lib/rbac";

export default async function Page() {
  const s = await guard("admin.access");
  if (!s) return <Forbidden perm="admin.access" />;
  return (
    <>
      <h1 className="t-h2">Роли и права (RBAC)</h1>
      <p className="mt-2 max-w-3xl text-muted">Права проверяются на сервере в каждом route handler и странице. Матрица — источник истины <code>src/lib/rbac.ts</code>; в production хранится в таблицах roles, permissions, user_roles.</p>
      <div className="mt-6 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[1100px] text-xs"><caption className="sr-only">Матрица ролей и прав</caption>
          <thead className="bg-mist"><tr><th scope="col" className="sticky left-0 bg-mist p-2 text-left">Роль</th>{PERMS.map((p) => <th key={p} scope="col" className="p-2 font-mono font-normal [writing-mode:vertical-rl] rotate-180">{p}</th>)}</tr></thead>
          <tbody>{ROLES.map((r) => <tr key={r} className="border-t border-line"><th scope="row" className="sticky left-0 bg-white p-2 text-left font-semibold">{ROLE_LABEL[r]}</th>{PERMS.map((p) => <td key={p} className="p-2 text-center">{MATRIX[r].includes(p) ? <span aria-label="есть" className="text-ok">●</span> : <span aria-label="нет" className="text-line">·</span>}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
