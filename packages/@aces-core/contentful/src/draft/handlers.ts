import { cookies, draftMode } from "next/headers";
import { redirect } from "next/navigation";

import { getPreviewSecret, safeEqual } from "./secret.js";

export interface DraftResolveContext {
  /** Query params from the Live Preview URL. */
  params: URLSearchParams;
  /** Requested locale (validated as present). */
  locale: string;
}

export interface DraftHandlerOptions {
  /** Query params that must be present (besides secret and locale). */
  required?: string[];
  /**
   * Resolve the path to preview, without the locale prefix (e.g. "/about").
   * Return null when the entry doesn't exist (responds 404).
   */
  resolve: (ctx: DraftResolveContext) => Promise<string | null> | string | null;
}

const text = (body: string, status: number) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain" } });

/**
 * Route handler for Contentful Live Preview URLs:
 * checks the secret, enables Draft Mode with a cookie that works inside the
 * Contentful iframe (SameSite=None), then redirects to the locale-prefixed path.
 *
 *   export const GET = createDraftHandler({ required: ["slug"], resolve: ... });
 */
export function createDraftHandler({ required = [], resolve }: DraftHandlerOptions) {
  return async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const secret = params.get("secret") ?? "";
    const expected = getPreviewSecret();

    if (!expected || !safeEqual(secret, expected)) {
      return text("Invalid token", 401);
    }

    const locale = params.get("locale");
    if (!locale) return text("Missing locale", 400);

    const missing = required.filter((k) => !params.get(k));
    if (missing.length) return text(`Missing ${missing.join(", ")}`, 400);

    const path = await resolve({ params, locale });
    if (path === null) return text("Entry not found", 404);

    (await draftMode()).enable();

    // Draft Mode's cookie must be SameSite=None to survive the Contentful iframe.
    const cookieStore = await cookies();
    const bypass = cookieStore.get("__prerender_bypass");
    if (bypass) {
      cookieStore.set({
        name: "__prerender_bypass",
        value: bypass.value,
        httpOnly: true,
        path: "/",
        secure: true,
        sameSite: "none",
      });
    }

    const normalized = path.startsWith("/") ? path : `/${path}`;
    // Locale-prefixed so the proxy switches to (and remembers) the language.
    redirect(`/${locale}${normalized === "/" ? "" : normalized}`);
  };
}

/** Route handler that turns Draft Mode off and returns to `to` (default "/"). */
export function createDisableDraftHandler(to = "/") {
  return async function GET() {
    (await draftMode()).disable();
    // Clear the cookie with the attributes createDraftHandler set it with
    // (Secure, SameSite=None, for the Live Preview iframe), so the browser
    // matches and drops it.
    (await cookies()).set("__prerender_bypass", "", {
      path: "/",
      expires: new Date(0),
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
    redirect(to);
  };
}
