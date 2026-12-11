"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { api } from "@/components/client";

export function Accounts({ accounts, next, loggedIn }: { accounts: { id: string; title: string; note: string; role: string }[]; next?: string; loggedIn: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();
  const login = async (id: string) => {
    setBusy(id); setErr(null);
    try {
      const r = await api<{ role: string }>("/api/demo/login", { id });
      const home = next ?? (["super_admin", "alumni_manager", "faculty_editor"].includes(r.role) ? "/admin" : r.role === "student" ? "/students/dashboard" : r.role === "employer" ? "/alumni/careers/post" : "/alumni/dashboard");
      router.push(home); router.refresh();
    } catch (e) { setErr((e as Error).message); setBusy(null); }
  };
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((a) => (
          <li key={a.id} className="flex flex-col border border-line p-5">
            <p className="t-caption font-semibold text-burgundy">{a.role}</p>
            <p className="mt-1 t-h3 !text-xl">{a.title}</p>
            <p className="mt-2 flex-1 text-sm text-muted">{a.note}</p>
            <Button className="mt-4" loading={busy === a.id} onClick={() => login(a.id)}>Войти как «{a.title}»</Button>
          </li>
        ))}
      </ul>
      {err && <p role="alert" className="mt-4 text-err">{err}</p>}
      {loggedIn && <Button variant="ghost" className="mt-6" onClick={async () => { await api("/api/demo/logout"); router.push("/"); router.refresh(); }}>Выйти</Button>}
    </>
  );
}
