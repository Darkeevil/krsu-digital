import { z } from "zod";
import { db, save } from "@/lib/store";
import { handler } from "@/lib/auth";

const EVENTS = ["program_search", "program_view", "apply_click", "news_view", "event_register", "alumni_application", "verification", "club_join", "mentorship_request", "vacancy_view", "vacancy_apply", "contact_request"] as const;
// Aggregated counters only: no user id, IP or free text is stored.
export const POST = handler(async (req) => {
  const { event } = z.object({ event: z.enum(EVENTS) }).parse(JSON.parse(await req.text()));
  const a = db().analytics; a[event] = (a[event] ?? 0) + 1; save();
  return Response.json({ ok: true });
});
