import ExcelJS from "exceljs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY, type FormData } from "@/lib/alumniForm";
import { addApplication, handleUpdate } from "@/lib/telegram";

// In-memory fake of the Telegram Bot API calls the bot uses.
const CHAT = "777";
let files: Record<string, Buffer>, msgs: { id: number; doc?: { file_id: string; file_name: string }; text?: string }[], pinned: number | undefined;

async function fakeFetch(url: string, init?: RequestInit) {
  const ok = (result: unknown) => Response.json({ ok: true, result });
  if (url.includes("/file/bot")) return new Response(new Uint8Array(files[url.split("/").pop()!]));
  const method = url.split("/").pop()!;
  const body = init?.body;
  const get = async (k: string) => (body instanceof FormData ? body.get(k) : JSON.parse(String(body))[k]);
  const store = async (blob: File) => { const id = `f${Object.keys(files).length}`; files[id] = Buffer.from(await blob.arrayBuffer()); return { file_id: id, file_name: blob.name }; };
  switch (method) {
    case "getChat": return ok({ pinned_message: msgs.find((m) => m.id === pinned) && { message_id: pinned, document: msgs.find((m) => m.id === pinned)!.doc } });
    case "getFile": return ok({ file_path: await get("file_id") });
    case "sendDocument": { const doc = await store((body as globalThis.FormData).get("document") as File); msgs.push({ id: msgs.length + 1, doc }); return ok({ message_id: msgs.length }); }
    case "editMessageMedia": { const m = msgs.find((x) => x.id === Number(body instanceof FormData && body.get("message_id")))!; m.doc = await store((body as globalThis.FormData).get("base") as File); return ok(true); }
    case "pinChatMessage": pinned = await get("message_id"); return ok(true);
    case "sendMessage": msgs.push({ id: msgs.length + 1, text: await get("text") }); return ok({ message_id: msgs.length });
  }
  throw new Error("unexpected " + method);
}

const form: FormData = { ...EMPTY, fio: "Иванов Иван", phone: "555 123 456", email: "ivan@example.com", year: "2015", faculty: "Социо-гуманитарный институт", specialty: "Юриспруденция", org: "ООО <Пример>", position: "Юрист", consent: true };
const rowsOf = async (buf: Buffer) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf as never); return (wb.worksheets[0].getSheetValues().filter(Boolean) as unknown[][]).map((r) => r.slice(1)); };

describe("telegram bot backend", () => {
  beforeEach(() => {
    files = {}; msgs = []; pinned = undefined;
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "test-token"); vi.stubEnv("TELEGRAM_CHAT_ID", CHAT);
    vi.stubGlobal("fetch", vi.fn(fakeFetch));
  });

  it("stores applications in the pinned base, notifies with a per-person Excel, /excel returns all", async () => {
    await addApplication(form, 1);
    await Promise.all([addApplication({ ...form, fio: "Петрова Анна", country: "KZ" }, 3), addApplication({ ...form, fio: "Сидоров Пётр" }, 5)]);

    const base = JSON.parse(files[msgs.find((m) => m.id === pinned)!.doc!.file_id].toString());
    expect(base.map((a: { id: number }) => a.id)).toEqual([1, 2, 3]); // concurrent submissions are not lost
    expect(msgs.filter((m) => m.text?.startsWith("🎓")).length).toBe(3);
    expect(msgs.find((m) => m.text?.includes("№1"))!.text).toContain("ООО &lt;Пример&gt;"); // HTML escaped

    const person = msgs.find((m) => m.doc?.file_name.startsWith("Заявка_1_"))!;
    const rows = await rowsOf(files[person.doc!.file_id]);
    expect(rows[0]).toContain("Должность");
    expect(rows[1]).toContain("Иванов Иван");
    expect(rows[1]).toContain("+996 555 123 456");

    await handleUpdate({ message: { chat: { id: Number(CHAT) }, text: "/excel" } });
    const all = msgs.at(-1)!;
    expect(all.doc!.file_name).toMatch(/^Заявки_выпускников_/);
    const allRows = await rowsOf(files[all.doc!.file_id]);
    expect(allRows.length).toBe(4);
    expect(allRows.map((r) => r[2])).toEqual(["ФИО", "Иванов Иван", "Петрова Анна", "Сидоров Пётр"]);
  });

  it("ignores /excel from strangers and tells them their chat id on /start", async () => {
    await handleUpdate({ message: { chat: { id: 1 }, text: "/excel" } });
    expect(msgs.length).toBe(0);
    await handleUpdate({ message: { chat: { id: 1 }, text: "/start" } });
    expect(msgs[0].text).toContain("ID этого чата: 1");
  });
});
