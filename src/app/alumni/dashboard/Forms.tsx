"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, inputCls } from "@/components/ui";
import { api, useToast } from "@/components/client";

type Priv = { visible: boolean; email: boolean; phone: boolean; company: boolean; city: boolean };
export function PrivacyForm({ initial }: { initial: Priv }) {
  const [p, setP] = useState(initial); const [busy, setBusy] = useState(false);
  const { toast, node } = useToast(); const router = useRouter();
  const rows: [keyof Priv, string, string][] = [["visible", "Показывать профиль в каталоге", "Если выключено — вас не найдут в каталоге и на карте"], ["company", "Показывать компанию", ""], ["city", "Показывать город", "Страна на карте учитывается только агрегированно"], ["email", "Показывать email", "Даже включённый email виден только после принятого запроса на знакомство"], ["phone", "Показывать телефон", "Аналогично email"]];
  return (
    <form className="mt-4 max-w-xl space-y-3" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/privacy", p); toast("Настройки сохранены"); router.refresh(); } catch (x) { toast((x as Error).message, "err"); } finally { setBusy(false); } }}>
      {rows.map(([k, l, h]) => <label key={k} className="flex items-start gap-3 border border-line p-4"><input type="checkbox" checked={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.checked })} className="mt-1 size-5 accent-navy" /><span><span className="font-semibold">{l}</span>{h && <span className="block text-sm text-muted">{h}</span>}</span></label>)}
      <Button type="submit" loading={busy}>Сохранить</Button>{node}
    </form>
  );
}

export function MentorSettings({ initial }: { initial: { available: boolean; capacity: number } }) {
  const [s, setS] = useState(initial); const [busy, setBusy] = useState(false);
  const { toast, node } = useToast(); const router = useRouter();
  return (
    <form className="flex flex-wrap items-end gap-5 border border-line bg-ivory p-5" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await api("/api/mentorship/settings", s); toast("Сохранено"); router.refresh(); } catch (x) { toast((x as Error).message, "err"); } finally { setBusy(false); } }}>
      <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" checked={s.available} onChange={(e) => setS({ ...s, available: e.target.checked })} className="size-5 accent-navy" />Принимаю заявки</label>
      <div><label htmlFor="cap" className="block text-sm font-semibold">Лимит открытых заявок</label><input id="cap" type="number" min={0} max={10} value={s.capacity} onChange={(e) => setS({ ...s, capacity: Number(e.target.value) })} className={`${inputCls} mt-1 w-28`} /></div>
      <Button type="submit" loading={busy}>Сохранить</Button>{node}
    </form>
  );
}
