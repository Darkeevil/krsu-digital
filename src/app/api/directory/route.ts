import { handler, requirePerm } from "@/lib/auth";
import { directory } from "@/lib/directory";

export const GET = handler(async (req) => {
  await requirePerm("alumni.directory");
  return Response.json(directory(Object.fromEntries(new URL(req.url).searchParams)));
});
