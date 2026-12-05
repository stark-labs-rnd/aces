import type { ComponentType } from "react";
import { ContentfulLivePreview } from "@contentful/live-preview";

import {
  CfAlignment,
  CfBaseComponent,
  CfBorderSelector,
  CfComponentSpacing,
  CfContainerWidth,
  CfRichText,
  Nested,
  SmallPadding,
} from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, FlexBox } from "@aces/ui";

import { CfRichTextRenderClient } from "../cf-rich-text-render/client";
import type { CfRichTextRenderBaseProps } from "../cf-rich-text-render/shared";

export interface CfRichTextSectionUIProps
  extends CfBaseComponent, Nested, SmallPadding {
  alignment: CfAlignment;
  containerWidth: CfContainerWidth;
  cfComponentSpacing?: CfComponentSpacing;
  backgroundColor: "None" | "Neutral" | "Primary" | null;
  bodyCopy: CfRichText;
  border: CfBorderSelector;
  /**
   * Rich text renderer. The server component (index.tsx) passes the server
   * one, so embeds render in the first HTML; Draft Mode uses the client one.
   */
  RichText?: ComponentType<CfRichTextRenderBaseProps>;
}

/** Contentful background → section surface (colors follow automatically). */
const SURFACE: Record<string, "alt" | "accent" | undefined> = {
  Neutral: "alt",
  Primary: "accent",
};

/** Vertical padding (1.0.1 componentSpacing: xs 4, sm 6, md 8, lg 12, xl 24). */
const SPACING: Record<CfComponentSpacing, string> = {
  xs: "py-4",
  sm: "py-6",
  md: "py-8",
  lg: "py-12",
  xl: "py-24",
};

const BORDER: Record<CfBorderSelector, string | undefined> = {
  None: undefined,
  Top: "top",
  Bottom: "bottom",
  "Top & Bottom": "both",
};

/** The divider lines are structural, so they stay in Unstyled. */
const BORDER_CLASS: Record<CfBorderSelector, string> = {
  None: "",
  Top: "border-t border-border",
  Bottom: "border-b border-border",
  "Top & Bottom": "border-y border-border",
};

export const CfRichTextSectionUI = ({
  internalTitle,
  alignment,
  containerWidth,
  cfComponentSpacing = "md",
  backgroundColor,
  bodyCopy,
  border,
  __typename,
  nested,
  smallPadding,
  id,
  lang,
  preview,
  RichText = CfRichTextRenderClient,
}: CfRichTextSectionUIProps) => {
  const isNarrow = containerWidth === "Narrow";
  const surface = backgroundColor ? SURFACE[backgroundColor] : undefined;

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="rich-text-section"
      data-surface={surface}
      data-border={border ? BORDER[border] : undefined}
      data-align={alignment?.toLowerCase()}
      data-width={isNarrow ? "narrow" : "default"}
      className={[
        "w-full",
        nested ? "" : (SPACING[cfComponentSpacing] ?? SPACING.md),
        border ? BORDER_CLASS[border] : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Container
        nested={nested}
        className={
          nested
            ? undefined
            : [isNarrow && "max-w-[960px]", smallPadding && "px-8"]
                .filter(Boolean)
                .join(" ") || undefined
        }
      >
        <FlexBox
          className={`mx-auto flex-col${isNarrow ? " max-w-[700px]" : ""}`}
        >
          <RichText
            richTextDocument={bodyCopy.json}
            alignment={alignment}
            lang={lang}
            preview={preview}
            enableMaxTextWidth
            {...ContentfulLivePreview.getProps({
              entryId: id,
              fieldId: "bodyCopy",
              locale: lang,
            })}
          />
        </FlexBox>
      </Container>
    </Box>
  );
};
