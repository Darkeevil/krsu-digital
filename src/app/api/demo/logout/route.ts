import { handler, setSession } from "@/lib/auth";
export const POST = handler(async () => { await setSession(null); return Response.json({ ok: true }); });
