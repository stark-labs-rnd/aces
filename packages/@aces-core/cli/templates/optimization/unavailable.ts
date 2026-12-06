import { optimizationSettings } from "./config";

let warned = false;

/**
 * Logged once per server process when the Experience API can't serve this
 * site (the page then renders the baseline). The usual cause is an
 * environment that isn't connected to a data bucket yet; `aces doctor` checks it.
 */
export const warnOptimizationUnavailable = (error: unknown) => {
  if (warned) return;
  warned = true;
  const { spaceId, environment } = optimizationSettings;
  console.warn(
    `[aces] Contentful Optimization is unavailable for space ${spaceId}, environment "${environment}": rendering default content. ` +
      `Check that the Personalization app connects this environment to a data bucket (\`aces doctor\`). Cause: ${
        error instanceof Error ? error.message : String(error)
      }`,
  );
};
