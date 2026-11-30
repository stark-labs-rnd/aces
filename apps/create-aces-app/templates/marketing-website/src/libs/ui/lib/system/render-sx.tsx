import type { ReactNode } from "react";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

import { compileSx, type SxProps } from "./sx";

// Teach tailwind-merge the custom type scale from styles.css so text-body1
// (font size) and text-primary (color) are not treated as conflicts.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "subtitle1",
            "subtitle2",
            "body1",
            "body2",
            "caption",
            "caption2",
          ],
        },
      ],
    },
  },
});

/** Merge class names, resolving Tailwind conflicts (last wins). */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/**
 * Compile sx to a class name plus a <style> element. React 19 hoists
 * <style href precedence> into <head> and dedupes by href, in both server
 * and client components, so this needs no provider or registry.
 */
export const renderSx = (
  sx: SxProps,
): { className: string | undefined; styles: ReactNode } => {
  const compiled = compileSx(sx);
  if (!compiled) return { className: undefined, styles: null };
  return {
    className: compiled.className,
    styles: (
      <style href={compiled.className} precedence="aces-sx">
        {compiled.css}
      </style>
    ),
  };
};
