import acesConfig from "@aces/config";

export * from "./types";

/**
 * __typenames allowed in a page body (aces.config.ts `pageBodies`).
 * Unknown body names allow every registered component.
 */
export const pageBodyTypenames = (body?: string): Set<string> =>
  new Set(
    (body && acesConfig.pageBodies[body]?.components) || Object.keys(acesConfig.components),
  );
