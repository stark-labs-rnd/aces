"use client";

import React from "react";

import type { CustomCssProps } from "@aces/types";
import { palette } from "@aces/theme";

import { cn, renderSx } from "./system";

/*
 * Text inputs matching MUI's Input (underline) and OutlinedInput looks.
 * The input element gets id `${id}-input` as before.
 */

type InputColor = "primary" | "secondary" | "error" | "success";

interface BaseInputProps {
  color?: InputColor;
  defaultValue?: unknown;
  disabled?: boolean;
  endAdornment?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  id?: string;
  inputComponent?: React.ElementType;
  inputProps?: Record<string, unknown>;
  inputRef?: React.Ref<HTMLInputElement | HTMLTextAreaElement>;
  multiline?: boolean;
  name?: string;
  placeholder?: string;
  readOnly?: boolean;
  required?: boolean;
  rows?: number | string;
  startAdornment?: React.ReactNode;
  type?: string;
  value?: unknown;
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  autoFocus?: boolean;
  backgroundColor?: string;
  style?: CustomCssProps;
}

const focusColor: Record<InputColor, string> = {
  primary: "after:border-primary",
  secondary: "after:border-secondary",
  error: "after:border-error",
  success: "after:border-success",
};

const outlineFocus: Record<InputColor, string> = {
  primary: "focus-within:border-primary",
  secondary: "focus-within:border-secondary",
  error: "focus-within:border-error",
  success: "focus-within:border-success",
};

const Field = ({
  inputComponent,
  multiline,
  id,
  inputRef,
  inputProps,
  rows,
  className,
  ...props
}: Omit<
  BaseInputProps,
  | "color"
  | "error"
  | "fullWidth"
  | "startAdornment"
  | "endAdornment"
  | "backgroundColor"
  | "style"
> & { className?: string }) => {
  const Component: React.ElementType =
    inputComponent ?? (multiline ? "textarea" : "input");
  return (
    <Component
      id={id ? `${id}-input` : undefined}
      ref={inputRef}
      rows={multiline ? rows : undefined}
      className={cn(
        "m-0 box-content block h-[1.4375em] w-full min-w-0 flex-1 border-0 bg-transparent px-0 pb-[5px] pt-1 font-[inherit] text-[inherit] outline-none placeholder:text-current placeholder:opacity-40 disabled:opacity-40",
        multiline && "h-auto resize-none",
        className,
      )}
      {...props}
      {...inputProps}
    />
  );
};

interface InputProps extends BaseInputProps {
  showFeedback?: boolean;
}

/** Underlined input (MUI Input). */
export const Input = ({
  backgroundColor = palette.common.white,
  color = "primary",
  error,
  fullWidth,
  startAdornment,
  endAdornment,
  showFeedback = true,
  style,
  ...field
}: InputProps) => {
  const { className, styles } = renderSx(style);
  return (
    <>
      {styles}
      <div
        className={cn(
          "relative inline-flex h-[50px] cursor-text items-center text-base leading-[1.4375em] text-text",
          fullWidth && "w-full",
          showFeedback &&
            "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:border-b before:border-black/[0.42] before:content-[''] hover:before:border-b-2 hover:before:border-black/[0.87] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:scale-x-0 after:border-b-2 after:transition-transform after:duration-200 after:content-[''] focus-within:after:scale-x-100",
          showFeedback && focusColor[error ? "error" : color],
          error && "before:border-error",
          className,
        )}
        style={{ backgroundColor }}
      >
        {startAdornment}
        <Field {...field} />
        {endAdornment}
      </div>
    </>
  );
};

interface OutlinedInputProps extends BaseInputProps {
  label?: React.ReactNode;
}

/** Outlined input (MUI OutlinedInput). `label` is used as aria-label. */
export const OutlinedInput = ({
  backgroundColor = palette.common.white,
  color = "primary",
  error,
  fullWidth,
  startAdornment,
  endAdornment,
  label,
  style,
  ...field
}: OutlinedInputProps) => {
  const { className, styles } = renderSx(style);
  return (
    <>
      {styles}
      <div
        className={cn(
          "relative inline-flex h-[50px] cursor-text items-center rounded-[2.5px] border border-black/[0.23] px-[14px] text-base leading-[1.4375em] text-text hover:border-black/[0.87] focus-within:border-2 focus-within:px-[13px]",
          outlineFocus[error ? "error" : color],
          error && "border-error",
          fullWidth && "w-full",
          className,
        )}
        style={{ backgroundColor }}
      >
        {startAdornment}
        <Field
          {...field}
          inputProps={{
            ...(typeof label === "string" ? { "aria-label": label } : {}),
            ...field.inputProps,
          }}
        />
        {endAdornment}
      </div>
    </>
  );
};

interface InputLabelProps {
  id?: string;
  htmlFor?: string;
  className?: string;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

export const InputLabel = ({
  id,
  htmlFor,
  className,
  children,
  style,
}: InputLabelProps) => {
  const { className: sxClass, styles } = renderSx(style);
  return (
    <>
      {styles}
      <label
        id={id ? `${id}-input-label` : undefined}
        htmlFor={htmlFor}
        className={cn(
          "block max-w-full truncate text-base leading-[1.4375em] text-text",
          sxClass,
          className,
        )}
      >
        {children}
      </label>
    </>
  );
};

interface InputAdornmentProps {
  position: "start" | "end";
  className?: string;
  children?: React.ReactNode;
}

export const InputAdornment = ({
  position,
  className,
  children,
}: InputAdornmentProps) => (
  <div
    className={cn(
      "flex max-h-[2em] items-center whitespace-nowrap text-black/[0.54]",
      position === "start" ? "mr-2" : "ml-2",
      className,
    )}
  >
    {children}
  </div>
);
