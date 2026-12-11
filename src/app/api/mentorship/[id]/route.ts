import { z } from "zod";
import { handler, getSession, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";

export const PATCH = handler(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const s = await getSession();
  if (!s) throw new HttpError(401, "Требуется вход");
  const { id } = await ctx.params;
  const req0 = db().mentorship.find((x) => x.id === id);
  if (!req0) throw new HttpError(404, "Запрос не найден");
  const d = z.object({ action: z.enum(["accept", "decline", "done", "feedback", "report"]), text: z.string().trim().max(600).optional() }).parse(await req.json());
  const isMentor = s.alumnusId === req0.mentorId;
  const isAuthor = req0.userId === s.id;
  if (["accept", "decline", "done"].includes(d.action) && !isMentor) throw new HttpError(403, "Только наставник может изменить статус");
  if (d.action === "feedback" && !isAuthor) throw new HttpError(403, "Отзыв оставляет автор запроса");
  if (d.action === "accept") req0.status = "accepted";
  if (d.action === "decline") req0.status = "declined";
  if (d.action === "done") req0.status = "done";
  if (d.action === "feedback") req0.feedback = d.text ?? "";
  if (d.action === "report") { if (!isMentor) throw new HttpError(403, "Нет доступа"); db().blocked.push({ by: req0.mentorId, who: req0.userId ?? req0.from }); req0.status = "declined"; }
  save();
  return Response.json(req0);
});
