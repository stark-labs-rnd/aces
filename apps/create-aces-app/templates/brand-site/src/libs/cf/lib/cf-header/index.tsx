import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfHeaderClient } from "./client";
import { CfHeaderServer } from "./server";
import { HeaderSkeleton } from "./skeleton";
import { CfHeaderUI } from "./ui";

export type CfHeaderProps = CfRenderProps<
  ComponentProps<typeof CfHeaderServer>,
  ComponentProps<typeof CfHeaderClient>,
  ComponentProps<typeof CfHeaderUI>
>;

/**
 * Header: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfHeader = (props: CfHeaderProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfHeaderClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfHeaderUI {...rest} />;
    }
    case "skeleton":
      return <HeaderSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfHeaderServer {...rest} />;
    }
  }
};
