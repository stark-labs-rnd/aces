import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { generateRegistry } from "@aces-core/core/codegen";
import { LAYER_ICONS, RICH_TEXT_BODY, specialtyPagePaths } from "@aces-core/core/config";

import type { Project } from "./project.js";

export interface SyncResult {
  /** Files written (or, with check, files that are out of date). */
  changed: string[];
  /** Problems that make the config and the code disagree. */
  errors: string[];
  warnings: string[];
}

/** src/app/[lang]<route>/page.tsx */
export const routeFile = (project: Project, route: string) =>
  join(project.root, "src/app/[lang]", route, "page.tsx");

const exportsName = (file: string, name: string) =>
  existsSync(file) && new RegExp(`export\\s+(const|function|async function)\\s+${name}\\b`).test(readFileSync(file, "utf8"));

/**
 * Layered Content Modeling: content type names in contentful/models.json
 * start with their layer's icon. Page types must be 📄; components are 🔷,
 * or 🌐 when a semantic type renders directly (Image, Video).
 */
export const layerWarnings = (project: Project): string[] => {
  if (!existsSync(project.paths.models)) return [];
  const models = JSON.parse(readFileSync(project.paths.models, "utf8")) as {
    contentTypes?: { sys: { id: string }; name: string }[];
  };
  const pageTypes = new Set(Object.values(project.config.pageTypes).map((pt) => pt.contentType));
  const components = new Set(Object.values(project.config.components).map((c) => c.contentType));
  const icons = Object.values(LAYER_ICONS) as string[];
  const out: string[] = [];
  for (const ct of models.contentTypes ?? []) {
    const id = ct.sys.id;
    if (pageTypes.has(id) && !ct.name.startsWith(LAYER_ICONS.page)) {
      out.push(`content type "${ct.name}" (${id}) is a page type: name it "${LAYER_ICONS.page} …"`);
    } else if (components.has(id) && ![LAYER_ICONS.component, LAYER_ICONS.global].some((i) => ct.name.startsWith(i))) {
      out.push(`content type "${ct.name}" (${id}) is a component: name it "${LAYER_ICONS.component} …" (or "${LAYER_ICONS.global} …" if it is semantic content rendered directly)`);
    } else if (!icons.some((i) => ct.name.startsWith(i))) {
      out.push(`content type "${ct.name}" (${id}) has no layer icon (🌐 global, 🔷 component, 📄 page type)`);
    }
  }
  return out;
};

/** Check config against the code on disk. */
export const validateProject = (project: Project): Pick<SyncResult, "errors" | "warnings"> => {
  const { config } = project;
  const errors: string[] = [];
  const warnings: string[] = [];
  const barrel = existsSync(project.paths.cfIndex) ? readFileSync(project.paths.cfIndex, "utf8") : "";

  for (const [key, c] of Object.entries(config.components)) {
    const dir = join(project.paths.cfLib, "lib", c.dir);
    const stem = c.name ?? key;
    if (!existsSync(dir)) {
      errors.push(`components.${key}: folder src/libs/cf/lib/${c.dir} does not exist`);
      continue;
    }
    if (!exportsName(join(dir, "index.tsx"), `Cf${stem}Server`)) {
      errors.push(`components.${key}: ${c.dir}/index.tsx does not export Cf${stem}Server`);
    }
    if (!exportsName(join(dir, "client.tsx"), `Cf${stem}Client`)) {
      errors.push(`components.${key}: ${c.dir}/client.tsx does not export Cf${stem}Client`);
    }
    if (!barrel.includes(`"./lib/${c.dir}"`) || !barrel.includes(`"./lib/${c.dir}/client"`)) {
      errors.push(`components.${key}: not exported from src/libs/cf/index.ts`);
    }
  }

  const used = new Set(Object.values(config.pageBodies).flatMap((b) => b.components));
  for (const key of Object.keys(config.components)) {
    if (!used.has(key)) warnings.push(`components.${key} is not in any page body (only usable inside other components or rich text)`);
  }

  warnings.push(...layerWarnings(project));

  for (const [key, pt] of Object.entries(config.pageTypes)) {
    if (!existsSync(routeFile(project, pt.route))) {
      errors.push(`pageTypes.${key}: route ${pt.route} has no src/app/[lang]${pt.route}/page.tsx`);
    }
    if (pt.listing && !existsSync(routeFile(project, pt.listing))) {
      errors.push(`pageTypes.${key}: listing ${pt.listing} has no src/app/[lang]${pt.listing}/page.tsx`);
    }
    if (pt.body !== RICH_TEXT_BODY && !config.pageBodies[pt.body]) {
      errors.push(`pageTypes.${key}: unknown page body "${pt.body}"`);
    }
  }
  return { errors, warnings };
};

