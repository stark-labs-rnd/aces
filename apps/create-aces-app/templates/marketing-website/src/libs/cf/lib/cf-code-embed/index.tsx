import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfCodeEmbedClient } from "./client";
import { CfCodeEmbedServer } from "./server";
import { CodeEmbedSkeleton } from "./skeleton";
import { CfCodeEmbedUI } from "./ui";

export type CfCodeEmbedProps = CfRenderProps<
  ComponentProps<typeof CfCodeEmbedServer>,
  ComponentProps<typeof CfCodeEmbedClient>,
  ComponentProps<typeof CfCodeEmbedUI>
>;

/**
 * Code Embed: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfCodeEmbed = (props: CfCodeEmbedProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfCodeEmbedClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfCodeEmbedUI {...rest} />;
    }
    case "skeleton":
      return <CodeEmbedSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfCodeEmbedServer {...rest} />;
    }
  }
};
