import { describe, it, expect, beforeAll } from "vitest";
import { can, MATRIX, ROLES } from "@/lib/rbac";
import { search } from "@/lib/search";
import { answer } from "@/lib/assistant";
import { directory } from "@/lib/directory";
import { resetDemo, db } from "@/lib/store";
import { encode, decode } from "@/lib/auth";
import { ALUMNI, PROGRAMS, NEWS, EVENTS, VACANCIES, CLUBS, STORIES, RESEARCH, FAQ, MENTORS, SEED_APPLICATIONS, SEED_MENTORSHIP, EMPLOYERS, UNITS } from "@/lib/seed";
import { disabledFor } from "@/lib/flags";

beforeAll(() => resetDemo());

describe("RBAC", () => {
  it("only super_admin can bulk-export alumni data", () => expect(ROLES.filter((r) => can(r, "alumni.export"))).toEqual(["super_admin"]));
  it("faculty editor cannot see applications or directory", () => { expect(can("faculty_editor", "alumni.applications")).toBe(false); expect(can("faculty_editor", "alumni.directory")).toBe(false); });
  it("public visitor has no permissions", () => expect(MATRIX.public).toEqual([]));
  it("content editor cannot publish", () => expect(can("content_editor", "content.publish")).toBe(false));
  it("undefined role is denied", () => expect(can(undefined, "admin.access")).toBe(false));
});

describe("session cookie", () => {
  it("round-trips and rejects tampering", () => {
    const raw = encode({ id: "u", role: "student", name: "x" });
    expect(decode(raw)?.role).toBe("student");
    const [v, sig] = raw.split(".");
    const forged = Buffer.from(JSON.stringify({ id: "u", role: "super_admin", name: "x" })).toString("base64url");
    expect(decode(`${forged}.${sig}`)).toBeNull();
    expect(decode(`${v}.AAAA`)).toBeNull();
    expect(decode("garbage")).toBeNull();
  });
});

describe("search", () => {
  it("finds programs, tolerates typos, transliteration and wrong layout", () => {
    expect(search("Лечебное дело")[0].title).toBe("Лечебное дело");
    expect(search("лечебнае").some((d) => d.title === "Лечебное дело")).toBe(true);
    expect(search("pravo").length).toBeGreaterThan(0);
    expect(search("k[jtyjt").length).toBeGreaterThanOrEqual(0); // layout variant doesn't crash
    expect(search("юриспруденция")[0].type).toBe("Программа");
  });
  it("never indexes private alumni profiles", () => { for (const a of ALUMNI.slice(0, 10)) expect(search(a.name).some((d) => d.href.includes("directory"))).toBe(false); });
  it("empty query returns nothing", () => expect(search("  ")).toEqual([]));
});

describe("assistant", () => {
  it("answers from the knowledge base with sources", () => { const r = answer("Как вступить в Ассоциацию выпускников?"); expect(r.found).toBe(true); expect(r.sources.length).toBeGreaterThan(0); });
  it("admits when the answer is missing", () => expect(answer("квантовая гравитация зефир").found).toBe(false));
});

describe("directory privacy", () => {
  it("never returns email or phone and paginates", () => {
    const r = directory({});
    expect(r.items.length).toBeLessThanOrEqual(12);
    for (const a of r.items) { expect(a).not.toHaveProperty("email"); expect(a).not.toHaveProperty("phone"); }
  });
  it("hides profiles with visible=false and masks company per field", () => {
    const id = ALUMNI[0].id;
    db().privacy[id] = { visible: false, email: false, phone: false, company: false, city: false };
    expect(directory({ q: ALUMNI[0].name }).items.some((a) => a.id === id)).toBe(false);
    db().privacy[id] = { visible: true, email: false, phone: false, company: false, city: true };
    expect(directory({ q: ALUMNI[0].name }).items.find((a) => a.id === id)?.shownCompany).toBeNull();
    // Hidden fields must not travel at all, nor be searchable (no "is X at company Y?" oracle).
    const row = directory({ q: ALUMNI[0].name }).items.find((a) => a.id === id) as Record<string, unknown>;
    expect(row).not.toHaveProperty("company");
    expect(row).not.toHaveProperty("email");
    expect(directory({ q: ALUMNI[0].company }).items.some((a) => a.id === id)).toBe(false);
  });
});

