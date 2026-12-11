import { NEWS } from "@/lib/seed";
import { db } from "@/lib/store";

const x = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
export function GET(req: Request) {
  const base = new URL(req.url).origin;
  const items = NEWS.filter((n) => db().cms.news[n.slug]?.status === "published").slice(0, 30)
    .map((n) => `<item><title>${x(db().cms.news[n.slug].title)}</title><link>${base}/media/${n.slug}</link><guid>${base}/media/${n.slug}</guid><pubDate>${new Date(n.date).toUTCString()}</pubDate><category>${x(n.category)}</category></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>КРСУ — Медиацентр (демо)</title><link>${base}/media</link><description>Демонстрационная лента</description>${items}</channel></rss>`, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
