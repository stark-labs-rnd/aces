import React from "react";

import type { CustomCssProps } from "@aces/types";

import { Box } from "./box";
import { mergeSx, type Responsive, type SxObject } from "./system";

/*
 * 12-column flex grid with the same sizing math as MUI Grid2:
 * the Row sets --grid-row-gap / --grid-col-gap, Cols size themselves with
 * calc(100% * size/12 - (12 - size) * gap/12).
 */

type SpacingValue = Responsive<number | string>;
type ColSize = number | "grow" | "auto";

const mapResponsive = <T, R>(
  value: Responsive<T> | undefined,
  fn: (v: T) => R,
): Responsive<R> | undefined => {
  if (value === undefined) return undefined;
  if (typeof value === "object" && value !== null)
    return Object.fromEntries(
      Object.entries(value as Record<string, T>).map(([k, v]) => [k, fn(v)]),
    ) as Responsive<R>;
  return fn(value as T);
};

const gapCss = (v: number | string) =>
  typeof v === "number" ? `${v * 4}px` : v;

interface RowProps {
  spacing?: SpacingValue;
  rowSpacing?: SpacingValue;
  columnSpacing?: SpacingValue;
  marginY?: SpacingValue;
  marginX?: SpacingValue;
  marginTop?: SpacingValue;
  marginBottom?: SpacingValue;
  flexDirection?: Responsive<string>;
  alignItems?: Responsive<string>;
  justifyContent?: Responsive<string>;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export const Row = ({
  spacing = 0,
  rowSpacing,
  columnSpacing,
  flexDirection = { xs: "column", sm: "row" },
  style,
  ...props
}: RowProps) => (
  <Box
    display="flex"
    flexWrap="wrap"
    flexDirection={flexDirection}
    style={mergeSx(
      {
        width: "100%",
        "--grid-row-gap": mapResponsive(rowSpacing ?? spacing, gapCss),
        "--grid-col-gap": mapResponsive(columnSpacing ?? spacing, gapCss),
        gap: "var(--grid-row-gap) var(--grid-col-gap)",
      },
      style,
    )}
    {...props}
  />
);

const sizeSx = (size: ColSize): SxObject => {
  if (size === "grow") return { flex: "1 1 0", maxWidth: "100%" };
  if (size === "auto")
    return { flex: "0 0 auto", width: "auto", maxWidth: "none" };
  return {
    flex: "0 0 auto",
    width: `calc(100% * ${size} / 12 - (12 - ${size}) * (var(--grid-col-gap, 0px) / 12))`,
  };
};

interface ColProps {
  size?: Responsive<ColSize>;
  offset?: Responsive<number>;
  flexGrow?: Responsive<number>;
  padding?: SpacingValue;
  paddingTop?: SpacingValue;
  paddingBottom?: SpacingValue;
  paddingLeft?: SpacingValue;
  paddingRight?: SpacingValue;
  paddingX?: SpacingValue;
  paddingY?: SpacingValue;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export const Col = ({ size, offset, style, ...props }: ColProps) => {
  // Expand a responsive size into per-breakpoint flex/width declarations.
  const sizeStyles: SxObject = {};
  if (size !== undefined) {
    const entries =
      typeof size === "object"
        ? Object.entries(size as Record<string, ColSize>)
        : [["xs", size as ColSize] as const];
    for (const [bp, s] of entries) {
      for (const [prop, val] of Object.entries(sizeSx(s))) {
        sizeStyles[prop] = { ...(sizeStyles[prop] ?? {}), [bp]: val };
      }
    }
  }

  return (
    <Box
      style={mergeSx(
        { minWidth: 0, boxSizing: "border-box" },
        sizeStyles,
        offset !== undefined
          ? {
              marginLeft: mapResponsive(
                offset,
                (o) =>
                  `calc(100% * ${o} / 12 + var(--grid-col-gap, 0px) * ${o} / 12)`,
              ),
            }
          : {},
        style,
      )}
      {...props}
    />
  );
};
