import { breakpoints, palette, shape, spacing, typography } from "./config";

/** Plain theme object (no MUI). Kept for code that reads `theme.*`. */
export const theme = {
  palette,
  breakpoints,
  shape,
  typography,
  spacing: (...units: number[]) =>
    units.map((u) => `${u * spacing}px`).join(" "),
};

export type ThemeType = typeof theme;
