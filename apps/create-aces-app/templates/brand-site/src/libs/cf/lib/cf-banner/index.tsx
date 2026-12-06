import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfBannerClient } from "./client";
import { CfBannerServer } from "./server";
import { BannerSkeleton } from "./skeleton";
import { CfBannerUI } from "./ui";

export type CfBannerProps = CfRenderProps<
  ComponentProps<typeof CfBannerServer>,
  ComponentProps<typeof CfBannerClient>,
  ComponentProps<typeof CfBannerUI>
>;

/**
 * Banner: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfBanner = (props: CfBannerProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfBannerClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfBannerUI {...rest} />;
    }
    case "skeleton":
      return <BannerSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfBannerServer {...rest} />;
    }
  }
};
