export const generateId = (title?: string | null) =>
  (title ?? "").replace(/\s+/g, "");

export const sliceSlug = (route: string[]) => route.slice(-1)[0];

export const removeWhitespace = (str: string) => {
  return str.replace(/\s+/g, "");
};

/** Pluck `key` from each item, dropping null/undefined values. */
export function flattenObjectArray<T, K extends keyof T>(
  items: T[],
  key: K,
): NonNullable<T[K]>[];
// Untyped GraphQL payloads.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function flattenObjectArray(items: any[], key: string): any[];
export function flattenObjectArray(
  items: Record<PropertyKey, unknown>[],
  key: PropertyKey,
): unknown[] {
  return items.map((item) => item[key]).filter((value) => value != null);
}

export const toSingleValueArray = (
  value: string | any[] | null | undefined,
): any[] => {
  if (Array.isArray(value)) {
    return value;
  }
  if (value == null) {
    return [];
  }
  return [value];
};

export const slugToString = (slug: string) => {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char);
};

export const truncate = (str: string, wordCount: number) => {
  const words = str.split(" ");
  return words.length > wordCount
    ? words.slice(0, wordCount).join(" ") + "..."
    : str;
};
