import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const SESSION_COOKIE = "vertibis_admin_session";

export function proxy(request: NextRequest) {
  const hasSession = request.cookies.get(SESSION_COOKIE)?.value === "1";
  if (hasSession) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/analytics/:path*",
    "/ca-management/:path*",
    "/clients/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
    "/reports/:path*",
    "/revenue/:path*",
    "/settings/:path*",
  ],
};
