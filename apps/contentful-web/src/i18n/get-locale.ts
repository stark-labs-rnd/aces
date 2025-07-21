import { Locale, Section } from "./types";

export const getLocale = async (locale: Locale, section: Section) => {
  try {
    const mod = await import(`@/i18n/locale/${locale}/${section}.json`);
    return mod.default;
  } catch (err) {
    console.warn(`[i18n] Missing section ${section} for locale ${locale}`);
    return {};
  }
};
