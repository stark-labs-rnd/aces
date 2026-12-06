import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";

/**
 * Templates are composed from two layers: `templates/_shared/` (files every
 * template has, unchanged) and the template's own folder on top (a file at
 * the same path wins). A template never deletes a shared file, so _shared
 * only holds what every template uses as is.
 */
export const SHARED_DIR = "_shared";

/** Folders and files that never belong in a composed template or project. */
const SKIP = new Set([
  "node_modules",
  ".next",
  ".turbo",
  "dist",
  ".DS_Store",
  "pnpm-lock.yaml",
  "package-lock.json",
  "yarn.lock",
  "tsconfig.tsbuildinfo",
  "next-env.d.ts",
]);

/** Env files stay local (.env.local holds secrets); .env.example ships. */
export const skipFile = (name: string) => SKIP.has(name) || (name.startsWith(".env") && name !== ".env.example");

const walk = (root: string, dir = root, out = new Map<string, string>()) => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (skipFile(entry.name)) continue;
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) walk(root, abs, out);
    else if (entry.isFile()) out.set(relative(root, abs), abs);
  }
  return out;
};

/** Every file of a composed template: relative path -> source file (template over _shared). */
export const templateFiles = (templatesDir: string, name: string): Map<string, string> => {
  const own = join(templatesDir, name);
  if (!existsSync(join(own, "aces.config.ts"))) throw new Error(`No template "${name}" in ${templatesDir}`);
  const files = walk(join(templatesDir, SHARED_DIR));
  for (const [rel, abs] of walk(own)) files.set(rel, abs);
  return new Map([...files].sort(([a], [b]) => a.localeCompare(b)));
};

/** Where a composed file comes from: the template's own folder or _shared. */
export const sourceOf = (templatesDir: string, name: string, rel: string): string | undefined => {
  for (const dir of [join(templatesDir, name), join(templatesDir, SHARED_DIR)]) {
    const abs = join(dir, rel);
    if (existsSync(abs) && statSync(abs).isFile()) return abs;
  }
  return undefined;
};

/** Copy a composed template into `target`. Returns the relative paths written. */
export const composeTemplate = (templatesDir: string, name: string, target: string): string[] => {
  const files = templateFiles(templatesDir, name);
  for (const [rel, abs] of files) {
    const dest = join(target, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(abs, dest);
  }
  return [...files.keys()];
};
