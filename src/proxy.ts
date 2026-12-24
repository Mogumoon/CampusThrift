import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";

const PROTECTED_PREFIXES = [
  "/produk/baru",
  "/wishlist",
  "/tawaran",
  "/dashboard",
  "/notifikasi",
  "/admin",
  "/akun",
];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !hasSession) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/produk/baru",
    "/wishlist/:path*",
    "/tawaran/:path*",
    "/dashboard/:path*",
    "/notifikasi/:path*",
    "/admin/:path*",
    "/akun/:path*",
    "/login",
    "/register",
  ],
};
