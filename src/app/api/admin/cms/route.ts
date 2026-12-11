import { z } from "zod";
import { handler, requirePerm } from "@/lib/auth";
import { db, save, audit, HOME_BLOCKS } from "@/lib/store";

export const POST = handler(async (req) => {
  const s = await requirePerm("content.edit");
  const d = z.object({
    stats: z.array(z.object({ value: z.number().int().min(0).max(10_000_000), label: z.string().trim().min(1).max(40) })).length(4).optional(),
    statsUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    homeOrder: z.array(z.enum(HOME_BLOCKS as [string, ...string[]])).optional(),
    hidden: z.array(z.string()).optional(),
  }).parse(await req.json());
  const cms = db().cms;
  if (d.homeOrder && (d.homeOrder.length !== HOME_BLOCKS.length || new Set(d.homeOrder).size !== HOME_BLOCKS.length)) return Response.json({ error: "Порядок должен содержать все блоки" }, { status: 400 });
  Object.assign(cms, Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined)));
  audit(s, "cms.update", Object.keys(d).join(",")); save();
  return Response.json(cms);
});
