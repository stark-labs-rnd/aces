import React from "react";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";

import { Box } from "./box";

interface BreadcrumbsProps {
  children?: React.ReactNode;
  separator?: React.ReactNode;
  "aria-label"?: string;
  maxItems?: number;
  margin?: ResponsiveSpacing;
  marginX?: ResponsiveSpacing;
  marginY?: ResponsiveSpacing;
  marginTop?: ResponsiveSpacing;
  marginBottom?: ResponsiveSpacing;
  marginLeft?: ResponsiveSpacing;
  marginRight?: ResponsiveSpacing;
  style?: CustomCssProps;
}

export function Breadcrumbs({
  "aria-label": ariaLabel = "breadcrumb",
  children,
  separator = "/",
  maxItems = 8,
  style,
  ...spacing
}: BreadcrumbsProps) {
  let items = React.Children.toArray(children).filter(Boolean);
  if (items.length > maxItems) {
    items = [items[0], <span key="ellipsis">…</span>, items[items.length - 1]];
  }

  return (
    <Box {...spacing}>
      <Box
        component="nav"
        aria-label={ariaLabel}
        className="text-text-secondary"
        style={style}
      >
        <ol className="m-0 flex list-none flex-wrap items-center p-0">
          {items.map((item, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <li aria-hidden="true" className="mx-2 flex select-none">
                  {separator}
                </li>
              )}
              <li className="flex items-center">{item}</li>
            </React.Fragment>
          ))}
        </ol>
      </Box>
    </Box>
  );
}
