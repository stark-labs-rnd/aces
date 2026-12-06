import React from "react";
import { draftMode, headers } from "next/headers";

import { LocaleHeader, resolveLocale } from "@aces-core/core/i18n";

import { OptimizationRoot } from "@aces/optimization/root";

import acesConfig from "@aces/config";

import { siteOrigin } from "./site-origin";
import "./styles.css";

export async function generateMetadata() {
  // Absolute URLs for social images: site.url, or the request host.
  return {
    metadataBase: new URL(await siteOrigin()),
    title: acesConfig.site.name,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The root layout sits above app/[lang], so it gets no lang param. The
  // proxy passes the resolved locale in a request header instead.
  const lang = resolveLocale(
    (await headers()).get(LocaleHeader),
    acesConfig.i18n,
  );
  const { isEnabled } = await draftMode();

  return (
    <html lang={lang}>
      <body data-surface="page" suppressHydrationWarning>
        {/* Contentful Optimization (a pass-through until installed). */}
        <OptimizationRoot preview={isEnabled} lang={lang}>
          <main className="flex flex-1 flex-col">{children}</main>
        </OptimizationRoot>
      </body>
    </html>
  );
}
