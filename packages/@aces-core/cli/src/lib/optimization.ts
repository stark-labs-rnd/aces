import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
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
/** Contentful Personalization's app definition (fallback when the space doesn't list it). */
export const PERSONALIZATION_APP_ID = "4QYnIIKna8TpXegJp3oSBi";

/**
 * The installed Contentful Personalization app's definition id, found by
 * name in the environment's app installations. Undefined if not installed.
 */
export const findPersonalizationApp = async (creds: CfCredentials): Promise<string | undefined> => {
  const res = await fetch(
    `https://api.contentful.com/spaces/${creds.spaceId}/environments/${creds.environmentId}/app_installations`,
    { headers: { Authorization: `Bearer ${creds.managementToken}` } },
  );
  if (!res.ok) return undefined;
  const data = (await res.json()) as {
    items?: { sys: { appDefinition: { sys: { id: string } } } }[];
    includes?: { AppDefinition?: { sys: { id: string }; name?: string }[] };
  };
  const installed = new Set((data.items ?? []).map((i) => i.sys.appDefinition.sys.id));
  const named = data.includes?.AppDefinition?.find((d) => /contentful personalization|ninetailed/i.test(d.name ?? ""));
  if (named && installed.has(named.sys.id)) return named.sys.id;
  return installed.has(PERSONALIZATION_APP_ID) ? PERSONALIZATION_APP_ID : undefined;
};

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

export type ExperienceApiStatus = "connected" | "not-connected" | "rejected" | "unknown";

export interface ExperienceApiCheck {
  status: ExperienceApiStatus;
  /** HTTP status of the probe, when there was a response. */
  httpStatus?: number;
  /** The API's error code or message, for "not-connected" / "rejected". */
  detail?: string;
}

/** One page view, as the browser SDK sends it. The probe profile is anonymous and tagged "aces-doctor". */
export const probePageEvent = (now = new Date().toISOString()) => {
  const page = { title: "aces doctor", path: "/aces-doctor", url: "https://aces-doctor.invalid/aces-doctor", referrer: "", search: "", query: {} };
  return {
    type: "page",
    channel: "server",
    messageId: crypto.randomUUID(),
    originalTimestamp: now,
    timestamp: now,
    sentAt: now,
    properties: page,
    context: {
      campaign: {},
      gdpr: { isConsentGiven: true },
      library: { name: "aces-doctor", version: "1" },
      locale: "en-US",
      page,
      userAgent: "aces-doctor",
    },
  };
};

const errorCode = async (res: Response): Promise<string | undefined> => {
  try {
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      return json?.error?.code ?? json?.code ?? json?.message ?? json?.error?.message ?? text.slice(0, 200);
    } catch {
      return text.slice(0, 200) || undefined;
    }
  } catch {
    return undefined;
  }
};

/**
 * Can the Experience API serve this space/environment? Sends one real page
 * event (it creates one anonymous probe profile), because only a config that
 * exists answers 2xx: an empty batch gets a 400 validation error even from an
 * environment whose connection never went live. 404 (ERR_CONFIG_NOT_FOUND)
 * means no live connection, which is what makes pages fall back to default
 * content. Any other 4xx means the API rejected the probe, which proves
 * nothing. Network errors and 5xx: unknown.
 */
export const checkExperienceApi = async (
  spaceId: string,
  environment: string,
  doFetch: typeof fetch = fetch,
): Promise<ExperienceApiCheck> => {
  try {
    const res = await doFetch(
      `https://experience.ninetailed.co/v3/spaces/${encodeURIComponent(spaceId)}/environments/${encodeURIComponent(environment)}/profiles?locale=en-US`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events: [probePageEvent()] }),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (res.ok) return { status: "connected", httpStatus: res.status };
    if (res.status === 404) return { status: "not-connected", httpStatus: 404, detail: await errorCode(res) };
    if (res.status < 500) return { status: "rejected", httpStatus: res.status, detail: await errorCode(res) };
    return { status: "unknown", httpStatus: res.status };
  } catch {
    return { status: "unknown" };
  }
};

/** Status only (kept for callers that don't need the details). */
export const experienceApiStatus = async (spaceId: string, environment: string): Promise<ExperienceApiStatus> =>
  (await checkExperienceApi(spaceId, environment)).status;

export const NOT_CONNECTED_HINT = (environment: string) =>
  `the Experience API answers 404 (ERR_CONFIG_NOT_FOUND) for environment "${environment}": the connection isn't live yet. Re-save it in the Personalization app's configuration (same data bucket), or connect this environment to a data bucket if it has none, then wait a minute and run aces doctor again. Until then pages render default content.`;

export const REJECTED_HINT = (check: ExperienceApiCheck) =>
  `the Experience API rejected the probe page event (${check.httpStatus}${check.detail ? `: ${check.detail}` : ""}), so the connection couldn't be confirmed`;

/** Files of the earlier registry-wrapper implementation (replaced by app-owned components). */
const OBSOLETE_FILES = ["wrap-server.tsx", "wrap-client.tsx", "nested-data.ts", "nested-fetchers.ts"];

/**
 * Implementation files that build on the cf layer (registry, nested Button /
 * Hyperlink, optimized components) or on rich text (Dynamic Tags): copied
 * only where the project has it. A None project gets the root, proxy and
 * SDK clients only.
 */
