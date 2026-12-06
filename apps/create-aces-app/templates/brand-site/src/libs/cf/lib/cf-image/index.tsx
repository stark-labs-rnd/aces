import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfImageClient } from "./client";
import { CfImageServer } from "./server";
import { ImageSkeleton } from "./skeleton";
import { CfImageUI } from "./ui";

export type CfImageProps = CfRenderProps<
  ComponentProps<typeof CfImageServer>,
  ComponentProps<typeof CfImageClient>,
  ComponentProps<typeof CfImageUI>
>;

/**
 * Image: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfImage = (props: CfImageProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfImageClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfImageUI {...rest} />;
    }
    case "skeleton":
      return <ImageSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfImageServer {...rest} />;
    }
  }
};
