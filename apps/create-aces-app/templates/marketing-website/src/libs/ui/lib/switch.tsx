"use client";

import React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";

import type { CustomCssProps } from "@aces/types";

import { cn, renderSx } from "./system";

type SwitchColor = "primary" | "secondary" | "default";

interface SwitchProps {
  color?: SwitchColor;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  onChange?: (event: Event | undefined, checked: boolean) => void;
  size?: "small" | "medium";
  style?: CustomCssProps;
}

const trackColor: Record<SwitchColor, string> = {
  primary: "data-[checked]:bg-primary/50",
  secondary: "data-[checked]:bg-secondary/50",
  default: "data-[checked]:bg-black/40",
};

const thumbColor: Record<SwitchColor, string> = {
  primary: "data-[checked]:bg-primary",
  secondary: "data-[checked]:bg-secondary",
  default: "data-[checked]:bg-white",
};

/** MUI-look switch (track + thumb) on Base UI Switch. */
export const Switch = ({
  color = "primary",
  checked,
  defaultChecked,
  disabled,
  name,
  onChange,
  size = "medium",
  style,
}: SwitchProps) => {
  const { className, styles } = renderSx(style);
  const small = size === "small";
  return (
    <>
      {styles}
      <BaseSwitch.Root
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        name={name}
        onCheckedChange={(next, details) => onChange?.(details.event, next)}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-black/[0.38] transition-colors duration-150 data-[disabled]:cursor-default data-[disabled]:opacity-40",
          small ? "h-[10px] w-[26px] mx-[7px]" : "h-[14px] w-[34px] mx-3",
          trackColor[color],
          className,
        )}
      >
        <BaseSwitch.Thumb
          className={cn(
            "absolute rounded-full bg-white shadow-[0px_2px_1px_-1px_rgba(0,0,0,0.2),0px_1px_1px_0px_rgba(0,0,0,0.14),0px_1px_3px_0px_rgba(0,0,0,0.12)] transition-transform duration-150",
            small
              ? "-left-[3px] size-4 data-[checked]:translate-x-4"
              : "-left-[3px] size-5 data-[checked]:translate-x-5",
            thumbColor[color],
          )}
        />
      </BaseSwitch.Root>
    </>
  );
};
