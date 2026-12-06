import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfTestimonialsClient } from "./client";
import { CfTestimonialsServer } from "./server";
import { TestimonialsSkeleton } from "./skeleton";
import { CfTestimonialsUI } from "./ui";

export type CfTestimonialsProps = CfRenderProps<
  ComponentProps<typeof CfTestimonialsServer>,
  ComponentProps<typeof CfTestimonialsClient>,
  ComponentProps<typeof CfTestimonialsUI>
>;

/**
 * Testimonials: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfTestimonials = (props: CfTestimonialsProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfTestimonialsClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfTestimonialsUI {...rest} />;
    }
    case "skeleton":
      return <TestimonialsSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfTestimonialsServer {...rest} />;
    }
  }
};
