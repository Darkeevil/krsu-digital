import { EVENTS } from "@/lib/seed";

const stamp = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const e = EVENTS.find((x) => x.slug === slug);
  if (!e) return new Response("Not found", { status: 404 });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KRSU Demo//Events//RU", "BEGIN:VEVENT", `UID:${e.slug}@krsu-demo`, `DTSTAMP:${stamp(new Date().toISOString())}`, `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(e.end)}`, `SUMMARY:${esc(e.title)} (демо)`, `LOCATION:${esc(e.place)}`, `DESCRIPTION:${esc(e.description)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return new Response(ics, { headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": `attachment; filename="${e.slug}.ics"` } });
}
