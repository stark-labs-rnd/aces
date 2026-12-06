import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfQuoteClient } from "./client";
import { CfQuoteServer } from "./server";
import { QuoteSkeleton } from "./skeleton";
import { CfQuoteUI } from "./ui";

export type CfQuoteProps = CfRenderProps<
  ComponentProps<typeof CfQuoteServer>,
  ComponentProps<typeof CfQuoteClient>,
  ComponentProps<typeof CfQuoteUI>
>;

/**
 * Quote: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfQuote = (props: CfQuoteProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfQuoteClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfQuoteUI {...rest} />;
    }
    case "skeleton":
      return <QuoteSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfQuoteServer {...rest} />;
    }
  }
};
