import { readFileSync } from "node:fs";
import ExcelJS from "exceljs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EMPTY, type FormData } from "@/lib/alumniForm";
import { addToSheet } from "@/lib/sheets";

const form: FormData = { ...EMPTY, fio: "Иванов Иван", phone: "555 123 456", email: "ivan@example.com", year: "2015", faculty: "Социо-гуманитарный институт", specialty: "Юриспруденция", org: "ООО <Пример>", position: "Юрист", consent: true };

/** Runs google-apps-script/Code.gs against an in-memory sheet. */
function appsScript() {
  const grid: unknown[][] = [], mails: Record<string, unknown>[] = [], props: Record<string, string> = {};
  const range = (r: number, c: number, nr = 1, nc = 1) => {
    const self = {
      getSheet: () => sheet, getRow: () => r, getColumn: () => c, getNumRows: () => nr, getNumColumns: () => nc,
      getValue: () => grid[r - 1]?.[c - 1] ?? "",
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => grid[r - 1 + i]?.[c - 1 + j] ?? "")),
      setValue: (v: unknown) => { (grid[r - 1] ??= [])[c - 1] = v; return self; },
      setFontWeight: () => self, setBackground: () => self, insertCheckboxes: () => self,
    };
    return self;
  };
  const sheet = {
    getName: () => "Заявки", getLastRow: () => grid.length, getLastColumn: () => Math.max(0, ...grid.map((r) => r.length)),
    appendRow: (row: unknown[]) => grid.push([...row]), setFrozenRows: () => {}, getRange: range,
  };
  const g = {
    SpreadsheetApp: { getActive: () => ({ getSheetByName: () => sheet, getUrl: () => "https://sheet" }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => ({ setProperty: (k: string, v: string) => (props[k] = v), getProperty: (k: string) => props[k] ?? null }) },
    MailApp: { sendEmail: (m: Record<string, unknown>) => mails.push(m) },
    Utilities: { newBlob: (b: Buffer, type: string, name: string) => ({ b, type, name }), base64Decode: (s: string) => Buffer.from(s, "base64"), formatDate: () => "13.12.2026 12:00" },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t: string) => ({ setMimeType: () => JSON.parse(t) }) },
    ScriptApp: {}, console,
  };
  const code = readFileSync("google-apps-script/Code.gs", "utf8");
  const api = new Function(...Object.keys(g), `${code}\nreturn { doPost, onTick };`)(...Object.values(g));
  return { ...api, grid, mails, range };
}

describe("google sheet", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("site → script: row with checkboxes, admin mail with Excel, ticks mail the applicant once", async () => {
    const gs = appsScript();
    vi.stubEnv("GOOGLE_SCRIPT_URL", "https://script.test/exec");
    vi.stubEnv("ADMIN_EMAIL", "admin@example.com");
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: RequestInit) => new Response(JSON.stringify(gs.doPost({ postData: { contents: init.body } })))));

    expect(await addToSheet(form, 2)).toBe(1);
    expect(await addToSheet({ ...form, fio: "Петрова Анна", email: "anna@example.com" }, 4)).toBe(2);

    const head = gs.grid[0] as string[];
    expect(head[0]).toBe("№");
    expect(head.slice(-3)).toEqual(["Вступление", "Не найден в базе", "Письмо заявителю"]);
    expect(gs.grid[1][head.indexOf("Телефон")]).toBe("'+996 555 123 456"); // apostrophe: stored as text, not a formula
    expect(gs.grid[1][head.indexOf("Должность")]).toBe("Юрист");

    const admin = gs.mails[0] as { to: string; subject: string; htmlBody: string; attachments: { b: Buffer; name: string }[] };
    expect(admin.to).toBe("admin@example.com");
    expect(admin.subject).toBe("Новая заявка №1: Иванов Иван");
    expect(admin.htmlBody).toContain("ООО &lt;Пример&gt;");
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(admin.attachments[0].b as never);
    expect(wb.worksheets[0].getRow(2).values).toContain("Юрист");
    expect(admin.attachments[0].name).toBe("Заявка_Иванов.xlsx");

    const tick = (row: number, col: string) => { const r = gs.range(row, head.indexOf(col) + 1); r.setValue(true); gs.onTick({ range: r }); };
    tick(2, "Вступление");
    tick(2, "Вступление"); // re-tick does not resend
    tick(3, "Не найден в базе");
    const out = gs.mails.slice(2) as { to: string; subject: string; replyTo: string; htmlBody: string }[];
    expect(out.map((m) => m.to)).toEqual(["ivan@example.com", "anna@example.com"]);
    expect(out[0].subject).toMatch(/приняты/);
    expect(out[0].htmlBody).toContain("Здравствуйте, Иван!");
    expect(out[1].htmlBody).toMatch(/диплома/);
    expect(out[1].replyTo).toBe("admin@example.com");
    const status = String(gs.grid[1][head.indexOf("Письмо заявителю")]).split("\n");
    expect(status[0]).toMatch(/^Администратору \(admin@example.com\): письмо отправлено/);
    expect(status[1]).toMatch(/^Принят \(ivan@example.com\): письмо отправлено/);
    expect(status.length).toBe(2);
  });

  it("a script error becomes a failed submission", async () => {
    vi.stubEnv("GOOGLE_SCRIPT_URL", "https://script.test/exec");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "boom" }))));
    await expect(addToSheet(form, 1)).rejects.toThrow(/boom/);
  });
});
