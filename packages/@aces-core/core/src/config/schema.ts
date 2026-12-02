import { z } from "zod";

export const LocaleSchema = z.object({
  /** Locale code; must exist in the Contentful space (e.g. "en-US", "es"). */
  locale: z.string().min(2),
  /** Folder under src/libs/i18n/locale with UI translations. Defaults to `locale`. */
  trans: z.string().optional(),
  label: z.string(),
  short: z.string().optional(),
});

/**
 * A cf component: a folder under src/libs/cf/lib that renders one Contentful
 * content type. Keyed by its GraphQL __typename in `components`.
 */
export const ComponentSchema = z.object({
  /** Shown in the create-aces-app selector. */
  title: z.string(),
  description: z.string().optional(),
  /** Contentful content type id this component renders. */
  contentType: z.string(),
  /** Folder under src/libs/cf/lib (e.g. "cf-hero"). */
  dir: z.string(),
  /** Export stem when it differs from the key: Cf<name>Server / Cf<name>Client. */
  name: z.string().optional(),
  /** Extra content types owned by this component (removed with it), e.g. accordion items. */
  owns: z.array(z.string()).default([]),
  /** Other components (keys) this one renders. Selected together. */
  requires: z.array(z.string()).default([]),
  /** Always installed (not offered in the selector). */
  core: z.boolean().default(false),
  /**
   * Contentful Optimization: resolve this component's entry to the visitor's
   * variant (its content type needs the nt_experiences field). Needs
   * features.optimization.enabled.
   */
  optimization: z.boolean().default(false),
  /**
   * Rendered inside other components (Button, Hyperlink), never placed in a
   * page body: not in the registry, but can be optimized (variants are
   * resolved inside the parent).
   */
  nested: z.boolean().default(false),
});

/** A named list of components editors can place in a page type's body field. */
export const PageBodySchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  /** Component keys allowed in this body, in the order editors see them. */
  components: z.array(z.string()),
});

export const RICH_TEXT_BODY = "richText";

/**
 * Layered Content Modeling: every content type name starts with the icon of
 * its layer.
 *   🌐 global / semantic content (links, SEO, authors, modals, apps)
 *   🔷 components (page body sections and the components inside them)
 *   📄 page types (routable templates: Page, Article, ...)
 */
export const LAYER_ICONS = { global: "🌐", component: "🔷", page: "📄" } as const;
export type ContentLayer = keyof typeof LAYER_ICONS;
/** Specialty Page value for the home page (always available). */
export const HOMEPAGE = "Homepage";

/** A routable content type (Page, Article, Case Study...). */
export const PageTypeSchema = z.object({
  title: z.string(),
  /** Contentful content type id. */
  contentType: z.string(),
  /** Route under src/app/[lang], e.g. "/case-studies/[slug]". */
  route: z.string().startsWith("/"),
  /** Optional listing route, e.g. "/case-studies". */
  listing: z.string().startsWith("/").optional(),
  /**
   * Specialty Page value that marks the Page entry holding the listing's
   * SEO (and title), e.g. "Case Studies Listing". Requires `listing`.
   */
  specialtyPage: z.string().optional(),
  /** A `pageBodies` key, or "richText" for a single rich text field. */
  body: z.string(),
  /** Contentful field that holds the body. */
  bodyField: z.string().optional(),
  /**
   * Live Preview path; `{secret}`, `{locale}` and Contentful's
   * `{entry.fields.slug}` are filled in by `aces previews`.
   * Defaults to the generic /api/draft/page-type handler.
   */
  preview: z.string().optional(),
});

const articles = z
  .object({
    enabled: z.boolean().default(true),
    /** Tag filter style on the listing. */
    filters: z.union([z.literal("select"), z.literal("toggle"), z.literal(false)]).default("toggle"),
    sort: z.boolean().default(false),
    displayTypes: z.boolean().default(true),
    listingTitle: z.boolean().default(true),
    /** Show the article's Contentful tags as chips on the article page. */
    tags: z.boolean().default(false),
    socialShare: z.boolean().default(true),
    pageSize: z.number().int().positive().default(16),
    order: z
      .enum(["publishDate_DESC", "publishDate_ASC", "title_ASC", "title_DESC"])
      .default("publishDate_DESC"),
  })
;

/** `true` / `false` is shorthand for `{ enabled }`. */
const flag = <T extends z.ZodObject>(schema: T, enabled: boolean) =>
  z
    .union([z.boolean(), schema])
    .default(enabled)
    .transform((v) => schema.parse(typeof v === "boolean" ? { enabled: v } : v) as z.output<T>);

const toggle = z.object({ enabled: z.boolean() });

const DEFAULT_PREVIEWS = {
  apps: "/api/draft/app?secret={secret}&locale={locale}",
};

