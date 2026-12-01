"use client";

import { bindNextjsAppRouterClientOptimization } from "@contentful/optimization-nextjs/app-router/client";

import { consentGranted, optimizationSettings } from "./config";
import { previewClient } from "./contentful";

/**
 * Client binding, used in Draft Mode only (Live Preview + preview panel):
 * entries come from the Preview API and react live to panel overrides.
 * Uses the live site's consent mode so previews resolve variants the same way.
 */
export const previewOptimization = bindNextjsAppRouterClientOptimization({
  ...optimizationSettings,
  contentful: { client: previewClient },
  // Same consent as the live site, so previews select variants like visitors get them.
  consent: { clientDefaults: { consent: consentGranted, persistenceConsent: consentGranted } },
  liveUpdates: true,
});
