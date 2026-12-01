import React from "react";
import Script from "next/script";
import { draftMode, headers } from "next/headers";

import { LocaleHeader, resolveLocale } from "@aces-core/core/i18n";
import { headerFont, primaryFont } from "@aces/theme";
import { FlexBox } from "@aces/ui";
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
    <html
      lang={lang}
      className={`${headerFont.variable} ${primaryFont.variable}`}
    >
      <body className="bg-background" suppressHydrationWarning>
        <HeaderServer
          appId={appId}
          sticky={acesConfig.ui.stickyHeader}
          preview={isEnabled}
          lang={lang}
        />
        <FlexBox component="main" flexDirection={"column"} flex={1}>
          {/* Contentful Optimization (a pass-through until installed). */}
          <OptimizationRoot preview={isEnabled} lang={lang}>
            {children}
          </OptimizationRoot>
        </FlexBox>
        <FooterServer appId={appId} preview={isEnabled} lang={lang} />
        {isEnabled && <DraftModeBar />}
      </body>
    </html>
  );
}
