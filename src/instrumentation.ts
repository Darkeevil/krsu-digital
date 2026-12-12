export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { setupWebhook } = await import("./lib/telegram");
  setupWebhook().catch((e) => console.error("Telegram webhook:", e.message)); // don't block startup on Telegram
}
