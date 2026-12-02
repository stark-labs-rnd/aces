import React from "react";

import { defaultLocale } from "@aces/i18n";
import { CfFetchById } from "@aces/types";

import type { ShellSurface } from "../logo/render";
import { getAppShell, type AppShell } from "../services";

import { Footer } from "./render";
import { FooterSkeleton } from "./skeleton";

export interface FooterServerProps extends Omit<CfFetchById, "id"> {
  appId: string;
  /**
   * Section surface of the footer band (default "page"). On inverse,
   * accent and overlay the knockout logo is used.
   */
  surface?: ShellSurface;
  /**
   * Custom footer: render this instead of the ACES footer, with the same
   * Apps entry data (shared with the header, fetched once per request).
   * Server usage only: a function can't be passed from a server component
   * into a `"use client"` component, so call `FooterServer` from a server
   * component (e.g. `src/app/layout.tsx`); `render` may return client
   * components with plain data props.
   *
   * @example
   * <FooterServer appId={appId} render={(shell) => <MyFooter shell={shell} />} />
   */
  render?: (shell: AppShell) => React.ReactNode;
}

export const FooterServer = async ({
  appId,
  preview = false,
  lang = defaultLocale,
  surface,
  render,
}: FooterServerProps) => {
  let shell: AppShell | undefined;

  try {
    shell = await getAppShell(appId, preview, lang);
  } catch (error) {
    console.error("Failed to fetch combined footer data:", error);
    // Degrade to the skeleton instead of failing the whole page.
  }

  if (!shell) {
    return <FooterSkeleton />;
  }

  if (render) {
    return <>{render(shell)}</>;
  }

  return (
    <Footer
      logos={shell.logos}
      navigations={{
        footerNavigation: shell.navigations.footer,
        privacyNavigation: shell.navigations.privacy,
      }}
      copyright={shell.copyrightText}
      socials={shell.socials}
      surface={surface}
      id={shell.id}
      preview={preview}
      lang={lang}
    />
  );
};
