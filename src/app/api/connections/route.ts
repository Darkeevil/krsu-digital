import { z } from "zod";
import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";
import { ALUMNI } from "@/lib/seed";

export const POST = handler(async (req) => {
  const s = await requirePerm("alumni.directory");
  const d = z.object({ to: z.string(), message: z.string().trim().min(10, "Напишите пару слов о цели знакомства").max(500) }).parse(await req.json());
  if (!ALUMNI.some((a) => a.id === d.to)) throw new HttpError(404, "Профиль не найден");
  if (db().connections.filter((c) => c.from === s.id && Date.now() - +new Date(c.at) < 864e5).length >= 10) throw new HttpError(429, "Не более 10 запросов в сутки");
  if (db().connections.some((c) => c.from === s.id && c.to === d.to && c.status === "pending")) throw new HttpError(409, "Запрос уже отправлен");
  const c = { id: `cn-${Date.now().toString(36)}`, from: s.id, to: d.to, message: d.message, status: "pending" as const, at: new Date().toISOString() };
  db().connections.unshift(c); save();
  return Response.json(c, { status: 201 });
});
