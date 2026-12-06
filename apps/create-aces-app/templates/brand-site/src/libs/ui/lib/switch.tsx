"use client";

import React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";

import { cn } from "./system";

/** action: checked in the action color (default); neutral: on-surface. */
export type SwitchTone = "action" | "neutral";

interface SwitchProps {
  tone?: SwitchTone;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  onChange?: (event: Event | undefined, checked: boolean) => void;
  size?: "small" | "medium";
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Track + thumb on Base UI Switch (data-checked / data-disabled).
 * Hooks: switch (data-tone, data-size), switch-thumb.
 * Colors: skin/form-controls.css. Unstyled: bordered track, current-color thumb.
 */
export const Switch = ({
  tone = "action",
  checked,
  defaultChecked,
  disabled,
  name,
  onChange,
  size = "medium",
  className,
  style,
}: SwitchProps) => {
  const small = size === "small";
  return (
    <BaseSwitch.Root
      data-slot="switch"
      data-tone={tone}
      data-size={size}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled}
      name={name}
      onCheckedChange={(next, details) => onChange?.(details.event, next)}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-border data-[disabled]:cursor-default data-[disabled]:opacity-40",
        small ? "mx-[7px] h-[10px] w-[26px]" : "mx-3 h-[14px] w-[34px]",
        className,
      )}
      style={style}
    >
      <BaseSwitch.Thumb
        data-slot="switch-thumb"
        className={cn(
          "absolute -left-[3px] rounded-full bg-[var(--switch-thumb,currentColor)] transition-transform duration-150",
          small
            ? "size-4 data-[checked]:translate-x-4"
            : "size-5 data-[checked]:translate-x-5",
        )}
      />
    </BaseSwitch.Root>
  );
};
