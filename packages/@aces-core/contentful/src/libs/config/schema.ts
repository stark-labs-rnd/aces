export interface AcesConfig {
  // componentsPath: string; // e.g., src/components/aces-cf
  // contentModelVersion: string; // e.g., 2024.1
  // usedComponents: string[]; // e.g., ["HeroBanner", "PageLayout"]
  // enforceStructure?: boolean;
  // cms?: "contentful" | "storyblok" | "builder"; // extensibility
  i18n?: {
    supportedLocales: {
      locale: string; // e.g., "en-US"
      label?: string; // Optional label like "English"
      trans?: string; // Optional folder/code like "en" or "en-US"
    }[];
    defaultLocale: string; // e.g., "en-US"
  };
  defaultSeoImage: {
    url: string;
    width: number;
    height: number;
    type: string;
  };
}
