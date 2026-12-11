import { z } from "zod";
import { handler, getSession, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";

export const POST = handler(async (req) => {
  const s = await getSession();
  if (!s?.alumnusId) throw new HttpError(401, "Требуется вход выпускника");
  db().privacy[s.alumnusId] = z.object({ visible: z.boolean(), email: z.boolean(), phone: z.boolean(), company: z.boolean(), city: z.boolean() }).parse(await req.json());
  save();
  return Response.json(db().privacy[s.alumnusId]);
});
