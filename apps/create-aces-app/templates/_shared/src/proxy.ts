import { createLocaleProxy } from "@aces-core/core/i18n";

import acesConfig from "@aces/config";

import { withOptimization } from "@aces/optimization/proxy";

/**
 * Locale routing (cookie / Accept-Language / default, see @aces-core/core),
 * plus Optimization request context when it is installed.
 */
export const proxy = withOptimization(createLocaleProxy(acesConfig));

export const config = {
  // Skip Next internals, static files and metadata routes (robots.txt,
  // sitemap.xml, llms.txt, manifest): they live outside /[lang].
  matcher: [
    "/((?!_next|static|images|assets|fonts|api|scripts|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|llms-full\\.txt|manifest\\.webmanifest).*)",
  ],
};
