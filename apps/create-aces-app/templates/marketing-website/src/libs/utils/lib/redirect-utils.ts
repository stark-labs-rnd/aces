import { redirect } from "next/navigation";
import { specialtyPagePaths } from "@aces-core/core/config";

import acesConfig from "@aces/config";
import { SpecialtyPages } from "@aces/types";

/**
 * Path a Specialty Page value stands for: "/" for Homepage, a page type's
 * listing for its value (aces.config.ts pageTypes[].specialtyPage).
 * Undefined for unknown values and for Articles Listing when articles are off.
 */
export const specialtyPagePath = (specialtyPage?: string | null): string | undefined => {
  if (!specialtyPage) return undefined;
  if (specialtyPage === SpecialtyPages.Articles && !acesConfig.features.articles.enabled) return undefined;
  return specialtyPagePaths(acesConfig)[specialtyPage];
};

/** A Page that is a Specialty Page lives at its special path, not its slug. */
export const specialtyPageRedirect = (specialtyPage?: string | null) => {
  const path = specialtyPagePath(specialtyPage);
  if (path) redirect(path);
};
