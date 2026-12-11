import { z } from "zod";
import { handler, requirePerm } from "@/lib/auth";
import { db, save } from "@/lib/store";

// Employers and verified alumni submit; everything lands in moderation, never straight to publication.
export const POST = handler(async (req) => {
  const s = await requirePerm("vacancy.submit");
  const d = z.object({
    title: z.string().trim().min(3).max(120), city: z.string().trim().min(2).max(60),
    format: z.enum(["Офис", "Удалённо", "Гибрид"]), type: z.enum(["Полная занятость", "Стажировка", "Практика", "Частичная"]),
    salary: z.string().trim().max(60).optional(), requirements: z.string().trim().min(3).max(1000), description: z.string().trim().min(20, "Описание от 20 символов").max(4000),
    deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), apply: z.string().trim().min(3).max(200),
  }).parse(await req.json());
  const v = { slug: `vac-${Date.now().toString(36)}`, ...d, salary: d.salary || null, requirements: d.requirements.split("\n").filter(Boolean), employer: s.employerId ?? "em-1", deadline: new Date(d.deadline).toISOString(), status: "moderation" as const, createdBy: s.id, postedBy: (s.role === "employer" ? "employer" : "alumni") as "employer" | "alumni", demo: true as const };
  db().vacancies.unshift(v); save();
  return Response.json({ slug: v.slug, status: v.status }, { status: 201 });
});
