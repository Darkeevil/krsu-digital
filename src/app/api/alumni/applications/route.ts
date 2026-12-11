import { z } from "zod";
import { handler } from "@/lib/auth";
import { db, save } from "@/lib/store";
import { ALUMNI, UNITS } from "@/lib/seed";

export const ApplicationInput = z.object({
  name: z.string().trim().min(5, "Укажите ФИО полностью").max(120),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Телефон в формате +996 …"),
  email: z.string().trim().email("Неверный email").max(120),
  year: z.coerce.number().int().min(1995).max(2026),
  unit: z.enum(UNITS.map((u) => u.id) as [string, ...string[]]),
  program: z.string().trim().min(2).max(120),
  company: z.string().trim().min(1, "Укажите организацию").max(160),
  extra: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true, { message: "Необходимо согласие с политикой конфиденциальности" }),
  country: z.string().max(60).optional(), city: z.string().max(60).optional(), position: z.string().max(100).optional(),
  industry: z.string().max(60).optional(), skills: z.string().max(300).optional(), interests: z.string().max(300).optional(),
  mentor: z.boolean().optional(), events: z.boolean().optional(), support: z.boolean().optional(),
  visibility: z.enum(["community", "hidden"]).default("community"),
});

// Public: creates an application with status "submitted". It never grants membership.
export const POST = handler(async (req) => {
  const d = ApplicationInput.parse(await req.json());
  // Synthetic registry match: in production this calls the graduates-registry adapter (see INTEGRATION_PLAN.md).
  const hit = ALUMNI.find((a) => a.name.toLowerCase() === d.name.toLowerCase());
  const registryMatch = hit ? (hit.year === d.year ? "match" : "partial") : "none";
  const app = { id: `app-${Date.now().toString(36)}`, ...d, extra: d.extra, status: "submitted" as const, registryMatch: registryMatch as "match" | "partial" | "none", comments: [], createdAt: new Date().toISOString(), demo: true as const };
  db().applications.unshift(app); save();
  return Response.json({ id: app.id, status: app.status }, { status: 201 });
});
