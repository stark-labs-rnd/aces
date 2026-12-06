import { existsSync } from "node:fs";
import { setAllowedValues, setBodyAllowedTypes, setInternalLinkTargets, upsertPreviewEnvironment } from "../lib/contentful.js";
import { CliError, log } from "../lib/log.js";
import { loadProject, previewBaseUrl, requireCma, type Project } from "../lib/project.js";
import { previewSecret } from "../lib/secret.js";
import { hasPageType, internalLinkRule, pageBodyRules, specialtyPageRule, syncLocal } from "../lib/sync.js";
import { buildPreviewConfigurations } from "./previews.js";

export interface SyncOptions {
  check?: boolean;
  contentful?: boolean;
  siteUrl?: string;
  quiet?: boolean;
}

/** Push page body rules, Internal Link targets and (when possible) Live Preview URLs to Contentful. */
export const syncContentful = async (project: Project, { siteUrl }: { siteUrl?: string } = {}) => {
  const creds = requireCma(project.env);
  log.step(`Contentful ${creds.spaceId}/${creds.environmentId}`);
  for (const rule of pageBodyRules(project)) {
    const changed = await setBodyAllowedTypes(creds, rule);
    const label = `${rule.contentType}.${rule.field}`;
    if (changed) log.ok(`${label}: ${rule.allowed.length} component types allowed`);
    else log.info(`${label}: up to date`);
  }
  const specialty = specialtyPageRule(project);
  if (hasPageType(project)) {
    try {
      if (await setAllowedValues(creds, specialty)) log.ok(`page.specialtyPage: ${specialty.values.join(", ")}`);
      else log.info("page.specialtyPage: up to date");
    } catch (error) {
      log.warn(`page.specialtyPage not updated: ${(error as Error).message}`);
    }
  }
  const link = internalLinkRule(project);
  try {
    if (await setInternalLinkTargets(creds, link)) {
      log.ok(Object.keys(project.config.pageTypes).length ? `internalLink.page: links to the page types` : "internalLink.page: off until the first page type");
    } else log.info("internalLink.page: up to date");
  } catch (error) {
    log.warn(`internalLink.page not updated: ${(error as Error).message}`);
  }

  const url = previewBaseUrl(project, siteUrl);
  const secret = previewSecret(project.env);
  if (!secret) {
    log.warn("Skipped Live Preview URLs (needs CF_PREVIEW_SECRET; run `aces setup`).");
    return;
  }
  const configs = buildPreviewConfigurations(project, url, secret);
  log.ok(`Live Preview URLs ${await upsertPreviewEnvironment(creds, configs)} (${configs.length} content types)`);
};

/** Validate aces.config.ts against the code and regenerate what derives from it. */
export const runSync = async (project: Project, opts: SyncOptions = {}) => {
  const result = syncLocal(project, { check: opts.check });
  for (const w of result.warnings) if (!opts.quiet) log.warn(w);
  for (const e of result.errors) log.error(e);

  if (opts.check) {
    if (result.changed.length) log.error(`Out of date: ${result.changed.join(", ")} (run \`aces sync\`)`);
    if (result.errors.length || result.changed.length) {
      throw new CliError("aces.config.ts and the code disagree.");
    }
    if (!opts.quiet) log.ok("aces.config.ts and the code agree");
    return result;
  }

  for (const f of result.changed) log.ok(`Updated ${f}`);
  if (result.errors.length) {
    throw new CliError(`aces.config.ts has ${result.errors.length} problem(s) (above).`);
  }
  if (!opts.quiet && !result.changed.length) log.ok(existsSync(project.paths.cfLib) ? "Registry up to date" : "Up to date");

  if (opts.contentful) await syncContentful(project, { siteUrl: opts.siteUrl });
  return result;
};

export async function syncCommand(opts: SyncOptions) {
  await runSync(await loadProject(), opts);
}
