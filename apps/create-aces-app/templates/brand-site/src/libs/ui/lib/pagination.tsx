"use client";

import React, { useState } from "react";

import { Icon } from "./icons";
import { cn } from "./system";

/**
 * tone action:  current page filled with the action color (default)
 *      neutral: current page on a subtle tint
 * Hooks: pagination (data-tone), pagination-list, pagination-item
 * (aria-current="page" on the current one), pagination-ellipsis.
 * Looks: skin/pagination.css.
 */
export type PaginationTone = "action" | "neutral";

export interface PaginationProps {
  tone?: PaginationTone;
  count?: number;
  page?: number;
  defaultPage?: number;
  boundaryCount?: number;
  siblingCount?: number;
  onChange?: (event: React.ChangeEvent<unknown>, page: number) => void;
  /** Spacing via classes (my-10). */
  className?: string;
  style?: React.CSSProperties;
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

// Current page keeps a ring in Unstyled; the skin fills it.
const itemClass =
  "mx-[3px] inline-flex h-8 min-w-8 cursor-pointer items-center justify-center px-1.5 text-sm disabled:cursor-default aria-[current=page]:border aria-[current=page]:border-border";

export function Pagination({
  tone = "action",
  count = 1,
  page,
  defaultPage = 1,
  boundaryCount = 1,
  siblingCount = 1,
  onChange,
  className,
  style,
}: PaginationProps) {
  const [internal, setInternal] = useState(defaultPage);
  const current = page ?? internal;

  const go = (event: React.MouseEvent<HTMLButtonElement>, next: number) => {
    if (next < 1 || next > count || next === current) return;
    if (page === undefined) setInternal(next);
    onChange?.(event as unknown as React.ChangeEvent<unknown>, next);
  };

  return (
    <nav
      data-slot="pagination"
      data-tone={tone}
      aria-label="pagination navigation"
      className={className}
      style={style}
    >
      <ul
        data-slot="pagination-list"
        className="m-0 flex list-none flex-wrap items-center p-0"
      >
        <li>
          <button
            type="button"
            data-slot="pagination-item"
            data-variant="previous"
            aria-label="Go to previous page"
            className={itemClass}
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
                  data-slot="pagination-item"
                  data-variant="page"
                  aria-label={
                    item === current ? `page ${item}` : `Go to page ${item}`
                  }
                  aria-current={item === current ? "page" : undefined}
                  className={itemClass}
                  onClick={(e) => go(e, item)}
                >
                  {item}
                </button>
              ) : (
                <span
                  data-slot="pagination-ellipsis"
                  className="mx-[3px] inline-flex h-8 min-w-8 items-center justify-center px-1.5 text-sm"
                >
                  …
                </span>
              )}
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            data-slot="pagination-item"
            data-variant="next"
            aria-label="Go to next page"
            className={itemClass}
            disabled={current >= count}
            onClick={(e) => go(e, current + 1)}
          >
            <Icon icon="ChevronRight" size={20} />
          </button>
        </li>
      </ul>
    </nav>
  );
}
