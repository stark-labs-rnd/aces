import { checkbox, input } from "@inquirer/prompts";

import { CliError, log } from "../lib/log.js";
import {
  addExperiencesFields,
  APP_INSTALL_HINT,
  copyOptimizationFiles,
  enableOptimizationConfig,
  installOptimizationPackages,
  isOptimizationInstalled,
  setComponentOptimization,
} from "../lib/optimization.js";
import { loadProject, requireCma, writeEnv, type Project } from "../lib/project.js";
import { runSync } from "./sync.js";

export interface OptimizationAddOptions {
  clientId?: string;
  environment?: string;
  /** Comma-separated component keys or titles, "all" or "none". */
  components?: string;
  consent?: "granted" | "required";
  model: boolean;
  yes?: boolean;
}

const interactive = (opts: { yes?: boolean }) => !opts.yes && process.stdin.isTTY;

/** What can be optimized: page body components and nested ones (Button, Hyperlink), as [key, title]. */
const optimizable = (project: Project) => {
  const inBodies = new Set(Object.values(project.config.pageBodies).flatMap((b) => b.components));
  return Object.entries(project.config.components)
    .filter(([key, c]) => inBodies.has(key) || c.nested)
    .map(([key, c]) => [key, c.nested ? `${c.title} (inside other components)` : c.title] as const);
};

/** Resolve a list of component keys or titles (or "all" / "none"). */
export const resolveComponentList = (project: Project, list: string): string[] => {
  const all = optimizable(project);
  const wanted = list.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (wanted.includes("none")) return [];
  if (wanted.includes("all")) return all.map(([k]) => k);
  const keys = Object.entries(project.config.components)
    .filter(([k, c]) => wanted.includes(k.toLowerCase()) || wanted.includes(c.title.toLowerCase()))
    .map(([k]) => k);
  const unknown = wanted.filter(
    (w) => !Object.entries(project.config.components).some(([k, c]) => k.toLowerCase() === w || c.title.toLowerCase() === w),
  );
  if (unknown.length) throw new CliError(`Unknown component(s): ${unknown.join(", ")}`);
  return keys;
};

/** aces optimization add: install Contentful Optimization into this project. */
export async function optimizationAddCommand(opts: OptimizationAddOptions) {
  let project = await loadProject();
  if (isOptimizationInstalled(project)) {
    log.info("Optimization is already installed. Use `aces component add-optimization <name>` to optimize more components.");
    return;
  }

  log.step("Contentful Optimization");
  log.info(APP_INSTALL_HINT);

  const ask = async (message: string, value: string | undefined, fallback?: string) => {
    if (value) return value;
    if (!interactive(opts)) return fallback ?? "";
    return input({ message, default: fallback });
  };
  const clientId = await ask(
    "Optimization Client ID (SDK keys)",
    opts.clientId ?? project.env.NEXT_PUBLIC_CF_OPTIMIZATION_CLIENT_ID,
  );
  const environment = await ask(
    "Optimization environment (SDK keys)",
    opts.environment ?? project.env.NEXT_PUBLIC_CF_OPTIMIZATION_ENVIRONMENT,
    "main",
  );

  let components: string[];
  if (opts.components) components = resolveComponentList(project, opts.components);
  else if (interactive(opts)) {
    components = await checkbox({
      message: "Which components should be optimized? (you can add more later)",
      choices: optimizable(project).map(([value, name]) => ({ value, name })),
    });
  } else components = [];

  installOptimizationPackages(project);
  const files = copyOptimizationFiles(project);
  log.ok(`src/libs/features/lib/optimization: ${files.length} files`);

  writeEnv(project.envFile, {
    NEXT_PUBLIC_CF_OPTIMIZATION_CLIENT_ID: clientId || undefined,
    NEXT_PUBLIC_CF_OPTIMIZATION_ENVIRONMENT: environment || undefined,
  });
  if (clientId) log.ok("Wrote the Optimization Client ID and environment to .env.local");
  else log.warn("No Client ID yet: set NEXT_PUBLIC_CF_OPTIMIZATION_CLIENT_ID in .env.local. Until then the site renders baselines.");

  await enableOptimizationConfig(project, { components, consent: opts.consent });
  log.ok(`aces.config.ts: features.optimization on${components.length ? `; optimized: ${components.join(", ")}` : ""}`);

  project = await loadProject();
  await runSync(project, { quiet: true });

  if (components.length && opts.model) {
    try {
      await addExperiencesFields(project, requireCma(project.env), components);
    } catch (error) {
      log.warn(`Contentful not updated (${(error as Error).message}). Run \`aces component add-optimization ${components.join(" ")}\` later.`);
    }
  }
  log.info("Create audiences and experiences in Contentful (Personalization), attach them to optimized entries, then preview with the Optimization panel in Live Preview.");
}

export interface ComponentOptimizationOptions {
  model: boolean;
}

/** aces component add-optimization <names...> */
export async function componentAddOptimizationCommand(names: string[], opts: ComponentOptimizationOptions) {
  let project = await loadProject();
  if (!isOptimizationInstalled(project)) {
    throw new CliError("Optimization isn't installed. Run `aces optimization add` first.");
  }
  const keys = resolveComponentList(project, names.join(","));
  await setComponentOptimization(project, keys, true);
  log.ok(`aces.config.ts: optimization on for ${keys.join(", ")}`);
  project = await loadProject();
  await runSync(project, { quiet: true });
  if (opts.model) await addExperiencesFields(project, requireCma(project.env), keys);
}

/** aces component remove-optimization <names...> (keeps the nt_experiences field in Contentful). */
export async function componentRemoveOptimizationCommand(names: string[]) {
  let project = await loadProject();
  const keys = resolveComponentList(project, names.join(","));
  await setComponentOptimization(project, keys, false);
  log.ok(`aces.config.ts: optimization off for ${keys.join(", ")}`);
  project = await loadProject();
  await runSync(project, { quiet: true });
  log.info("The nt_experiences field stays on the content type in Contentful (entries may use it); remove it there if you no longer need it.");
}
