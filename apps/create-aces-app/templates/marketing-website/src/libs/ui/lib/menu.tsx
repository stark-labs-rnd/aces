"use client";

import React, { useState } from "react";

import type { CustomCssProps, Size } from "@aces/types";
import { headerFont, palette, typography } from "@aces/theme";

import { Box } from "./box";
import { Icon } from "./icons";
import { cn, mergeSx, type Responsive } from "./system";

/*
 * Navigation menus (replaces MUI MenuList / MenuItem / ListItemText).
 * Hover/focus driven dropdowns; markup is ul[role=menu] > li[role=menuitem].
 */

export interface MenuProps {
  textAlign?: Responsive<string>;
  flexDirection?: Responsive<string>;
  alignItems?: Responsive<string>;
  gap?: Responsive<number | string>;
  columnGap?: Responsive<number | string>;
  columns?: {
    xs: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  children?: React.ReactNode;
}

export const Menu = ({
  textAlign = "left",
  flexDirection = "row",
  alignItems = "center",
  gap = 0,
  columnGap = 0,
  columns,
  children,
}: MenuProps) => {
  const isGrid = Boolean(columns);

  return (
    <nav>
      <Box
        component="ul"
        role="menu"
        className="m-0 list-none py-2"
        style={{
          display: isGrid ? "grid" : "flex",
          flexDirection,
          gridTemplateColumns: isGrid
            ? {
                xs: `repeat(${columns?.xs}, 1fr)`,
                sm: `repeat(${columns?.sm}, 1fr)`,
                md: `repeat(${columns?.md}, 1fr)`,
                lg: `repeat(${columns?.lg}, 1fr)`,
                xl: `repeat(${columns?.xl}, 1fr)`,
              }
            : "auto",
          alignItems,
          textAlign,
          gap,
          columnGap,
        }}
      >
        {children}
      </Box>
    </nav>
  );
};

const itemBase =
  "relative flex min-h-0 cursor-pointer items-center justify-start whitespace-break-spaces no-underline outline-none hover:bg-black/[0.04] focus-visible:bg-black/[0.12]";

const ItemText = ({
  children,
  header = false,
}: {
  children?: React.ReactNode;
  header?: boolean;
}) => (
  <Box
    style={{
      flex: "1 1 auto",
      minWidth: 0,
      marginY: "4px",
      textAlign: "left",
      fontSize: "inherit",
      fontWeight: 400,
      "& > span": {
        display: "block",
        fontSize: typography.subtitle2.fontSize,
        ...(header
          ? { fontFamily: headerFont.style.fontFamily }
          : { paddingY: "0.25rem" }),
      },
    }}
  >
    <span>{children}</span>
  </Box>
);

interface MenuItemProps {
  size?: Size;
  nested?: boolean;
  noPadding?: boolean;
  hoverUnderline?: boolean;
  disableGutters?: boolean;
  onMouseEnter?: React.MouseEventHandler<HTMLElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLElement>;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

export const DropDownMenu = ({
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
      className={cn(
        itemBase,
        "transition-opacity duration-100 ease-in-out starting:opacity-0 hover:no-underline",
      )}
      style={mergeSx(
        {
          paddingTop: "1.75rem",
          paddingBottom: "1.75rem",
          paddingLeft: { lg: "1rem", xl: "1.25rem" },
          paddingRight: { lg: "1rem", xl: "1.25rem" },
        },
        style,
      )}
      onFocus={() => setOpen(true)}
      onMouseEnter={onMouseEnter ?? (() => setOpen(true))}
      onMouseLeave={onMouseLeave ?? (() => setOpen(false))}
    >
      <Box style={{ alignItems: "center", display: "flex" }}>
        <ItemText header>
          {React.Children.toArray(children).filter(
            (child) => React.isValidElement(child) && child.type !== SubMenu,
          )}
        </ItemText>
        {hasNestedMenu && (
          <Icon
            icon={open ? "ExpandLess" : "ExpandMore"}
            size={20}
            color={palette.text.primary}
            marginLeft={1}
          />
        )}
      </Box>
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
  style,
  children,
}: MenuItemProps) => (
  <Box
    component="li"
    role="menuitem"
    tabIndex={-1}
    className={itemBase}
    style={mergeSx(
      {
        paddingTop: noPadding ? 0 : nested ? "0.5rem" : "1.5rem",
        paddingBottom: noPadding ? 0 : nested ? "0.5rem" : "1.5rem",
        paddingLeft: disableGutters
          ? 0
          : { xs: ".5rem", lg: ".5rem", xl: "1rem" },
        paddingRight: disableGutters
          ? 0
          : { xs: ".5rem", lg: ".5rem", xl: "1rem" },
        "&:hover": {
          textDecoration: hoverUnderline ? "underline" : "none",
          ...(hoverUnderline && { backgroundColor: "transparent" }),
        },
      },
      style,
    )}
  >
    <Box style={{ alignItems: "center", display: "flex" }}>
      <ItemText>{children}</ItemText>
    </Box>
  </Box>
);

interface SubMenuProps {
  boxShadow?: boolean;
  minWidth?: string;
  position?: "left" | "right" | "center";
  children?: React.ReactNode;
}

export const SubMenu = ({
  children,
  boxShadow = true,
  minWidth = "180px",
  position = "right",
}: SubMenuProps) => (
  <Box
    component="ul"
    role="menu"
    className="m-0 flex list-none flex-col"
    style={{
      paddingY: "12px",
      paddingX: "10px",
      position: "absolute",
      top: "calc(100% - 12px)",
      left: position === "left" ? 0 : position === "center" ? "50%" : "auto",
      right: position === "right" ? 0 : "auto",
      transform: position === "center" ? "translateX(-50%)" : "none",
      minWidth,
      width: "calc(100% + 10px)",
      height: "auto",
      backgroundColor: palette.common.white,
      border: `1px solid ${palette.grey[200]}`,
      borderRadius: "10px",
      color: palette.text.primary,
      zIndex: 99,
      boxShadow: boxShadow ? "0px 1px 2px 0px rgba(0, 0, 0, 0.25)" : "none",
    }}
  >
    {children}
  </Box>
);
