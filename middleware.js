import { NextResponse } from "next/server";

// Kept in sync with COOKIE_NAME in lib/auth.js. Inlined (not imported) because
// middleware runs on the Edge runtime and must not pull in Node-only modules.
const COOKIE_NAME = "medvoice_session";

// Pages anyone can reach without logging in.
const PUBLIC_PATHS = ["/login", "/demo"];

// This middleware is a lightweight UX gate: if there's no session cookie it
// bounces browser navigation to /login. It does NOT verify the signature here
// (middleware runs on the Edge runtime, which lacks Node's crypto). Real
// enforcement happens in every API route + server component via
// getCurrentUser(), so an unauthenticated request can never read hospital data.
export function middleware(req) {
  const { pathname } = req.nextUrl;

  const isPublic =
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isPublic) return NextResponse.next();

  const hasSession = req.cookies.get(COOKIE_NAME)?.value;
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
