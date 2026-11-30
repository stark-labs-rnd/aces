import acesConfig from "../../../../aces.config";

export { LocaleCookie, LocaleHeader } from "@aces-core/core/i18n";

/** Locales from aces.config.ts (`trans` = translation folder, defaults to locale). */
export const locales = acesConfig.i18n.locales.map((l) => ({
  ...l,
  trans: l.trans ?? l.locale,
  short: l.short ?? l.locale.slice(0, 2).toUpperCase(),
}));

export const defaultLocale = acesConfig.i18n.defaultLocale;

export type Locale = string;
