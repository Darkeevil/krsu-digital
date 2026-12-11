import { guard, Forbidden } from "@/lib/adminGuard";
import { MODULES, enabled, type Module } from "@/lib/flags";
import { Badge, Notice } from "@/components/ui";
import { ActionButton } from "@/components/client";

export default async function Page() {
  const s = await guard("settings.manage");
  if (!s) return <Forbidden perm="settings.manage" />;
  return (
    <>
      <h1 className="t-h2">Настройки и демо-среда</h1>
      <section className="mt-6 border border-line bg-white p-6"><h2 className="t-h3">Модули (feature flags)</h2><p className="mt-1 text-sm text-muted">Переключаются переменными окружения <code>FEATURE_&lt;MODULE&gt;=false</code> — IT-отдел может внедрять модули по отдельности.</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">{(Object.keys(MODULES) as Module[]).map((m) => <li key={m} className="flex items-center justify-between border border-line px-4 py-2"><span className="font-mono text-sm">{m}</span><Badge tone={enabled(m) ? "ok" : "err"}>{enabled(m) ? "включён" : "выключен"}</Badge></li>)}</ul>
      </section>
      <section className="mt-6 border border-line bg-white p-6"><h2 className="t-h3">Демо-данные</h2>
        <Notice>Все записи имеют признак demo. Сброс возвращает стенд к исходным синтетическим данным и удаляет все изменения, сделанные во время показа. Массовое удаление demo-записей в PostgreSQL: <code>DELETE … WHERE is_demo</code> (см. db/seed).</Notice>
        <div className="mt-4"><ActionButton variant="accent" url="/api/demo/reset" confirm="Сбросить все демо-изменения?" done="Демо-данные сброшены">Сбросить демо-данные</ActionButton></div>
      </section>
    </>
  );
}
