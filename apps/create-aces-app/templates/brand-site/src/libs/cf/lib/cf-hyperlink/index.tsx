import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfHyperlinkClient } from "./client";
import { CfHyperlinkServer } from "./server";
import { HyperlinkSkeleton } from "./skeleton";
import { CfHyperlinkUI } from "./ui";

export type CfHyperlinkProps = CfRenderProps<
  ComponentProps<typeof CfHyperlinkServer>,
  ComponentProps<typeof CfHyperlinkClient>,
  ComponentProps<typeof CfHyperlinkUI>
>;

/**
 * Hyperlink: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfHyperlink = (props: CfHyperlinkProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfHyperlinkClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfHyperlinkUI {...rest} />;
    }
    case "skeleton":
      return <HyperlinkSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfHyperlinkServer {...rest} />;
    }
  }
};
