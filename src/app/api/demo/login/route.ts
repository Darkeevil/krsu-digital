import { z } from "zod";
import { DEMO_ACCOUNTS, handler, setSession, HttpError } from "@/lib/auth";

export const POST = handler(async (req) => {
  if (process.env.DEMO_MODE === "false") throw new HttpError(403, "Демо-вход отключён");
  const { id } = z.object({ id: z.string() }).parse(await req.json());
  const acc = DEMO_ACCOUNTS.find((a) => a.id === id);
  if (!acc) throw new HttpError(404, "Нет такого демо-аккаунта");
  const { title: _t, note: _n, ...s } = acc;
  await setSession(s);
  return Response.json({ ok: true, role: s.role });
});
