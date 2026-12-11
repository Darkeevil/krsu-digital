import { handler, requirePerm } from "@/lib/auth";
import { resetDemo, audit, save } from "@/lib/store";
export const POST = handler(async () => {
  const s = await requirePerm("demo.reset");
  resetDemo(); audit(s, "demo.reset", "all"); save();
  return Response.json({ ok: true });
});
