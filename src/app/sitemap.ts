import type { MetadataRoute } from "next";
import { PROGRAMS, NEWS, EVENTS, CLUBS, STORIES } from "@/lib/seed";
import { MAIN_NAV } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.SITE_URL || "http://localhost:3000";
  const paths = [...new Set(["/", ...MAIN_NAV.flatMap((n) => [n.href, ...(n.children ?? []).flatMap((c) => c.links.map((l) => l.href.split("#")[0]))]), "/events", "/search", "/assistant", "/site-map",
    ...PROGRAMS.map((p) => `/education/programs/${p.slug}`), ...NEWS.map((n) => `/media/${n.slug}`), ...EVENTS.map((e) => `/events/${e.slug}`), ...CLUBS.map((c) => `/alumni/clubs/${c.slug}`), ...STORIES.map((s) => `/alumni/stories/${s.slug}`)])];
  return paths.map((p) => ({ url: base + p, alternates: { languages: { ru: base + p, ky: `${base}${p}?lang=ky`, en: `${base}${p}?lang=en` } } }));
}
