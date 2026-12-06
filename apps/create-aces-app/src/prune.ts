import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadFile, writeFile } from "magicast";
import { getDefaultExportOptions } from "magicast/helpers";

import { removeContentTypes } from "@aces-core/core/model";
import { removeSkin, removeUnstyledSources, unstyledSources, type SkinName } from "@aces-core/core/skin";

/** A cf component, from the template's aces.config.ts `components`. */
export interface TemplateComponent {
  /** GraphQL __typename, used as the registry key */
  id: string;
  title: string;
  description?: string;
  /** Export name stem: Cf<name>Server / Cf<name>Client */
  name: string;
  /** Folder under src/libs/cf/lib */
  dir: string;
  /** Content types owned by the component (removed with it) */
  contentTypes: string[];
  /** Other component ids this one imports */
  requires?: string[];
  /** Always installed; not offered in the selector. */
  core?: boolean;
  /** Used inside other components (Button, Hyperlink). */
  nested?: boolean;
  /** In one of the template's page bodies. */
  inPageBody?: boolean;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const loadConfig = async (dir: string) => {
  const file = join(dir, "aces.config.ts");
  const mod = await loadFile(file);
  return { file, mod, config: getDefaultExportOptions(mod) as any };
};

/** Read `components` from aces.config.ts without executing it (no install needed). */
export const readTemplateComponents = async (templateDir: string): Promise<TemplateComponent[]> => {
  const { config } = await loadConfig(templateDir);
  const components = JSON.parse(JSON.stringify(config.components ?? {})) as Record<string, any>;
  const bodies = JSON.parse(JSON.stringify(config.pageBodies ?? {})) as Record<string, { components?: string[] }>;
  const inBodies = new Set(Object.values(bodies).flatMap((b) => b.components ?? []));
  return Object.entries(components).map(([id, c]) => ({
    id,
    title: c.title ?? id,
    description: c.description,
    name: c.name ?? id,
    dir: c.dir,
    contentTypes: [c.contentType, ...(c.owns ?? [])],
    requires: c.requires ?? [],
    core: Boolean(c.core),
    nested: Boolean(c.nested),
    inPageBody: inBodies.has(id),
  }));
};

/** Add everything the selection depends on (transitively). */
export const withRequirements = (all: TemplateComponent[], selected: string[]): string[] => {
  const byId = new Map(all.map((c) => [c.id, c]));
  const out = new Set<string>();
  const visit = (id: string) => {
    if (out.has(id) || !byId.has(id)) return;
    out.add(id);
    byId.get(id)!.requires?.forEach(visit);
  };
  selected.forEach(visit);
  return [...out];
};

const rewrite = (file: string, fn: (s: string) => string) => {
  if (existsSync(file)) writeFileSync(file, fn(readFileSync(file, "utf8")));
};

const dropLines = (src: string, test: (line: string) => boolean) =>
  src
    .split("\n")
    .filter((l) => !test(l))
    .join("\n");

/** Remove the components not in `keep` from a freshly copied project. */
export const pruneComponents = async (
  target: string,
  all: TemplateComponent[],
  keep: string[],
): Promise<TemplateComponent[]> => {
  const removed = all.filter((c) => !c.core && !keep.includes(c.id));
  if (!removed.length) return removed;

  const cf = join(target, "src/libs/cf");
  for (const c of removed) {
    rmSync(join(cf, "lib", c.dir), { recursive: true, force: true });
    rewrite(join(cf, "index.ts"), (s) =>
      dropLines(s, (l) => l.includes(`"./lib/${c.dir}"`) || l.includes(`"./lib/${c.dir}/`)).replace(
        /\n{3,}/g,
        "\n\n",
      ),
    );
    for (const kind of ["Server", "Client"]) {
      rewrite(join(cf, `registry/${kind.toLowerCase()}.ts`), (s) =>
        dropLines(
          s,
          (l) =>
            new RegExp(`^\\s+Cf${c.name}${kind},$`).test(l) ||
            new RegExp(`^\\s+${c.id}: Cf${c.name}${kind},$`).test(l),
        ),
      );
    }
  }

  // Content model + seed files.
  const dir = join(target, "contentful");
  const read = (f: string) =>
    existsSync(join(dir, f)) ? JSON.parse(readFileSync(join(dir, f), "utf8")) : undefined;
  const models = read("models.json");
  const contentTypes = removed.flatMap((c) => c.contentTypes);
  if (models) {
    removeContentTypes({ models }, contentTypes);
    writeFileSync(join(dir, "models.json"), `${JSON.stringify(models, null, 2)}\n`);
  }
  for (const f of ["content.json", "starter.json"]) {
    const content = read(f);
    if (!content) continue;
    removeContentTypes({ models: { contentTypes: [], editorInterfaces: [] }, content }, contentTypes);
    writeFileSync(join(dir, f), `${JSON.stringify(content, null, 2)}\n`);
  }

  // aces.config.ts: drop the components and their page body entries.
  const gone = new Set(removed.map((c) => c.id));
  const { file, mod, config } = await loadConfig(target);
  for (const id of gone) delete config.components[id];
  for (const body of Object.values<any>(config.pageBodies ?? {})) {
    const list = body.components as string[];
    for (let i = list.length - 1; i >= 0; i--) if (gone.has(list[i]!)) list.splice(i, 1);
  }
  await writeFile(mod, file, { quote: "double", trailingComma: true, tabWidth: 2 });
  const src = readFileSync(file, "utf8");
  if (!src.endsWith("\n")) writeFileSync(file, `${src}\n`);

  return removed;
};

/** Set aces.config.ts site.appId (the Apps entry the site reads). */
export const setAppId = async (target: string, appId: string) => {
  const { file, mod, config } = await loadConfig(target);
  config.site.appId = appId;
  await writeFile(mod, file, { quote: "double", trailingComma: true, tabWidth: 2 });
  const src = readFileSync(file, "utf8");
  if (!src.endsWith("\n")) writeFileSync(file, `${src}\n`);
};

/**
 * Styling choice. "base": keep the ACES Base skin. "none" (Unstyled): drop
 * src/styles/skin/ and its import and use the neutral Unstyled tokens and
 * system fonts. Either way the template's *.unstyled.* sources go away and
 * aces.config.ts ui.skin records the choice (`aces skin add|remove` later).
 */
export const applySkin = async (target: string, skin: SkinName) => {
  if (skin === "none") {
    const src = unstyledSources(target);
    removeSkin(target, {
      tokens: { css: readFileSync(src.tokens, "utf8"), fonts: readFileSync(src.fonts, "utf8") },
    });
  }
  removeUnstyledSources(target);
  const { file, mod, config } = await loadConfig(target);
  config.ui ??= {};
  config.ui.skin = skin;
  await writeFile(mod, file, { quote: "double", trailingComma: true, tabWidth: 2 });
  const src = readFileSync(file, "utf8");
  if (!src.endsWith("\n")) writeFileSync(file, `${src}\n`);
};
