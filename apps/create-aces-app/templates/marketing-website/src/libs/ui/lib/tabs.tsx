"use client";

import React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";
import { palette } from "@aces/theme";

import { Box, type BoxProps } from "./box";
import { cn, renderSx } from "./system";

export interface TabsProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value?: any;
  variant?: "standard" | "scrollable" | "fullWidth";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange?: (event: Event | undefined, value: any) => void;
  showBorder?: boolean;
  marginY?: ResponsiveSpacing;
  marginX?: ResponsiveSpacing;
  marginTop?: ResponsiveSpacing;
  marginBottom?: ResponsiveSpacing;
  marginRight?: ResponsiveSpacing;
  marginLeft?: ResponsiveSpacing;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

export function Tabs({
  value,
  variant = "standard",
  onChange,
  children,
  showBorder,
  marginY,
  marginX,
  marginTop,
  marginBottom,
  marginRight,
  marginLeft,
  style,
}: TabsProps) {
  const { className, styles } = renderSx([
    {
      marginX,
      marginY,
      marginTop,
      marginBottom,
      marginRight,
      marginLeft,
      "&:before": showBorder
        ? {
            background: palette.border.light,
            bottom: 0,
            content: '""',
            position: "absolute",
            height: "2px",
            width: "100%",
          }
        : {},
    },
    style,
  ]);

  return (
    <>
      {styles}
      <BaseTabs.Root
        value={value}
        onValueChange={(next, details) => onChange?.(details.event, next)}
        className={cn("relative flex min-h-12 overflow-hidden", className)}
      >
        <BaseTabs.List
          className={cn(
            "relative flex p-px",
            variant === "scrollable" &&
              "overflow-x-auto [scrollbar-width:none]",
            variant === "fullWidth" && "[&>*]:flex-1",
          )}
        >
          {children}
          <BaseTabs.Indicator className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-primary transition-[left,width] duration-300" />
        </BaseTabs.List>
      </BaseTabs.Root>
    </>
  );
}

export interface TabProps {
  label?: React.ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value?: any;
  disabled?: boolean;
  id?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  "aria-label"?: string;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

/** Selected tabs get `data-active` (Base UI). */
export function Tab({ label, value, children, style, ...props }: TabProps) {
  const { className, styles } = renderSx([
    { "&:focus": { outline: "1px solid -webkit-focus-ring-color" } },
    style,
  ]);
  return (
    <>
      {styles}
      <BaseTabs.Tab
        value={value}
        className={(state) =>
          cn(
            "inline-flex min-h-12 min-w-[90px] max-w-[360px] shrink-0 cursor-pointer items-center justify-center bg-transparent px-4 py-3 text-sm font-medium uppercase leading-tight tracking-[0.02857em] text-text-secondary outline-none data-[active]:text-primary data-[disabled]:cursor-default data-[disabled]:opacity-40",
            className,
          )
        }
        {...props}
      >
        {label}
        {children}
      </BaseTabs.Tab>
    </>
  );
}

interface TabPanelProps extends Pick<BoxProps, "style" | "children"> {
  index: number;
  value: number | null;
}

export function TabPanel({ index, value, style, children }: TabPanelProps) {
  return (
    <Box role="tabpanel" hidden={value !== index}>
      {value === index && <Box style={style}>{children}</Box>}
    </Box>
  );
}
