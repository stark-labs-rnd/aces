import { existsSync } from "node:fs";
import { join } from "node:path";
import pc from "picocolors";
import { skinProblems } from "@aces-core/core/skin";

import { cmaClient } from "../lib/contentful.js";
import { loadProject, type Project } from "../lib/project.js";
import { previewSecret } from "../lib/secret.js";
import { layerWarnings, syncLocal } from "../lib/sync.js";
import {
  EXPERIENCE_TYPE,
  EXPERIENCES_FIELD,
  experienceApiStatus,
  isOptimizationInstalled,
  NOT_CONNECTED_HINT,
} from "../lib/optimization.js";
import { isComponentCodeOptimized } from "../lib/optimize-code.js";

type Status = "ok" | "warn" | "fail";
interface Check {
  name: string;
  status: Status;
  detail?: string;
}

const graphql = async (
  env: Record<string, string>,
  token: string | undefined,
  query: string,
  variables: Record<string, unknown> = {},
) => {
  const url = `${env.NEXT_PUBLIC_CF_GRAPHQL_URL || "https://graphql.contentful.com/content/v1/spaces"}/${env.NEXT_PUBLIC_CF_SPACE}/environments/${env.NEXT_PUBLIC_CF_ENVIRONMENT || "master"}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, variables }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    data?: Record<string, { items?: unknown[] }>;
    errors?: { message: string }[];
  };
  return { ok: res.ok, status: res.status, json };
};

export const runChecks = async (project: Project): Promise<Check[]> => {
  const { env, config } = project;
  const checks: Check[] = [{ name: "aces.config.ts", status: "ok", detail: config.site.name }];
  const sync = syncLocal(project, { check: true });
  checks.push(
    sync.errors.length
      ? { name: "Config vs code", status: "fail", detail: sync.errors.join("; ") }
      : sync.changed.length
        ? { name: "Config vs code", status: "warn", detail: `out of date: ${sync.changed.join(", ")} (run \`aces sync\`)` }
        : { name: "Config vs code", status: "ok" },
  );
  const layers = layerWarnings(project);
  checks.push(
    layers.length
      ? { name: "Layered Content Modeling", status: "warn", detail: layers.join("; ") }
      : { name: "Layered Content Modeling", status: "ok" },
  );

  // The skin styles the UI layer; a project without one (None) has nothing to check.
  const hasUi = existsSync(join(project.root, "src/libs/ui"));
  const skin = hasUi ? skinProblems(project.root, config.ui.skin ?? "none") : [];
  checks.push(
    !hasUi
      ? { name: "Skin", status: "ok", detail: "no UI layer (style from src/styles/tokens.css)" }
      : skin.length
      ? { name: "Skin", status: "warn", detail: skin.join("; ") }
      : { name: "Skin", status: "ok", detail: config.ui.skin === "none" ? "Unstyled (structure only)" : "Base (structure + ACES look)" },
  );

  const required = [
    "NEXT_PUBLIC_CF_SPACE",
    "NEXT_PUBLIC_CF_ACCESS_TOKEN",
    "NEXT_PUBLIC_CF_PREVIEW_ACCESS_TOKEN",
  ];
  const missing = required.filter((k) => !env[k]);
  checks.push(
    missing.length
      ? { name: "Env vars", status: "fail", detail: `missing ${missing.join(", ")}` }
      : { name: "Env vars", status: "ok" },
  );
  checks.push(
    previewSecret(env)
      ? { name: "Preview secret", status: env.CF_PREVIEW_SECRET ? "ok" : "warn", detail: env.CF_PREVIEW_SECRET ? undefined : "using NEXT_PUBLIC_CF_PREVIEW_SECRET; rename to CF_PREVIEW_SECRET (server-only)" }
      : { name: "Preview secret", status: "fail", detail: "CF_PREVIEW_SECRET not set" },
  );
  const optimized = Object.entries(config.components).filter(([, c]) => c.optimization);
  if (config.features.optimization.enabled && env.NEXT_PUBLIC_CF_SPACE) {
    const environment = env.NEXT_PUBLIC_CF_ENVIRONMENT || "master";
    const status = await experienceApiStatus(env.NEXT_PUBLIC_CF_SPACE, environment);
    checks.push(
      status === "connected"
        ? { name: "Experience API", status: "ok", detail: `environment "${environment}" connected` }
        : status === "not-connected"
          ? { name: "Experience API", status: "fail", detail: NOT_CONNECTED_HINT(environment) }
          : { name: "Experience API", status: "warn", detail: "couldn't reach the Experience API to check the connection" },
    );
  }
  if (config.features.optimization.enabled) {
    checks.push(
      !isOptimizationInstalled(project)
        ? { name: "Optimization", status: "fail", detail: "enabled in aces.config.ts but not installed (run `aces optimization add`)" }
        : { name: "Optimization", status: "ok", detail: `${optimized.length} optimized component(s), consent ${config.features.optimization.consent}` },
    );
    if (isOptimizationInstalled(project)) {
      const notInCode = optimized.filter(([key]) => !isComponentCodeOptimized(project, key)).map(([key]) => key);
      const notInConfig = Object.keys(config.components).filter((key) => !config.components[key].optimization && isComponentCodeOptimized(project, key));
      checks.push(
        notInCode.length || notInConfig.length
          ? {
              name: "Optimized component code",
              status: "fail",
              detail: [
                notInCode.length ? `optimization: true but the code isn't optimized: ${notInCode.join(", ")} (aces component add-optimization)` : "",
                notInConfig.length ? `code optimized but not in aces.config.ts: ${notInConfig.join(", ")} (aces component remove-optimization)` : "",
              ].filter(Boolean).join("; "),
            }
          : { name: "Optimized component code", status: "ok" },
      );
    }
  }
  if (!env.NEXT_PUBLIC_CF_SPACE) return checks;

  const appQuery = `query ($appId: String!, $preview: Boolean!) {
    appsCollection(where: { appId: $appId }, limit: 1, preview: $preview) { items { sys { id } } }
  }`;
  for (const [name, token, preview] of [
    ["Delivery token (CDA)", env.NEXT_PUBLIC_CF_ACCESS_TOKEN, false],
    ["Preview token (CPA)", env.NEXT_PUBLIC_CF_PREVIEW_ACCESS_TOKEN, true],
  ] as const) {
    if (!token) continue;
    try {
      const r = await graphql(env, token, appQuery, { appId: config.site.appId, preview });
      if (!r.ok && !r.json.data) {
        checks.push({ name, status: "fail", detail: `HTTP ${r.status} ${r.json.errors?.[0]?.message ?? ""}`.trim() });
        continue;
      }
      checks.push({ name, status: "ok" });
      const found = r.json.data?.appsCollection?.items?.length;
      checks.push({
        name: `Apps entry "${config.site.appId}"${preview ? " (preview)" : ""}`,
        status: found ? "ok" : "fail",
        detail: found ? undefined : "not found: run `aces content import` or fix site.appId",
      });
    } catch (error) {
      checks.push({ name, status: "fail", detail: (error as Error).message });
    }
  }

  if (!env.NEXT_CF_MANAGEMENT_TOKEN) {
    checks.push({ name: "Management token (CMA)", status: "warn", detail: "not set; only needed for CLI commands" });
    return checks;
  }
  try {
    const client = cmaClient({
      spaceId: env.NEXT_PUBLIC_CF_SPACE,
      environmentId: env.NEXT_PUBLIC_CF_ENVIRONMENT || "master",
      managementToken: env.NEXT_CF_MANAGEMENT_TOKEN,
    });
    const types = await client.contentType.getMany({
      spaceId: env.NEXT_PUBLIC_CF_SPACE,
      environmentId: env.NEXT_PUBLIC_CF_ENVIRONMENT || "master",
      query: { limit: 1000 },
    });
    checks.push({ name: "Management token (CMA)", status: "ok" });
    const ids = new Set(types.items.map((t) => t.sys.id));
    const absent = [...Object.values(config.components), ...Object.values(config.pageTypes)].filter(
      (c) => !ids.has(c.contentType),
    );
    checks.push(
      absent.length
        ? { name: "Config content types", status: "fail", detail: `missing in space: ${absent.map((c) => c.contentType).join(", ")}` }
        : { name: "Config content types", status: "ok" },
    );
    if (config.features.optimization.enabled) {
      if (!ids.has(EXPERIENCE_TYPE)) {
        checks.push({ name: "Personalization app", status: optimized.length ? "fail" : "warn", detail: `no "${EXPERIENCE_TYPE}" content type: install Contentful Personalization from the Marketplace` });
      } else {
        const withoutField = optimized
          .map(([, c]) => types.items.find((t) => t.sys.id === c.contentType))
          .filter((t) => t && !t.fields.some((f) => f.id === EXPERIENCES_FIELD))
          .map((t) => t!.sys.id);
        checks.push(
          withoutField.length
            ? { name: "Optimized content types", status: "warn", detail: `no ${EXPERIENCES_FIELD} field on ${withoutField.join(", ")}: they render their baseline, never a variant (aces component add-optimization)` }
            : { name: "Optimized content types", status: "ok" },
        );
      }
    }
  } catch (error) {
    checks.push({ name: "Management token (CMA)", status: "fail", detail: (error as Error).message.split("\n")[0] });
  }
  return checks;
};

const ICON: Record<Status, string> = { ok: pc.green("✓"), warn: pc.yellow("!"), fail: pc.red("✗") };

export const printChecks = (checks: Check[]) => {
  for (const c of checks) {
    console.log(`${ICON[c.status]} ${c.name}${c.detail ? pc.dim(`  ${c.detail}`) : ""}`);
  }
};

export async function doctorCommand(opts: { json?: boolean }) {
  const project = await loadProject();
  const checks = await runChecks(project);
  if (opts.json) console.log(JSON.stringify({ ok: !checks.some((c) => c.status === "fail"), checks }, null, 2));
  else printChecks(checks);
  if (checks.some((c) => c.status === "fail")) process.exitCode = 1;
}
