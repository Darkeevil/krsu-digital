import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";
import { EVENTS } from "@/lib/seed";

type Ctx = { params: Promise<{ slug: string }> };
const ev = async (ctx: Ctx) => { const { slug } = await ctx.params; const e = EVENTS.find((x) => x.slug === slug); if (!e) throw new HttpError(404, "Мероприятие не найдено"); return e; };

export const POST = handler(async (_req, ctx: Ctx) => {
  const s = await requirePerm("event.register");
  const e = await ev(ctx);
  const list = (db().registrations[e.slug] ??= []);
  if (list.some((r) => r.userId === s.id)) throw new HttpError(409, "Вы уже зарегистрированы");
  const taken = list.filter((r) => r.status === "registered").length;
  const status = taken < e.capacity ? "registered" : "waitlist";
  list.push({ userId: s.id, status, at: new Date().toISOString() }); save();
  return Response.json({ status });
});

// Cancel: frees a seat and promotes the first person on the waitlist.
export const DELETE = handler(async (_req, ctx: Ctx) => {
  const s = await requirePerm("event.register");
  const e = await ev(ctx);
  const list = db().registrations[e.slug] ?? [];
  const i = list.findIndex((r) => r.userId === s.id);
  if (i < 0) throw new HttpError(404, "Регистрация не найдена");
  const [removed] = list.splice(i, 1);
  if (removed.status === "registered") { const w = list.find((r) => r.status === "waitlist"); if (w) w.status = "registered"; }
  save();
  return Response.json({ ok: true });
});
