import { sanitize, validate } from "@/lib/alumniForm";
import { addToSheet, sheetConfigured } from "@/lib/sheets";
import { addApplication, configured } from "@/lib/telegram";

// shortcut: in-memory per-IP limit, resets on restart and trusts Render's X-Forwarded-For; enough for one instance.
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60e3);
  hits.set(ip, [...recent, now]);
  return recent.length >= 5;
};
const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const origin = req.headers.get("origin"), host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || new URL(origin).host !== host) return fail(403, "Недопустимый источник запроса");
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return fail(429, "Слишком много заявок. Попробуйте через 10 минут.");
  const body = await req.text();
  if (body.length > 10_000) return fail(413, "Слишком большая анкета");
  let raw: Record<string, unknown>;
  try { raw = JSON.parse(body); } catch { return fail(400, "Некорректные данные"); }
  const form = sanitize(raw);
  const errors = validate(form);
  if (Object.keys(errors).length) return fail(400, Object.values(errors)[0]!);
  const sheet = sheetConfigured(), bot = configured();
  if (!sheet && !bot) return fail(503, "Приём заявок временно не настроен. Попробуйте позже.");
  const variant = Math.min(5, Math.max(1, Number(raw.variant) || 1));
  try {
    if (!sheet) return Response.json({ ok: true, id: (await addApplication(form, variant)).id });
    const id = await addToSheet(form, variant); // the Google Sheet is the main base; the bot only echoes it
    if (bot) addApplication(form, variant).catch((e) => console.error("telegram:", (e as Error).message));
    return Response.json({ ok: true, id });
  } catch (e) {
    console.error("apply:", (e as Error).message);
    return fail(502, "Не удалось отправить анкету. Попробуйте ещё раз через минуту.");
  }
}
