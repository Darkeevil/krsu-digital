import { answer } from "@/lib/assistant";
export function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 300);
  return Response.json(q.trim() ? answer(q) : { found: false, text: "Задайте вопрос.", sources: [] });
}
