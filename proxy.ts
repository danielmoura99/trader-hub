import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/", "/login", "/cadastro"];
const AUTH_PATHS = ["/login", "/cadastro"];

export const proxy = auth(function proxy(
  req: NextRequest & { auth: { user?: { role: string } } | null }
) {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Redirect authenticated users away from auth pages
  if (session && AUTH_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/painel", req.url));
  }

  // Protect app routes — require any authenticated session
  const isAppRoute =
    !PUBLIC_PATHS.includes(pathname) &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/api");

  if (isAppRoute && !session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Protect admin routes — require ADMIN role
  if (pathname.startsWith("/admin") && session?.user?.role !== "ADMIN") {
    if (!session) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.redirect(new URL("/painel", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
