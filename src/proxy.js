import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isValidSessionToken } from "@/lib/admin-session";

export function proxy(request) {
  const { pathname } = request.nextUrl;
  
  // Protect all /admin routes except /admin/login
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const sessionCookie = request.cookies.get(ADMIN_COOKIE_NAME);
    
    // If there's no valid session cookie, redirect to login
    if (!isValidSessionToken(sessionCookie?.value)) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If already authenticated and visiting /admin/login, redirect directly to dashboard
  if (pathname === "/admin/login") {
    const sessionCookie = request.cookies.get(ADMIN_COOKIE_NAME);
    if (isValidSessionToken(sessionCookie?.value)) {
      return NextResponse.redirect(new URL("/admin/products", request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
  ],
};
