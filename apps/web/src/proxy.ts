import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { ACCESS_TOKEN_COOKIE } from "./lib/auth-cookie";
import { SITE_URL } from "./lib/seo";

const LOGIN_PATH = "/admin/login";
const WWW_HOST = `www.${new URL(SITE_URL).host}`;

const handleLocaleRouting = createMiddleware(routing);

function requestHost(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");

  return host?.split(",")[0].trim().split(":")[0];
}

function redirectToSiteHost(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  return NextResponse.redirect(new URL(`${pathname}${search}`, SITE_URL), 308);
}

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function protectAdmin(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isLoginPage = pathname === LOGIN_PATH;
  const hasToken = request.cookies.has(ACCESS_TOKEN_COOKIE);

  if (isLoginPage || hasToken) {
    return NextResponse.next();
  }

  const loginUrl = new URL(LOGIN_PATH, request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);

  return NextResponse.redirect(loginUrl);
}

export function proxy(request: NextRequest) {
  if (requestHost(request) === WWW_HOST) {
    return redirectToSiteHost(request);
  }

  if (isAdminPath(request.nextUrl.pathname)) {
    return protectAdmin(request);
  }

  return handleLocaleRouting(request);
}

export const config = {
  matcher: ["/((?!api|uploads|_next|_vercel|.*\\..*).*)"],
};
