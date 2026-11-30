import { z } from "zod";

export const LocaleSchema = z.object({
  /** Locale code; must exist in the Contentful space (e.g. "en-US", "es"). */
  locale: z.string().min(2),
  /** Folder under src/libs/i18n/locale with UI translations. Defaults to `locale`. */
  trans: z.string().optional(),
  label: z.string(),
  short: z.string().optional(),
});

export const AcesConfigSchema = z.object({
  site: z.object({
    name: z.string(),
    /** Matches the `appId` of the Apps entry in Contentful. */
    appId: z.string().default("contentful-web"),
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
        .default({
          url: "/images/og-image.jpg",
          width: 2400,
          height: 1600,
          type: "image/jpeg",
        }),
    })
    .default({
      defaultImage: {
        url: "/images/og-image.jpg",
        width: 2400,
        height: 1600,
        type: "image/jpeg",
      },
    }),
  features: z
    .object({
      articles: z.boolean().default(true),
      search: z.boolean().default(true),
      personalization: z.boolean().default(false),
    })
    .default({ articles: true, search: true, personalization: false }),
  ui: z
    .object({
      stickyHeader: z.boolean().default(false),
    })
    .default({ stickyHeader: false }),
  contentful: z
    .object({
      /**
       * Live Preview URL patterns used by `aces previews`.
       * `{slug}` and `{locale}` are replaced by Contentful.
       */
      previews: z
        .record(z.string(), z.string())
        .default({
          page: "/api/draft/pages?secret={secret}&slug={entry.fields.slug}&locale={locale}",
          article:
            "/api/draft/articles?secret={secret}&slug={entry.fields.slug}&locale={locale}",
          apps: "/api/draft/app?secret={secret}&locale={locale}",
        }),
    })
    .default({
      previews: {
        page: "/api/draft/pages?secret={secret}&slug={entry.fields.slug}&locale={locale}",
        article:
          "/api/draft/articles?secret={secret}&slug={entry.fields.slug}&locale={locale}",
        apps: "/api/draft/app?secret={secret}&locale={locale}",
      },
    }),
});

/** What you write in aces.config.ts (defaults applied by defineAcesConfig). */
export type AcesConfigInput = z.input<typeof AcesConfigSchema>;
/** Resolved config with defaults. */
export type AcesConfig = z.output<typeof AcesConfigSchema>;
export type AcesLocale = z.output<typeof LocaleSchema>;
