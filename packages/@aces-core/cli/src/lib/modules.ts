import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { removeContentTypes } from "@aces-core/core/model";
import { addStructure } from "@aces-core/core/skin";

import { editConfig, section } from "./config-edit.js";
import { importFile } from "./contentful.js";
import { CliError, log } from "./log.js";
import {
  detectPackageManager,
  isOptimizationInstalled,
  OPTIMIZATION_FILES_FOR,
  OPTIMIZATION_TEMPLATES,
  optimizationDir,
} from "./optimization.js";
import { loadProject, requireCma, type Project } from "./project.js";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Code modules a project can lack (the None template starts with none of
 * them) and the CLI adds when a command needs them: `aces page add` needs
 * Metadata and a body renderer, `aces component add` the cf layer, and so
 * on. Defined in modules.json; the files come from the Brand Site template
 * (scripts/copy-modules.mjs), so a Brand Site project already has them all.
 */
export interface CodeModule {
  title: string;
  description: string;
  /** The module counts as present when this file exists (then it's never touched). */
  anchor: string;
  requires: string[];
  files: string[];
  barrels: Record<string, string[]>;
  aliases: Record<string, string[]>;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  styles: ("prose-base" | "structure")[];
  components: Record<string, Record<string, unknown>>;
  contentTypes: any[];
  editorInterfaces: any[];
  /** Brings files Optimization replaces (nested / Dynamic Tag stubs). */
  optimization: boolean;
}

const TEMPLATES = join(dirname(fileURLToPath(import.meta.url)), "../../templates");
const MODULES = join(TEMPLATES, "modules");
const STRUCTURE = join(TEMPLATES, "skin/structure");

export const moduleManifest = (): Record<string, CodeModule> => {
  const file = join(MODULES, "manifest.json");
  if (!existsSync(file)) throw new CliError(`Module files missing from @aces-core/cli (${file}).`);
  return JSON.parse(readFileSync(file, "utf8"));
};

/** The module plus what it requires, dependencies first. */
const withRequirements = (all: Record<string, CodeModule>, names: string[]): string[] => {
  const out: string[] = [];
  const visit = (name: string) => {
    if (out.includes(name)) return;
    const m = all[name];
    if (!m) throw new CliError(`Unknown module "${name}". Available: ${Object.keys(all).join(", ")}`);
    m.requires.forEach(visit);
    out.push(name);
  };
  names.forEach(visit);
  return out;
};

/**
 * Present = its anchor file exists. A Brand Site project (any version) has
 * every module, possibly in an older shape, so it is never touched.
 */
export const isModuleInstalled = (project: Project, m: CodeModule) => existsSync(join(project.root, m.anchor));

const copyFiles = (project: Project, m: CodeModule): string[] => {
  const written: string[] = [];
  const localeDir = join(project.root, "src/libs/i18n/locale");
  for (const rel of m.files) {
    const targets = [rel];
    // UI strings ship for en-US: give every other locale folder a copy to translate.
    const locale = rel.match(/^src\/libs\/i18n\/locale\/en-US\/(.+)$/);
    if (locale && existsSync(localeDir)) {
      for (const d of readdirSync(localeDir, { withFileTypes: true })) {
        if (d.isDirectory() && d.name !== "en-US") targets.push(`src/libs/i18n/locale/${d.name}/${locale[1]}`);
      }
    }
    for (const to of targets) {
      const dest = join(project.root, to);
      if (existsSync(dest)) continue;
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(join(MODULES, "files", rel), dest);
      written.push(to);
    }
  }
  return written;
};

const addBarrelLines = (project: Project, m: CodeModule) => {
  for (const [file, lines] of Object.entries(m.barrels)) {
    const path = join(project.root, file);
    const src = existsSync(path) ? readFileSync(path, "utf8") : "";
    const missing = lines.filter((l) => !src.includes(l));
    if (!missing.length) continue;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${src.trimEnd()}${src.trim() ? "\n" : ""}${missing.join("\n")}\n`);
  }
};

const addAliases = (project: Project, m: CodeModule) => {
  if (!Object.keys(m.aliases).length) return;
  const file = join(project.root, "tsconfig.json");
  let tsconfig: any;
  try {
    tsconfig = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    log.warn(`tsconfig.json isn't plain JSON: add these paths by hand: ${JSON.stringify(m.aliases)}`);
    return;
  }
  const paths = (tsconfig.compilerOptions ??= {}).paths ?? {};
  let changed = false;
  for (const [alias, target] of Object.entries(m.aliases)) {
    if (paths[alias]) continue;
    paths[alias] = target;
    changed = true;
  }
  if (!changed) return;
  tsconfig.compilerOptions.paths = paths;
  writeFileSync(file, `${JSON.stringify(tsconfig, null, 2)}\n`);
};

const addStyles = (project: Project, m: CodeModule) => {
  const entry = join(project.root, "src/app/styles.css");
  if (m.styles.includes("prose-base") && existsSync(entry)) {
    const css = readFileSync(entry, "utf8");
    const line = '@import "../styles/prose-base.css";';
    if (!css.includes(line)) {
      const lines = css.split("\n");
      const at = lines.findIndex((l) => l.includes('@import "../styles/base.css"'));
      lines.splice(at >= 0 ? at + 1 : lines.length, 0, line);
      writeFileSync(entry, lines.join("\n"));
    }
  }
  if (m.styles.includes("structure")) addStructure(project.root, STRUCTURE);
};

