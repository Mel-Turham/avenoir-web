import { type NextRequest, NextResponse } from "next/server";
import {
  APP_ROUTES,
  DEFAULT_SETTINGS_SECTION,
  isGuestRoute,
  isProtectedRoute,
  isSettingsSection,
  matchesRoute,
  REDIRECT_PARAM,
  safeRedirect,
  settingsRoute,
} from "@/core/config/app-routes";
import { SESSION_COOKIE } from "@/core/config/session-cookie";
import { markdownFor } from "@/features/agents/lib/markdown-response";

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const markdown = markdownFor(
    request.method,
    pathname,
    request.headers.get("accept"),
  );
  if (markdown) return markdown;

  const hasSession = request.cookies.has(SESSION_COOKIE.name);

  if (isProtectedRoute(pathname) && !hasSession) {
    const url = new URL(APP_ROUTES.auth.login, request.url);
    url.searchParams.set(REDIRECT_PARAM, `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (isGuestRoute(pathname) && hasSession) {
    const target = safeRedirect(searchParams.get(REDIRECT_PARAM));
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (matchesRoute(pathname, [APP_ROUTES.settings])) {
    const [, , section = ""] = pathname.split("/");
    if (!isSettingsSection(section)) {
      const target = settingsRoute(DEFAULT_SETTINGS_SECTION);
      return NextResponse.redirect(new URL(target, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/|api/|ingest/|monitoring|.*\\..*).*)",
      has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
    },
    "/dashboard/:path*",
    "/tasks/:path*",
    "/calendar/:path*",
    "/categories/:path*",
    "/chat/:path*",
    "/team/:path*",
    "/settings/:path*",
    "/login",
    "/signup",
    "/forgot-password",
    "/verify-otp",
    "/reset-password",
  ],
};
