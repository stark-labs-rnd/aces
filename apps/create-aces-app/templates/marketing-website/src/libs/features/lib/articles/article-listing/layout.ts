/** Listing grid classes (literal strings so Tailwind sees them). */
export const ARTICLE_LISTING_GRID = "grid grid-cols-12 gap-x-5 gap-y-7";

export const ARTICLE_LISTING_COL = {
  grid: "col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3",
  list: "col-span-12",
} as const;
