"use client";

import React, { useState } from "react";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";

import { Icon } from "./icons";
import { cn, renderSx } from "./system";

type PaginationColor = "primary" | "secondary" | "standard";

export interface PaginationProps {
  color?: PaginationColor;
  count?: number;
  page?: number;
  defaultPage?: number;
  boundaryCount?: number;
  siblingCount?: number;
  onChange?: (event: React.ChangeEvent<unknown>, page: number) => void;
  marginY?: ResponsiveSpacing;
  marginX?: ResponsiveSpacing;
  marginTop?: ResponsiveSpacing;
  marginBottom?: ResponsiveSpacing;
  marginRight?: ResponsiveSpacing;
  marginLeft?: ResponsiveSpacing;
  style?: CustomCssProps;
}

type Item = number | "start-ellipsis" | "end-ellipsis";

const range = (start: number, end: number) =>
  Array.from({ length: Math.max(end - start + 1, 0) }, (_, i) => start + i);

/** Same page-list algorithm as MUI usePagination. */
const pageItems = (
  count: number,
  page: number,
  boundaryCount: number,
  siblingCount: number,
): Item[] => {
  const startPages = range(1, Math.min(boundaryCount, count));
  const endPages = range(
    Math.max(count - boundaryCount + 1, boundaryCount + 1),
    count,
  );
  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    count - boundaryCount - 1,
  );
  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2
      ? (["start-ellipsis"] as Item[])
      : boundaryCount + 1 < count - boundaryCount
        ? [boundaryCount + 1]
        : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < count - boundaryCount - 1
      ? (["end-ellipsis"] as Item[])
      : count - boundaryCount > boundaryCount
        ? [count - boundaryCount]
        : []),
    ...endPages,
  ];
};

const selectedColor: Record<PaginationColor, string> = {
  primary:
    "aria-[current=page]:bg-primary aria-[current=page]:text-primary-contrast aria-[current=page]:hover:bg-primary-dark",
  secondary:
    "aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-contrast aria-[current=page]:hover:bg-secondary-dark",
  standard: "aria-[current=page]:bg-black/[0.08]",
};

const itemClass =
  "inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-2xl bg-transparent px-1.5 text-sm text-black/[0.87] transition-colors duration-200 hover:bg-black/[0.04] disabled:cursor-default disabled:opacity-[0.38] disabled:hover:bg-transparent focus-visible:bg-black/[0.12] focus-visible:outline-none";

export function Pagination({
  color = "primary",
  count = 1,
  page,
  defaultPage = 1,
  boundaryCount = 1,
  siblingCount = 1,
  onChange,
  marginY,
  marginX,
  marginTop,
  marginBottom,
  marginRight,
  marginLeft,
  style,
}: PaginationProps) {
  const [internal, setInternal] = useState(defaultPage);
  const current = page ?? internal;
  const { className, styles } = renderSx([
    { marginX, marginY, marginTop, marginBottom, marginRight, marginLeft },
    style,
  ]);

  const go = (event: React.MouseEvent<HTMLButtonElement>, next: number) => {
    if (next < 1 || next > count || next === current) return;
    if (page === undefined) setInternal(next);
    onChange?.(event as unknown as React.ChangeEvent<unknown>, next);
  };

  return (
    <>
      {styles}
      <nav aria-label="pagination navigation" className={className}>
        <ul className="m-0 flex list-none flex-wrap items-center p-0">
          <li>
            <button
              type="button"
              aria-label="Go to previous page"
              className={cn(itemClass, "mx-[3px]")}
              disabled={current <= 1}
              onClick={(e) => go(e, current - 1)}
            >
              <Icon icon="ChevronLeft" size={20} />
            </button>
          </li>
          {pageItems(count, current, boundaryCount, siblingCount).map(
            (item, i) => (
              <li key={`${item}-${i}`}>
                {typeof item === "number" ? (
                  <button
                    type="button"
                    aria-label={
                      item === current ? `page ${item}` : `Go to page ${item}`
                    }
                    aria-current={item === current ? "page" : undefined}
                    className={cn(itemClass, "mx-[3px]", selectedColor[color])}
                    onClick={(e) => go(e, item)}
                  >
                    {item}
                  </button>
                ) : (
                  <span className="mx-[3px] inline-flex h-8 min-w-8 items-center justify-center px-1.5 text-sm">
                    …
                  </span>
                )}
              </li>
            ),
          )}
          <li>
            <button
              type="button"
              aria-label="Go to next page"
              className={cn(itemClass, "mx-[3px]")}
              disabled={current >= count}
              onClick={(e) => go(e, current + 1)}
            >
              <Icon icon="ChevronRight" size={20} />
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
