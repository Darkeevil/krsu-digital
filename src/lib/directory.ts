import "server-only";
import { ALUMNI, MENTORS } from "./seed";
import { db } from "./store";
import { norm } from "./search";

export type DirFilter = { q?: string; year?: string; unit?: string; country?: string; industry?: string; mentor?: string; skill?: string; page?: string };
export const PAGE = 12;

// Projection for the protected directory: contact fields are never returned; company/city honour per-field privacy.
export function directory(f: DirFilter) {
  const priv = db().privacy;
  const q = norm(f.q ?? "");
  const rows = ALUMNI.filter((a) => priv[a.id]?.visible !== false)
    .filter((a) => !q || norm(`${a.name} ${a.program} ${a.role} ${(priv[a.id] ?? a.privacy).company ? a.company : ""} ${a.skills.join(" ")} ${a.interests.join(" ")}`).includes(q))
    .filter((a) => !f.year || String(a.year) === f.year)
    .filter((a) => !f.unit || a.unit === f.unit)
    .filter((a) => !f.country || a.country === f.country)
    .filter((a) => !f.industry || a.industry === f.industry)
    .filter((a) => !f.skill || a.skills.includes(f.skill))
    .filter((a) => f.mentor !== "1" || MENTORS.some((m) => m.alumnusId === a.id));
  const page = Math.max(1, Number(f.page) || 1);
  const items = rows.slice((page - 1) * PAGE, page * PAGE).map(({ email: _e, phone: _p, company, city, privacy, ...a }) => {
    const p = priv[a.id] ?? privacy;
    // Raw company/city never leave the server: only the owner-approved "shown" values do.
    return { ...a, shownCompany: p.company ? company : null, shownCity: p.city ? city : null };
  });
  return { total: rows.length, page, pages: Math.max(1, Math.ceil(rows.length / PAGE)), items };
}
