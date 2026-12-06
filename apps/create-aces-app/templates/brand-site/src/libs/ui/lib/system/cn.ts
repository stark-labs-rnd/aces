import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom type scale and semantic colors from the
// tokens, so text-body1 (size) and text-on-surface (color) don't conflict.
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