export const OPTIMIZATION_FILES_FOR = {
  cf: ["block-client.tsx", "block-server.tsx", "nested.tsx", "fragments.ts"],
  richText: ["dynamic-tag.tsx", "dynamic-tag-client.tsx"],
  /** Needed by either group. */
  either: ["entry.ts"],
};
export const OPTIMIZATION_TEMPLATES = TEMPLATES;

/** The implementation files this project can use. */
export const optimizationFiles = (project: Project): string[] => {
  const hasCf = existsSync(join(project.paths.cfLib, "registry"));
  const hasRichText = existsSync(join(project.paths.cfLib, "lib/cf-rich-text-render/services.ts"));
  const { cf, richText, either } = OPTIMIZATION_FILES_FOR;
  return readdirSync(TEMPLATES).filter(
    (f) =>
      (hasCf || !cf.includes(f)) && (hasRichText || !richText.includes(f)) && (hasCf || hasRichText || !either.includes(f)),
  );
};

/** Copy the implementation over the stub folder. Returns written file names. */
export const copyOptimizationFiles = (project: Project): string[] => {
  const dest = optimizationDir(project);
  mkdirSync(dest, { recursive: true });
  const files = optimizationFiles(project);
  for (const f of files) copyFileSync(join(TEMPLATES, f), join(dest, f));
  for (const f of OBSOLETE_FILES) rmSync(join(dest, f), { force: true });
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
    const keep = current && typeof current === "object" ? current : {};
    features.optimization = {
      enabled: true,
      consent: consent ?? keep.consent ?? "granted",
      previewPanel: keep.previewPanel ?? true,
      ...(keep.location ? { location: keep.location } : {}),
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
  appId?: string,
): Promise<"added" | "exists" | "no-app"> => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId };
  try {
    await client.contentType.get({ ...params, contentTypeId: EXPERIENCE_TYPE });
  } catch {
    return "no-app";
  }
  const ct = await client.contentType.get({ ...params, contentTypeId });
  if (ct.fields.some((f) => f.id === EXPERIENCES_FIELD)) {
    await useAppAppearance(creds, contentTypeId, appId);
    return "exists";
  }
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
  await useAppAppearance(creds, contentTypeId, appId);
  return "added";
};

/**
 * Set the nt_experiences field's appearance to the Contentful
 * Personalization app (its entry-field editor), so editors attach
 * experiences through the app. Returns true when the control changed.
 */
export const useAppAppearance = async (creds: CfCredentials, contentTypeId: string, appId?: string): Promise<boolean> => {
  if (!appId) return false;
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId, contentTypeId };
  const ei = await client.editorInterface.get(params);
  const controls = ei.controls ?? [];
  const current = controls.find((c) => c.fieldId === EXPERIENCES_FIELD);
  if (current?.widgetNamespace === "app" && current.widgetId === appId) return false;
  ei.controls = [
    ...controls.filter((c) => c.fieldId !== EXPERIENCES_FIELD),
    { fieldId: EXPERIENCES_FIELD, widgetId: appId, widgetNamespace: "app" },
  ];
  await client.editorInterface.update(params, ei);
  return true;
};

/** Report ensureExperiencesField results for a set of components. */
export const addExperiencesFields = async (project: Project, creds: CfCredentials, keys: string[]) => {
  let missingApp = false;
  const appId = await findPersonalizationApp(creds);
  const appearance = appId ? ", with the Contentful Personalization appearance" : "";
  for (const key of keys) {
    const contentType = project.config.components[key]?.contentType;
    if (!contentType) continue;
    const result = await ensureExperiencesField(creds, contentType, appId);
    if (result === "added") log.ok(`${contentType}: added the ${EXPERIENCES_FIELD} field${appearance}`);
    else if (result === "exists") log.info(`${contentType}: has ${EXPERIENCES_FIELD}${appearance}`);
    else missingApp = true;
  }
  if (!appId && !missingApp && keys.length) {
    log.warn("Couldn't find the Contentful Personalization app installation; set the Experiences field's appearance to it in the content type's Field settings.");
  }
  if (missingApp) {
    log.warn(
      `The Contentful Personalization app isn't installed in ${creds.spaceId}/${creds.environmentId} (no "${EXPERIENCE_TYPE}" content type). Install it from the Marketplace, then rerun \`aces component add-optimization <name>\` or enable the content types in the app's configuration.`,
    );
  }
};

export const APP_INSTALL_HINT =
  "Optimization needs the Contentful Personalization app. Install it on this space from the Contentful Marketplace " +
  "(Apps → Marketplace → Contentful Personalization). Optimization uses this project's Contentful space and environment; no extra keys.";

/** The `aces doctor` row for a connection check. Only a 2xx from a real event is "ok". */
export const experienceApiDoctorCheck = (
  check: ExperienceApiCheck,
  environment: string,
): { name: string; status: "ok" | "warn" | "fail"; detail?: string } => {
  const name = "Experience API";
  switch (check.status) {
    case "connected":
      return { name, status: "ok", detail: `environment "${environment}" connected (a page event was accepted)` };
    case "not-connected":
      return { name, status: "fail", detail: NOT_CONNECTED_HINT(environment) };
    case "rejected":
      return { name, status: "warn", detail: REJECTED_HINT(check) };
    default:
      return { name, status: "warn", detail: "couldn't reach the Experience API to check the connection" };
  }
};
