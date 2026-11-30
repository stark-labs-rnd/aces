import React from "react";

import type { CustomCssProps } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

interface ListItemButtonProps {
  alignItems?: "flex-start" | "center";
  selected?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  style?: CustomCssProps;
  className?: string;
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
    data-selected={selected ? "" : undefined}
    aria-selected={selected}
    onClick={onClick}
    onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        (e.currentTarget as HTMLElement).click();
      }
    }}
    display="flex"
    alignItems={alignItems}
    className={cn(
      "relative w-full cursor-pointer px-4 py-2 text-left transition-colors hover:bg-black/[0.04] focus-visible:bg-black/[0.08] focus-visible:outline-none data-[selected]:bg-primary/[0.08]",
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
  style?: CustomCssProps;
  className?: string;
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
    display="flex"
    alignItems="center"
    className={cn(
      "relative w-full justify-start text-left",
      !disablePadding && "px-4 py-2",
      className,
    )}
    {...props}
  />
);

interface ListProps {
  component?: React.ElementType;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export const List = ({ component = "ul", className, ...rest }: ListProps) => (
  <Box
    component={component}
    className={cn("relative m-0 list-none py-2 pl-0", className)}
    {...rest}
  />
);
