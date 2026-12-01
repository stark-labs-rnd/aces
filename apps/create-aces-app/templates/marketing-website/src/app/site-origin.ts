import { headers } from "next/headers";

import acesConfig from "@aces/config";

/**
 * The site's public origin (e.g. https://www.example.com): aces.config.ts
 * `site.url` when set, otherwise the request's host. Server-only.
 */
export const siteOrigin = async (): Promise<string> => {
  if (acesConfig.site.url) return acesConfig.site.url.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
};