export const AcesConfigSchema = z
  .object({
    site: z.object({
      name: z.string(),
      /** Matches the `appId` of the Apps entry in Contentful. */
      appId: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase letters, numbers and dashes")
        .default("contentful-web"),
      /** Public base URL; falls back to NEXT_PUBLIC_SITE_URL. */
      url: z.string().url().optional(),
    }),
    i18n: z
      .object({
        locales: z.array(LocaleSchema).min(1),
        defaultLocale: z.string(),
      })
      .refine((i) => i.locales.some((l) => l.locale === i.defaultLocale), {
        message: "i18n.defaultLocale must be one of i18n.locales",
      }),
    seo: z
      .object({
        defaultImage: z
          .object({
            url: z.string(),
            width: z.number(),
            height: z.number(),
            type: z.string().default("image/jpeg"),
          })
          .prefault({ url: "/images/og-image.jpg", width: 2400, height: 1600 }),
      })
      .prefault({}),
    features: z
      .object({
        articles: flag(articles, true),
        search: flag(toggle, true),
        /**
         * Contentful Optimization (`aces optimization add` installs it).
         * consent "granted": personalize and track right away; "required": wait
         * for the site to call setConsent(true) (e.g. from a consent banner).
         */
        optimization: flag(
          z.object({
            enabled: z.boolean(),
            consent: z.enum(["granted", "required"]).default("granted"),
            previewPanel: z.boolean().default(true),
            /**
             * Where a visitor's location comes from. "ip": the Experience API
             * geolocates the caller (the SDK default). "profile": never from
             * the IP; only what the site sends (events, a location picker).
             * Server-rendered pages call the API from the server, so on a host
             * like Vercel "ip" locates the server, not the visitor.
             */
            location: z.enum(["ip", "profile"]).default("ip"),
          }),
          false,
        ),
      })
      .prefault({}),
    ui: z
      .object({
        stickyHeader: z.boolean().default(false),
        /**
         * Which look the project uses: "base" (the ACES Base skin in
         * src/styles/skin/) or "none" (Unstyled: structure only). Changed by
         * `aces skin add base` / `aces skin remove`, which also add/remove
         * the files; `aces doctor` checks they agree.
         */
        skin: z.enum(["base", "none"]).default("none"),
        /** Query param used by paginated listings. */
        paginationParam: z.string().default("page"),
      })
      .prefault({}),
    /** The cf component library, keyed by GraphQL __typename. */
    components: z.record(z.string(), ComponentSchema).default({}),
    /** Named component lists for page type body fields. */
    pageBodies: z.record(z.string(), PageBodySchema).default({}),
    /** Routable content types, keyed by a short id. */
    pageTypes: z.record(z.string(), PageTypeSchema).default({}),
    contentful: z
      .object({
        /**
         * Extra Live Preview URLs by content type id (page types and
         * components get theirs automatically). Same placeholders as
         * pageTypes[].preview.
         */
        previews: z.record(z.string(), z.string()).default(DEFAULT_PREVIEWS),
      })
      .prefault({}),
  })
  .superRefine((cfg, ctx) => {
    const components = new Set(Object.keys(cfg.components));
    for (const [key, c] of Object.entries(cfg.components)) {
      for (const r of c.requires) {
        if (!components.has(r)) {
          ctx.addIssue({ code: "custom", path: ["components", key, "requires"], message: `unknown component "${r}"` });
        }
      }
    }
    for (const [key, body] of Object.entries(cfg.pageBodies)) {
      for (const c of body.components) {
        if (!components.has(c)) {
          ctx.addIssue({ code: "custom", path: ["pageBodies", key, "components"], message: `unknown component "${c}"` });
        }
      }
    }
    const specialty = new Map<string, string>([[HOMEPAGE, "(built in)"]]);
    for (const [key, pt] of Object.entries(cfg.pageTypes)) {
      if (pt.specialtyPage) {
        if (!pt.listing) {
          ctx.addIssue({ code: "custom", path: ["pageTypes", key, "specialtyPage"], message: "needs a listing route" });
        }
        const other = specialty.get(pt.specialtyPage);
        if (other) {
          ctx.addIssue({ code: "custom", path: ["pageTypes", key, "specialtyPage"], message: `"${pt.specialtyPage}" is already used by ${other}` });
        }
        specialty.set(pt.specialtyPage, key);
      }
      if (pt.body !== RICH_TEXT_BODY && !(pt.body in cfg.pageBodies)) {
        ctx.addIssue({
          code: "custom",
          path: ["pageTypes", key, "body"],
          message: `"${pt.body}" is not a pageBodies key (or "${RICH_TEXT_BODY}")`,
        });
      }
    }
  })
  .transform((cfg) => ({
    ...cfg,
    pageTypes: Object.fromEntries(
      Object.entries(cfg.pageTypes).map(([key, pt]) => [
        key,
        {
          ...pt,
          bodyField: pt.bodyField ?? (pt.body === RICH_TEXT_BODY ? "body" : "pageBody"),
          preview:
            pt.preview ??
            `/api/draft/page-type?secret={secret}&type=${key}&slug={entry.fields.slug}&locale={locale}`,
        },
      ]),
    ),
  }));

/** What you write in aces.config.ts (defaults applied by defineAcesConfig). */
export type AcesConfigInput = z.input<typeof AcesConfigSchema>;
/** Resolved config with defaults. */
export type AcesConfig = z.output<typeof AcesConfigSchema>;
export type AcesLocale = z.output<typeof LocaleSchema>;
export type AcesComponent = z.output<typeof ComponentSchema>;
export type AcesPageBody = z.output<typeof PageBodySchema>;
export type AcesPageType = AcesConfig["pageTypes"][string];

/** Specialty Page values -> path: Homepage plus every page type listing. */
export const specialtyPagePaths = (cfg: Pick<AcesConfig, "pageTypes">): Record<string, string> => ({
  [HOMEPAGE]: "/",
  ...Object.fromEntries(
    Object.values(cfg.pageTypes)
      .filter((pt) => pt.specialtyPage && pt.listing)
      .map((pt) => [pt.specialtyPage!, pt.listing!]),
  ),
});
