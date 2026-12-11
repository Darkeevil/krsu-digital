import { z } from "zod";
import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";

export const POST = handler(async (req) => {
  const s = await requirePerm("mentorship.respond");
  if (!s.alumnusId) throw new HttpError(400, "Профиль наставника не найден");
  db().mentorSettings[s.alumnusId] = z.object({ available: z.boolean(), capacity: z.number().int().min(0).max(10) }).parse(await req.json());
  save();
  return Response.json(db().mentorSettings[s.alumnusId]);
});
