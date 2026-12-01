"use client";

import { bindNextjsAppRouterClientOptimization } from "@contentful/optimization-nextjs/app-router/client";

import { optimizationSettings } from "./config";
import { previewClient } from "./contentful";

/**
 * Client binding, used in Draft Mode only (Live Preview + preview panel):
 * entries come from the Preview API and react live to panel overrides.
 * Nothing is tracked from previews.
 */
export const previewOptimization = bindNextjsAppRouterClientOptimization({
  ...optimizationSettings,
  contentful: { client: previewClient },
  consent: { clientDefaults: { consent: false, persistenceConsent: false } },
  liveUpdates: true,
});
