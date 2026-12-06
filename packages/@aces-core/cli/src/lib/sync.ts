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
    contentTypes?: { sys: { id: string }; name: string; description?: string }[];
  };
  const pageTypes = new Set(Object.values(project.config.pageTypes).map((pt) => pt.contentType));
  const components = new Set(Object.values(project.config.components).map((c) => c.contentType));
  const icons = Object.values(LAYER_ICONS) as string[];
  const out: string[] = [];
  for (const ct of models.contentTypes ?? []) {
    const id = ct.sys.id;
    // App-owned types (Contentful Personalization: nt_experience, nt_audience,
    // nt_mergetag) are not part of the layered model.
    if (id.startsWith("nt_")) continue;
    if (pageTypes.has(id) && !ct.name.startsWith(LAYER_ICONS.page)) {
      out.push(`content type "${ct.name}" (${id}) is a page type: name it "${LAYER_ICONS.page} …"`);
    } else if (components.has(id) && ![LAYER_ICONS.component, LAYER_ICONS.global].some((i) => ct.name.startsWith(i))) {
      out.push(`content type "${ct.name}" (${id}) is a component: name it "${LAYER_ICONS.component} …" (or "${LAYER_ICONS.global} …" if it is semantic content rendered directly)`);
    } else if (!icons.some((i) => ct.name.startsWith(i))) {
      out.push(`content type "${ct.name}" (${id}) has no layer icon (🌐 global, 🔷 component, 📄 page type)`);
    }
    if (!ct.description?.trim()) out.push(`content type "${ct.name}" (${id}) has no description: add a one-line description for editors`);
  }
  return out;
};

/** Check config against the code on disk. */
/** A pre-1.4 cf component: no server.tsx, its index.tsx is the server component. */
export const isLegacyComponent = (dir: string) =>
  !existsSync(join(dir, "server.tsx")) && existsSync(join(dir, "index.tsx"));

