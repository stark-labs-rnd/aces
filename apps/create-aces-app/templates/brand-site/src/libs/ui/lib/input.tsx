"use client";

import React from "react";

import { cn } from "./system";

/*
 * Underlined text input. The input element gets id `${id}-input` as before.
 * Hooks: input (data-feedback, data-invalid), input-field, input-adornment.
 * Underline, hover and focus bar live in skin/form-controls.css.
 */

interface BaseInputProps {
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
  /** Classes for the wrapper (e.g. a surface: data-surface on a parent). */
  className?: string;
  style?: React.CSSProperties;
}

const Field = ({
  inputComponent,
  multiline,
  id,
  inputRef,
  inputProps,
  rows,
  ...props
}: Omit<
  BaseInputProps,
  | "error"
  | "fullWidth"
  | "startAdornment"
  | "endAdornment"
  | "className"
  | "style"
>) => {
  const Component: React.ElementType =
    inputComponent ?? (multiline ? "textarea" : "input");
  return (
    <Component
      data-slot="input-field"
      id={id ? `${id}-input` : undefined}
      ref={inputRef}
      rows={multiline ? rows : undefined}
      className={cn(
        "m-0 box-content block h-[1.4375em] w-full min-w-0 flex-1 border-0 bg-transparent px-0 pt-1 pb-[5px] font-[inherit] text-[inherit] placeholder:text-current placeholder:opacity-40 disabled:opacity-40",
        multiline && "h-auto resize-none",
      )}
      {...props}
      {...inputProps}
    />
  );
};

interface InputProps extends BaseInputProps {
  /** Underline + focus bar (data-feedback). */
  showFeedback?: boolean;
}

export const Input = ({
  error,
  fullWidth,
  startAdornment,
  endAdornment,
  showFeedback = true,
  className,
  style,
  ...field
}: InputProps) => (
  <div
    data-slot="input"
    data-feedback={showFeedback ? "" : undefined}
    data-invalid={error ? "" : undefined}
    className={cn(
      "relative inline-flex h-[50px] cursor-text items-center text-base leading-[1.4375em]",
      showFeedback && "border-b border-border",
      fullWidth && "w-full",
      className,
    )}
    style={style}
  >
    {startAdornment}
    <Field {...field} />
    {endAdornment}
  </div>
);

interface InputAdornmentProps {
  position: "start" | "end";
  className?: string;
  style?: React.CSSProperties;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  children?: React.ReactNode;
}

export const InputAdornment = ({
  position,
  className,
  style,
  onClick,
  children,
}: InputAdornmentProps) => (
  <div
    data-slot="input-adornment"
    data-position={position}
    className={cn(
      "flex max-h-[2em] items-center whitespace-nowrap text-muted",
      position === "start" ? "mr-2" : "ml-2",
      className,
    )}
    style={style}
    onClick={onClick}
  >
    {children}
  </div>
);
