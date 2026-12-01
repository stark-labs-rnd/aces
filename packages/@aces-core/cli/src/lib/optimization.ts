import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { editConfig, section } from "./config-edit.js";
import { cmaClient } from "./contentful.js";
import { CliError, log } from "./log.js";
import type { CfCredentials, Project } from "./project.js";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** SDK packages the installer adds (Contentful Optimization SDK v2). */
export const OPTIMIZATION_PACKAGES = {
  "@contentful/optimization-nextjs": "^2.1.3",
  "@contentful/optimization-web-preview-panel": "^2.0.6",
  contentful: "^11.12.10",
};

/** Content types the Contentful Personalization app creates in the space. */
export const EXPERIENCE_TYPE = "nt_experience";
export const EXPERIENCES_FIELD = "nt_experiences";

const TEMPLATES = join(dirname(fileURLToPath(import.meta.url)), "../../templates/optimization");

export const optimizationDir = (project: Project) => join(project.root, "src/libs/features/lib/optimization");

/** Installed = the real implementation (server.ts) is in place and the config is on. */
export const isOptimizationInstalled = (project: Project) =>
  project.config.features.optimization.enabled && existsSync(join(optimizationDir(project), "server.ts"));

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

export const detectPackageManager = (root: string): PackageManager => {
  if (existsSync(join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(root, "yarn.lock"))) return "yarn";
  if (existsSync(join(root, "bun.lock")) || existsSync(join(root, "bun.lockb"))) return "bun";
  return "npm";
};

/** Add the SDK packages with the project's package manager (skips ones already present). */
export const installOptimizationPackages = (project: Project) => {
  const pkg = JSON.parse(readFileSync(join(project.root, "package.json"), "utf8"));
  const have = { ...pkg.dependencies, ...pkg.devDependencies };
  const missing = Object.entries(OPTIMIZATION_PACKAGES)
    .filter(([name]) => !have[name])
    .map(([name, range]) => `${name}@${range}`);
  if (!missing.length) {
    log.info("Optimization packages already installed");
    return;
  }
  const pm = detectPackageManager(project.root);
  const args = pm === "npm" ? ["install", "--no-fund", "--no-audit", "--loglevel=error", ...missing] : ["add", ...missing];
  log.step(`Installing ${missing.join(", ")} (${pm})`);
  const res = spawnSync(pm, args, { cwd: project.root, stdio: "inherit", shell: process.platform === "win32" });
  if (res.status !== 0) throw new CliError(`${pm} ${args.join(" ")} failed`);
};

/** Copy the implementation over the stub folder. Returns written file names. */
export const copyOptimizationFiles = (project: Project): string[] => {
  const dest = optimizationDir(project);
  mkdirSync(dest, { recursive: true });
  const files = readdirSync(TEMPLATES);
  for (const f of files) copyFileSync(join(TEMPLATES, f), join(dest, f));
  return files;
};

/** Turn Optimization on in aces.config.ts, optionally flagging components. */
export const enableOptimizationConfig = async (
  project: Project,
  { components = [], consent }: { components?: string[]; consent?: "granted" | "required" },
) => {
  await editConfig(project.root, (config: any) => {
    const features = section(config, "features");
    const current = features.optimization;
    const keepConsent = current && typeof current === "object" ? current.consent : undefined;
    features.optimization = {
      enabled: true,
      consent: consent ?? keepConsent ?? "granted",
      previewPanel: true,
    };
    for (const key of components) section(config, "components")[key].optimization = true;
  });
};

export const setComponentOptimization = async (project: Project, keys: string[], on: boolean) => {
  await editConfig(project.root, (config: any) => {
    for (const key of keys) {
      const c = config.components?.[key];
      if (!c) throw new CliError(`No component "${key}" in aces.config.ts`);
      if (on) c.optimization = true;
      else delete c.optimization;
    }
  });
};

/**
 * Add the nt_experiences field (links to the Personalization app's
 * nt_experience entries) to a content type, so editors can attach
 * experiences to its entries. Returns "added" | "exists" | "no-app".
 */
export const ensureExperiencesField = async (
  creds: CfCredentials,
  contentTypeId: string,
): Promise<"added" | "exists" | "no-app"> => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId };
  try {
    await client.contentType.get({ ...params, contentTypeId: EXPERIENCE_TYPE });
  } catch {
    return "no-app";
  }
  const ct = await client.contentType.get({ ...params, contentTypeId });
  if (ct.fields.some((f) => f.id === EXPERIENCES_FIELD)) return "exists";
  ct.fields.push({
    id: EXPERIENCES_FIELD,
    name: "Experiences",
    type: "Array",
    localized: false,
    required: false,
    disabled: false,
    omitted: false,
    validations: [],
    items: { type: "Link", linkType: "Entry", validations: [{ linkContentType: [EXPERIENCE_TYPE] }] },
  } as any);
  const updated = await client.contentType.update({ ...params, contentTypeId }, ct);
  await client.contentType.publish({ ...params, contentTypeId }, updated);
  return "added";
};

/** Report ensureExperiencesField results for a set of components. */
export const addExperiencesFields = async (project: Project, creds: CfCredentials, keys: string[]) => {
  let missingApp = false;
  for (const key of keys) {
    const contentType = project.config.components[key]?.contentType;
    if (!contentType) continue;
    const result = await ensureExperiencesField(creds, contentType);
    if (result === "added") log.ok(`${contentType}: added the ${EXPERIENCES_FIELD} field`);
    else if (result === "exists") log.info(`${contentType}: already has ${EXPERIENCES_FIELD}`);
    else missingApp = true;
  }
  if (missingApp) {
    log.warn(
      `The Contentful Personalization app isn't installed in ${creds.spaceId}/${creds.environmentId} (no "${EXPERIENCE_TYPE}" content type). Install it from the Marketplace, then rerun \`aces component add-optimization <name>\` or enable the content types in the app's configuration.`,
    );
  }
};

export const APP_INSTALL_HINT =
  "Optimization needs the Contentful Personalization app. Install it on this space from the Contentful Marketplace " +
  "(Apps → Marketplace → Contentful Personalization), then open Apps → Installed apps → Contentful Personalization → SDK keys " +
  "for the Client ID and environment.";
