"use client";

import React, { useState } from "react";
import { Select as BaseSelect } from "@base-ui/react/select";

import type { SelectOption, Size } from "@aces/types";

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
  /** Classes / styles for the wrapping form control. */
  className?: string;
  style?: React.CSSProperties;
  renderValue?: (value: unknown) => React.ReactNode;
  onChange?: (event: SelectChangeEvent, child?: React.ReactNode) => void;
  onClear?: () => void;
}

const hasValue = (v: unknown) =>
  Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== "";

/*
 * Hooks: select (data-variant), select-label (data-state floating|resting),
 * select-trigger (data-popup-open), select-icon, select-clear,
 * select-popup (a page surface), select-item (data-highlighted,
 * data-selected). Looks: skin/form-controls.css.
 */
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
  className,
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
      className={cn("min-w-[200px]", className)}
      style={style}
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
        <div
          data-slot="select"
          data-variant={variant}
          className="relative w-full"
        >
          {label && (
            <label
              id={labelId}
              data-slot="select-label"
              data-state={floating ? "floating" : "resting"}
              className={cn(
                "pointer-events-none absolute top-0 left-0 z-[1] max-w-[calc(100%-24px)] origin-top-left truncate transition-transform duration-200",
                floating
                  ? "-translate-y-[9px] scale-75 px-1"
                  : "translate-y-[11px] scale-100",
                outlined ? "translate-x-[14px]" : "translate-x-0",
              )}
            >
              {label}
            </label>
          )}
          <BaseSelect.Trigger
            data-slot="select-trigger"
            aria-labelledby={label ? labelId : undefined}
            className={cn(
              "group flex min-h-[44px] w-full cursor-pointer items-center gap-2 pl-[14px] text-left text-base",
              // Width only; the skin colors it (--color-border).
              outlined ? "border border-border" : "border-b border-border",
              showClear ? "pr-10" : "pr-8",
            )}
          >
            {prependIcon && (
              <span className="flex max-h-8 items-center text-muted">
                {prependIcon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{display ?? "​"}</span>
            <BaseSelect.Icon
              data-slot="select-icon"
              className="pointer-events-none absolute top-1/2 right-[7px] flex -translate-y-1/2 text-muted transition-transform group-data-[popup-open]:rotate-180"
            >
              <Icon icon="ArrowDropDown" size={24} />
            </BaseSelect.Icon>
          </BaseSelect.Trigger>
          {showClear && (
            <button
              type="button"
              data-slot="select-clear"
              aria-label="clear selection"
              className="absolute top-1/2 right-7 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full p-[5px] text-muted"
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
              data-slot="select-popup"
              data-surface="page"
              className="min-w-[var(--anchor-width)] overflow-y-auto border border-border py-2 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0"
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
                      data-slot="select-item"
                      className="flex min-h-12 cursor-pointer items-center px-[0.625rem] py-1.5 text-base select-none data-[highlighted]:bg-subtle"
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
