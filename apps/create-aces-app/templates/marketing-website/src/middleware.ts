import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, LocaleCookie, LocaleHeader, locales } from "@aces/i18n";

const supportedLocales = locales.map((l) => l.locale);
const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Locale resolution:
 *  1. An explicit prefix (/es/...) wins and is remembered in a cookie.
 *  2. /en-US/... redirects to the unprefixed URL and resets the cookie.
 *  3. An unprefixed path uses the cookie, then the browser language, then the default.
 *
 * Site links are unprefixed (BaseLink doesn't add the locale), so the cookie is
 * what keeps a Spanish visitor in Spanish as they click around. The resolved
 * locale also goes to the root layout in a request header, so the header and
 * footer render in that locale too.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/images") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/fonts") ||
    pathname.startsWith("/scripts") ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/demo/") ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return;
  }

  const withLocale = (locale: string, res: NextResponse) => {
    res.cookies.set(LocaleCookie, locale, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
    return res;
  };
  const forwardHeaders = (locale: string) => {
    const headers = new Headers(request.headers);
    headers.set(LocaleHeader, locale);
    return { request: { headers } };
  };

  // 2. The default locale is never shown in the URL.
  if (pathname.startsWith(`/${defaultLocale}/`) || pathname === `/${defaultLocale}`) {
    const url = new URL(pathname.slice(defaultLocale.length + 1) || "/", request.url);
    url.search = request.nextUrl.search;
    return withLocale(defaultLocale, NextResponse.redirect(url));
  }

  // 1. Explicit non-default prefix, e.g. /es/about.
  const prefixed = supportedLocales.find(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
  );
  if (prefixed) {
    return withLocale(prefixed, NextResponse.next(forwardHeaders(prefixed)));
  }

  // 3. Unprefixed: cookie → Accept-Language → default.
  const cookie = request.cookies.get(LocaleCookie)?.value;
  const browser = (request.headers.get("accept-language") || "").split(",")[0].split("-")[0];
  const locale =
    (cookie && supportedLocales.includes(cookie) && cookie) ||
    (supportedLocales.includes(browser) && browser) ||
    defaultLocale;

  return NextResponse.rewrite(
    new URL(`/${locale}${pathname}${request.nextUrl.search}`, request.nextUrl.href),
    forwardHeaders(locale),
  );
}

export const config = {
  matcher: [
    "/((?!_next|static|images|favicon.ico|assets|fonts|api|scripts).*)",
  ],
};
