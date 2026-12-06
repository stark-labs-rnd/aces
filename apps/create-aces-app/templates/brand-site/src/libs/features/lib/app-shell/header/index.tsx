import React from "react";

import { defaultLocale } from "@aces/i18n";
import { CfFetchById } from "@aces/types";
import type { ShellSurface } from "../logo/render";

import { getAppShell, type AppShell } from "../services";

import { Header } from "./render";
import { HeaderSkeleton } from "./skeleton";

export interface HeaderServerProps extends Omit<CfFetchById, "id"> {
  appId: string;
  sticky?: boolean;
  /**
   * Section surface of the header band (default "page"). On inverse,
   * accent and overlay the knockout logo is used.
   */
  surface?: ShellSurface;
  /**
   * Custom header: render this instead of the ACES header, with the same
   * Apps entry data (shared with the footer, fetched once per request).
   * Server usage only: a function can't be passed from a server component
   * into a `"use client"` component, so call `HeaderServer` from a server
   * component (e.g. `src/app/layout.tsx`); `render` may return client
   * components with plain data props.
   *
   * @example
   * <HeaderServer appId={appId} render={(shell) => <MyHeader shell={shell} />} />
   */
  render?: (shell: AppShell) => React.ReactNode;
}

export const HeaderServer = async ({
  appId,
  preview = false,
  lang = defaultLocale,
  sticky = true,
  surface,
  render,
}: HeaderServerProps) => {
  let shell: AppShell | undefined;

  try {
    shell = await getAppShell(appId, preview, lang);
  } catch (error) {
    console.error("Failed to fetch combined header data:", error);
    // Degrade to the skeleton instead of failing the whole page.
  }

  if (!shell) {
    return <HeaderSkeleton />;
  }

  if (render) {
    return <>{render(shell)}</>;
  }

  return (
    <Header
      logos={shell.logos}
      navigations={{
        mainNavigation: shell.navigations.main,
        secondaryNavigation: shell.navigations.secondary,
      }}
      sticky={sticky}
      surface={surface}
      id={shell.id}
      preview={preview}
      lang={lang}
    />
  );
};
