import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parse as parseEnv } from "dotenv";
import { createJiti } from "jiti";
import type { AcesConfig } from "@aces-core/core/config";

import { CliError } from "./log.js";

export interface CfComponentMeta {
  typename: string;
  contentType: string;
  dir: string;
  slot: "pageBody";
}

export interface Project {
  root: string;
  config: AcesConfig;
  env: Record<string, string>;
  /** Path of the env file the CLI writes (.env.local). */
  envFile: string;
  paths: {
    models: string;
    content: string;
    starter: string;
    assets: string;
    cfLib: string;
    cfIndex: string;
    registry: { components: string; server: string; client: string };
  };
}

/** Walk up from `start` to the folder that holds aces.config.ts. */
export const findProjectRoot = (start = process.cwd()): string => {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "aces.config.ts"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) {
      throw new CliError(
        "No aces.config.ts found. Run this inside an ACES project (or create one with create-aces-app).",
      );
    }
    dir = parent;
  }
};

const readEnvFile = (file: string): Record<string, string> =>
  existsSync(file) ? parseEnv(readFileSync(file)) : {};

/** .env then .env.local, then real environment variables (highest priority). */
export const loadEnv = (root: string): Record<string, string> => {
  const merged: Record<string, string> = {
    ...readEnvFile(join(root, ".env")),
    ...readEnvFile(join(root, ".env.local")),
  };
  for (const [k, v] of Object.entries(process.env)) {
    if (v !== undefined && (k.startsWith("NEXT_") || k.startsWith("CF_"))) merged[k] = v;
  }
  return merged;
};

export const loadProject = async (start?: string): Promise<Project> => {
  const root = findProjectRoot(start);
  const env = loadEnv(root);
  // aces.config.ts may read process.env (e.g. NEXT_PUBLIC_CF_APP_ID).
  for (const [k, v] of Object.entries(env)) process.env[k] ??= v;

  const jiti = createJiti(import.meta.url, { interopDefault: true });
  let config: AcesConfig;
  try {
    config = await jiti.import<AcesConfig>(join(root, "aces.config.ts"), { default: true });
  } catch (error) {
    throw new CliError(`Could not load aces.config.ts:\n${(error as Error).message}`);
  }

  const cfLib = join(root, "src/libs/cf");
  return {
    root,
    config,
    env,
    envFile: join(root, ".env.local"),
    paths: {
      models: join(root, "contentful/models.json"),
      content: join(root, "contentful/content.json"),
      starter: join(root, "contentful/starter.json"),
      assets: join(root, "contentful/assets"),
      cfLib,
      cfIndex: join(cfLib, "index.ts"),
      registry: {
        components: join(cfLib, "registry/components.ts"),
        server: join(cfLib, "registry/server.ts"),
        client: join(cfLib, "registry/client.ts"),
      },
    },
  };
};

export const loadRegistry = async (project: Project): Promise<CfComponentMeta[]> => {
  const jiti = createJiti(import.meta.url, { interopDefault: true });
  const mod = await jiti.import<{ cfComponents: CfComponentMeta[] }>(
    project.paths.registry.components,
  );
  return mod.cfComponents;
};

/** Merge values into .env.local, keeping existing lines and comments. */
export const writeEnv = (file: string, values: Record<string, string | undefined>) => {
  const lines = existsSync(file) ? readFileSync(file, "utf8").split("\n") : [];
  const pending = new Map(
    Object.entries(values).filter((e): e is [string, string] => e[1] !== undefined),
  );
  const out = lines.map((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=/);
    if (m && pending.has(m[1])) {
      const v = pending.get(m[1])!;
      pending.delete(m[1]);
      return `${m[1]}=${v}`;
    }
    return line;
  });
  while (out.length && out[out.length - 1] === "") out.pop();
  for (const [k, v] of pending) out.push(`${k}=${v}`);
  writeFileSync(file, `${out.join("\n")}\n`, { mode: 0o600 });
};

export interface CfCredentials {
  spaceId: string;
  environmentId: string;
  managementToken: string;
}

/** CMA credentials from env, or a clear error naming what's missing. */
export const requireCma = (env: Record<string, string>): CfCredentials => {
  const spaceId = env.NEXT_PUBLIC_CF_SPACE;
  const environmentId = env.NEXT_PUBLIC_CF_ENVIRONMENT || "master";
  const managementToken = env.NEXT_CF_MANAGEMENT_TOKEN;
  const missing = [
    !spaceId && "NEXT_PUBLIC_CF_SPACE",
    !managementToken && "NEXT_CF_MANAGEMENT_TOKEN",
  ].filter(Boolean);
  if (missing.length) {
    throw new CliError(`Missing ${missing.join(", ")} (set in .env.local or run \`aces setup\`).`);
  }
  return { spaceId: spaceId!, environmentId, managementToken: managementToken! };
};
