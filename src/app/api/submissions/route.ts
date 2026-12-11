import { z } from "zod";
import { handler } from "@/lib/auth";
import { db, save } from "@/lib/store";

// Demo forms (story, contact, admissions consultation). Stored locally for moderation; nothing is e-mailed or sent to KRSU.
const S = z.object({ kind: z.enum(["story", "contact", "consultation"]), data: z.record(z.string(), z.string().max(4000)).refine((d) => Object.keys(d).length <= 12), consent: z.literal(true, { message: "Необходимо согласие на обработку данных" }) });
export const POST = handler(async (req) => {
  const { kind, data } = S.parse(await req.json());
  if (!data.name?.trim() || !data.email?.includes("@")) return Response.json({ error: "Укажите имя и корректный email" }, { status: 400 });
  db().submissions.unshift({ kind, data, at: new Date().toISOString() }); save();
  return Response.json({ ok: true }, { status: 201 });
});
