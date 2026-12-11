import { search } from "@/lib/search";

export function GET(req: Request) {
  const u = new URL(req.url);
  const q = (u.searchParams.get("q") ?? "").slice(0, 100);
  return Response.json({ results: search(q, u.searchParams.get("type") ?? undefined, Math.min(Number(u.searchParams.get("limit")) || 10, 50)) });
}
