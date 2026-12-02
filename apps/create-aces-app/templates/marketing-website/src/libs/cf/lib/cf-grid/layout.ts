import { clsx } from "clsx";

import type { CfGridItemsStyleTypes, CfVerticalAlignment } from "@aces/types";
import type { CSSProperties } from "react";

type Surface = "page" | "alt" | "accent";

/** Shared markup props for CfGrid (server) and CfGridClientRender. */

const ITEM_VARIANT = {
  "No Style": "none",
  Borders: "borders",
  Cards: "cards",
} as const;

/** Items style → data-variant ("none" | "borders" | "cards"). */
export const gridVariant = (gridItemsStyle: CfGridItemsStyleTypes) =>
  ITEM_VARIANT[gridItemsStyle] ?? "none";

const ALIGN = {
  Top: "items-start",
  Center: "items-center",
  Bottom: "items-end",
};

/** Root: one column on mobile, two from sm (3+ columns), all from md. */
export const gridRowProps = (
  gridColumnCount: number,
  showDividers: boolean,
) => ({
  "data-slot": "grid-items",
  className: clsx(
    "grid grid-cols-1 gap-y-10 md:grid-cols-[repeat(var(--grid-cols),minmax(0,1fr))]",
    gridColumnCount >= 3 && "sm:grid-cols-2",
    showDividers ? "gap-x-6" : "gap-x-12",
  ),
  style: { "--grid-cols": gridColumnCount || 1 } as CSSProperties,
});

/** Grid item: variant hook for the skin, vertical alignment, card padding. */
export const gridItemProps = (
  gridItemsStyle: CfGridItemsStyleTypes,
  verticalAlignment: CfVerticalAlignment,
  surface: Surface = "page",
) => {
  const variant = gridVariant(gridItemsStyle);
  return {
    "data-slot": "grid-item",
    "data-variant": variant,
    "data-surface": variant === "cards" ? surface : undefined,
    className: clsx(
      "min-w-0",
      variant !== "none" && ["flex", ALIGN[verticalAlignment] ?? ALIGN.Top],
      variant === "borders" && "max-w-[var(--container-text)]",
      variant === "cards" && "p-8",
    ),
  };
};

/** Rich Text Section background → card surface. */
export const cardSurface = (
  backgroundColor?: "None" | "Neutral" | "Primary" | null,
): Surface =>
  backgroundColor === "Neutral"
    ? "alt"
    : backgroundColor === "Primary"
      ? "accent"
      : "page";
