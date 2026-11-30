"use client";

import { useSyncExternalStore } from "react";

import { breakpoints } from "@aces/theme";

/**
 * matchMedia hook. Returns false during SSR and the first client render
 * (same as MUI's default), then the real value.
 */
export function useMatchMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (!query) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => (query ? window.matchMedia(query).matches : false),
    () => false,
  );
}

export function useMediaQuery() {
  return {
    isLargerThanXs: useMatchMedia(breakpoints.up("xs")),
    isLargerThanSm: useMatchMedia(breakpoints.up("sm")),
    isLargerThanMd: useMatchMedia(breakpoints.up("md")),
    isLargerThanLg: useMatchMedia(breakpoints.up("lg")),
    isSmallerThanXs: useMatchMedia(breakpoints.down("xs")),
    isSmallerThanSm: useMatchMedia(breakpoints.down("sm")),
    isSmallerThanMd: useMatchMedia(breakpoints.down("md")),
    isSmallerThanLg: useMatchMedia(breakpoints.down("lg")),
  };
}

export function useCustomMediaQuery(customBreakpoint: number) {
  return {
    isLargerThanCustom: useMatchMedia(
      customBreakpoint ? `(min-width:${customBreakpoint}px)` : "",
    ),
    isSmallerThanCustom: useMatchMedia(
      customBreakpoint ? `(max-width:${customBreakpoint}px)` : "",
    ),
  };
}
