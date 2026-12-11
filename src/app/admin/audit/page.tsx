import { guard, Forbidden } from "@/lib/adminGuard";
import { db } from "@/lib/store";
import { Empty } from "@/components/ui";
import { fmtDate } from "@/lib/site";

export default async function Page() {
  const s = await guard("audit.view");
  if (!s) return <Forbidden perm="audit.view" />;
  const log = db().audit;
  return (
    <>
      <h1 className="t-h2">Журнал критических действий</h1>
      <p className="mt-2 text-muted">Верификация, модерация, публикация, удаление аккаунтов, сброс демо. В production — append-only таблица audit_logs.</p>
      {log.length === 0 ? <div className="mt-6"><Empty title="Записей нет" /></div> : (
        <div className="mt-6 overflow-x-auto border border-line bg-white"><table className="w-full min-w-[640px] text-left text-sm"><caption className="sr-only">Журнал</caption><thead className="bg-mist"><tr>{["Время", "Пользователь", "Роль", "Действие", "Объект"].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
          <tbody>{log.map((a, i) => <tr key={i} className="border-t border-line"><td className="p-3">{fmtDate(a.at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td><td className="p-3">{a.actor}</td><td className="p-3">{a.role}</td><td className="p-3 font-mono">{a.action}</td><td className="p-3 font-mono">{a.target}</td></tr>)}</tbody></table></div>
      )}
    </>
  );
}
