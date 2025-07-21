type AcesConfig = {
  i18n?: {
    supportedLocales: { locale: string; label: string }[];
    defaultLocale: string;
  };
};

export function loadAcesI18nConfig(acesConfig: AcesConfig) {
  const locales = acesConfig.i18n?.supportedLocales || [];
  const defaultLocale = acesConfig.i18n?.defaultLocale || "en-US";

  return { locales, defaultLocale };
}
