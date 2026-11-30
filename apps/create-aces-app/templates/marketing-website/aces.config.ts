import { defineAcesConfig } from "@aces-core/core/config";

/**
 * Project configuration. Read by the app at build/runtime and by the
 * `aces` CLI (setup, previews, doctor). Brand tokens live in
 * src/app/styles.css; secrets live in .env.local.
 */
export default defineAcesConfig({
  site: {
    name: "ACES Marketing Website",
    // Must match the `appId` field of the Apps entry in Contentful.
    appId: process.env.NEXT_PUBLIC_CF_APP_ID || "contentful-web",
  },
  i18n: {
    defaultLocale: "en-US",
    // `locale` must exist in the Contentful space. Add e.g.
    // { locale: "es", label: "Español", short: "ES" } to enable Spanish.
    locales: [{ locale: "en-US", label: "English", short: "EN" }],
  },
  features: {
    articles: true,
    search: true,
    personalization: false,
  },
  ui: {
    stickyHeader: false,
  },
});
