import { COLUMNS, type Application, type FormData } from "./alumniForm";
import { toXlsx } from "./excel";

// The Google Sheet's Apps Script (google-apps-script/Code.gs) is the main base: it numbers the row,
// mails the admin with the Excel attached and mails applicants when their row is ticked.
// shortcut: the secret web-app URL is the only key, as with a webhook; add a shared token if it leaks.
const url = () => process.env.GOOGLE_SCRIPT_URL ?? "";
export const sheetConfigured = () => !!url();

/** Sends one application to the sheet; returns its number there. */
export async function addToSheet(form: FormData, variant: number): Promise<number> {
  const app: Application = { ...form, id: 0, createdAt: new Date().toISOString(), variant };
  const cols = COLUMNS.slice(1); // the sheet assigns the number
  const r = await fetch(url(), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      fields: Object.fromEntries(cols.map(([h, get]) => [h, String(get(app))])),
      adminEmail: process.env.ADMIN_EMAIL ?? "",
      fileName: `Заявка_${form.fio.split(/\s+/)[0].replace(/[^\p{L}\d-]/gu, "")}.xlsx`,
      xlsx: (await toXlsx([app], cols)).toString("base64"),
    }),
    signal: AbortSignal.timeout(30_000),
  });
  const j = (await r.json().catch(() => null)) as { ok?: boolean; id?: number; error?: string } | null;
  if (!j?.ok) throw new Error(`sheet: ${r.status} ${j?.error ?? "bad response"}`);
  return j.id ?? 0;
}
