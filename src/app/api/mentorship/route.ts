import { z } from "zod";
import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save } from "@/lib/store";
import { MENTORS } from "@/lib/seed";

export const POST = handler(async (req) => {
  const s = await requirePerm("mentorship.request");
  const d = z.object({ mentorId: z.string(), goal: z.string().trim().min(10, "Опишите цель (от 10 символов)").max(600), format: z.enum(["Онлайн-встреча", "Переписка", "Офлайн в Бишкеке"]), quick: z.boolean().optional() }).parse(await req.json());
  const m = MENTORS.find((x) => x.alumnusId === d.mentorId);
  if (!m) throw new HttpError(404, "Наставник не найден");
  const st = db().mentorSettings[d.mentorId] ?? { available: m.available, capacity: m.capacity };
  if (!st.available) throw new HttpError(409, "Наставник сейчас не принимает заявки");
  if (db().blocked.some((b) => b.by === d.mentorId && b.who === s.id)) throw new HttpError(403, "Наставник ограничил контакты");
  const open = db().mentorship.filter((r) => r.mentorId === d.mentorId && r.status === "pending").length;
  if (open >= st.capacity) throw new HttpError(409, "У наставника исчерпан лимит заявок");
  const r = { id: `mr-${Date.now().toString(36)}`, mentorId: d.mentorId, from: s.name, goal: (d.quick ? "[Спроси выпускника] " : "") + d.goal, format: d.format, status: "pending" as const, feedback: "", createdAt: new Date().toISOString(), demo: true as const, userId: s.id };
  db().mentorship.unshift(r); save();
  return Response.json(r, { status: 201 });
});
