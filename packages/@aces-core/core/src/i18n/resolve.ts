import type { AcesConfig } from "../config/index.js";

/** Validate a requested locale against the config, falling back to the default. */
export const resolveLocale = (
  requested: string | null | undefined,
  i18n: AcesConfig["i18n"],
): string =>
  requested && i18n.locales.some((l) => l.locale === requested)
    ? requested
    : i18n.defaultLocale;
