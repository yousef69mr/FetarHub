import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((req) => {
  const isLoggedin = !!req.auth;
  const { nextUrl } = req;

  const protectedPaths = ["/dashboard", "/orders"];
  const isProtectedPath = protectedPaths.some(path => nextUrl.pathname.startsWith(path));

  // If path is protected and not logged in, redirect to login
  if (isProtectedPath && !isLoggedin) {
    return NextResponse.redirect(new URL("/api/auth/signin", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
