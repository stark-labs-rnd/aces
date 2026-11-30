import { createLocaleProxy } from "@aces-core/core/i18n";

import acesConfig from "../aces.config";

/** Locale routing (cookie / Accept-Language / default). See @aces-core/core. */
export const proxy = createLocaleProxy(acesConfig);

export const config = {
  matcher: [
    "/((?!_next|static|images|favicon.ico|assets|fonts|api|scripts).*)",
  ],
};
