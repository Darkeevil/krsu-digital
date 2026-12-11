import { z } from "zod";
import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save, audit } from "@/lib/store";

export const PATCH = handler(async (req, ctx: { params: Promise<{ slug: string }> }) => {
  const s = await requirePerm("vacancy.moderate");
  const { slug } = await ctx.params;
  const v = db().vacancies.find((x) => x.slug === slug);
  if (!v) throw new HttpError(404, "Вакансия не найдена");
  v.status = z.object({ status: z.enum(["published", "rejected", "moderation"]) }).parse(await req.json()).status;
  audit(s, `vacancy.${v.status}`, slug); save();
  return Response.json(v);
});
