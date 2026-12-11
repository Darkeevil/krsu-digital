import { z } from "zod";
import { handler, getSession, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";

export const PATCH = handler(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const s = await getSession();
  const { id } = await ctx.params;
  const c = db().connections.find((x) => x.id === id);
  if (!c) throw new HttpError(404, "Запрос не найден");
  if (!s || s.alumnusId !== c.to) throw new HttpError(403, "Ответить может только адресат");
  c.status = z.object({ status: z.enum(["accepted", "declined"]) }).parse(await req.json()).status; save();
  return Response.json(c);
});