/** Add the module's content types to contentful/models.json, keeping only links to types the model has. */
const addContentTypes = (project: Project, m: CodeModule): string[] => {
  if (!m.contentTypes.length || !existsSync(project.paths.models)) return [];
  const models = JSON.parse(readFileSync(project.paths.models, "utf8"));
  const have = new Set((models.contentTypes ?? []).map((ct: any) => ct.sys.id));
  const added = m.contentTypes.filter((ct) => !have.has(ct.sys.id));
  if (!added.length) return [];
  models.contentTypes = [...(models.contentTypes ?? []), ...structuredClone(added)];
  const ids = new Set(added.map((ct) => ct.sys.id));
  models.editorInterfaces = [
    ...(models.editorInterfaces ?? []),
    ...structuredClone(m.editorInterfaces.filter((ei) => ids.has(ei.sys?.contentType?.sys?.id))),
  ];
  // Links to content types this project doesn't have (e.g. Rich Text Section's embedded Hero) go.
  const present = new Set(models.contentTypes.map((ct: any) => ct.sys.id));
  const rules = JSON.stringify(models.contentTypes).match(/"linkContentType":\[[^\]]*\]/g) ?? [];
  const referenced = new Set<string>(rules.flatMap((rule) => JSON.parse(rule.slice('"linkContentType":'.length))));
  removeContentTypes({ models }, [...referenced].filter((id) => !present.has(id)));
  writeFileSync(project.paths.models, `${JSON.stringify(models, null, 2)}\n`);
  return added.map((ct) => ct.sys.id);
};

/** With Optimization installed, the module's stubs give way to the real files. */
const addOptimizationFiles = (project: Project) => {
  if (!isOptimizationInstalled(project)) return [];
  const dir = optimizationDir(project);
  const { cf, richText, either } = OPTIMIZATION_FILES_FOR;
  const files = [...cf, ...richText, ...either];
  for (const f of files) copyFileSync(join(OPTIMIZATION_TEMPLATES, f), join(dir, f));
  return files;
};

const installPackages = (project: Project, deps: Record<string, string>, dev: boolean) => {
  const pkg = JSON.parse(readFileSync(join(project.root, "package.json"), "utf8"));
  const have = { ...pkg.dependencies, ...pkg.devDependencies };
  const missing = Object.entries(deps)
    .filter(([name]) => !have[name])
    .map(([name, range]) => `${name}@${range}`);
  if (!missing.length) return;
  const pm = detectPackageManager(project.root);
  const flag = dev ? (pm === "npm" ? "--save-dev" : "-D") : undefined;
  const args =
    pm === "npm"
      ? ["install", "--no-fund", "--no-audit", "--loglevel=error", ...(flag ? [flag] : []), ...missing]
      : ["add", ...(flag ? [flag] : []), ...missing];
  log.step(`Installing ${missing.join(", ")} (${pm})`);
  const res = spawnSync(pm, args, { cwd: project.root, stdio: "inherit", shell: process.platform === "win32" });
  if (res.status !== 0) throw new CliError(`${pm} ${args.join(" ")} failed`);
};

export interface EnsureModulesOptions {
  /** Create the modules' content types in the space too (needs the management token). */
  model?: boolean;
  /** Say which modules are already there. */
  verbose?: boolean;
}

/**
 * Add the named modules (and what they require) that the project lacks:
 * files (never overwriting), barrel exports, tsconfig aliases, styles,
 * packages, aces.config.ts components and content types. Returns the names
 * of the modules added; the caller reloads the project and runs sync.
 */
export const ensureModules = async (project: Project, names: string[], opts: EnsureModulesOptions = {}): Promise<string[]> => {
  const all = moduleManifest();
  const todo = withRequirements(all, names).filter((n) => {
    const installed = isModuleInstalled(project, all[n]);
    if (installed && opts.verbose) log.info(`${all[n].title} (${n}) is already in this project`);
    return !installed;
  });
  if (!todo.length) return [];

  const deps: Record<string, string> = {};
  const devDeps: Record<string, string> = {};
  const contentTypes: string[] = [];
  let optimization = false;
  for (const name of todo) {
    const m = all[name];
    log.step(`Adding ${m.title} (${name}): ${m.description}`);
    const written = copyFiles(project, m);
    if (written.length) log.ok(`${written.length} file(s), e.g. ${written.slice(0, 3).join(", ")}`);
    addBarrelLines(project, m);
    addAliases(project, m);
    addStyles(project, m);
    contentTypes.push(...addContentTypes(project, m));
    Object.assign(deps, m.dependencies);
    Object.assign(devDeps, m.devDependencies);
    optimization ||= m.optimization;
    if (Object.keys(m.components).length) {
      await editConfig(project.root, (config) => {
        const components = section(config, "components");
        for (const [key, c] of Object.entries(m.components)) components[key] ??= c;
      });
      log.ok(`aces.config.ts: components ${Object.keys(m.components).join(", ")}`);
    }
  }
  if (optimization) {
    const files = addOptimizationFiles(project);
    if (files.length) log.ok(`Optimization: ${files.join(", ")}`);
  }
  installPackages(project, deps, false);
  installPackages(project, devDeps, true);

  if (contentTypes.length) {
    log.ok(`contentful/models.json: ${contentTypes.join(", ")}`);
    if (opts.model) {
      const fresh = await loadProject(project.root);
      log.step("Importing the content model (aces models import)");
      await importFile(requireCma(fresh.env), fresh.paths.models, "models");
    } else {
      log.info("Run `aces models import` to create them in Contentful.");
    }
  }
  return todo;
};
