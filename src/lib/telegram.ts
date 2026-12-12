import { createHash } from "node:crypto";
import { COLUMNS, type Application, type FormData } from "./alumniForm";
import { toXlsx } from "./excel";

// The bot is the whole backend: applications go to the admin chat, and the full base lives there too,
// as a JSON file in the pinned message (Render's free disk is wiped on every restart).
const BASE_NAME = "alumni-base.json";
const cfg = () => ({ token: process.env.TELEGRAM_BOT_TOKEN ?? "", chatId: process.env.TELEGRAM_CHAT_ID ?? "" });
export const configured = () => !!(cfg().token && cfg().chatId);
export const webhookSecret = () => createHash("sha256").update(cfg().token).digest("hex").slice(0, 32);

async function call<T = any>(method: string, body: object | globalThis.FormData): Promise<T> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const isForm = body instanceof FormData;
  const r = await fetch(`https://api.telegram.org/bot${cfg().token}/${method}`, {
    method: "POST", body: isForm ? body : JSON.stringify(body), headers: isForm ? undefined : { "Content-Type": "application/json" },
  });
  const j = await r.json();
  if (!j.ok) throw new Error(`Telegram ${method}: ${j.description}`);
  return j.result;
}

function sendFile(chatId: string, name: string, data: Buffer | string, caption: string, silent = false) {
  const fd = new FormData();
  fd.append("chat_id", chatId);
  fd.append("caption", caption);
  if (silent) fd.append("disable_notification", "true");
  fd.append("document", new Blob([new Uint8Array(Buffer.from(data))]), name);
  return call<{ message_id: number }>("sendDocument", fd);
}

async function loadBase(): Promise<{ apps: Application[]; msgId?: number }> {
  const pinned = (await call("getChat", { chat_id: cfg().chatId })).pinned_message;
  if (pinned?.document?.file_name !== BASE_NAME) return { apps: [] };
  const file = await call("getFile", { file_id: pinned.document.file_id });
  const r = await fetch(`https://api.telegram.org/file/bot${cfg().token}/${file.file_path}`);
  if (!r.ok) throw new Error(`Telegram file download: ${r.status}`);
  return { apps: await r.json(), msgId: pinned.message_id };
}

async function saveBase(apps: Application[], msgId?: number) {
  const caption = `🗄 База заявок: ${apps.length}. Служебный файл бота — не удаляйте и не открепляйте.`;
  if (msgId) {
    const fd = new FormData();
    fd.append("chat_id", cfg().chatId);
    fd.append("message_id", String(msgId));
    fd.append("media", JSON.stringify({ type: "document", media: "attach://base", caption }));
    fd.append("base", new Blob([JSON.stringify(apps)]), BASE_NAME);
    try { return void (await call("editMessageMedia", fd)); } catch { /* message gone or not editable: pin a fresh copy */ }
  }
  const m = await sendFile(cfg().chatId, BASE_NAME, JSON.stringify(apps), caption, true);
  await call("pinChatMessage", { chat_id: cfg().chatId, message_id: m.message_id, disable_notification: true });
}

// shortcut: serialises writes inside one process only; fine for one Render instance, use a real DB if scaled out.
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

const esc = (s: string | number) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const fileName = (a: Application) => `Заявка_${a.id}_${a.fio.split(/\s+/)[0].replace(/[^\p{L}\d-]/gu, "")}.xlsx`;

/** Saves the application to the base first (no data loss if the notice fails), then notifies the admin. */
export async function addApplication(form: FormData, variant: number): Promise<Application> {
  const app = await locked(async () => {
    const { apps, msgId } = await loadBase();
    const a: Application = { ...form, id: apps.reduce((m, x) => Math.max(m, x.id), 0) + 1, createdAt: new Date().toISOString(), variant };
    await saveBase([...apps, a], msgId);
    return a;
  });
  const text = `🎓 <b>Новая заявка №${app.id}</b>\n\n` + COLUMNS.slice(1).map(([h, get]) => `<b>${esc(h)}:</b> ${esc(get(app)) || "—"}`).join("\n");
  await call("sendMessage", { chat_id: cfg().chatId, text, parse_mode: "HTML" });
  await sendFile(cfg().chatId, fileName(app), await toXlsx([app]), `Excel по заявке №${app.id}. Все заявки: /excel`);
  return app;
}

type Update = { message?: { chat: { id: number }; text?: string } };

export async function handleUpdate(u: Update) {
  const chat = u.message?.chat.id, cmd = u.message?.text?.split(/[\s@]/)[0];
  if (!chat || !cmd) return;
  const admin = String(chat) === cfg().chatId;
  if (cmd === "/start") {
    await call("sendMessage", { chat_id: chat, text: admin
      ? "Бот Ассоциации выпускников КРСУ подключён. Новые заявки будут приходить сюда.\n\n/excel — Excel-файл со всеми заявками."
      : `ID этого чата: ${chat}\nЧтобы получать заявки, впишите его в Render → Environment → TELEGRAM_CHAT_ID.` });
  } else if (admin && (cmd === "/excel" || cmd === "/baza")) {
    const { apps } = await locked(loadBase);
    if (!apps.length) return void (await call("sendMessage", { chat_id: chat, text: "Заявок пока нет." }));
    const date = new Date().toLocaleDateString("ru-RU", { timeZone: "Asia/Bishkek" });
    await sendFile(String(chat), `Заявки_выпускников_${date}.xlsx`, await toXlsx(apps), `Все заявки: ${apps.length}`);
  }
}

/** Points the bot's webhook at this site. Called once on server start. */
export async function setupWebhook() {
  const site = process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL;
  if (!cfg().token || !site) return;
  await call("setWebhook", { url: `${site}/api/telegram`, secret_token: webhookSecret(), allowed_updates: ["message"] });
  await call("setMyCommands", { commands: [{ command: "excel", description: "Excel со всеми заявками" }] });
}
