import { existsSync } from "node:fs";
import { confirm, input, password } from "@inquirer/prompts";

import { importFile } from "../lib/contentful.js";
import { CliError, log } from "../lib/log.js";
import { editConfig, section } from "../lib/config-edit.js";
import { loadProject, previewBaseUrl, requireCma, writeEnv } from "../lib/project.js";
import { generateSecret, previewSecret } from "../lib/secret.js";
import { printChecks, runChecks } from "./doctor.js";
import { buildPreviewConfigurations, hasPreviewablePages, NO_PAGES_HINT } from "./previews.js";
import { setAllowedValues, setBodyAllowedTypes, setInternalLinkTargets, upsertPreviewEnvironment } from "../lib/contentful.js";
import { hasPageType, internalLinkRule, pageBodyRules, specialtyPageRule } from "../lib/sync.js";
import { addExperiencesFields, detectPackageManager } from "../lib/optimization.js";

export interface SetupOptions {
  space?: string;
  environment?: string;
  deliveryToken?: string;
  previewToken?: string;
  managementToken?: string;
  siteUrl?: string;
  /** Apps entry ID (aces.config.ts site.appId). */
  appId?: string;
  yes?: boolean;
  models: boolean;
  content: boolean;
  /** Demo pages/navigation (default) vs a minimal starter (Apps entry + empty Home). */
  demoContent?: boolean;
  previews: boolean;
}

const APP_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * `env`: shell environment variables read when there is no flag and no
 * .env.local value, so tokens don't have to be passed as flags (which show
 * up in `ps` and shell history). First match wins.
 */
const FIELDS = [
  { key: "NEXT_PUBLIC_CF_SPACE", opt: "space", label: "Contentful space ID", secret: false, env: ["CONTENTFUL_SPACE_ID", "CONTENTFUL_SPACE"] },
  { key: "NEXT_PUBLIC_CF_ENVIRONMENT", opt: "environment", label: "Environment", secret: false, fallback: "master", env: ["CONTENTFUL_ENVIRONMENT", "CONTENTFUL_ENVIRONMENT_ID"] },
  { key: "NEXT_PUBLIC_CF_ACCESS_TOKEN", opt: "deliveryToken", label: "Content Delivery API token", secret: true, env: ["CONTENTFUL_DELIVERY_TOKEN", "CONTENTFUL_ACCESS_TOKEN", "CONTENTFUL_DELIVERY_API_TOKEN"] },
  { key: "NEXT_PUBLIC_CF_PREVIEW_ACCESS_TOKEN", opt: "previewToken", label: "Content Preview API token", secret: true, env: ["CONTENTFUL_PREVIEW_TOKEN", "CONTENTFUL_PREVIEW_ACCESS_TOKEN", "CONTENTFUL_PREVIEW_API_TOKEN"] },
  { key: "NEXT_CF_MANAGEMENT_TOKEN", opt: "managementToken", label: "Content Management API token", secret: true, env: ["CONTENTFUL_MANAGEMENT_TOKEN", "CONTENTFUL_CMA_TOKEN"] },
] as const;

const fromShellEnv = (names: readonly string[]) => names.map((n) => process.env[n]).find((v) => v?.trim());

/**
 * One-shot project setup: write .env.local, import the content model and
 * seed content, create Live Preview URLs, then run doctor.
 * Values come from flags, then .env.local, then the shell environment
 * (CONTENTFUL_SPACE_ID, CONTENTFUL_MANAGEMENT_TOKEN, ...), then prompts
 * (unless --yes).
 */
