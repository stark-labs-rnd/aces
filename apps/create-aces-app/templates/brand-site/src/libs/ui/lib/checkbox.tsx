"use client";

import React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";

import type { Size } from "@aces/types";

import { cn } from "./system";

export interface CheckboxProps {
  size?: Size;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  onChange?: (event: Event | undefined, checked: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
}

const sizes: Record<Size, { box: string; icon: number }> = {
  small: { box: "size-[14px] mx-[0.375rem] my-[0.125rem]", icon: 12 },
  medium: { box: "size-4 mx-[7px] my-1", icon: 14 },
  large: { box: "size-5 mx-2 my-[0.375rem]", icon: 16 },
};

/**
 * Square checkbox. Base UI sets data-checked / data-disabled; the skin
 * (form-controls.css) colors the box and the check.
 */
export function Checkbox({
  size = "medium",
  checked,
  defaultChecked,
  disabled,
  name,
  value,
  onChange,
  className,
  style,
}: CheckboxProps) {
  return (
    <BaseCheckbox.Root
      data-slot="checkbox"
      data-size={size}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled}
      name={name}
      value={value}
      onCheckedChange={(next, details) => onChange?.(details.event, next)}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center border border-border p-0 data-[disabled]:cursor-default data-[disabled]:opacity-40",
        sizes[size].box,
        className,
      )}
      style={style}
    >
      <BaseCheckbox.Indicator data-slot="checkbox-indicator" className="flex">
        <svg
          width={sizes[size].icon}
          height={sizes[size].icon}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden
        >
          <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
        </svg>
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}
