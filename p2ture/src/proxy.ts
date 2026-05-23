import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";

// Routes yang membutuhkan autentikasi
const PROTECTED_ROUTES = ["/chat", "/group", "/call", "/meeting", "/settings"];
// Routes yang hanya untuk tamu (sudah login redirect ke chat)
const AUTH_ROUTES = ["/login", "/register"];

export function proxy(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  // Cek apakah route perlu dilindungi
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  const accessToken = req.cookies.get("access_token")?.value;
  const refreshToken = req.cookies.get("refresh_token")?.value;

  let isAuthenticated = false;

  if (accessToken) {
    try {
      verifyAccessToken(accessToken);
      isAuthenticated = true;
    } catch {
      // Access token invalid, cek refresh token
      isAuthenticated = !!refreshToken;
    }
  } else if (refreshToken) {
    // Punya refresh token — bisa auto-refresh
    isAuthenticated = true;
  }

  // Redirect ke login jika belum auth dan akses protected route
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect ke chat jika sudah auth dan akses auth route
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/chat", req.url));
  }

  // Jika hanya punya refresh token, tambahkan header untuk trigger auto-refresh
  if (isAuthenticated && refreshToken && !accessToken) {
    const response = NextResponse.next();
    response.headers.set("x-needs-refresh", "true");
    return response;
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sw.js|manifest.json|icons).*)",
  ],
};