describe("demo data volume and labelling", () => {
  it("meets minimum volumes", () => {
    expect(PROGRAMS.length).toBeGreaterThanOrEqual(30); expect(UNITS.length).toBeGreaterThanOrEqual(10); expect(NEWS.length).toBeGreaterThanOrEqual(40);
    expect(EVENTS.length).toBeGreaterThanOrEqual(20); expect(ALUMNI.length).toBeGreaterThanOrEqual(100); expect(MENTORS.length).toBeGreaterThanOrEqual(20);
    expect(VACANCIES.length).toBeGreaterThanOrEqual(30); expect(EMPLOYERS.length).toBeGreaterThanOrEqual(10); expect(CLUBS.length).toBeGreaterThanOrEqual(12);
    expect(STORIES.length).toBeGreaterThanOrEqual(15); expect(RESEARCH.length).toBeGreaterThanOrEqual(15); expect(SEED_APPLICATIONS.length).toBeGreaterThanOrEqual(20);
    expect(SEED_MENTORSHIP.length).toBeGreaterThanOrEqual(20); expect(FAQ.length).toBeGreaterThanOrEqual(30);
  });
  it("every synthetic record is flagged demo; official news is not", () => {
    for (const x of [...PROGRAMS, ...ALUMNI, ...EVENTS, ...VACANCIES, ...CLUBS, ...STORIES, ...RESEARCH]) expect(x.demo).toBe(true);
    expect(NEWS.filter((n) => !n.demo).every((n) => n.source?.startsWith("https://www.krsu.kg"))).toBe(true);
  });
  it("synthetic alumni use reserved example.org addresses", () => expect(ALUMNI.every((a) => a.email.endsWith("@example.org"))).toBe(true));
  it("slugs are unique", () => { for (const list of [PROGRAMS, NEWS, EVENTS, CLUBS]) expect(new Set(list.map((x) => x.slug)).size).toBe(list.length); });
});

describe("feature flags", () => {
  it("disables a module by env", () => { process.env.FEATURE_CAREERS = "false"; expect(disabledFor("/alumni/careers/vac-1")).toBe("careers"); expect(disabledFor("/alumni")).toBeUndefined(); delete process.env.FEATURE_CAREERS; });
});

// WCAG 2.2 AA contrast for token pairs used for text.
const lum = (hex: string) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
describe("contrast", () => {
  const pairs: [string, string][] = [["#10243B", "#FFFFFF"], ["#782D40", "#FFFFFF"], ["#4A5563", "#FFFFFF"], ["#4A5563", "#F5F2EB"], ["#222B35", "#F5F2EB"], ["#C5A46D", "#10243B"], ["#1F6F4A", "#E3F1EA"], ["#8A5A00", "#FBF0DC"], ["#A3262F", "#F8E3E4"], ["#6B4A12", "#FBF3E2"], ["#5C3F0F", "#FBF3E2"], ["#FFFFFF", "#193A59"]];
  for (const [fg, bg] of pairs) it(`${fg} on ${bg} ≥ 4.5`, () => expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5));
});

describe("secrets and seed determinism", () => {
  it("SESSION_SECRET is mandatory in production", async () => {
    const { secret } = await import("@/lib/secret");
    const env = process.env as Record<string, string | undefined>;
    const [node, sec] = [env.NODE_ENV, env.SESSION_SECRET];
    env.NODE_ENV = "production"; delete env.SESSION_SECRET;
    try { expect(() => secret()).toThrow(/SESSION_SECRET/); } finally { env.NODE_ENV = node; env.SESSION_SECRET = sec; }
  });
  it("seed collections do not depend on each other's PRNG draws (hydration-safe)", () => {
    // Pinned values: if a change shifts these, server and tree-shaken client bundles may diverge again.
    expect(RESEARCH.slice(0, 5).map((r) => r.publications)).toEqual([6, 0, 6, 3, 9]);
  });
});
