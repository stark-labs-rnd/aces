import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { CliError } from "./log.js";
import type { Project } from "./project.js";

export interface ComponentNames {
  /** "Hero Banner" */
  display: string;
  /** "HeroBanner": GraphQL __typename and React name stem */
  pascal: string;
  /** "heroBanner": Contentful content type id and GraphQL query field */
  camel: string;
  contentType: string;
  /** "cf-hero-banner": folder under src/libs/cf/lib */
  dir: string;
  /** "hero-banner": data-slot hook and skin file name */
  kebab: string;
}

export const componentNames = (input: string): ComponentNames => {
  const words = input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);
  if (!words.length) throw new CliError(`Invalid component name "${input}".`);
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  const pascal = words.map(cap).join("");
  const kebab = words.map((w) => w.toLowerCase()).join("-");
  return {
    // Acronyms typed in capitals (QA, FAQ, CTA) stay that way in titles; code names are PascalCase.
    display: words.map((w) => (/^[A-Z0-9]{2,}$/.test(w) ? w : cap(w))).join(" "),
    pascal,
    camel: pascal.charAt(0).toLowerCase() + pascal.slice(1),
    contentType: pascal.charAt(0).toLowerCase() + pascal.slice(1),
    dir: `cf-${kebab}`,
    kebab,
  };
};

const files = (n: ComponentNames): Record<string, string> => ({
  "index.tsx": `import "server-only";

import type { ComponentProps } from "react";

import type { CfRenderProps } from "@aces/types";

import { Cf${n.pascal}Client } from "./client";
import { Cf${n.pascal}Server } from "./server";
import { ${n.pascal}Skeleton } from "./skeleton";
import { Cf${n.pascal}UI } from "./ui";

export type Cf${n.pascal}Props = CfRenderProps<
  ComponentProps<typeof Cf${n.pascal}Server>,
  ComponentProps<typeof Cf${n.pascal}Client>,
  ComponentProps<typeof Cf${n.pascal}UI>
>;

/**
 * ${n.display}: the one import for this component. \`render\` picks the strategy:
 * "server" (default; fetch on the server, live site), "client" (fetch in the
 * browser with Live Preview, Draft Mode), "ui" (render data you already have)
 * or "skeleton". This file is server-only: from a "use client" file import
 * ./client or ./ui instead.
 */
export const Cf${n.pascal} = (props: Cf${n.pascal}Props) => {
  switch (props.render) {
    case "client": {
      const { render, ...rest } = props;
      return <Cf${n.pascal}Client {...rest} />;
    }
    case "ui": {
      const { render, ...rest } = props;
      return <Cf${n.pascal}UI {...rest} />;
    }
    case "skeleton":
      return <${n.pascal}Skeleton />;
    default: {
      const { render, ...rest } = props;
      return <Cf${n.pascal}Server {...rest} />;
    }
  }
};
`,
  "server.tsx": `import "server-only";

import type { CfFetchById } from "@aces/types";

import { fetch${n.pascal}Data } from "./services";
import { ${n.pascal}Skeleton } from "./skeleton";
import { Cf${n.pascal}UI } from "./ui";

/** Server component (live site): fetch, then render the UI. */
export const Cf${n.pascal}Server = async ({ id, preview, lang }: CfFetchById) => {
  let data;
  try {
    data = await fetch${n.pascal}Data(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch ${n.display}:", error);
    return <${n.pascal}Skeleton />;
  }
  if (!data) return <${n.pascal}Skeleton />;

  return <Cf${n.pascal}UI {...data} id={id} lang={lang} preview={preview} />;
};
`,
  "client.tsx": `"use client";

import { useEffect, useState } from "react";
import { useContentfulLiveUpdates } from "@contentful/live-preview/react";

import type { CfFetchById } from "@aces/types";

import { fetch${n.pascal}Data } from "./services";
import { ${n.pascal}Skeleton } from "./skeleton";
import { Cf${n.pascal}UI, type Cf${n.pascal}UIProps } from "./ui";

/** Client component (Draft Mode / Live Preview): fetch in the browser, live updates. */
export const Cf${n.pascal}Client = ({ id, preview, lang }: CfFetchById) => {
  const [data, setData] = useState<Cf${n.pascal}UIProps | null>(null);

  useEffect(() => {
    fetch${n.pascal}Data(id, preview, lang)
      .then(setData)
      .catch((error) => console.error("Failed to fetch ${n.display}:", error));
  }, [id, preview, lang]);

  const updated = useContentfulLiveUpdates(data);
  if (!updated) return <${n.pascal}Skeleton />;

  return <Cf${n.pascal}UI {...updated} id={id} lang={lang} preview={preview} />;
};
`,
  "ui.tsx": `"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import type { CfBaseComponent } from "@aces/types";
import { Container, H3 } from "@aces/ui";
import { generateId } from "@aces/utils";

export interface Cf${n.pascal}UIProps extends CfBaseComponent {
  // TODO: add the fields from the ${n.contentType} content type
}

/**
 * Markup + layout only: renders data it is given, never fetches. Give parts
 * data-slot hooks; how they work (borders, states) goes in
 * src/styles/structure/${n.kebab}.css and the look (colors, radii, fonts) in
 * the skin or src/styles/custom/, all with tokens; a section with its own
 * background sets data-surface. See "Restyling" in AGENTS.md.
 */
export const Cf${n.pascal}UI = ({ internalTitle, __typename, id, lang }: Cf${n.pascal}UIProps) => (
  <section
    id={generateId(internalTitle)}
    data-component={__typename}
    data-slot="${n.kebab}"
    className="my-4 md:my-8"
  >
    <Container>
      <H3
        data-slot="${n.kebab}-title"
        {...ContentfulLivePreview.getProps({
          entryId: id,
          fieldId: "internalTitle",
          locale: lang,
        })}
      >
        {internalTitle}
      </H3>
    </Container>
  </section>
);
`,
  "services.ts": `import { cfClient, cfPreviewClient, gql } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

export const ${n.pascal}Fragment = gql\`
  fragment ${n.pascal} on ${n.pascal} {
    internalTitle
    # TODO: add fields
    sys {
      id
    }
  }
\`;

export const ${n.pascal}Query = gql\`
  \${${n.pascal}Fragment}

  query ($id: String!, $preview: Boolean!, $locale: String) {
    ${n.camel}(id: $id, preview: $preview, locale: $locale) {
      ...${n.pascal}
    }
  }
\`;

export const fetch${n.pascal}Data = async (
  id: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  const { data } = await client.query({
    query: ${n.pascal}Query,
    variables: { id, preview, locale },
  });
  return data?.${n.camel} ?? null;
};
`,
  "skeleton.tsx": `import { Skeleton } from "@aces/ui";

export const ${n.pascal}Skeleton = () => <Skeleton width="100%" height={280} />;
`,
});


