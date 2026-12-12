import { handleUpdate, webhookSecret } from "@/lib/telegram";

export async function POST(req: Request) {
  if (!process.env.TELEGRAM_BOT_TOKEN || req.headers.get("x-telegram-bot-api-secret-token") !== webhookSecret()) return new Response(null, { status: 401 });
  try { await handleUpdate(await req.json()); } catch (e) { console.error("telegram:", (e as Error).message); }
  return new Response(null, { status: 200 }); // always 200, or Telegram retries the same update
}
