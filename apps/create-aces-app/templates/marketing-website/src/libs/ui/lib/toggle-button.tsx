"use client";

import React, { createContext, useContext } from "react";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";

import { cn, renderSx } from "./system";

/*
 * Toggle buttons. Selected buttons get `aria-pressed` and `data-selected`
 * (style them with "&[data-selected]").
 */

type ToggleColor = "standard" | "primary" | "secondary";
type ToggleSize = "small" | "medium" | "large";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ToggleValue = any;
type ToggleHandler = (
  event: React.MouseEvent<HTMLElement>,
  value: ToggleValue,
) => void;

interface GroupContextValue {
  value?: ToggleValue;
  exclusive?: boolean;
  color?: ToggleColor;
  size?: ToggleSize;
  disabled?: boolean;
  fullWidth?: boolean;
  onChange?: ToggleHandler;
}

const GroupContext = createContext<GroupContextValue | null>(null);

const isSelected = (value: ToggleValue, groupValue: ToggleValue) =>
  groupValue === undefined || value === undefined
    ? false
    : Array.isArray(groupValue)
      ? groupValue.includes(value)
      : groupValue === value;

const sizeClass: Record<ToggleSize, string> = {
  small: "p-[7px] text-[0.8125rem]",
  medium: "p-[11px] text-sm",
  large: "p-[15px] text-[0.9375rem]",
};

const selectedColor: Record<ToggleColor, string> = {
  standard: "data-[selected]:bg-black/[0.08] data-[selected]:text-black/[0.87]",
  primary: "data-[selected]:bg-primary/[0.08] data-[selected]:text-primary",
  secondary:
    "data-[selected]:bg-secondary/[0.08] data-[selected]:text-secondary",
};

interface ToggleButtonProps {
  value?: ToggleValue;
  children?: React.ReactNode;
  color?: ToggleColor;
  disabled?: boolean;
  disableFocusRipple?: boolean;
  disableRipple?: boolean;
  fullWidth?: boolean;
  selected?: boolean;
  size?: ToggleSize;
  onChange?: ToggleHandler;
  onClick?: ToggleHandler;
  "aria-label"?: string;
  style?: CustomCssProps;
}

export const ToggleButton = ({
  value,
  children,
  color,
  disabled,
  fullWidth,
  selected,
  size,
  onChange,
  onClick,
  style,
  "aria-label": ariaLabel,
}: ToggleButtonProps) => {
  const group = useContext(GroupContext);
  const isOn = selected ?? isSelected(value, group?.value);
  const resolvedColor = color ?? group?.color ?? "standard";
  const resolvedSize = size ?? group?.size ?? "medium";
  const isDisabled = disabled ?? group?.disabled ?? false;
  const { className, styles } = renderSx(style);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (onClick) {
      onClick(event, value);
      if (event.defaultPrevented) return;
    }
    if (onChange) onChange(event, value);
    else if (group?.onChange) {
      const current = group.value;
      const next = group.exclusive
        ? current === value
          ? null
          : value
        : Array.isArray(current)
          ? current.includes(value)
            ? current.filter((v: ToggleValue) => v !== value)
            : [...current, value]
          : [value];
      group.onChange(event, next);
    }
  };

  return (
    <>
      {styles}
      <button
        type="button"
        value={value}
        disabled={isDisabled}
        aria-pressed={isOn}
        aria-label={ariaLabel}
        data-selected={isOn ? "" : undefined}
        onClick={handleClick}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center rounded-[2.5px] border border-black/[0.12] bg-transparent font-medium uppercase leading-[1.75] tracking-[0.02857em] text-black/[0.54] transition-colors duration-150 hover:bg-black/[0.04] disabled:cursor-default disabled:text-black/[0.26]",
          sizeClass[resolvedSize],
          selectedColor[resolvedColor],
          (fullWidth ?? group?.fullWidth) && "w-full",
          isDisabled && "Mui-disabled",
          className,
        )}
      >
        {children}
      </button>
    </>
  );
};

interface ToggleButtonGroupProps {
  children?: React.ReactNode;
  color?: ToggleColor;
  disabled?: boolean;
  exclusive?: boolean;
  fullWidth?: boolean;
  orientation?: "horizontal" | "vertical";
  size?: ToggleSize;
  onChange?: ToggleHandler;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  value?: ToggleValue;
  style?: CustomCssProps;
  marginY?: ResponsiveSpacing;
  marginX?: ResponsiveSpacing;
  marginTop?: ResponsiveSpacing;
  marginBottom?: ResponsiveSpacing;
  marginLeft?: ResponsiveSpacing;
  marginRight?: ResponsiveSpacing;
}

export const ToggleButtonGroup = ({
  children,
  color,
  disabled,
  exclusive,
  fullWidth,
  orientation = "horizontal",
  size,
  onChange,
  onClick,
  value,
  marginY,
  marginX,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  style,
}: ToggleButtonGroupProps) => {
  const { className, styles } = renderSx([
    { marginY, marginX, marginTop, marginBottom, marginLeft, marginRight },
    style,
  ]);
  const vertical = orientation === "vertical";

  return (
    <GroupContext.Provider
      value={{ value, exclusive, color, size, disabled, fullWidth, onChange }}
    >
      {styles}
      <div
        role="group"
        onClick={onClick}
        className={cn(
          "inline-flex rounded-[2.5px]",
          vertical ? "flex-col" : "flex-row",
          fullWidth && "w-full",
          vertical
            ? "[&>button:not(:first-child)]:-mt-px [&>button:not(:first-child)]:rounded-t-none [&>button:not(:first-child)]:border-t-transparent [&>button:not(:last-child)]:rounded-b-none"
            : "[&>button:not(:first-child)]:-ml-px [&>button:not(:first-child)]:rounded-l-none [&>button:not(:first-child)]:border-l-transparent [&>button:not(:last-child)]:rounded-r-none",
          className,
        )}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
};