const writeAll = (dir: string, contents: Record<string, string>): string[] => {
  mkdirSync(dir, { recursive: true });
  return Object.entries(contents).map(([name, content]) => {
    const file = join(dir, name);
    writeFileSync(file, content);
    return file;
  });
};

/** The entry point's render-mode types (in @aces/types since ACES 1.4). */
const RENDER_TYPES = `
/**
 * How a cf component's entry point (its index.tsx) renders:
 *  - server: fetch on the server, render HTML (live site; the default)
 *  - client: fetch in the browser with Live Preview updates (Draft Mode)
 *  - ui: render data you already have, no fetch
 *  - skeleton: the loading placeholder
 */
export type CfRenderMode = "server" | "client" | "ui" | "skeleton";

/**
 * Props of a cf component entry point: \`render\` picks the strategy and the
 * rest of the props follow it (an id to fetch, or the data itself for ui).
 */
export type CfRenderProps<Server, Client, UI> =
  | ({ render?: "server" } & Server)
  | ({ render: "client" } & Client)
  | ({ render: "ui" } & UI)
  | { render: "skeleton" };
`;

/** Projects from before 1.4 lack CfRenderProps: add it to their cf types. */
const ensureRenderTypes = (project: Project): string | undefined => {
  const file = join(project.root, "src/libs/types/lib/cf-types.ts");
  if (!existsSync(file)) return undefined;
  const source = readFileSync(file, "utf8");
  if (source.includes("CfRenderProps")) return undefined;
  writeFileSync(file, `${source.trimEnd()}\n${RENDER_TYPES}`);
  return file;
};

