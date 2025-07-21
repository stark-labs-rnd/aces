import { AcesConfig } from "./schema";

export function defineAcesConfig(config: AcesConfig): AcesConfig {
  if (!config.i18n) {
    throw new Error(
      "ACES config must define 'i18n' with supported locales and default locale"
    );
  }
  if (
    !config.i18n.supportedLocales ||
    config.i18n.supportedLocales.length === 0
  ) {
    throw new Error(
      "ACES config must define at least one supported locale in 'i18n.supportedLocales'"
    );
  }
  if (!config.i18n.defaultLocale) {
    throw new Error("ACES config must define 'i18n.defaultLocale'");
  }

  // Validate the config object

  return config;
}
