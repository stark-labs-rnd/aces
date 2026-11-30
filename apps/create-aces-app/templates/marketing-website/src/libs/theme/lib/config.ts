import { Inter, Montserrat } from "next/font/google";

/*
 * Brand values live in src/app/styles.css (@theme). This file exposes them to
 * JS as CSS variable references, so `palette.primary.main` etc. always match
 * the stylesheet. Swap the two Google fonts here per brand.
 */

const headerFontLoader = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-header-face",
  display: "swap",
});

const primaryFontLoader = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-primary-face",
  display: "swap",
});

// Put the `.variable` classes on <html> (root layout) and reference the
// families through CSS variables only; this keeps server and client markup
// identical.
export const headerFont = {
  variable: headerFontLoader.variable,
  className: headerFontLoader.className,
  style: { fontFamily: "var(--font-header)" },
};

export const primaryFont = {
  variable: primaryFontLoader.variable,
  className: primaryFontLoader.className,
  style: { fontFamily: "var(--font-primary)" },
};

export const fontWeights = {
  thin: 100,
  extraLight: 200,
  light: 300,
  regular: 400,
  medium: 500,
  semiBold: 600,
  bold: 700,
  extraBold: 800,
  black: 900,
};

/** Keep in sync with --breakpoint-* in styles.css. */
export const breakpointValues = {
  xs: 0,
  sm: 600,
  md: 960,
  lg: 1080,
  xl: 1440,
  xxl: 1920,
} as const;

export type BreakpointKey = keyof typeof breakpointValues;

export const breakpoints = {
  values: breakpointValues,
  up: (key: BreakpointKey) => `(min-width:${breakpointValues[key]}px)`,
  down: (key: BreakpointKey) => `(max-width:${breakpointValues[key] - 0.05}px)`,
};

export const componentSpacing = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 24,
  xxl: 34,
};

export const containerPadding = {
  xs: 5,
  sm: 8,
  md: 15,
  lg: 15,
  xl: 15,
};

/** px per spacing unit (Tailwind --spacing). */
export const spacing = 4;

export const maxTextWidth = "var(--container-text)";

const v = (name: string) => `var(--color-${name})`;

/** Mix a color with transparency (CSS color-mix; works with CSS variables). */
export const alpha = (color: string, opacity: number) =>
  `color-mix(in srgb, ${color} ${Math.round(opacity * 100)}%, transparent)`;

/** Lighten a color towards white by `amount` (0..1). */
export const lighten = (color: string, amount: number) =>
  `color-mix(in srgb, ${color} ${Math.round((1 - amount) * 100)}%, white)`;

/** Darken a color towards black by `amount` (0..1). */
export const darken = (color: string, amount: number) =>
  `color-mix(in srgb, ${color} ${Math.round((1 - amount) * 100)}%, black)`;

export const common = { white: v("white"), black: v("black") };

export const primary = {
  light: v("primary-light"),
  main: v("primary"),
  dark: v("primary-dark"),
};

export const secondary = {
  light: v("secondary-light"),
  main: v("secondary"),
  dark: v("secondary-dark"),
};

export const tertiary = {
  grayblue: v("tertiary-grayblue"),
  yellow: v("tertiary-yellow"),
};

export const red = {
  light: v("error-light"),
  main: v("error"),
  dark: v("error-dark"),
};

export const green = {
  light: v("success-light"),
  main: v("success"),
  dark: v("success-dark"),
};

export const grey = {
  50: v("grey-50"),
  100: v("grey-100"),
  200: v("grey-200"),
  300: v("grey-300"),
  400: v("grey-400"),
  500: v("grey-500"),
  600: v("grey-600"),
  700: v("grey-700"),
  800: v("grey-800"),
  900: v("grey-900"),
  950: v("grey-950"),
};

export const gradient = {
  primaryMainLight90: `linear-gradient(90deg, ${primary.main} 0%, ${primary.light} 100%)`,
  primaryMainLight270: `linear-gradient(270deg, ${primary.main} 0%, ${primary.light} 100%)`,
  tertiaryBlueGray90: `linear-gradient(90deg, ${tertiary.grayblue} 0%, ${lighten(tertiary.grayblue, 0.5)} 100%)`,
};

export const palette = {
  mode: "light" as const,
  common,
  primary: { ...primary, contrastText: v("primary-contrast") },
  secondary: { ...secondary, contrastText: v("secondary-contrast") },
  tertiary,
  error: { ...red, contrastText: v("white") },
  success: { ...green, contrastText: v("white") },
  grey,
  gradient,
  divider: v("divider"),
  text: { primary: v("text"), secondary: v("text-secondary") },
  background: { default: v("background"), paper: v("background") },
  foreground: { default: v("foreground") },
  border: {
    light: v("border-light"),
    default: v("border"),
    input: v("border-input"),
  },
};

export const shape = {
  /** px; sx borderRadius numbers are multiplied by this (legacy MUI). */
  borderRadius: 2.5,
};

const text = (name: string) => ({
  fontSize: `var(--text-${name})`,
  lineHeight: `var(--text-${name}--line-height)`,
});

/** Typography values for inline use. Components use the .typo-* classes. */
export const typography = {
  fontFamily: primaryFont.style.fontFamily,
  h1: text("h1"),
  h2: text("h2"),
  h3: text("h3"),
  h4: text("h4"),
  h5: text("h5"),
  h6: text("h6"),
  subtitle1: text("subtitle1"),
  subtitle2: {
    ...text("subtitle2"),
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
  },
  body1: text("body1"),
  body2: text("body2"),
  caption: text("caption"),
  caption2: text("caption2"),
  link: {
    color: primary.main,
    "&:hover": { color: primary.light },
  },
};
