import { createLocaleProxy } from "@aces-core/core/i18n";

import acesConfig from "@aces/config";

import { withOptimization } from "@aces/optimization/proxy";

/**
 * Locale routing (cookie / Accept-Language / default, see @aces-core/core),
 * plus Optimization request context when it is installed.
 */
export const proxy = withOptimization(createLocaleProxy(acesConfig));

export const config = {
  matcher: [
    "/((?!_next|static|images|favicon.ico|assets|fonts|api|scripts).*)",
  ],
};
