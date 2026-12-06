import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfVideoClient } from "./client";
import { CfVideoServer } from "./server";
import { VideoSkeleton } from "./skeleton";
import { CfVideoUI } from "./ui";

export type CfVideoProps = CfRenderProps<
  ComponentProps<typeof CfVideoServer>,
  ComponentProps<typeof CfVideoClient>,
  ComponentProps<typeof CfVideoUI>
>;

/**
 * Video: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfVideo = (props: CfVideoProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfVideoClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfVideoUI {...rest} />;
    }
    case "skeleton":
      return <VideoSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfVideoServer {...rest} />;
    }
  }
};
