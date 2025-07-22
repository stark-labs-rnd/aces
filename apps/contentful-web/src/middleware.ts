import { NextResponse, type NextRequest } from "next/server";

import acesConfig from "@/aces.config";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { supportedLocales, defaultLocale } = acesConfig.i18n;

  const assetExtensions = [
    ".svg",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".ico",
    ".ttf",
    ".woff",
    ".woff2",
    ".eot",
  ];

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/images") ||
    assetExtensions.some((ext) => pathname.endsWith(ext))
  ) {
    return NextResponse.next();
  }

  if (pathname === `/${defaultLocale}`) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (pathname.startsWith(`/${defaultLocale}/`)) {
    const newPath = pathname.replace(`/${defaultLocale}`, "") || "/";
    return NextResponse.redirect(new URL(newPath, request.url));
  }

  const acceptLanguage = request.headers.get("accept-language") || "";
  const browserLocale = acceptLanguage.split(",")[0].split("-")[0];

  const localeMatch =
    supportedLocales.find((l) => l.locale.startsWith(browserLocale))?.locale ??
    defaultLocale;

  const pathnameIsMissingLocale = supportedLocales.every(
    (l) => !pathname.startsWith(`/${l.locale}/`) && pathname !== `/${l.locale}`,
  );

  if (pathnameIsMissingLocale) {
    return NextResponse.rewrite(
      new URL(`/${localeMatch}${pathname}`, request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|static|favicon.ico|images|fonts|assets|scripts).*)"],
};
