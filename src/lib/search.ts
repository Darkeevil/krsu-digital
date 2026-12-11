import { PROGRAMS, NEWS, EVENTS, VACANCIES, RESEARCH, UNITS, FAQ, CLUBS, STORIES } from "./seed";
import { MAIN_NAV } from "./site";

export type Doc = { type: string; title: string; href: string; text: string };

// Public index only: private alumni profiles are never indexed here (directory has its own protected search).
export const INDEX: Doc[] = [
  ...MAIN_NAV.flatMap((n) => [{ type: "Страница", title: n.label, href: n.href, text: "" }, ...(n.children ?? []).flatMap((c) => c.links.map((l) => ({ type: "Страница", title: l.label, href: l.href, text: n.label })))]),
  ...PROGRAMS.map((p) => ({ type: "Программа", title: p.title, href: `/education/programs/${p.slug}`, text: `${p.code} ${p.level} ${p.school}` })),
  ...UNITS.map((u) => ({ type: "Подразделение", title: u.name, href: `/university/structure#${u.id}`, text: u.schools.join(" ") })),
  ...NEWS.map((n) => ({ type: "Новость", title: n.title, href: `/media/${n.slug}`, text: n.category })),
  ...EVENTS.map((e) => ({ type: "Мероприятие", title: e.title, href: `/events/${e.slug}`, text: e.category })),
  ...VACANCIES.filter((v) => v.status === "published").map((v) => ({ type: "Вакансия", title: v.title, href: `/alumni/careers/${v.slug}`, text: v.city })),
  ...RESEARCH.map((r) => ({ type: "Наука", title: r.title, href: `/research#${r.slug}`, text: r.area })),
  ...CLUBS.map((c) => ({ type: "Клуб", title: c.name, href: `/alumni/clubs/${c.slug}`, text: c.region })),
  ...STORIES.map((s) => ({ type: "История", title: s.title, href: `/alumni/stories/${s.slug}`, text: s.category })),
  ...FAQ.map((f, i) => ({ type: "Вопрос", title: f.q, href: f.topic === "Поступление" ? "/admissions#faq" : f.topic === "Выпускники" ? "/alumni#faq" : "/students#faq", text: f.a + " " + i })),
  { type: "Документ", title: "Устав университета", href: "/university/documents", text: "документы устав" },
  { type: "Документ", title: "Лицензии и аккредитации", href: "/university/licenses", text: "лицензия аккредитация" },
  { type: "Страница", title: "Контакты приёмной комиссии", href: "/admissions#contacts", text: "телефон горячая линия" },
  { type: "Страница", title: "Фонд целевого капитала (эндаумент)", href: "/alumni/endowment", text: "пожертвование поддержка" },
];

// Latin → Cyrillic transliteration, so "medicina" / "pravo" find Russian content. Also handles wrong keyboard layout.
const TR: Record<string, string> = { a: "а", b: "б", v: "в", g: "г", d: "д", e: "е", z: "з", i: "и", y: "ы", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", r: "р", s: "с", t: "т", u: "у", f: "ф", h: "х", c: "ц", j: "ж", w: "в", x: "кс", q: "к" };
const EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.", RU = "йцукенгшщзхъфывапролджэячсмитьбю";
export const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[ңөү]/g, (c) => ({ ң: "н", ө: "о", ү: "у" })[c]!);
const variants = (q: string) => {
  const n = norm(q);
  const layout = [...n].map((c) => { const i = EN.indexOf(c); return i >= 0 ? RU[i] : c; }).join("");
  const translit = n.replace(/sh/g, "ш").replace(/ch/g, "ч").replace(/zh/g, "ж").replace(/ya/g, "я").replace(/yu/g, "ю").replace(/[a-z]/g, (c) => TR[c] ?? c);
  return [...new Set([n, layout, translit])];
};

// Damerau-free Levenshtein, capped: tolerant to 1 typo for words ≥4 chars, 2 for ≥7.
function lev(a: string, b: string) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
  return d[b.length];
}
function termScore(term: string, words: string[], hay: string) {
  if (hay.includes(term)) return 3;
  const tol = term.length >= 7 ? 2 : term.length >= 4 ? 1 : 0;
  if (!tol) return 0;
  return words.some((w) => lev(term, w.slice(0, term.length + 1)) <= tol || lev(term, w) <= tol) ? 1 : 0;
}

export function search(q: string, type?: string, limit = 20) {
  if (!q.trim()) return [];
  const vs = variants(q.trim());
  return INDEX.filter((d) => !type || d.type === type)
    .map((d) => {
      const title = norm(d.title), hay = title + " " + norm(d.text), words = hay.split(/[^a-zа-я0-9.]+/);
      const best = Math.max(...vs.map((v) => { const terms = v.split(/\s+/).filter(Boolean); const sc = terms.map((t) => termScore(t, words, hay)); return sc.every(Boolean) ? sc.reduce((a: number, b) => a + b, 0) + (title.startsWith(terms[0]) ? 2 : 0) + (title.includes(v) ? 2 : 0) : 0; }));
      return { d, score: best };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.d);
}

export const POPULAR = ["Лечебное дело", "Приёмная комиссия", "Общежитие", "Программная инженерия", "Ассоциация выпускников", "Стипендии"];