/** Create the component folder and export it from src/libs/cf/index.ts. */
export const scaffoldComponent = (project: Project, n: ComponentNames): string[] => {
  const dir = join(project.paths.cfLib, "lib", n.dir);
  if (existsSync(dir)) throw new CliError(`${n.dir} already exists.`);
  if (project.config.components[n.pascal]) {
    throw new CliError(`${n.pascal} is already in aces.config.ts components.`);
  }

  const created = writeAll(dir, files(n));
  const types = ensureRenderTypes(project);
  if (types) created.push(types);
  const base = `./lib/${n.dir}`;
  const exports = ["", "/server", "/client", "/ui", "/services", "/skeleton"]
    .map((s) => `export * from "${base}${s}";`)
    .join("\n");
  writeFileSync(
    project.paths.cfIndex,
    `${readFileSync(project.paths.cfIndex, "utf8").trimEnd()}\n\n${exports}\n`,
  );
  return created;
};

// ---------------------------------------------------------------------------
// Page types
// ---------------------------------------------------------------------------

export interface PageTypeNames extends ComponentNames {
  /** "case-studies": URL segment */
  segment: string;
  /** "Case Studies" */
  plural: string;
}

const UNCOUNTABLE = /(ics|news|series|species|media|data|info|information)$/i;

const pluralize = (word: string) =>
  UNCOUNTABLE.test(word)
    ? word
    : /[^aeiou]y$/i.test(word)
    ? `${word.slice(0, -1)}ies`
    : /(s|x|z|ch|sh)$/i.test(word)
      ? `${word}es`
      : `${word}s`;

/** "Studies" -> "Study", "Releases" -> "Release"; singular words unchanged. */
export const singularize = (word: string) => {
  if (/[^aeiou]ies$/i.test(word)) return `${word.slice(0, -3)}y`;
  if (/(ss|x|z|ch|sh)es$/i.test(word)) return word.slice(0, -2);
  if (UNCOUNTABLE.test(word)) return word;
  if (/[^su]s$/i.test(word) && !/(ss|is|us)$/i.test(word)) return word.slice(0, -1);
  return word;
};

/** Names for a page type; accepts singular or plural ("Case Study" / "Case Studies"). */
export const pageTypeNames = (input: string): PageTypeNames => {
  const words0 = componentNames(input).display.split(" ");
  words0[words0.length - 1] = singularize(words0[words0.length - 1]!);
  const n = componentNames(words0.join(" "));
  const words = n.display.split(" ");
  const plural = [...words.slice(0, -1), pluralize(words[words.length - 1]!)].join(" ");
  return { ...n, plural, segment: plural.toLowerCase().replace(/ /g, "-") };
};

export interface PageTypeOptions {
  /** pageTypes key */
  key: string;
  route: string;
  listing?: string;
  richText: boolean;
  bodyField: string;
  pageSize: number;
}

