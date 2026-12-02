"use client";

import React, { useState } from "react";
import { Select as BaseSelect } from "@base-ui/react/select";

import type { CustomCssProps, SelectOption, Size } from "@aces/types";

import { Checkbox } from "./checkbox";
import { FormControl } from "./form";
import { Icon } from "./icons";
import { cn } from "./system";

/**
 * MUI-compatible change event: handlers read `event.target.value`.
 * Kept non-generic on purpose (callers annotate `SelectChangeEvent<string>`
 * under a `@ts-expect-error`).
 */
export type SelectChangeEvent = {
  target: { value: unknown; name?: string };
  nativeEvent?: Event;
};

interface SelectProps {
  id?: string;
  label?: React.ReactNode;
  value?: unknown;
  defaultValue?: unknown;
  options: SelectOption[];
  fullWidth?: boolean;
  multiple?: boolean;
  size?: Size;
  variant?: "outlined" | "standard" | "filled";
  itemsMaxHeight?: number | "auto";
  showCheckbox?: boolean;
  prependIcon?: React.ReactNode;
  style?: CustomCssProps;
  renderValue?: (value: unknown) => React.ReactNode;
  onChange?: (event: SelectChangeEvent, child?: React.ReactNode) => void;
  onClear?: () => void;
}

const hasValue = (v: unknown) =>
  Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== "";

export const Select = ({
  id,
  label,
  value,
  options,
  fullWidth = true,
  multiple = false,
  variant = "outlined",
  itemsMaxHeight = "auto",
  size,
  showCheckbox = false,
  prependIcon,
  style,
  renderValue,
  onChange,
  defaultValue,
  onClear,
}: SelectProps) => {
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState<unknown>(
    defaultValue ?? (multiple ? [] : ""),
  );
  const current = value !== undefined ? value : internal;
  const filled = hasValue(current);
  const showClear = Boolean(onClear) && filled;
  const labelId = `${typeof label === "string" ? label : (id ?? "select")}-select-label`;

  const display = renderValue
    ? renderValue(current)
    : Array.isArray(current)
      ? options
          .filter((o) => current.includes(o.value))
          .map((o) => o.label)
          .join(", ")
      : options.find((o) => o.value === current)?.label;

  const floating = filled || open || Boolean(prependIcon);
  const outlined = variant === "outlined";

  return (
    <FormControl
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      style={{ minWidth: "200px", ...(style as object) }}
    >
      <BaseSelect.Root
        id={id}
        multiple={multiple}
        value={(filled ? current : multiple ? [] : null) as never}
        onValueChange={(next, details) => {
          const v = next ?? (multiple ? [] : "");
          if (value === undefined) setInternal(v);
          onChange?.({
            target: { value: v, name: id },
            nativeEvent: details.event,
          });
        }}
        open={open}
        onOpenChange={setOpen}
      >
        <div className="relative w-full">
          {label && (
            <label
              id={labelId}
              className={cn(
                "pointer-events-none absolute left-0 top-0 z-[1] max-w-[calc(100%-24px)] origin-top-left truncate text-text transition-transform duration-200",
                floating
                  ? "translate-x-[14px] -translate-y-[9px] scale-75 bg-white px-1"
                  : "translate-x-[14px] translate-y-[11px] scale-100",
                outlined ? "" : "!translate-x-0",
              )}
            >
              {label}
            </label>
          )}
          <BaseSelect.Trigger
            aria-labelledby={label ? labelId : undefined}
            className={cn(
              "group flex min-h-[44px] w-full cursor-pointer items-center gap-2 bg-transparent pl-[14px] text-left text-base text-text outline-none",
              outlined
                ? "rounded-[2.5px] border border-black/[0.23] hover:border-black focus-visible:border-2 focus-visible:border-primary data-[popup-open]:border-2 data-[popup-open]:border-primary"
                : "border-b border-black/[0.42] focus-visible:border-b-2 focus-visible:border-primary",
              showClear ? "pr-10" : "pr-8",
            )}
          >
            {prependIcon && (
              <span className="flex max-h-8 items-center text-black/[0.54]">
                {prependIcon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{display ?? "​"}</span>
            <BaseSelect.Icon className="pointer-events-none absolute right-[7px] top-1/2 flex -translate-y-1/2 text-black/[0.54] transition-transform group-data-[popup-open]:rotate-180">
              <Icon icon="ArrowDropDown" size={24} />
            </BaseSelect.Icon>
          </BaseSelect.Trigger>
          {showClear && (
            <button
              type="button"
              aria-label="clear selection"
              className="absolute right-7 top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-transparent p-[5px] text-black/[0.54] hover:bg-black/[0.04]"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onClear?.();
              }}
            >
              <Icon icon="Close" size={20} />
            </button>
          )}
        </div>
        <BaseSelect.Portal>
          <BaseSelect.Positioner
            alignItemWithTrigger={false}
            sideOffset={8}
            className="z-[1300] outline-none"
          >
            <BaseSelect.Popup
              className="min-w-[var(--anchor-width)] overflow-y-auto rounded-[0.5rem] bg-white py-2 shadow-[0px_1px_12px_rgba(0,0,0,0.15)] outline-none transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0"
              style={{
                maxHeight:
                  itemsMaxHeight === "auto" ? undefined : itemsMaxHeight,
              }}
            >
              <BaseSelect.List>
                {options.map((option) => {
                  const checked = Array.isArray(current)
                    ? current.includes(option.value)
                    : current === option.value;
                  return (
                    <BaseSelect.Item
                      key={option.value}
                      value={option.value}
                      className="flex min-h-12 cursor-pointer select-none items-center px-[0.625rem] py-1.5 text-base outline-none data-[highlighted]:bg-black/[0.04] data-[selected]:bg-primary/[0.08] data-[selected]:data-[highlighted]:bg-primary/[0.12]"
                    >
                      {showCheckbox && (
                        <Checkbox checked={checked} size={size} />
                      )}
                      <BaseSelect.ItemText className="my-1 flex-1">
                        {option.label}
                      </BaseSelect.ItemText>
                    </BaseSelect.Item>
                  );
                })}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </FormControl>
  );
};
