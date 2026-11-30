"use client";

import React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";

import type { CustomCssProps, Size } from "@aces/types";

import { cn, renderSx } from "./system";

export interface CheckboxProps {
  size?: Size;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  onChange?: (event: Event | undefined, checked: boolean) => void;
  style?: CustomCssProps;
}

const sizes: Record<Size, { box: string; icon: number }> = {
  small: { box: "size-[14px] mx-[0.375rem] my-[0.125rem]", icon: 12 },
  medium: { box: "size-4 mx-[7px] my-1", icon: 14 },
  large: { box: "size-5 mx-2 my-[0.375rem]", icon: 16 },
};

/** Square checkbox matching the old ACES MUI theme override. */
export function Checkbox({
  size = "medium",
  checked,
  defaultChecked,
  disabled,
  name,
  value,
  onChange,
  style,
}: CheckboxProps) {
  const { className, styles } = renderSx(style);
  return (
    <>
      {styles}
      <BaseCheckbox.Root
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        name={name}
        value={value}
        onCheckedChange={(next, details) => onChange?.(details.event, next)}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[0.125rem] border border-border-input bg-white p-0 text-primary shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_1px_1px_3px_1px_rgba(0,0,0,0.05)] transition-[border-color] duration-150 ease-in-out hover:border-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-primary data-[checked]:border-primary data-[disabled]:cursor-default data-[disabled]:opacity-40 [label:hover_&]:border-primary",
          sizes[size].box,
          className,
        )}
      >
        <BaseCheckbox.Indicator className="flex">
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
    </>
  );
}
