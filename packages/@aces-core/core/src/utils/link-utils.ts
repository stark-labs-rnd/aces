/**
 * Add a link's optional query string to an href. Editors type it without the
 * leading ? ("test=abc&ref=email"); a leading ? is tolerated. It goes before
 * any #fragment, and joins an existing query with &. An empty query changes
 * nothing.
 */
export const withQuery = (href: string, query?: string | null): string => {
  const q = (query ?? "").trim().replace(/^\?+/, "");
  if (!q) return href;
  const hash = href.indexOf("#");
  const base = hash === -1 ? href : href.slice(0, hash);
  const fragment = hash === -1 ? "" : href.slice(hash);
  const joiner = base.includes("?") ? (/[?&]$/.test(base) ? "" : "&") : "?";
  return `${base}${joiner}${q}${fragment}`;
};