const detailFiles = (n: PageTypeNames, o: PageTypeOptions): Record<string, string> => ({
  "services.ts": `import { cfClient, cfPreviewClient, gql, MetadataFragment } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

export const ${n.pascal}PageQuery = gql\`
  \${MetadataFragment}

  query ($slug: String!, $preview: Boolean!, $locale: String!) {
    ${n.camel}Collection(
      where: { slug: $slug }
      limit: 1
      preview: $preview
      locale: $locale
    ) {
      items {
        title
        slug
${o.richText ? `        ${o.bodyField} {
          json
        }` : `        ${o.bodyField}Collection(limit: 40) {
          items {
            # Any entry: __typename picks the component from the registry.
            ... on Entry {
              sys {
                id
              }
            }
          }
        }`}
        seo {
          ...Metadata
        }
        sys {
          id
        }
      }
    }
  }
\`;

export const fetch${n.pascal}Page = async (
  slug: string,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  const { data } = await client.query({
    query: ${n.pascal}PageQuery,
    variables: { slug, preview, locale },
  });
  return data?.${n.camel}Collection?.items?.[0] ?? null;
};
`,
  "preview.tsx": `"use client";

import { useCallback, useEffect, useState } from "react";
import { useRefetchOnSave } from "@aces-core/contentful/preview";
import {
  ContentfulLivePreviewProvider,
  useContentfulLiveUpdates,
} from "@contentful/live-preview/react";

${o.richText ? `import { CfRichTextRenderClient } from "@aces/cf/lib/cf-rich-text-render/client";
import { Container, H1 } from "@aces/ui";` : `import acesConfig from "@aces/config";
import { PreviewPageBody } from "@aces/features/lib/page-body/page-body-preview";`}

import { fetch${n.pascal}Page } from "./services";

interface PreviewProps {
  slug: string;
  lang: string;
}

/** Draft Mode / Live Preview rendering of a ${n.display}. */
export const ${n.pascal}Preview = ({ slug, lang }: PreviewProps) => (
  // Live Preview hooks only work inside the provider.
  <ContentfulLivePreviewProvider locale={lang}>
    <${n.pascal}PreviewBody slug={slug} lang={lang} />
  </ContentfulLivePreviewProvider>
);

const ${n.pascal}PreviewBody = ({ slug, lang }: PreviewProps) => {
  const [entry, setEntry] = useState<Awaited<ReturnType<typeof fetch${n.pascal}Page>>>(null);

  const load = useCallback(() => {
    fetch${n.pascal}Page(slug, true, lang).then(setEntry).catch(console.error);
  }, [slug, lang]);

  useEffect(load, [load]);
  // Blocks newly added in the editor arrive as bare links: re-fetch on save.
  useRefetchOnSave(load);

  const live = useContentfulLiveUpdates(entry);
  if (!live) return null;

  return ${o.richText ? `(
    <Container className="py-8">
      <H1 className="mb-6">{live.title}</H1>
      {live.${o.bodyField} && (
        <CfRichTextRenderClient richTextDocument={live.${o.bodyField}.json} preview lang={lang} />
      )}
    </Container>
  )` : `(
    <PreviewPageBody
      items={live.${o.bodyField}Collection?.items ?? []}
      preview
      lang={lang}
      body={acesConfig.pageTypes.${o.key}?.body}
    />
  )`};
};
`,
  "page.tsx": `import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

${o.richText ? `import { CfRichTextRender } from "@aces/cf";
import { buildMetadata } from "@aces/features";
import { defaultLocale } from "@aces/i18n";
import { Container, H1 } from "@aces/ui";` : `import acesConfig from "@aces/config";
import { buildMetadata, DefaultPageBody } from "@aces/features";
import { defaultLocale } from "@aces/i18n";`}

import { ${n.pascal}Preview } from "./preview";
import { fetch${n.pascal}Page } from "./services";

type Params = Promise<{ lang?: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang = defaultLocale, slug } = await params;
  const { isEnabled } = await draftMode();
  const entry = await fetch${n.pascal}Page(slug, isEnabled, lang);
  if (!entry) notFound();
  return entry.seo ? buildMetadata(entry.seo, {}) : { title: entry.title };
}

/** ${n.display} pages (aces.config.ts pageTypes.${o.key}). */
export default async function ${n.pascal}Page({ params }: { params: Params }) {
  const { lang = defaultLocale, slug } = await params;
  const { isEnabled } = await draftMode();

  if (isEnabled) return <${n.pascal}Preview slug={slug} lang={lang} />;

  const entry = await fetch${n.pascal}Page(slug, false, lang);
  if (!entry) notFound();

  return (
${o.richText ? `    <Container className="py-8">
      <H1 className="mb-6">{entry.title}</H1>
      {entry.${o.bodyField} && (
        <CfRichTextRender richTextDocument={entry.${o.bodyField}.json} preview={false} lang={lang} />
      )}
    </Container>` : `    <DefaultPageBody
      items={entry.${o.bodyField}Collection?.items ?? []}
      preview={false}
      lang={lang}
      body={acesConfig.pageTypes.${o.key}?.body}
    />`}
  );
}
`,
});

