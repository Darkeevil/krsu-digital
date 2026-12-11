import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";
import { CLUBS } from "@/lib/seed";

export const POST = handler(async (_req, ctx: { params: Promise<{ slug: string }> }) => {
  const s = await requirePerm("alumni.directory");
  const { slug } = await ctx.params;
  if (!CLUBS.some((c) => c.slug === slug)) throw new HttpError(404, "Клуб не найден");
  if (db().clubRequests.some((r) => r.club === slug && r.userId === s.id)) throw new HttpError(409, "Запрос уже отправлен");
  db().clubRequests.push({ club: slug, userId: s.id, at: new Date().toISOString() }); save();
  return Response.json({ ok: true }, { status: 201 });
});
