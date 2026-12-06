import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfModalClient } from "./client";
import { CfModalServer } from "./server";
import { ModalSkeleton } from "./skeleton";
import { CfModalUI } from "./ui";

export type CfModalProps = CfRenderProps<
  ComponentProps<typeof CfModalServer>,
  ComponentProps<typeof CfModalClient>,
  ComponentProps<typeof CfModalUI>
>;

/**
 * Modal: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfModal = (props: CfModalProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfModalClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfModalUI {...rest} />;
    }
    case "skeleton":
      return <ModalSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfModalServer {...rest} />;
    }
  }
};