/** Page.specialtyPage options: Homepage + every page type listing. */
export const specialtyPageRule = (project: Project) => ({
  contentType: "page",
  field: "specialtyPage",
  values: Object.keys(specialtyPagePaths(project.config)),
});

/** contentful/models.json with Page.specialtyPage options from the config. */
const modelsWithSpecialtyPages = (project: Project): string | undefined => {
  if (!existsSync(project.paths.models)) return undefined;
  const current = readFileSync(project.paths.models, "utf8");
  const models = JSON.parse(current) as {
    contentTypes?: { sys: { id: string }; fields: { id: string; validations?: Record<string, unknown>[] }[] }[];
  };
  const rule = specialtyPageRule(project);
  const field = models.contentTypes
    ?.find((ct) => ct.sys.id === rule.contentType)
    ?.fields.find((f) => f.id === rule.field);
  if (!field) return current;
  const validations = field.validations ?? [];
  const i = validations.findIndex((v) => Array.isArray(v.in));
  if (i === -1) validations.push({ in: rule.values });
  else validations[i] = { ...validations[i], in: rule.values };
  field.validations = validations;
  return `${JSON.stringify(models, null, 2)}\n`;
};

/** Generated files, from the config. */
export const generatedFiles = (project: Project): Record<string, string> => {
  const registry = generateRegistry(
    Object.entries(project.config.components).map(([key, c]) => ({ key, name: c.name })),
  );
  const models = modelsWithSpecialtyPages(project);
  return {
    [project.paths.registry.server]: registry.server,
    [project.paths.registry.client]: registry.client,
    ...(models ? { [project.paths.models]: models } : {}),
  };
};

/**
 * Regenerate code from aces.config.ts. With `check`, write nothing and
 * report what is out of date instead.
 */
export const syncLocal = (project: Project, { check = false } = {}): SyncResult => {
  const { errors, warnings } = validateProject(project);
  const changed: string[] = [];
  for (const [file, content] of Object.entries(generatedFiles(project))) {
    const current = existsSync(file) ? readFileSync(file, "utf8") : "";
    if (current === content) continue;
    changed.push(relative(project.root, file));
    if (!check) writeFileSync(file, content);
  }
  return { changed, errors, warnings };
};

/** Content types allowed in each page type's body field (page-body types only). */
export const pageBodyRules = (project: Project) => {
  const { config } = project;
  return Object.entries(config.pageTypes)
    .filter(([, pt]) => pt.body !== RICH_TEXT_BODY && config.pageBodies[pt.body])
    .map(([key, pt]) => ({
      pageType: key,
      contentType: pt.contentType,
      field: pt.bodyField,
      allowed: config.pageBodies[pt.body]!.components
        .map((c) => config.components[c]?.contentType)
        .filter((c): c is string => Boolean(c)),
    }));
};

/** Internal Link can point at every page type (plus PDF documents). */
export const internalLinkRule = (project: Project) => ({
  contentType: "internalLink",
  field: "page",
  allowed: [...new Set([...Object.values(project.config.pageTypes).map((pt) => pt.contentType), "pdfDocument"])],
});
