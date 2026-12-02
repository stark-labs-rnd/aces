import { NextResponse, type NextRequest } from "next/server";
import { createNextjsOptimizationContextHandler } from "@contentful/optimization-nextjs/request-handler";

import { optimizationEnabled, optimizationSettings } from "./config";

type Proxy = (request: NextRequest) => NextResponse | Promise<NextResponse | undefined> | undefined;

const forwardContext = createNextjsOptimizationContextHandler();

/** The SDK's anonymous visitor cookie (its name can't be configured). */
const VISITOR_COOKIE = "ctfl-opt-aid";
/**
 * The visitor id this site last confirmed exists, as "<space>/<environment>:<id>":
 * scoped, so switching the project to another space re-checks the id.
 */
const VERIFIED_COOKIE = "aces-opt-verified";
const verifiedValue = (id: string) =>
  `${optimizationSettings.spaceId}/${optimizationSettings.environment}:${id}`;

/**
 * Does this visitor id exist in this site's space/environment? A foreign id
 * (another site on the same host shares the cookie, e.g. two dev servers on
 * localhost:3000/3001) or a stale one makes the Experience API return 404,
 * which the SDK treats as fatal for the page. Network errors count as "yes"
 * (don't drop a good visitor because the API is slow).
 */
const visitorExists = async (id: string): Promise<boolean> => {
  const { spaceId, environment, locale } = optimizationSettings;
  try {
    const res = await fetch(
      `https://experience.ninetailed.co/v3/spaces/${spaceId}/environments/${environment}/profiles/${encodeURIComponent(id)}?locale=${locale}`,
      { signal: AbortSignal.timeout(1500) },
    );
    return res.status !== 404;
  } catch {
    return true;
  }
};

/**
 * Run the app proxy (locale routing), then let Optimization add its request
 * context to the same response, so Server Components can resolve variants
 * for the first request. An unknown visitor id is checked once; if it doesn't
 * belong to this space it is dropped, so the server starts a fresh visitor
 * instead of failing the page.
 */
export const withOptimization = (proxy: Proxy): Proxy =>
  optimizationEnabled
    ? async (request) => {
        const visitor = request.cookies.get(VISITOR_COOKIE)?.value;
        let verdict: "ok" | "dropped" | undefined;
        if (visitor && request.cookies.get(VERIFIED_COOKIE)?.value !== verifiedValue(visitor)) {
          verdict = (await visitorExists(visitor)) ? "ok" : "dropped";
          // Removing it from the request also removes it from the forwarded headers.
          if (verdict === "dropped") request.cookies.delete(VISITOR_COOKIE);
        }

        const response =
          (await proxy(request)) ?? NextResponse.next({ request: { headers: request.headers } });
        if (verdict === "ok") response.cookies.set(VERIFIED_COOKIE, verifiedValue(visitor!), { path: "/", sameSite: "lax" });
        if (verdict === "dropped") {
          response.cookies.delete(VISITOR_COOKIE);
          response.cookies.delete(VERIFIED_COOKIE);
        }
        // Redirects end the request; nothing to personalize.
        if (response.headers.get("location")) return response;
        return forwardContext(request, response);
      }
    : proxy;
