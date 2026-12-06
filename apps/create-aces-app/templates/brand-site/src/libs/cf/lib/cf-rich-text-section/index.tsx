import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { CfRichTextSectionClient } from "./client";
import { CfRichTextSectionServer } from "./server";
import { RichTextSectionSkeleton } from "./skeleton";
import { CfRichTextSectionUI } from "./ui";

export type CfRichTextSectionProps = CfRenderProps<
  ComponentProps<typeof CfRichTextSectionServer>,
  ComponentProps<typeof CfRichTextSectionClient>,
  ComponentProps<typeof CfRichTextSectionUI>
>;

/**
 * Rich Text Section: the one import for this component. `render` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const CfRichTextSection = (props: CfRichTextSectionProps) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <CfRichTextSectionClient {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <CfRichTextSectionUI {...rest} />;
    }
    case "skeleton":
      return <RichTextSectionSkeleton />;
    default: {
      const { render, ...rest } = props;
      return <CfRichTextSectionServer {...rest} />;
    }
  }
};
