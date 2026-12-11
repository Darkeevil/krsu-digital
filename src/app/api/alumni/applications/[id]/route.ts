import { z } from "zod";
import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save, audit } from "@/lib/store";

const NEXT = { review: "review", clarify: "clarify", approve: "approved", reject: "rejected" } as const;
export const PATCH = handler(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const s = await requirePerm("alumni.applications");
  const { id } = await ctx.params;
  const { action, comment } = z.object({ action: z.enum(["review", "clarify", "approve", "reject", "comment"]), comment: z.string().trim().max(1000).optional() }).parse(await req.json());
  const app = db().applications.find((a) => a.id === id);
  if (!app) throw new HttpError(404, "Заявка не найдена");
  if ((action === "clarify" || action === "reject") && !comment) throw new HttpError(400, "Добавьте комментарий для заявителя");
  if (action !== "comment") app.status = NEXT[action];
  if (comment) app.comments.push({ by: s.name, text: comment, at: new Date().toISOString() });
  audit(s, `application.${action}`, id); save();
  return Response.json(app);
});
