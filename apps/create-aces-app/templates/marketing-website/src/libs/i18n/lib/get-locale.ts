import { locales } from "./locales";

type Locale = string;
/**
 * A translation namespace: the name of any JSON file in
 * src/libs/i18n/locale/<locale>/ (common, seo, components, errors, or one a
 * project adds, e.g. help.json → "help").
 */
export type TranslationSection = string;

const translationFolder = (locale: Locale): string => {
  const match = locales.find(
    (l) =>
      l.locale === locale ||
      l.locale.replace("-", "") === locale.replace("-", ""),
  );
  if (!match) throw new Error(`getLocale: unknown locale "${locale}"`);
  return match.trans;
};

export const getLocale = async (
  locale: Locale,
  section: TranslationSection,
) => {
  const trans = translationFolder(locale);
  try {
    // The bundler includes every locale/<code>/<section>.json for this import.
    const mod = await import(`../locale/${trans}/${section}.json`);
    return mod.default;
  } catch {
    throw new Error(
      `getLocale: no "${section}" translations for ${locale} (expected src/libs/i18n/locale/${trans}/${section}.json)`,
    );
  }
};
