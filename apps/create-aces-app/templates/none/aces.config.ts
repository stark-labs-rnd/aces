import { defineAcesConfig } from "@aces-core/core/config";

/**
 * The project's single config: site, locales, features, and the registries
 * for cf components, page bodies and page types. The app reads it at
 * build/runtime and the `aces` CLI reads it for setup, previews and code
 * generation.
 *
 * This project started from the None template: plumbing only, no pages or
 * components yet. `aces page add`, `aces component add` and `aces module add`
 * fill the registries below (and add the code they need). After editing them
 * by hand, run `pnpm aces sync`; `dev` and `build` run it for you.
 *
 * Tokens live in src/styles/tokens.css; secrets live in .env.local.
 */
export default defineAcesConfig({
  site: {
    name: "ACES App",
    // The Apps entry in Contentful (navigation, logo, footer) whose `appId`
    // matches this. Set by create-aces-app / `aces setup --app-id`; the
    // content import writes it into the Apps entry.
    appId: "contentful-web",
    // Public URL of the deployed site. Optional: used for Live Preview URLs
    // (`aces previews`, default http://localhost:3000) and absolute links;
    // without it the request host is used.
    // url: "https://www.example.com",
  },

  i18n: {
    defaultLocale: "en-US",
    // `locale` must exist in the Contentful space. Add e.g.
    // { locale: "es", label: "Español", short: "ES" } to enable Spanish.
    locales: [{ locale: "en-US", label: "English", short: "EN" }],
  },

  features: {
    articles: { enabled: false },
    search: false,
    // Contentful Optimization: `pnpm aces optimization add` installs it and sets this.
    optimization: false,
  },

  ui: {
    // No skin: style the app from src/styles/tokens.css. `aces skin add base`
    // adds the ACES Base skin (and the UI layer it styles).
    skin: "none",
  },

  components: {},
  pageBodies: {},
  pageTypes: {},
});
