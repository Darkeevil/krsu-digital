import "server-only";
import fs from "node:fs";
import path from "node:path";
import { OFFICIAL_STATS, type Stat } from "./site";
import { SEED_APPLICATIONS, SEED_MENTORSHIP, VACANCIES, NEWS, type Application, type Vacancy } from "./seed";

// shortcut: JSON-file store for the demo (single Node process). Production: PostgreSQL via db/migrations — see ARCHITECTURE.md.
export type Reg = { userId: string; status: "registered" | "waitlist"; at: string };
export type Workflow = "draft" | "review" | "approved" | "scheduled" | "published" | "archived";
export type Version = { at: string; by: string; title: string; status: Workflow };
export type State = {
  applications: Application[];
  mentorship: ((typeof SEED_MENTORSHIP)[number] & { userId?: string })[];
  vacancies: Vacancy[];
  registrations: Record<string, Reg[]>;
  connections: { id: string; from: string; to: string; message: string; status: "pending" | "accepted" | "declined"; at: string }[];
  clubRequests: { club: string; userId: string; at: string }[];
  submissions: { kind: "story" | "contact" | "consultation"; data: Record<string, string>; at: string }[];
  privacy: Record<string, { visible: boolean; email: boolean; phone: boolean; company: boolean; city: boolean }>;
  mentorSettings: Record<string, { available: boolean; capacity: number }>;
  blocked: { by: string; who: string }[];
  cms: { stats: Stat[]; statsUpdated: string; homeOrder: string[]; hidden: string[]; news: Record<string, { title: string; status: Workflow; history: Version[] }> };
  audit: { at: string; actor: string; role: string; action: string; target: string }[];
  analytics: Record<string, number>;
};

export const HOME_BLOCKS = ["quick", "programs", "institutes", "news", "events", "research", "international", "alumni", "careers", "partners", "campus"];

function seed(): State {
  return {
    applications: structuredClone(SEED_APPLICATIONS),
    mentorship: structuredClone(SEED_MENTORSHIP),
    vacancies: structuredClone(VACANCIES),
    registrations: {},
    connections: [],
    clubRequests: [],
    submissions: [],
    privacy: {},
    mentorSettings: {},
    blocked: [],
    cms: {
      stats: structuredClone(OFFICIAL_STATS),
      statsUpdated: "2026-12-11",
      homeOrder: [...HOME_BLOCKS],
      hidden: [],
      news: Object.fromEntries(NEWS.map((n) => [n.slug, { title: n.title, status: "published" as Workflow, history: [{ at: n.date, by: n.author, title: n.title, status: "published" as Workflow }] }])),
    },
    audit: [],
    analytics: {},
  };
}

const FILE = process.env.DEMO_STATE_PATH || path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "demo-state.json");
let cache: State | null = null;

export function db(): State {
  if (cache) return cache;
  try { cache = { ...seed(), ...JSON.parse(fs.readFileSync(FILE, "utf8")) } as State; }
  catch { cache = seed(); }
  return cache;
}

export function save() {
  if (!cache) return;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE + ".tmp", JSON.stringify(cache));
  fs.renameSync(FILE + ".tmp", FILE); // atomic replace: a crash mid-write never corrupts state
}

export function resetDemo() { cache = seed(); save(); }

export function audit(actor: { id: string; role: string }, action: string, target: string) {
  db().audit.unshift({ at: new Date().toISOString(), actor: actor.id, role: actor.role, action, target });
  db().audit.length = Math.min(db().audit.length, 500);
}