export const validateProject = (project: Project): Pick<SyncResult, "errors" | "warnings"> => {
  const { config } = project;
  const errors: string[] = [];
  const warnings: string[] = [];
  const barrel = existsSync(project.paths.cfIndex) ? readFileSync(project.paths.cfIndex, "utf8") : "";

  for (const [key, c] of Object.entries(config.components)) {
    const dir = join(project.paths.cfLib, "lib", c.dir);
    if (c.nested) {
      if (!existsSync(dir)) errors.push(`components.${key}: folder src/libs/cf/lib/${c.dir} does not exist`);
      continue;
    }
    const stem = c.name ?? key;
    if (!existsSync(dir)) {
      errors.push(`components.${key}: folder src/libs/cf/lib/${c.dir} does not exist`);
      continue;
    }
    // 1.4 layout: index.tsx (entry, render prop) + server.tsx + client.tsx + ui.tsx.
    // Pre-1.4 projects have no server.tsx: index.tsx is the server component.
    const legacy = isLegacyComponent(dir);
    const serverFile = legacy ? "index.tsx" : "server.tsx";
    if (!exportsName(join(dir, serverFile), `Cf${stem}Server`)) {
      errors.push(`components.${key}: ${c.dir}/${serverFile} does not export Cf${stem}Server`);
    }
    if (!exportsName(join(dir, "client.tsx"), `Cf${stem}Client`)) {
      errors.push(`components.${key}: ${c.dir}/client.tsx does not export Cf${stem}Client`);
    }
    if (!legacy && !exportsName(join(dir, "index.tsx"), `Cf${stem}`)) {
      errors.push(`components.${key}: ${c.dir}/index.tsx does not export the Cf${stem} entry point`);
    }
    const barrelPaths = legacy ? ["", "/client"] : ["", "/server", "/client"];
    if (barrelPaths.some((p) => !barrel.includes(`"./lib/${c.dir}${p}"`))) {
      errors.push(`components.${key}: not exported from src/libs/cf/index.ts`);
    }
  }

  const used = new Set(Object.values(config.pageBodies).flatMap((b) => b.components));
  for (const [key, c] of Object.entries(config.components)) {
    if (c.nested) continue;
    if (!used.has(key)) warnings.push(`components.${key} is not in any page body (only usable inside other components or rich text)`);
  }

  warnings.push(...layerWarnings(project));
  if (!config.features.optimization.enabled) {
    const flagged = Object.entries(config.components).filter(([, c]) => c.optimization).map(([k]) => k);
    if (flagged.length) warnings.push(`components ${flagged.join(", ")} have optimization: true but Optimization is not installed (aces optimization add)`);
  }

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

type ModelField = {
  id: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  validations?: Record<string, unknown>[];
  items?: { validations?: Record<string, unknown>[] };
};

/** Replace the first validation that has `key` (or add one). */
const setRule = (holder: { validations?: Record<string, unknown>[] }, key: string, value: unknown) => {
  const validations = holder.validations ?? [];
  const i = validations.findIndex((v) => Array.isArray(v[key]));
  if (i === -1) validations.push({ [key]: value });
  else validations[i] = { ...validations[i], [key]: value };
  holder.validations = validations;
};

/**
 * Internal Link's target rule. No page types yet (the None template): the
 * page field is switched off, since a link validation can't be empty. The
 * first page type switches it back on (required).
 */
export const setLinkTargets = (field: ModelField, allowed: string[]) => {
  if (!allowed.length) {
    field.disabled = true;
    field.required = false;
    field.validations = (field.validations ?? []).filter((v) => !Array.isArray(v.linkContentType));
    return;
  }
  if (field.disabled) {
    field.disabled = false;
    field.required = true;
  }
  setRule(field, "linkContentType", allowed);
};

/**
 * contentful/models.json with the rules that come from aces.config.ts:
 * each page type's allowed body components, Internal Link targets and the
 * Specialty Page options. Rules for content types not in the file are skipped.
 */
const modelsFromConfig = (project: Project): string | undefined => {
  if (!existsSync(project.paths.models)) return undefined;
  const models = JSON.parse(readFileSync(project.paths.models, "utf8")) as {
    contentTypes?: { sys: { id: string }; fields: ModelField[] }[];
  };
  const ids = new Set((models.contentTypes ?? []).map((ct) => ct.sys.id));
  const find = (contentType: string, field: string) =>
    models.contentTypes?.find((ct) => ct.sys.id === contentType)?.fields.find((f) => f.id === field);

  for (const rule of pageBodyRules(project)) {
    const f = find(rule.contentType, rule.field);
    if (f?.items) setRule(f.items, "linkContentType", rule.allowed.filter((id) => ids.has(id)));
  }
  const link = internalLinkRule(project);
  const linkField = find(link.contentType, link.field);
  if (linkField) setLinkTargets(linkField, link.allowed.filter((id) => ids.has(id)));
  const specialty = specialtyPageRule(project);
  const specialtyField = find(specialty.contentType, specialty.field);
  if (specialtyField) setRule(specialtyField, "in", specialty.values);

  return `${JSON.stringify(models, null, 2)}\n`;
};

/** Generated files, from the config. */
export const generatedFiles = (project: Project): Record<string, string> => {
  const models = modelsFromConfig(project);
  const modelFile = models ? { [project.paths.models]: models } : {};
  // No cf layer (the None template, before `aces component add`): no registry.
  if (!existsSync(project.paths.cfLib)) return modelFile;
  // Optimized components resolve their own variants (OptimizedBlock in their
  // server.tsx / client.tsx), so the registry is the same with or without it.
  const registry = generateRegistry(
    Object.entries(project.config.components)
      .filter(([, c]) => !c.nested)
      .map(([key, c]) => ({
        key,
        name: c.name,
        dir: c.dir,
        legacy: isLegacyComponent(join(project.paths.cfLib, "lib", c.dir)),
      })),
  );
  return {
    [project.paths.registry.server]: registry.server,
    [project.paths.registry.client]: registry.client,
    ...modelFile,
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

/** The space has the built-in Page type (specialty pages: Homepage and listings). */
export const hasPageType = (project: Project) =>
  Object.values(project.config.pageTypes).some((pt) => pt.contentType === "page");

/**
 * Internal Link can point at every page type (plus PDF documents where the
 * model has them; callers keep only the content types that exist).
 */
export const internalLinkRule = (project: Project) => ({
  contentType: "internalLink",
  field: "page",
  allowed: [...new Set([...Object.values(project.config.pageTypes).map((pt) => pt.contentType), "pdfDocument"])],
});
