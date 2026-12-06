/** Keep in sync with --breakpoint-* in src/styles/tokens.css. */
export const breakpointValues = {
  xs: 0,
  sm: 600,
  md: 960,
  lg: 1080,
  xl: 1440,
  xxl: 1920,
} as const;

export type BreakpointKey = keyof typeof breakpointValues;

/** Media query strings for JS (useMediaQuery, Swiper). Layout uses CSS. */
export const breakpoints = {
  values: breakpointValues,
  up: (key: BreakpointKey) => `(min-width:${breakpointValues[key]}px)`,
  down: (key: BreakpointKey) => `(max-width:${breakpointValues[key] - 0.05}px)`,
};
