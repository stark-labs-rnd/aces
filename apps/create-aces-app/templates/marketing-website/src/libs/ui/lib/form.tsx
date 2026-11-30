import React from "react";

import type { CustomCssProps, Size } from "@aces/types";

import { cn, renderSx } from "./system";

interface FormGroupProps {
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export function FormGroup({ style, className, children }: FormGroupProps) {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <div className={cn("flex flex-col flex-wrap", sxClass, className)}>
        {children}
      </div>
    </>
  );
}

interface FormLabelProps {
  id?: string;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export function FormLabel({ id, style, className, children }: FormLabelProps) {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <label
        id={id}
        className={cn(
          "block overflow-hidden text-ellipsis whitespace-nowrap text-base leading-[1.4375em] text-text",
          sxClass,
          className,
        )}
      >
        {children}
      </label>
    </>
  );
}

interface FormControlProps {
  variant?: "outlined" | "standard" | "filled";
  size?: Size;
  fullWidth?: boolean;
  style?: CustomCssProps;
  className?: string;
  children?: React.ReactNode;
}

export function FormControl({
  fullWidth,
  style,
  className,
  children,
}: FormControlProps) {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <div
        className={cn(
          "relative m-0 inline-flex min-w-0 flex-col border-0 p-0 align-top",
          fullWidth && "w-full",
          sxClass,
          className,
        )}
      >
        {children}
      </div>
    </>
  );
}

interface FormControlLabelProps {
  value?: unknown;
  control: React.ReactElement<Record<string, unknown>>;
  label: React.ReactNode;
  size?: Size;
  checked?: boolean;
  disabled?: boolean;
  onChange?: (event: Event | undefined, checked: boolean) => void;
  style?: CustomCssProps;
  className?: string;
}

const offset: Record<Size, string> = {
  small: "-ml-[0.375rem]",
  medium: "-ml-[7px]",
  large: "-ml-2",
};

/** Label + control (e.g. Checkbox). Props are forwarded to the control like MUI. */
export function FormControlLabel({
  label,
  value,
  size = "medium",
  control,
  checked,
  disabled,
  onChange,
  style,
  className,
}: FormControlLabelProps) {
  const { className: sxClass, styles } = renderSx(style);
  const forwarded: Record<string, unknown> = {};
  if (checked !== undefined && control.props.checked === undefined)
    forwarded.checked = checked;
  if (disabled !== undefined && control.props.disabled === undefined)
    forwarded.disabled = disabled;
  if (onChange && control.props.onChange === undefined)
    forwarded.onChange = onChange;
  if (value !== undefined && control.props.value === undefined)
    forwarded.value = value;
  if (control.props.size === undefined) forwarded.size = size;

  return (
    <>
      {styles}
      <label
        className={cn(
          "m-0 inline-flex cursor-pointer items-center align-middle [-webkit-tap-highlight-color:transparent]",
          offset[size],
          disabled && "cursor-default",
          sxClass,
          className,
        )}
      >
        {React.cloneElement(control, forwarded)}
        <span className="mt-[0.125rem] text-[length:var(--text-body2)] leading-[var(--text-body2--line-height)] text-text">
          {label}
        </span>
      </label>
    </>
  );
}
