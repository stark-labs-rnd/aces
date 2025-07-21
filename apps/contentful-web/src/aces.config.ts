import type { AcesConfig } from "@aces-core/contentful";

const acesConfig: AcesConfig = {
  i18n: {
    supportedLocales: [
      { locale: "en-US", label: "English" },
      { locale: "es", label: "Spanish" },
    ],
    defaultLocale: "en-US",
  },
  defaultSeoImage: {
    url: "/images/og-image.jpg",
    width: 2400,
    height: 1600,
    type: "image/jpeg",
  },
};

export default acesConfig;