const listingFiles = (n: PageTypeNames, o: PageTypeOptions): Record<string, string> => ({
  "services.ts": `import { cfClient, cfPreviewClient, gql } from "@aces/contentful";
import { defaultLocale } from "@aces/i18n";

export const ${n.pascal}ListingQuery = gql\`
  query ($limit: Int!, $skip: Int!, $preview: Boolean!, $locale: String!) {
    ${n.camel}Collection(
      limit: $limit
      skip: $skip
      order: sys_firstPublishedAt_DESC
      preview: $preview
      locale: $locale
    ) {
      total
      items {
        title
        slug
        sys {
          id
        }
      }
    }
  }
\`;

export const PAGE_SIZE = ${o.pageSize};

export const fetch${n.pascal}Listing = async (
  page = 1,
  preview = false,
  locale: string = defaultLocale,
) => {
  const client = preview ? cfPreviewClient : cfClient;
  const { data } = await client.query({
    query: ${n.pascal}ListingQuery,
    variables: { limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, preview, locale },
  });
  const collection = data?.${n.camel}Collection;
  return {
    total: (collection?.total ?? 0) as number,
    items: (collection?.items ?? []) as { title: string; slug: string; sys: { id: string } }[],
  };
};
`,
  "page.tsx": `import type { Metadata } from "next";
import { draftMode } from "next/headers";

import acesConfig from "@aces/config";
import { fetchSpecialtyPageData } from "@aces/contentful";
import { buildMetadata, Pagination } from "@aces/features";
import { defaultLocale } from "@aces/i18n";
import { Box, Container, H1, Link } from "@aces/ui";

import { fetch${n.pascal}Listing, PAGE_SIZE } from "./services";

type Params = Promise<{ lang?: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * The Page entry whose Specialty Page is this listing's value holds its
 * title and SEO (aces.config.ts pageTypes.${o.key}.specialtyPage).
 */
const fetchListingPage = async (preview: boolean, lang: string) => {
  const value = acesConfig.pageTypes.${o.key}?.specialtyPage;
  if (!value) return undefined;
  const { pageResponse } = await fetchSpecialtyPageData(value, preview, lang);
  return pageResponse.data.pageCollection.items[0] as
    | { title?: string; seo?: Parameters<typeof buildMetadata>[0] }
    | undefined;
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang = defaultLocale } = await params;
  const { isEnabled } = await draftMode();
  const page = await fetchListingPage(isEnabled, lang);
  return page?.seo ? buildMetadata(page.seo, {}) : { title: page?.title ?? "${n.plural}" };
}

/** ${n.plural} listing (aces.config.ts pageTypes.${o.key}.listing). */
export default async function ${n.pascal}ListingPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { lang = defaultLocale } = await params;
  const page = Math.max(1, Number((await searchParams)[acesConfig.ui.paginationParam]) || 1);
  const { isEnabled } = await draftMode();
  const [{ total, items }, listingPage] = await Promise.all([
    fetch${n.pascal}Listing(page, isEnabled, lang),
    fetchListingPage(isEnabled, lang),
  ]);

  return (
    <Container className="py-8">
      <H1 className="mb-6">{listingPage?.title ?? "${n.plural}"}</H1>
      <Box component="ul">
        {items.map((item) => (
          <Box component="li" key={item.sys.id} className="mb-3">
            <Link href={\`${o.route.replace(/\[\.{0,3}slug\]/, "${item.slug}")}\`}>{item.title}</Link>
          </Box>
        ))}
      </Box>
      {total > PAGE_SIZE && <Pagination count={Math.ceil(total / PAGE_SIZE)} />}
    </Container>
  );
}
`,
});

/** Write the route (and listing) files for a page type. Returns created paths. */
export const scaffoldPageType = (project: Project, n: PageTypeNames, o: PageTypeOptions): string[] => {
  const appDir = join(project.root, "src/app/[lang]");
  const detailDir = join(appDir, o.route);
  if (existsSync(join(detailDir, "page.tsx"))) throw new CliError(`src/app/[lang]${o.route}/page.tsx already exists.`);
  if (o.listing && existsSync(join(appDir, o.listing, "page.tsx"))) {
    throw new CliError(`src/app/[lang]${o.listing}/page.tsx already exists.`);
  }
  const created = writeAll(detailDir, detailFiles(n, o));
  if (o.listing) created.push(...writeAll(join(appDir, o.listing), listingFiles(n, o)));
  return created;
};
