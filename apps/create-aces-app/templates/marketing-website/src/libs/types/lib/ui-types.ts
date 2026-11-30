import type { Responsive, SxProps } from "../../ui/lib/system/sx";

/** sx-style object accepted by `style` on ACES UI primitives. */
export type CustomCssProps = SxProps;

export type PaletteMode = "light" | "dark";

export type Size = "small" | "medium" | "large";

export type Orientation = "horizontal" | "vertical";

export type Shape = "circular" | "rounded" | "square";

export type ImageSize = "fill" | "native";

export type SelectOption = {
  value: string;
  label: string;
};

export type ResponsiveStyleValue<T> = Responsive<T>;

export type ResponsiveSpacing = Responsive<string | number>;

export type Spacing = Responsive<number | string>;

export type ResponsiveBoolean =
  boolean | Partial<Record<"xs" | "sm" | "md" | "lg" | "xl", boolean>>;
