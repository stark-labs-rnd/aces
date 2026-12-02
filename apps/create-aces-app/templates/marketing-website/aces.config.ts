import { defineAcesConfig } from "@aces-core/core/config";

/**
 * The project's single config: site, locales, features, and the registries
 * for cf components, page bodies and page types. The app reads it at
 * build/runtime and the `aces` CLI reads it for setup, previews and code
 * generation.
 *
 * After editing `components`, `pageBodies` or `pageTypes`, run
 * `pnpm aces sync` (add --contentful to push Page Body rules and Live
 * Preview URLs to Contentful). `dev` and `build` run the local part for you.
 *
 * Brand tokens live in src/app/styles.css; secrets live in .env.local.
 */
export default defineAcesConfig({
  site: {
    name: "ACES Marketing Website",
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
    articles: {
      enabled: true,
      filters: "toggle", // "select" | "toggle" | false
      sort: false,
      displayTypes: true,
      listingTitle: true,
      tags: false, // tag chips on the article page
      socialShare: true,
      pageSize: 16,
      order: "publishDate_DESC",
    },
    search: true,
    // Contentful Optimization: `pnpm aces optimization add` installs it and sets this.
    optimization: false,
  },

  ui: {
    // "base" = ACES Base skin (src/styles/skin/), "none" = Unstyled.
    // Change with `pnpm aces skin add base` / `pnpm aces skin remove`.
    skin: "base",
    stickyHeader: false,
    paginationParam: "page",
  },

  /**
   * cf component library, keyed by GraphQL __typename.
   * `aces component add <name>` scaffolds a folder and adds it here.
   */
  components: {
    Hero: { title: "Hero", description: "Full-width image with headline, subhead and buttons", contentType: "hero", dir: "cf-hero" },
    Banner: { title: "Banner", description: "Headline, copy, buttons and media in a coloured band", contentType: "banner", dir: "cf-banner" },
    Accordions: { title: "Accordions", description: "Expandable FAQ-style sections", contentType: "accordions", dir: "cf-accordions", owns: ["accordion"] },
    CodeEmbed: { title: "Code Embed", description: "Raw HTML/script embed", contentType: "codeEmbed", dir: "cf-code-embed" },
    Grid: { title: "Grid", description: "Grid of images and rich text items", contentType: "grid", dir: "cf-grid" },
    Header: { title: "Header", description: "Section heading", contentType: "header", dir: "cf-header" },
    // Rendered inside other components; listed so they can be optimized.
    Button: { title: "Button", contentType: "button", dir: "cf-button", core: true, nested: true },
    Hyperlink: { title: "Hyperlink", contentType: "hyperlink", dir: "cf-hyperlink", core: true, nested: true },
    Image: { title: "Image", contentType: "image", dir: "cf-image", core: true },
    Lockup: { title: "Lockup", description: "Text and media side by side", contentType: "lockup", dir: "cf-lockup", requires: ["Video"] },
    RichTextSection: { title: "Rich Text Section", contentType: "richTextSection", dir: "cf-rich-text-section", core: true },
    Quote: { title: "Quote", description: "A quote with the person who said it (block or pull quote)", contentType: "quote", dir: "cf-quote" },
    Testimonials: { title: "Testimonials", description: "Quotes as a carousel, grid or single feature", contentType: "testimonials", dir: "cf-testimonials", requires: ["Quote"] },
    Video: { title: "Video", description: "YouTube, Vimeo or uploaded video with poster and transcript", contentType: "video", dir: "cf-video" },
  },

  /**
   * Named component lists for a page type's body field. Several page types
   * can share one. `aces page-body add <name>` creates one here.
   */
  pageBodies: {
    default: {
      title: "Page Body",
      components: [
        "Hero",
        "RichTextSection",
        "Header",
        "Lockup",
        "Accordions",
        "CodeEmbed",
        "Image",
        "Video",
        "Banner",
        "Testimonials",
        "Quote",
        "Grid",
      ],
    },
  },

  /**
   * Routable content types. `aces page add <name>` scaffolds the route,
   * services and Live Preview client, and adds it here. `specialtyPage`
   * is the Page entry (Specialty Page field) that holds a listing's SEO.
   */
  pageTypes: {
    page: {
      title: "Page",
      contentType: "page",
      route: "/[...slug]",
      body: "default",
      preview: "/api/draft/pages?secret={secret}&slug={entry.fields.slug}&locale={locale}",
    },
    article: {
      title: "Article",
      contentType: "article",
      route: "/articles/[slug]",
      listing: "/articles",
      specialtyPage: "Articles Listing",
      body: "richText",
      bodyField: "bodyCopy",
      preview: "/api/draft/articles?secret={secret}&slug={entry.fields.slug}&locale={locale}",
    },
  },
});
