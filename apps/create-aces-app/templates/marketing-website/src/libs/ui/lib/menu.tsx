"use client";

import React, { useState } from "react";

import type { Size } from "@aces/types";

import { Box } from "./box";
import { Icon } from "./icons";
import { cn } from "./system";

/*
 * Navigation menus. Hover/focus driven dropdowns; markup is
 * ul[role=menu] > li[role=menuitem].
 * Hooks: menu, menu-list, menu-item (data-variant="dropdown" | "item",
 * data-state open|closed on dropdowns, data-hover="underline"),
 * menu-item-label (data-variant="header"), submenu (data-position).
 * Looks: skin/menu.css.
 */

export interface MenuProps {
  /** Layout of the list via classes, e.g. "flex-col gap-4" or "grid grid-cols-2". */
  className?: string;
  "aria-label"?: string;
  children?: React.ReactNode;
}

export const Menu = ({
  className,
  "aria-label": ariaLabel,
  children,
}: MenuProps) => (
  <nav data-slot="menu" aria-label={ariaLabel}>
    <ul
      data-slot="menu-list"
      role="menu"
      className={cn(
        "m-0 flex list-none items-center py-2 text-left",
        className,
      )}
    >
      {children}
    </ul>
  </nav>
);

const itemBase =
  "relative flex min-h-0 cursor-pointer items-center justify-start whitespace-break-spaces no-underline";

const ItemText = ({
  children,
  header = false,
}: {
  children?: React.ReactNode;
  header?: boolean;
}) => (
  <span className="my-1 min-w-0 flex-auto text-left">
    <span
      data-slot="menu-item-label"
      data-variant={header ? "header" : undefined}
      className={cn(
        "block text-[length:var(--text-subtitle2)]",
        !header && "py-1",
      )}
    >
      {children}
    </span>
  </span>
);

interface MenuItemProps {
  size?: Size;
  nested?: boolean;
  noPadding?: boolean;
  hoverUnderline?: boolean;
  disableGutters?: boolean;
  onMouseEnter?: React.MouseEventHandler<HTMLElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLElement>;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const DropDownMenu = ({
  className,
  style,
  children,
  onMouseEnter,
  onMouseLeave,
}: MenuItemProps) => {
  const [open, setOpen] = useState(false);

  const hasNestedMenu = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === SubMenu,
  );

  return (
    <Box
      component="li"
      role="menuitem"
      tabIndex={-1}
      data-slot="menu-item"
      data-variant="dropdown"
      data-state={open ? "open" : "closed"}
      className={cn(
        itemBase,
        "py-7 transition-opacity duration-100 ease-in-out starting:opacity-0 lg:px-4 xl:px-5",
        className,
      )}
      style={style}
      onFocus={() => setOpen(true)}
      onMouseEnter={onMouseEnter ?? (() => setOpen(true))}
      onMouseLeave={onMouseLeave ?? (() => setOpen(false))}
    >
      <span className="flex items-center">
        <ItemText header>
          {React.Children.toArray(children).filter(
            (child) => React.isValidElement(child) && child.type !== SubMenu,
          )}
        </ItemText>
        {hasNestedMenu && (
          <Icon
            icon={open ? "ExpandLess" : "ExpandMore"}
            size={20}
            className="ml-1"
          />
        )}
      </span>
      {hasNestedMenu &&
        open &&
        React.Children.map(children, (child) =>
          React.isValidElement(child) && child.type === SubMenu ? child : null,
        )}
    </Box>
  );
};

export const MenuItem = ({
  nested = false,
  disableGutters = false,
  noPadding = false,
  hoverUnderline = false,
  className,
  style,
  children,
}: MenuItemProps) => (
  <Box
    component="li"
    role="menuitem"
    tabIndex={-1}
    data-slot="menu-item"
    data-variant={nested ? "nested" : "item"}
    data-hover={hoverUnderline ? "underline" : undefined}
    className={cn(
      itemBase,
      noPadding ? "py-0" : nested ? "py-2" : "py-6",
      disableGutters ? "px-0" : "px-2 xl:px-4",
      className,
    )}
    style={style}
  >
    <span className="flex items-center">
      <ItemText>{children}</ItemText>
    </span>
  </Box>
);

interface SubMenuProps {
  /** Drop shadow on the panel (skin: data-shadow). */
  boxShadow?: boolean;
  minWidth?: string;
  position?: "left" | "right" | "center";
  className?: string;
  children?: React.ReactNode;
}

const SUBMENU_POSITION = {
  left: "left-0 right-auto",
  right: "left-auto right-0",
  center: "left-1/2 right-auto -translate-x-1/2",
};

/** Dropdown panel: a page surface, so it reads the same on any header. */
export const SubMenu = ({
  children,
  boxShadow = true,
  minWidth = "180px",
  position = "right",
  className,
}: SubMenuProps) => (
  <ul
    data-slot="submenu"
    data-position={position}
    data-shadow={boxShadow ? "" : undefined}
    data-surface="page"
    role="menu"
    className={cn(
      "absolute top-[calc(100%-12px)] z-[99] m-0 flex h-auto w-[calc(100%+10px)] list-none flex-col px-2.5 py-3",
      SUBMENU_POSITION[position],
      className,
    )}
    style={{ minWidth }}
  >
    {children}
  </ul>
);
