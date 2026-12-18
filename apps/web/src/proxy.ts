import type { Route } from "next";
import { type NextRequest, NextResponse } from "next/server";

import { REDIRECT_PARAM, SESSION_COOKIE_NAME } from "@/features/auth";
import { refreshSessionCookies } from "@/features/auth/server";
import { ROUTES } from "@/shared/config/routes.config";

const PROTECTED_PATHS: Route[] = [
  ROUTES.profile,
  ROUTES.orders,
  ROUTES.checkout,
];

function isProtectedPath(pathname: string) {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function createLoginRedirect(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL(ROUTES.login, request.url);
  loginUrl.searchParams.set(REDIRECT_PARAM, pathname + search);
  return NextResponse.redirect(loginUrl);
}

function continueRequest(request: NextRequest, setCookies: string[]) {
  if (setCookies.length === 0) {
    return NextResponse.next();
  }

  return NextResponse.next({
    request: { headers: new Headers(request.headers) },
  });
}

export async function proxy(request: NextRequest) {
  const setCookies = await refreshSessionCookies(request);

  const needsLogin =
    isProtectedPath(request.nextUrl.pathname) &&
    !request.cookies.has(SESSION_COOKIE_NAME);

  const response = needsLogin
    ? createLoginRedirect(request)
    : continueRequest(request, setCookies);

  for (const setCookie of setCookies) {
    response.headers.append("set-cookie", setCookie);
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
