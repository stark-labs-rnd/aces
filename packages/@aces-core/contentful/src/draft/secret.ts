/**
 * The Live Preview secret. Server-only `CF_PREVIEW_SECRET` is preferred;
 * `NEXT_PUBLIC_CF_PREVIEW_SECRET` is still accepted for older projects.
 */
export const getPreviewSecret = (): string | undefined =>
  process.env.CF_PREVIEW_SECRET || process.env.NEXT_PUBLIC_CF_PREVIEW_SECRET;

/** Constant-time string comparison. */
export const safeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};
