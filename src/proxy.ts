import { NextResponse, type NextRequest } from "next/server";
import { disabledFor } from "@/lib/flags";

// Optimistic gate only: real authorization is enforced in pages and route handlers on the server.
export function proxy(req: NextRequest) {
  const off = disabledFor(req.nextUrl.pathname);
  if (off) return NextResponse.rewrite(new URL("/module-disabled", req.url));
  const lang = req.nextUrl.searchParams.get("lang");
  if (lang && ["ru", "ky", "en"].includes(lang)) {
    const clean = req.nextUrl.clone(); clean.searchParams.delete("lang");
    const res = NextResponse.redirect(clean);
    res.cookies.set("lang", lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
    return res;
  }
  if (req.nextUrl.pathname.startsWith("/admin") && !req.cookies.has("krsu_demo_session")) return NextResponse.redirect(new URL(`/login?next=${req.nextUrl.pathname}`, req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"] };
