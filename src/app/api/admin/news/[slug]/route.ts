import { z } from "zod";
import { handler, requirePerm, HttpError } from "@/lib/auth";
import { db, save, audit } from "@/lib/store";
import { can } from "@/lib/rbac";

const ST = ["draft", "review", "approved", "scheduled", "published", "archived"] as const;
export const POST = handler(async (req, ctx: { params: Promise<{ slug: string }> }) => {
  const s = await requirePerm("content.edit");
  const { slug } = await ctx.params;
  const item = db().cms.news[slug];
  if (!item) throw new HttpError(404, "Материал не найден");
  const d = z.object({ title: z.string().trim().min(5).max(200).optional(), status: z.enum(ST).optional(), restore: z.number().int().min(0).optional() }).parse(await req.json());
  let next = { title: d.title ?? item.title, status: d.status ?? item.status };
  if (d.restore !== undefined) { const v = item.history[d.restore]; if (!v) throw new HttpError(404, "Версия не найдена"); next = { title: v.title, status: "draft" }; }
  if ((next.status === "published" || next.status === "scheduled") && !can(s.role, "content.publish")) throw new HttpError(403, "Публикация требует права content.publish");
  Object.assign(item, next);
  item.history.unshift({ at: new Date().toISOString(), by: s.name, ...next });
  audit(s, `news.${d.restore !== undefined ? "restore" : next.status}`, slug); save();
  return Response.json(item);
});
