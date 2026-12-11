"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, inputCls } from "@/components/ui";
import { api, track, useToast } from "@/components/client";

export function Review({ id }: { id: string }) {
  const [c, setC] = useState(""); const [busy, setBusy] = useState<string | null>(null);
  const { toast, node } = useToast(); const router = useRouter();
  const act = async (action: string) => { setBusy(action); try { await api(`/api/alumni/applications/${id}`, { action, comment: c || undefined }, "PATCH"); track("verification"); setC(""); toast("Сохранено"); router.refresh(); } catch (e) { toast((e as Error).message, "err"); } finally { setBusy(null); } };
  return (
    <div className="mt-5 space-y-3">
      <label htmlFor="rc" className="block text-sm font-semibold">Служебный комментарий</label>
      <textarea id="rc" rows={3} value={c} onChange={(e) => setC(e.target.value)} className={inputCls} placeholder="Обязателен для «уточнения» и «отклонения»" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" loading={busy === "review"} onClick={() => act("review")}>На рассмотрение</Button>
        <Button size="sm" variant="secondary" loading={busy === "clarify"} onClick={() => act("clarify")}>Запросить уточнение</Button>
        <Button size="sm" loading={busy === "approve"} onClick={() => act("approve")}>Одобрить</Button>
        <Button size="sm" variant="accent" loading={busy === "reject"} onClick={() => act("reject")}>Отклонить</Button>
        <Button size="sm" variant="ghost" loading={busy === "comment"} onClick={() => act("comment")} disabled={!c}>Только комментарий</Button>
      </div>
      {node}
    </div>
  );
}
