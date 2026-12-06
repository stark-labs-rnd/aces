import React from "react";
import { draftMode, headers } from "next/headers";

import { LocaleHeader, resolveLocale } from "@aces-core/core/i18n";
import { fontVariables } from "@aces/theme";
import { DraftModeBar, HeaderServer, FooterServer } from "@aces/features";

import { OptimizationRoot } from "@aces/optimization/root";

import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/effect-creative";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

import acesConfig from "@aces/config";

import { siteOrigin } from "./site-origin";
import "./styles.css";

export async function generateMetadata() {
  // Absolute URLs for social images: site.url, or the request host.
  return { metadataBase: new URL(await siteOrigin()) };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The root layout sits above app/[lang], so it gets no lang param. The
  // middleware passes the resolved locale in a request header instead.
  const lang = resolveLocale(
    (await headers()).get(LocaleHeader),
    acesConfig.i18n,
  );
  const { isEnabled } = await draftMode();
  const appId = acesConfig.site.appId;

  return (
    <html lang={lang} className={fontVariables}>
      <body data-surface="page" suppressHydrationWarning>
        {/* Contentful Optimization (a pass-through until installed). It wraps
            header and footer too, so navigation links can be optimized. */}
        <OptimizationRoot preview={isEnabled} lang={lang}>
          <HeaderServer
            appId={appId}
            sticky={acesConfig.ui.stickyHeader}
            preview={isEnabled}
            lang={lang}
          />
          <main className="flex flex-1 flex-col">{children}</main>
          <FooterServer appId={appId} preview={isEnabled} lang={lang} />
        </OptimizationRoot>
        {isEnabled && <DraftModeBar />}
      </body>
    </html>
  );
}
