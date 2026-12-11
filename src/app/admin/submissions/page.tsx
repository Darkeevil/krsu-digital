import { guard, Forbidden } from "@/lib/adminGuard";
import { db } from "@/lib/store";
import { Badge, Empty, Notice } from "@/components/ui";
import { fmtDate } from "@/lib/site";

export default async function Page() {
  const s = await guard("alumni.applications");
  if (!s) return <Forbidden perm="alumni.applications" />;
  const subs = db().submissions;
  const label = { story: "История", contact: "Обратная связь", consultation: "Консультация" } as const;
  return (
    <>
      <h1 className="t-h2">Обращения и формы</h1>
      <div className="mt-4"><Notice>Демо: обращения хранятся только здесь и никуда не пересылаются.</Notice></div>
      {subs.length === 0 ? <div className="mt-6"><Empty title="Обращений нет" text="Отправьте любую форму на сайте — она появится здесь." /></div> :
        <ul className="mt-6 space-y-3">{subs.map((x, i) => <li key={i} className="border border-line bg-white p-4"><div className="flex items-center gap-2"><Badge tone="navy">{label[x.kind]}</Badge><span className="t-caption text-muted">{fmtDate(x.at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div><dl className="mt-2 grid gap-1 text-sm">{Object.entries(x.data).map(([k, v]) => <div key={k} className="grid grid-cols-[120px_1fr]"><dt className="text-muted">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl></li>)}</ul>}
    </>
  );
}
