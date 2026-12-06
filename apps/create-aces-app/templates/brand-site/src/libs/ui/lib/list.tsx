import React from "react";

import { Box } from "./box";
import { cn } from "./system";

/* Hooks: list, list-item, list-item-button (data-state="active" when selected). */

interface ListItemButtonProps {
  alignItems?: "flex-start" | "center";
  selected?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const ListItemButton = ({
  alignItems = "flex-start",
  selected,
  onClick,
  children,
  style,
  className,
}: ListItemButtonProps) => (
  <Box
    component="div"
    role="button"
    tabIndex={0}
    data-slot="list-item-button"
    data-state={selected ? "active" : undefined}
    data-selected={selected ? "" : undefined}
    aria-selected={selected}
    onClick={onClick}
    onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        (e.currentTarget as HTMLElement).click();
      }
    }}
    className={cn(
      "relative flex w-full cursor-pointer px-4 py-2 text-left",
      alignItems === "center" ? "items-center" : "items-start",
      className,
    )}
    style={style}
  >
    {children}
  </Box>
);

interface ListItemProps {
  component?: React.ElementType;
  disablePadding?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLElement>;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const ListItem = ({
  component = "li",
  disablePadding,
  className,
  ...props
}: ListItemProps) => (
  <Box
    component={component}
    data-slot="list-item"
    className={cn(
      "relative flex w-full items-center justify-start text-left",
      !disablePadding && "px-4 py-2",
      className,
    )}
    {...props}
  />
);

interface ListProps {
  component?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const List = ({ component = "ul", className, ...rest }: ListProps) => (
  <Box
    component={component}
    data-slot="list"
    className={cn("relative m-0 list-none py-2 pl-0", className)}
    {...rest}
  />
);
