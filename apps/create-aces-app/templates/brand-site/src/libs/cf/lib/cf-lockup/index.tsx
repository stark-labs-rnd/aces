import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfLockupClient } from "./client";
import { CfLockupServer } from "./server";
import { LockupSkeleton } from "./skeleton";
import { CfLockupUI } from "./ui";

export type CfLockupProps = CfRenderProps<
  ComponentProps<typeof CfLockupServer>,
  ComponentProps<typeof CfLockupClient>,
  ComponentProps<typeof CfLockupUI>
>;

/**
 * Lockup: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfLockup = (props: CfLockupProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfLockupClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfLockupUI {...rest} />;
    }
    case "skeleton":
      return <LockupSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfLockupServer {...rest} />;
    }
  }
};
