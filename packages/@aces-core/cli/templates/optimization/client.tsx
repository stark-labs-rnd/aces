"use client";

import type { ReactNode } from "react";
import { bindNextjsAppRouterClientOptimization } from "@contentful/optimization-nextjs/app-router/client";

import { consentGranted, optimizationApi, optimizationSettings } from "./config";

/**
 * Client binding, used in Draft Mode only (Live Preview + preview panel):
 * components pass their Preview API data (app-owned entries), which reacts
 * live to Live Preview edits and panel overrides.
 * Uses the live site's consent mode so previews resolve variants the same way.
 */
export const previewOptimization = bindNextjsAppRouterClientOptimization({
  ...optimizationSettings,
  ...optimizationApi,
  // Same consent as the live site, so previews select variants like visitors get them.
  consent: { clientDefaults: { consent: consentGranted, persistenceConsent: consentGranted } },
  liveUpdates: true,
});

/**
 * Live site, when the server couldn't reach the Experience API (see LiveRoot
 * in root.tsx): a browser-only root, so client components that read
 * Optimization still have a provider and render their baseline.
 */
export const OptimizationFallbackRoot = ({ children }: { children: ReactNode }) => (
  <previewOptimization.OptimizationRoot>{children}</previewOptimization.OptimizationRoot>
);
