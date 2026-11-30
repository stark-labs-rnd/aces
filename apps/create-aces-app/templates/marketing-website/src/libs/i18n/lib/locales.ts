// `locale` must match a locale code in the Contentful space.
// Add entries here to enable more languages, e.g.
//   { locale: "es", trans: "es", label: "Español", short: "ES" }
export const locales = [
  { locale: "en-US", trans: "en-US", label: "English", short: "EN" },
];

export const defaultLocale = "en-US";

/** Cookie that remembers the visitor's chosen locale (links are unprefixed). */
export const LocaleCookie = "NEXT_LOCALE";
/** Request header the middleware sets so the root layout knows the locale. */
export const LocaleHeader = "x-aces-locale";

export type Locale = (typeof locales)[number]["locale"];
