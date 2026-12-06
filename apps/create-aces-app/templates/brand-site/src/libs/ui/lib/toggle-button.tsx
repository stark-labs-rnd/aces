"use client";

import React, { createContext, useContext } from "react";

import { cn } from "./system";

/*
 * Toggle buttons. Selected buttons get `aria-pressed`, `data-selected` and
 * data-state="active". Hooks: toggle-button-group (data-orientation),
 * toggle-button (data-tone, data-size). Looks: skin/toggle-button.css.
 */

/** neutral: selected on a subtle tint (default); action: in the action color. */
export type ToggleTone = "neutral" | "action";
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
  tone?: ToggleTone;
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

interface ToggleButtonProps {
  value?: ToggleValue;
  children?: React.ReactNode;
  tone?: ToggleTone;
  disabled?: boolean;
  disableFocusRipple?: boolean;
  disableRipple?: boolean;
  fullWidth?: boolean;
  selected?: boolean;
  size?: ToggleSize;
  onChange?: ToggleHandler;
  onClick?: ToggleHandler;
  "aria-label"?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const ToggleButton = ({
  value,
  children,
  tone,
  disabled,
  fullWidth,
  selected,
  size,
  onChange,
  onClick,
  className,
  style,
  "aria-label": ariaLabel,
}: ToggleButtonProps) => {
  const group = useContext(GroupContext);
  const isOn = selected ?? isSelected(value, group?.value);
  const resolvedTone = tone ?? group?.tone ?? "neutral";
  const resolvedSize = size ?? group?.size ?? "medium";
  const isDisabled = disabled ?? group?.disabled ?? false;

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
    <button
      type="button"
      data-slot="toggle-button"
      data-tone={resolvedTone}
      data-size={resolvedSize}
      data-state={isOn ? "active" : undefined}
      data-selected={isOn ? "" : undefined}
      value={value}
      disabled={isDisabled}
      aria-pressed={isOn}
      aria-label={ariaLabel}
      onClick={handleClick}
      className={cn(
        // Token colors keep it usable in Unstyled; the skin retunes them.
        "inline-flex cursor-pointer items-center justify-center border border-border disabled:cursor-default [&:disabled:not([data-selected])]:opacity-40 aria-pressed:bg-subtle",
        sizeClass[resolvedSize],
        (fullWidth ?? group?.fullWidth) && "w-full",
        className,
      )}
      style={style}
    >
      {children}
    </button>
  );
};

interface ToggleButtonGroupProps {
  children?: React.ReactNode;
  tone?: ToggleTone;
  disabled?: boolean;
  exclusive?: boolean;
  fullWidth?: boolean;
  orientation?: "horizontal" | "vertical";
  size?: ToggleSize;
  onChange?: ToggleHandler;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  value?: ToggleValue;
  /** Spacing via classes (my-4). */
  className?: string;
  style?: React.CSSProperties;
}

export const ToggleButtonGroup = ({
  children,
  tone,
  disabled,
  exclusive,
  fullWidth,
  orientation = "horizontal",
  size,
  onChange,
  onClick,
  value,
  className,
  style,
}: ToggleButtonGroupProps) => {
  const vertical = orientation === "vertical";

  return (
    <GroupContext.Provider
      value={{ value, exclusive, tone, size, disabled, fullWidth, onChange }}
    >
      <div
        role="group"
        data-slot="toggle-button-group"
        data-orientation={orientation}
        onClick={onClick}
        className={cn(
          "inline-flex",
          vertical
            ? "flex-col [&>button:not(:first-child)]:-mt-px"
            : "flex-row [&>button:not(:first-child)]:-ml-px",
          fullWidth && "w-full",
          className,
        )}
        style={style}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
};