export async function setupCommand(opts: SetupOptions) {
  let project = await loadProject();

  // App ID: which Apps entry (navigation, logo, footer) this site reads.
  const appId =
    opts.appId ??
    (opts.yes
      ? project.config.site.appId
      : await input({
          message: "App ID (identifies this site's Apps entry in Contentful)",
          default: project.config.site.appId,
          validate: (v) => APP_ID.test(v) || "Lowercase letters, numbers and dashes",
        }));
  if (!APP_ID.test(appId)) throw new CliError(`Invalid app ID "${appId}" (lowercase letters, numbers and dashes).`);
  if (appId !== project.config.site.appId) {
    await editConfig(project.root, (config) => {
      section(config, "site").appId = appId;
    });
    project = await loadProject();
    log.ok(`aces.config.ts: site.appId = "${appId}"`);
  }
  const values: Record<string, string> = {};

  for (const f of FIELDS) {
    const fromFlag = opts[f.opt as keyof SetupOptions] as string | undefined;
    let value = fromFlag || project.env[f.key] || fromShellEnv(f.env) || "";
    if (!value && !opts.yes) {
      value = f.secret
        ? await password({ message: f.label, mask: "*" })
        : await input({ message: f.label, default: "fallback" in f ? f.fallback : undefined });
    }
    if (!value && "fallback" in f) value = f.fallback;
    if (value) values[f.key] = value;
  }
  values.NEXT_PUBLIC_CF_GRAPHQL_URL =
    project.env.NEXT_PUBLIC_CF_GRAPHQL_URL || "https://graphql.contentful.com/content/v1/spaces";
  values.CF_PREVIEW_SECRET = previewSecret(project.env) || generateSecret();

  const missing = FIELDS.filter((f) => !values[f.key]).map((f) => `--${f.opt.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`);
  if (missing.length)
    throw new CliError(
      `Missing values: ${missing.join(", ")} (or set ${FIELDS.filter((f) => !values[f.key]).map((f) => f.env[0]).join(", ")} in the environment)`,
    );

  writeEnv(project.envFile, values);
  log.ok("Wrote .env.local");
  Object.assign(project.env, values);

  const creds = requireCma(project.env);
  if (opts.models) {
    log.step("Importing content model");
    await importFile(creds, project.paths.models, "models");
    // aces.config.ts pageBodies win over what models.json says.
    for (const rule of pageBodyRules(project)) {
      if (await setBodyAllowedTypes(creds, rule)) log.ok(`${rule.contentType}.${rule.field} matches pageBodies.${project.config.pageTypes[rule.pageType]?.body}`);
    }
    try {
      if (await setInternalLinkTargets(creds, internalLinkRule(project))) {
        log.ok(Object.keys(project.config.pageTypes).length ? "internalLink.page links to every page type" : "internalLink.page: off until the first page type");
      }
    } catch (error) {
      log.warn(`internalLink.page not updated: ${(error as Error).message}`);
    }
    if (hasPageType(project) && (await setAllowedValues(creds, specialtyPageRule(project)))) {
      log.ok("page.specialtyPage matches the page type listings");
    }
    // Optimized components query ntExperiencesCollection: their types need the field.
    const optimized = Object.entries(project.config.components).filter(([, c]) => c.optimization).map(([k]) => k);
    if (project.config.features.optimization.enabled && optimized.length) {
      try {
        await addExperiencesFields(project, creds, optimized);
      } catch (error) {
        log.warn(`Experiences fields not added (${(error as Error).message}). Run \`aces component add-optimization ${optimized.join(" ")}\`.`);
      }
    }
  }
  if (opts.content) {
    // The None template has no demo content (contentful/content.json): its starter is the Apps entry.
    const hasDemo = existsSync(project.paths.content);
    const demo =
      hasDemo &&
      (opts.demoContent ??
        (opts.yes
          ? true
          : await confirm({ message: "Include demo content (sample pages and navigation)?", default: true })));
    const file = demo || !existsSync(project.paths.starter) ? project.paths.content : project.paths.starter;
    log.step(demo ? "Importing demo content" : hasPageType(project) ? "Importing starter content (Apps entry + empty Home page)" : "Importing starter content (Apps entry)");
    await importFile(creds, file, "content", existsSync(project.paths.assets) ? project.paths.assets : undefined, project.config.site.appId);
  }
  if (opts.previews && !hasPreviewablePages(project)) {
    log.info(NO_PAGES_HINT);
  } else if (opts.previews) {
    log.step("Live Preview URLs");
    const configs = await buildPreviewConfigurations(project, previewBaseUrl(project, opts.siteUrl), values.CF_PREVIEW_SECRET);
    log.ok(`Preview environment ${await upsertPreviewEnvironment(creds, configs)}`);
  }

  log.step("Doctor");
  const checks = await runChecks(project);
  printChecks(checks);
  if (checks.some((c) => c.status === "fail")) {
    process.exitCode = 1;
    log.error("Setup finished with problems (see above).");
  } else {
    const pm = detectPackageManager(project.root);
    log.ok(`Ready: run \`${pm === "npm" ? "npm run" : pm} dev\``);
  }
}
