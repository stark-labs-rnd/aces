import { NextResponse, type NextRequest } from "next/server.js";

import type { AcesConfig } from "../config/index.js";
import { LocaleCookie, LocaleHeader } from "./constants.js";

const ONE_YEAR = 60 * 60 * 24 * 365;

const DEFAULT_SKIP = [
  "/_next",
  "/api",
  "/images",
  "/favicon.ico",
  "/assets",
  "/fonts",
  "/scripts",
  "/brand",
  "/demo/",
];

export interface LocaleProxyOptions {
  /** Extra path prefixes that bypass locale handling. */
  skip?: string[];
}

/**
 * Locale routing for the App Router (`src/proxy.ts`):
 *  1. An explicit prefix (/es/...) wins and is remembered in a cookie.
 *  2. /<defaultLocale>/... redirects to the unprefixed URL (query kept).
 *  3. Unprefixed paths use the cookie, then Accept-Language, then the default,
 *     and are rewritten to /<locale>/... internally.
 * The resolved locale is forwarded in the `x-aces-locale` request header so
 * the root layout (which sits above app/[lang]) can read it.
 */
export function createLocaleProxy(
  config: Pick<AcesConfig, "i18n">,
  options: LocaleProxyOptions = {},
) {
  const { defaultLocale } = config.i18n;
  const supported = config.i18n.locales.map((l) => l.locale);
  const skip = [...DEFAULT_SKIP, ...(options.skip ?? [])];

  return function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (
      skip.some((p) => pathname.startsWith(p)) ||
      /\.[a-z0-9]+$/i.test(pathname)
    ) {
      return;
    }

    const withLocale = (locale: string, res: NextResponse) => {
      res.cookies.set(LocaleCookie, locale, {
        path: "/",
        maxAge: ONE_YEAR,
        sameSite: "lax",
      });
      return res;
    };
    const forwardHeaders = (locale: string) => {
      const headers = new Headers(request.headers);
      headers.set(LocaleHeader, locale);
      return { request: { headers } };
    };

    if (
      pathname.startsWith(`/${defaultLocale}/`) ||
      pathname === `/${defaultLocale}`
    ) {
      const url = new URL(
        pathname.slice(defaultLocale.length + 1) || "/",
        request.url,
      );
      url.search = request.nextUrl.search;
      return withLocale(defaultLocale, NextResponse.redirect(url));
    }

    const prefixed = supported.find(
      (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
    );
    if (prefixed) {
      return withLocale(prefixed, NextResponse.next(forwardHeaders(prefixed)));
    }

    const cookie = request.cookies.get(LocaleCookie)?.value;
    const browser = (request.headers.get("accept-language") || "")
      .split(",")[0]
      .split("-")[0];
    const locale =
      (cookie && supported.includes(cookie) && cookie) ||
      (supported.includes(browser) && browser) ||
      defaultLocale;

    return NextResponse.rewrite(
      new URL(
        `/${locale}${pathname}${request.nextUrl.search}`,
        request.nextUrl.href,
      ),
      forwardHeaders(locale),
    );
  };
}
