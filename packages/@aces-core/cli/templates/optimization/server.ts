import { bindNextjsAppRouterServerOptimization } from "@contentful/optimization-nextjs/app-router/server";

import { CONSENT_COOKIE, consentGranted, optimizationSettings } from "./config";
import { deliveryClient } from "./contentful";

/**
 * Server binding (live site). Variants are resolved on the server and the
 * browser keeps them (`preserve-server`), so pages render the visitor's
 * variant in the first HTML: no baseline-then-swap flicker.
 */
export const optimization = bindNextjsAppRouterServerOptimization({
  ...optimizationSettings,
  contentful: { client: deliveryClient },
  consent: consentGranted
    ? {
        server: { events: true, persistence: true },
        clientDefaults: { consent: true, persistenceConsent: true },
      }
    : {
        server: ({ cookies }) =>
          cookies.get(CONSENT_COOKIE)?.value === "granted" ? { events: true, persistence: true } : false,
        clientDefaults: { consent: false, persistenceConsent: false },
      },
  request: { hydration: "preserve-server" },
});

export const {
  NextAppAutoPageTracker: RequestNextAppAutoPageTracker,
  OptimizationRoot: RequestOptimizationRoot,
  OptimizedEntry: RequestOptimizedEntry,
} = optimization.request;
