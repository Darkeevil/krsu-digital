import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { can, type Perm, type Role } from "./rbac";

// Demo sessions: signed cookie, no passwords. Production replaces this with university SSO (OIDC/SAML) — see INTEGRATION_PLAN.md.
export type Session = { id: string; role: Role; name: string; alumnusId?: string; employerId?: string };

export const DEMO_ACCOUNTS: (Session & { title: string; note: string })[] = [
  { id: "u-alumni", role: "verified_alumni", name: "Айгерим Демо", alumnusId: "al-21", title: "Выпускник", note: "Каталог, клубы, карта выпускника, личный кабинет" },
  { id: "u-student", role: "student", name: "Тимур Демо", title: "Студент", note: "Студенческий кабинет, поиск наставника, мероприятия" },
  { id: "u-mentor", role: "mentor", name: "Наставник Демо", alumnusId: "al-1", title: "Наставник", note: "Входящие запросы, доступность, лимит заявок" },
  { id: "u-employer", role: "employer", name: "Работодатель Демо", employerId: "em-1", title: "Работодатель", note: "Публикация вакансий на модерацию" },
  { id: "u-admin", role: "super_admin", name: "Администратор Демо", title: "Администратор", note: "CMS, заявки, верификация, роли, журнал" },
  { id: "u-alumni-mgr", role: "alumni_manager", name: "Менеджер Ассоциации", title: "Менеджер Ассоциации", note: "Только заявки и выпускники" },
  { id: "u-faculty", role: "faculty_editor", name: "Редактор института", title: "Редактор института", note: "Проверка ограничений: нет доступа к заявкам" },
];

import { secret } from "@/lib/secret";
const NAME = "krsu_demo_session";
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");

export function encode(s: Session) { const v = Buffer.from(JSON.stringify(s)).toString("base64url"); return `${v}.${sign(v)}`; }
export function decode(raw?: string): Session | null {
  if (!raw) return null;
  const [v, sig] = raw.split(".");
  if (!v || !sig) return null;
  const a = Buffer.from(sign(v)), b = Buffer.from(sig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { return JSON.parse(Buffer.from(v, "base64url").toString()); } catch { return null; }
}

export async function getSession() { return decode((await cookies()).get(NAME)?.value); }
export async function setSession(s: Session | null) {
  const c = await cookies();
  if (!s) return c.delete(NAME);
  c.set(NAME, encode(s), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
}

export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }
export async function requirePerm(perm: Perm) {
  const s = await getSession();
  if (!s) throw new HttpError(401, "Требуется вход");
  if (!can(s.role, perm)) throw new HttpError(403, "Недостаточно прав");
  return s;
}

// Route-handler wrapper: uniform JSON errors + CSRF origin check for mutations.
export function handler<T extends unknown[]>(fn: (req: Request, ...rest: T) => Promise<Response>) {
  return async (req: Request, ...rest: T) => {
    try {
      if (req.method !== "GET") {
        const origin = req.headers.get("origin");
        // Behind a proxy (Render) req.url carries the internal host; the browser-visible one is in x-forwarded-host/host.
        const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
        if (origin && new URL(origin).host !== host) throw new HttpError(403, "Недопустимый источник запроса");
        if (!rateLimit(req)) throw new HttpError(429, "Слишком много запросов. Повторите позже.");
      }
      return await fn(req, ...rest);
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      if (e && typeof e === "object" && "issues" in e) return Response.json({ error: "Проверьте поля формы", issues: (e as { issues: unknown }).issues }, { status: 400 });
      console.error(e);
      return Response.json({ error: "Внутренняя ошибка" }, { status: 500 });
    }
  };
}

// shortcut: in-memory per-IP limiter, resets on restart; production uses Redis/gateway limits.
const hits = new Map<string, number[]>();
function rateLimit(req: Request, max = 30, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(ip, arr);
  return arr.length <= max;
}
