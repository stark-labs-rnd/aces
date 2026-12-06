import React from "react";

import { cn } from "./system";

interface BreadcrumbsProps {
  children?: React.ReactNode;
  separator?: React.ReactNode;
  "aria-label"?: string;
  maxItems?: number;
  /** Spacing and overrides via classes (mt-6, mb-4). */
  className?: string;
  style?: React.CSSProperties;
}

/** Hooks: breadcrumbs, breadcrumbs-list, breadcrumbs-item, breadcrumbs-separator. */
export function Breadcrumbs({
  "aria-label": ariaLabel = "breadcrumb",
  children,
  separator = "/",
  maxItems = 8,
  className,
  style,
}: BreadcrumbsProps) {
  let items = React.Children.toArray(children).filter(Boolean);
  if (items.length > maxItems) {
    items = [items[0], <span key="ellipsis">…</span>, items[items.length - 1]];
  }

  return (
    <nav
      data-slot="breadcrumbs"
      aria-label={ariaLabel}
      className={cn("text-muted", className)}
      style={style}
    >
      <ol
        data-slot="breadcrumbs-list"
        className="m-0 flex list-none flex-wrap items-center p-0"
      >
        {items.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <li
                data-slot="breadcrumbs-separator"
                aria-hidden="true"
                className="mx-2 flex select-none"
              >
                {separator}
              </li>
            )}
            <li data-slot="breadcrumbs-item" className="flex items-center">
              {item}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}
