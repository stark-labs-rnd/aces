import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { CliError } from "./log.js";
import type { Project } from "./project.js";

export interface ComponentNames {
  /** "Hero Banner" */
  display: string;
  /** "HeroBanner": GraphQL __typename and React name stem */
  pascal: string;
  /** "heroBanner": GraphQL single-entry query field */
  camel: string;
  /** "hero-banner": Contentful content type id */
  contentType: string;
  /** "cf-hero-banner": folder under src/libs/cf/lib */
  dir: string;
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
    display: words.map(cap).join(" "),
    pascal,
    camel: pascal.charAt(0).toLowerCase() + pascal.slice(1),
    contentType: kebab,
    dir: `cf-${kebab}`,
  };
};

const files = (n: ComponentNames): Record<string, string> => ({
  "index.tsx": `import type { CfFetchById } from "@aces/types";

import { Cf${n.pascal} } from "./render";
import { fetch${n.pascal}Data } from "./services";
import { ${n.pascal}Skeleton } from "./skeleton";

/** Server component (live site). */
export const Cf${n.pascal}Server = async ({ id, preview, lang }: CfFetchById) => {
  let data;
  try {
    data = await fetch${n.pascal}Data(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch ${n.display}:", error);
    return <${n.pascal}Skeleton />;
  }
  if (!data) return <${n.pascal}Skeleton />;

  return <Cf${n.pascal} {...data} id={id} lang={lang} preview={preview} />;
};
`,
  "client.tsx": `"use client";

import { useEffect, useState } from "react";
import { useContentfulLiveUpdates } from "@contentful/live-preview/react";

import type { CfFetchById } from "@aces/types";

import { Cf${n.pascal}, type Cf${n.pascal}Props } from "./render";
import { fetch${n.pascal}Data } from "./services";
import { ${n.pascal}Skeleton } from "./skeleton";

/** Client component (Draft Mode / Live Preview). */
export const Cf${n.pascal}Client = ({ id, preview, lang }: CfFetchById) => {
  const [data, setData] = useState<Cf${n.pascal}Props | null>(null);

  useEffect(() => {
    fetch${n.pascal}Data(id, preview, lang)
      .then(setData)
      .catch((error) => console.error("Failed to fetch ${n.display}:", error));
  }, [id, preview, lang]);

  const updated = useContentfulLiveUpdates(data);
  if (!updated) return <${n.pascal}Skeleton />;

  return <Cf${n.pascal} {...updated} id={id} lang={lang} preview={preview} />;
};
`,
  "render.tsx": `"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import type { CfBaseComponent } from "@aces/types";
import { componentSpacing } from "@aces/theme";
import { Box, Container, H3 } from "@aces/ui";
import { generateId } from "@aces/utils";

export interface Cf${n.pascal}Props extends CfBaseComponent {
  // TODO: add the fields from the ${n.contentType} content type
}

export const Cf${n.pascal} = ({ internalTitle, __typename, id, lang }: Cf${n.pascal}Props) => (
  <Box
    id={generateId(internalTitle)}
    data-component={__typename}
    marginY={{ xs: componentSpacing.xs, md: componentSpacing.md }}
  >
    <Container>
      <H3
        {...ContentfulLivePreview.getProps({
          entryId: id,
          fieldId: "internalTitle",
          locale: lang,
        })}
      >
        {internalTitle}
      </H3>
    </Container>
  </Box>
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

const insertBefore = (file: string, marker: string, text: string) => {
  const src = readFileSync(file, "utf8");
  const idx = src.indexOf(marker);
  if (idx === -1) throw new CliError(`Marker "${marker}" not found in ${file}.`);
  const lineStart = src.lastIndexOf("\n", idx) + 1;
  writeFileSync(file, src.slice(0, lineStart) + text + src.slice(lineStart));
};

/** Create the component folder and register it. Returns created file paths. */
export const scaffoldComponent = (
  project: Project,
  n: ComponentNames,
  slot: "pageBody" | "pageHero",
): string[] => {
  const dir = join(project.paths.cfLib, "lib", n.dir);
  if (existsSync(dir)) throw new CliError(`${n.dir} already exists.`);

  const registry = readFileSync(project.paths.registry.components, "utf8");
  if (registry.includes(`typename: "${n.pascal}"`)) {
    throw new CliError(`${n.pascal} is already in the registry.`);
  }

  mkdirSync(dir, { recursive: true });
  const created: string[] = [];
  for (const [name, content] of Object.entries(files(n))) {
    writeFileSync(join(dir, name), content);
    created.push(join(dir, name));
  }

  const base = `./lib/${n.dir}`;
  const exports = ["", "/client", "/render", "/services", "/skeleton"]
    .map((s) => `export * from "${base}${s}";`)
    .join("\n");
  writeFileSync(
    project.paths.cfIndex,
    `${readFileSync(project.paths.cfIndex, "utf8").trimEnd()}\n\n${exports}\n`,
  );

  const r = project.paths.registry;
  insertBefore(
    r.components,
    "// aces:components",
    `  { typename: "${n.pascal}", contentType: "${n.contentType}", dir: "${n.dir}", slot: "${slot}" },\n`,
  );
  insertBefore(r.server, "// aces:server-imports", `  Cf${n.pascal}Server,\n`);
  insertBefore(r.server, "// aces:server-components", `  ${n.pascal}: Cf${n.pascal}Server,\n`);
  insertBefore(r.client, "// aces:client-imports", `  Cf${n.pascal}Client,\n`);
  insertBefore(r.client, "// aces:client-components", `  ${n.pascal}: Cf${n.pascal}Client,\n`);
  return created;
};
