import acesConfig from "@aces/config";
import { defaultLocale } from "@aces/i18n";

/**
 * Contentful Optimization settings. The Optimization SDK (v2) addresses the
 * Experience API by Contentful space and environment, the same ones the site
 * reads content from. (The Client ID / "main" on the Personalization app's
 * SDK keys screen belong to the legacy Ninetailed API and return 404 here.)
 */
export const optimizationSettings = {
  spaceId: process.env.NEXT_PUBLIC_CF_SPACE ?? "",
  environment: process.env.NEXT_PUBLIC_CF_ENVIRONMENT || "master",
  locale: defaultLocale,
} as const;

const { optimization } = acesConfig.features;

/** Installed, switched on in aces.config.ts, and configured. */
export const optimizationEnabled = optimization.enabled && Boolean(optimizationSettings.spaceId);

/** "granted": personalize and track right away. "required": wait for setConsent(true). */
export const consentGranted = optimization.consent === "granted";

export const previewPanelEnabled = optimization.previewPanel;

/**
 * Experience API options. location "profile": send an empty location so the
 * API never geolocates the caller's IP (on a server that is the host, not the
 * visitor); the profile keeps the location the site sets.
 */
export const optimizationApi = optimization.location === "profile" ? { api: { location: {} } } : {};

/** Cookie a consent banner sets to "granted" when consent is "required". */
export const CONSENT_COOKIE = "aces-optimization-consent";
