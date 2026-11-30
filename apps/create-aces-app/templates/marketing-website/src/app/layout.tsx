import React from "react";
import Script from "next/script";
import { draftMode, headers } from "next/headers";
import { GoogleTagManager } from "@next/third-parties/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";
import { ThemeProvider } from "@mui/material/styles";

import { defaultLocale, LocaleHeader, locales } from "@aces/i18n";
import { headerFont, palette, primaryFont, theme } from "@aces/theme";
import { FlexBox } from "@aces/ui";
import { DraftModeBar, HeaderServer, FooterServer } from "@aces/features";

import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/effect-creative";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

import "./styles.css";

export async function generateMetadata() {
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The root layout sits above app/[lang], so it gets no lang param. The
  // middleware passes the resolved locale in a request header instead.
  const requested = (await headers()).get(LocaleHeader) || defaultLocale;
  const lang = locales.some((l) => l.locale === requested)
    ? requested
    : defaultLocale;
  const { isEnabled } = await draftMode();
  const appId = process.env.NEXT_PUBLIC_CF_APP_ID || "";
  const gtmId = process.env.NEXT_PUBLIC_CF_GTM_ID || "";

  return (
    <html
      lang={lang}
      className={`${headerFont.variable} ${primaryFont.variable}`}
    >
      {gtmId && <GoogleTagManager gtmId={gtmId} />}
      <body
        style={{ backgroundColor: palette.background.default }}
        suppressHydrationWarning
      >
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <HeaderServer
              appId={appId}
              sticky={false}
              preview={isEnabled}
              lang={lang}
            />
            <FlexBox component="main" flexDirection={"column"} flex={1}>
              {children}
            </FlexBox>
            <FooterServer appId={appId} preview={isEnabled} lang={lang} />
            {isEnabled && <DraftModeBar />}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
