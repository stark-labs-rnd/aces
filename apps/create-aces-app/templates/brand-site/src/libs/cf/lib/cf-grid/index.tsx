import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfGridClient } from "./client";
import { CfGridServer } from "./server";
import { GridSkeleton } from "./skeleton";
import { CfGridUI } from "./ui";

export type CfGridProps = CfRenderProps<
  ComponentProps<typeof CfGridServer>,
  ComponentProps<typeof CfGridClient>,
  ComponentProps<typeof CfGridUI>
>;

/**
 * Grid: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfGrid = (props: CfGridProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfGridClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfGridUI {...rest} />;
    }
    case "skeleton":
      return <GridSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfGridServer {...rest} />;
    }
  }
};
