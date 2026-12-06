import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfButtonClient } from "./client";
import { CfButtonServer } from "./server";
import { ButtonSkeleton } from "./skeleton";
import { CfButtonUI } from "./ui";

export type CfButtonProps = CfRenderProps<
  ComponentProps<typeof CfButtonServer>,
  ComponentProps<typeof CfButtonClient>,
  ComponentProps<typeof CfButtonUI>
>;

/**
 * Button: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfButton = (props: CfButtonProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfButtonClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfButtonUI {...rest} />;
    }
    case "skeleton":
      return <ButtonSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfButtonServer {...rest} />;
    }
  }
};
