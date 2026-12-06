"use client";

import React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";

import { cn } from "./system";

/*
 * Hooks: tabs (data-variant, data-border), tabs-list, tabs-indicator,
 * tab (data-active from Base UI). Looks: skin/tabs.css.
 */

export interface TabsProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value?: any;
  variant?: "standard" | "scrollable" | "fullWidth";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange?: (event: Event | undefined, value: any) => void;
  /** Rule under the whole tab row. */
  showBorder?: boolean;
  /** Spacing via classes (mt-6). */
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function Tabs({
  value,
  variant = "standard",
  onChange,
  children,
  showBorder,
  className,
  style,
}: TabsProps) {
  return (
    <BaseTabs.Root
      data-slot="tabs"
      data-variant={variant}
      data-border={showBorder ? "" : undefined}
      value={value}
      onValueChange={(next, details) => onChange?.(details.event, next)}
      className={cn(
        "relative flex min-h-12 overflow-hidden",
        showBorder &&
          "before:absolute before:bottom-0 before:h-0.5 before:w-full before:bg-border before:content-['']",
        className,
      )}
      style={style}
    >
      <BaseTabs.List
        data-slot="tabs-list"
        className={cn(
          "relative flex p-px",
          variant === "scrollable" && "overflow-x-auto [scrollbar-width:none]",
          variant === "fullWidth" && "[&>*]:flex-1",
        )}
      >
        {children}
        <BaseTabs.Indicator
          data-slot="tabs-indicator"
          className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-current transition-[left,width] duration-300"
        />
      </BaseTabs.List>
    </BaseTabs.Root>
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
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Selected tabs get `data-active` (Base UI). */
export function Tab({ label, value, children, className, ...props }: TabProps) {
  return (
    <BaseTabs.Tab
      data-slot="tab"
      value={value}
      className={cn(
        "inline-flex min-h-12 max-w-[360px] min-w-[90px] shrink-0 cursor-pointer items-center justify-center px-4 py-3 text-sm leading-tight data-[disabled]:cursor-default data-[disabled]:opacity-40",
        className,
      )}
      {...props}
    >
      {label}
      {children}
    </BaseTabs.Tab>
  );
}
