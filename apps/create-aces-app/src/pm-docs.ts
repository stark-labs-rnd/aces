import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export type PM = "pnpm" | "npm" | "yarn" | "bun";

/** pnpm command forms the templates' docs use, rewritten for another package manager. */
const RULES: Record<Exclude<PM, "pnpm">, [RegExp, string][]> = {
  npm: [
    [/\bpnpm exec aces\b/g, "npx aces"],
    [/\bpnpm aces:/g, "npm run aces:"],
    [/\bpnpm aces\b/g, "npx aces"],
    [/\bpnpm dlx\b/g, "npx"],
    [/\bpnpm (?:add|i|install)\b/g, "npm install"],
    [/\bpnpm run\b/g, "npm run"],
    [/\bpnpm (dev|build|start|lint|typecheck|test)\b/g, "npm run $1"],
  ],
  yarn: [
    [/\bpnpm exec aces\b/g, "yarn aces"],
    [/\bpnpm dlx\b/g, "yarn dlx"],
    [/\bpnpm (?:i|install)\b/g, "yarn install"],
    [/\bpnpm (add|run|aces|dev|build|start|lint|typecheck|test)\b/g, "yarn $1"],
  ],
  bun: [
    [/\bpnpm exec aces\b/g, "bunx aces"],
    [/\bpnpm aces:/g, "bun run aces:"],
    [/\bpnpm aces\b/g, "bunx aces"],
    [/\bpnpm dlx\b/g, "bunx"],
    [/\bpnpm (?:i|install)\b/g, "bun install"],
    [/\bpnpm add\b/g, "bun add"],
    [/\bpnpm run\b/g, "bun run"],
    [/\bpnpm (dev|build|start|lint|typecheck|test)\b/g, "bun run $1"],
  ],
};

/** The project's own docs and the files that print commands (not the CHANGELOG: it's history). */
const docFiles = (dir: string, rel = ""): string[] =>
  readdirSync(join(dir, rel), { withFileTypes: true }).flatMap((e) => {
    const path = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) return ["node_modules", ".next", ".git", ".aces-local"].includes(e.name) ? [] : docFiles(dir, path);
    return /\.md$/.test(e.name) && e.name !== "CHANGELOG.md" ? [path] : [];
  });

/**
 * The templates document commands with pnpm. For a project created with
 * another package manager, rewrite them so the README, AGENTS.md, skills and
 * the starter page show commands that work there.
 */
export const rewriteDocsForPackageManager = (target: string, pm: PM) => {
  if (pm === "pnpm") return;
  const files = [...docFiles(target), "aces.config.ts", "src/app/[lang]/page.tsx"];
  for (const file of files) {
    const path = join(target, file);
    if (!existsSync(path)) continue;
    const src = readFileSync(path, "utf8");
    const out = RULES[pm].reduce((s, [re, to]) => s.replace(re, to), src);
    if (out !== src) writeFileSync(path, out);
  }
};
