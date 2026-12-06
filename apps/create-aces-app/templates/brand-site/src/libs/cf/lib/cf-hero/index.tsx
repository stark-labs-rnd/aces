import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfHeroClient } from "./client";
import { CfHeroServer } from "./server";
import { HeroSkeleton } from "./skeleton";
import { CfHeroUI } from "./ui";

export type CfHeroProps = CfRenderProps<
  ComponentProps<typeof CfHeroServer>,
  ComponentProps<typeof CfHeroClient>,
  ComponentProps<typeof CfHeroUI>
>;

/**
 * Hero: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfHero = (props: CfHeroProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfHeroClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfHeroUI {...rest} />;
    }
    case "skeleton":
      return <HeroSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfHeroServer {...rest} />;
    }
  }
};
