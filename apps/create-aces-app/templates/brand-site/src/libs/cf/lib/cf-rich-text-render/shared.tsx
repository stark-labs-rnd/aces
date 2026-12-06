import React from "react";
import { BLOCKS, Document, Node } from "@contentful/rich-text-types";

import { CfAlignment, CfBaseComponent } from "@aces/types";
import { Box, H1, H2, H3, H4, H5, H6, Text } from "@aces/ui";

/*
 * Markup shared by the server (index.tsx) and client (client.tsx) renderers,
 * so both produce the same HTML.
 *
 * Text never sets a color: it inherits from the section (data-surface).
 * Readable defaults (lists, tables, quotes, links) are in
 * src/styles/prose-base.css; the Base skin look is src/styles/skin/prose.css.
 */

export interface CfRichTextRenderBaseProps extends Pick<
  CfBaseComponent,
  "lang" | "preview"
> {
  richTextDocument: Document;
  alignment?: CfAlignment;
  /** Plain CSS font size for the whole block (default: inherit). */
  baseFontSize?: string;
  /** Limit text blocks to the readable line length (--container-text). */
  enableMaxTextWidth?: boolean;
  /** CSS `columns` value (e.g. "2"). */
  columns?: string;
  className?: string;
  [dataAttr: `data-${string}`]: unknown;
}

type TextAlign = "center" | "inherit" | "justify" | "left" | "right";

export const mapAlignment = (alignment: CfAlignment): TextAlign | undefined => {
  const lowerCaseAlignment = alignment.toLowerCase();
  switch (lowerCaseAlignment) {
    case "center":
    case "inherit":
    case "justify":
    case "left":
    case "right":
      return lowerCaseAlignment as TextAlign;
    default:
      return undefined;
  }
};

/** Embedded images: horizontal placement follows the text alignment. */
export const justifyClass = (alignment: CfAlignment) => {
  switch (alignment) {
    case "Center":
      return "justify-center";
    case "Right":
      return "justify-end";
    default:
      return "justify-start";
  }
};

const join = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");

export const processChildrenWithLineBreaks = (
  children: React.ReactNode,
): React.ReactNode => {
  return React.Children.map(children, (child) => {
    if (typeof child === "string") {
      return child.split("\n").map((line, index, array) => (
        <React.Fragment key={index}>
          {line}
          {index < array.length - 1 && <br />}
        </React.Fragment>
      ));
    }

    if (React.isValidElement(child)) {
      return React.cloneElement(child as React.ReactElement<any>, {
        //@ts-expect-error: children is not a prop of ReactElement
        children: processChildrenWithLineBreaks(child.props?.children),
      });
    }

    return child;
  });
};

const HEADINGS = [
  [BLOCKS.HEADING_1, H1, "mb-4"],
  [BLOCKS.HEADING_2, H2, "mb-4"],
  [BLOCKS.HEADING_3, H3, "mb-4"],
  [BLOCKS.HEADING_4, H4, "mb-3"],
  [BLOCKS.HEADING_5, H5, "mb-2"],
  [BLOCKS.HEADING_6, H6, "mb-2"],
] as const;

/** Paragraph + heading renderers (identical on server and client). */
export const textRenderers = (
  alignment: CfAlignment,
  enableMaxTextWidth: boolean,
) => {
  const align = mapAlignment(alignment);
  const width = enableMaxTextWidth
    ? join("max-w-text", alignment === "Center" && "mx-auto")
    : undefined;

  const renderNode: Record<
    string,
    (node: Node, children: React.ReactNode) => React.ReactNode
  > = {
    [BLOCKS.PARAGRAPH]: (_node, children) => (
      <Text
        align={align}
        // Size and leading come from the prose root (baseFontSize / prose CSS).
        className={join(
          "pb-4 text-[length:inherit] leading-[inherit] break-inside-avoid [overflow-wrap:break-word] [word-break:break-word] last:pb-0 [li_&]:pb-0",
          width,
        )}
      >
        {processChildrenWithLineBreaks(children)}
      </Text>
    ),
  };

  for (const [block, Heading, spacing] of HEADINGS) {
    renderNode[block] = (_node, children) => (
      <Heading align={align} className={join(spacing, width)}>
        {children}
      </Heading>
    );
  }

  return renderNode;
};

/** The prose root: one data-slot for prose-base.css and the skin. */
export const ProseRoot = ({
  baseFontSize,
  columns,
  className,
  children,
  ...rest
}: Pick<CfRichTextRenderBaseProps, "baseFontSize" | "columns" | "className"> & {
  children: React.ReactNode;
  [dataAttr: `data-${string}`]: unknown;
}) => {
  const style: React.CSSProperties = {};
  if (baseFontSize) style.fontSize = baseFontSize;
  if (columns) style.columns = columns;

  return (
    <Box
      data-slot="prose"
      className={join("gap-x-20 md:gap-x-25", className)}
      style={baseFontSize || columns ? style : undefined}
      {...rest}
    >
      {children}
    </Box>
  );
};
