import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfAccordionsClient } from "./client";
import { CfAccordionsServer } from "./server";
import { AccordionsSkeleton } from "./skeleton";
import { CfAccordionsUI } from "./ui";

export type CfAccordionsProps = CfRenderProps<
  ComponentProps<typeof CfAccordionsServer>,
  ComponentProps<typeof CfAccordionsClient>,
  ComponentProps<typeof CfAccordionsUI>
>;

/**
 * Accordions: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfAccordions = (props: CfAccordionsProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfAccordionsClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfAccordionsUI {...rest} />;
    }
    case "skeleton":
      return <AccordionsSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfAccordionsServer {...rest} />;
    }
  }
};
