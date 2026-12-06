// Scaffold every template the way a user does (create-aces-app --local, no
// Contentful setup), then check each project: aces sync --check, typecheck,
// lint, build, and "/" + a 404 from `next start`. None is also grown with
// the CLI (page add, component add, skin add base) and checked for what it
// must not contain.
//
//   pnpm verify:templates            all cases
//   pnpm verify:templates none       cases whose name contains "none"
//
// Uses templates/<name>/.env.local (git-ignored) when present, so pages that
// read Contentful render real content; without it the HTTP checks accept
// what a project without a space returns.
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const APP = join(here, "..");
const REPO = join(APP, "../..");
const TEMPLATES = join(APP, "templates");
const WORK = join(process.env.VERIFY_DIR ?? join(tmpdir(), "aces-verify-templates"));
const filter = process.argv[2];

interface Case {
  name: string;
  template: string;
  args: string[];
  /** CLI commands run in the project after scaffolding (aces <args>). */
  grow?: string[][];
  none?: boolean;
}
const CASES: Case[] = [
  { name: "brand-site-base", template: "brand-site", args: ["--skin", "base"] },
  {
    // Growing a Brand Site project must not add modules (it has them all).
    name: "brand-site-unstyled-grown",
    template: "brand-site",
    args: ["--skin", "none"],
    grow: [
      ["page", "add", "Case Study", "--listing", "--no-model", "--yes"],
      ["component", "add", "Card", "--no-model"],
    ],
  },
  { name: "none", template: "none", args: [], none: true },
  { name: "none-optimization", template: "none", args: ["--optimization", "--optimization-components", "none"], none: true },
  {
    name: "none-grown",
    template: "none",
    args: [],
    grow: [
      ["page", "add", "Landing Page", "--body", "richText", "--no-model", "--yes"],
      ["component", "add", "Card", "--no-model"],
      ["skin", "add", "base"],
    ],
  },
].filter((c) => !filter || c.name.includes(filter));

const env = { ...process.env, NODE_OPTIONS: "" };
const sh = (cmd: string, args: string[], cwd: string) => {
  const res = spawnSync(cmd, args, { cwd, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { ok: res.status === 0, out: `${res.stdout ?? ""}${res.stderr ?? ""}` };
};

const results: { name: string; failures: string[]; notes: string[] }[] = [];
const step = (c: Case, label: string) => console.log(`\x1b[36m[${c.name}]\x1b[0m ${label}`);

/** Start the production server and fetch a few paths. */
const httpChecks = async (dir: string, port: number): Promise<Record<string, number>> => {
  const server = spawn(join(dir, "node_modules/.bin/next"), ["start", "-p", String(port)], { cwd: dir, env, stdio: "ignore", detached: true });
  const get = async (path: string) => {
    try {
      return (await fetch(`http://localhost:${port}${path}`, { redirect: "manual" })).status;
    } catch {
      return 0;
    }
  };
  for (let i = 0; i < 60 && (await get("/")) === 0; i++) await new Promise((r) => setTimeout(r, 500));
  const out = { "/": await get("/"), "/this-page-does-not-exist": await get("/this-page-does-not-exist") };
  process.kill(-server.pid!, "SIGTERM");
  return out;
};

const filesIn = (dir: string, skip = new Set(["node_modules", ".next", ".git", ".aces-local"])): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    skip.has(e.name) ? [] : e.isDirectory() ? filesIn(join(dir, e.name), skip).map((f) => join(e.name, f)) : [e.name],
  );

/** What a None project must not have. */
const noneChecks = (dir: string): string[] => {
  const problems: string[] = [];
  for (const p of ["src/libs/ui", "src/libs/cf", "src/libs/hooks", "src/libs/store", "src/styles/skin", "src/styles/structure", "src/styles/prose-base.css", "contentful/content.json"]) {
    if (existsSync(join(dir, p))) problems.push(`has ${p}`);
  }
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  for (const d of deps) if (/^@base-ui|^lucide|^swiper|^zustand|rich-text|live-preview/.test(d)) problems.push(`depends on ${d}`);
  const models = JSON.parse(readFileSync(join(dir, "contentful/models.json"), "utf8"));
  for (const ct of models.contentTypes) {
    if (["page", "article", "pdfDocument", "hero", "richTextSection", "dropdownMenu"].includes(ct.sys.id)) problems.push(`model has ${ct.sys.id}`);
  }
  if (JSON.stringify(models).includes('"linkContentType":[]')) problems.push("model has an empty linkContentType");
  return problems;
};

const build = (label: string, cmd: string, args: string[], cwd: string) => {
  const res = spawnSync(cmd, args, { cwd, env, stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`${label} failed`);
    process.exit(1);
  }
};

// Built CLI + create-aces-app from this repo.
build("packages", "pnpm", ["exec", "turbo", "run", "build", "--filter=./packages/**", "--filter=create-aces-app", "--output-logs=errors-only"], REPO);

// Sources that must stay in step.
{
  const failures: string[] = [];
  const model = sh("node", ["scripts/none-model.mjs", "--check"], APP);
  if (!model.ok) failures.push(model.out.trim());
  const a = readFileSync(join(TEMPLATES, "none/src/styles/tokens.css"));
  const b = readFileSync(join(TEMPLATES, "brand-site/src/styles/tokens.unstyled.css"));
  if (!a.equals(b)) failures.push("templates/none/src/styles/tokens.css differs from brand-site's tokens.unstyled.css");
  results.push({ name: "sources", failures, notes: [] });
}

rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });
let port = 3940;
for (const c of CASES) {
  const failures: string[] = [];
  const notes: string[] = [];
  const dir = join(WORK, c.name);
  step(c, `create-aces-app --template ${c.template} ${c.args.join(" ")}`);
  const created = sh(
    "node",
    [join(APP, "dist/index.js"), c.name, "--template", c.template, "--yes", "--skip-setup", "--no-git", "--pm", "pnpm", "--local", REPO, ...c.args],
    WORK,
  );
  if (!created.ok) {
    results.push({ name: c.name, failures: [`create-aces-app failed:\n${created.out.slice(-2000)}`], notes });
    continue;
  }
  const envFile = join(TEMPLATES, c.template, ".env.local");
  if (existsSync(envFile)) copyFileSync(envFile, join(dir, ".env.local"));
  const hasSpace = existsSync(envFile) && /^NEXT_PUBLIC_CF_SPACE=\S/m.test(readFileSync(envFile, "utf8"));
  if (!hasSpace) notes.push("no Contentful space in templates/<name>/.env.local");

  for (const args of c.grow ?? []) {
    step(c, `aces ${args.join(" ")}`);
    const r = sh(join(dir, "node_modules/.bin/aces"), args, dir);
    if (!r.ok) failures.push(`aces ${args.join(" ")} failed:\n${r.out.slice(-1500)}`);
    if (c.template === "brand-site" && r.out.includes("Adding ")) failures.push(`aces ${args.join(" ")} added a module to a Brand Site project`);
  }
  for (const [label, cmd, args] of [
    ["aces sync --check", "node_modules/.bin/aces", ["sync", "--check"]],
    ["typecheck", "pnpm", ["typecheck"]],
    ["lint", "pnpm", ["lint"]],
    ["build", "pnpm", ["build"]],
  ] as const) {
    step(c, label);
    const r = sh(cmd.startsWith("node_modules") ? join(dir, cmd) : cmd, [...args], dir);
    if (!r.ok) failures.push(`${label} failed:\n${r.out.slice(-2500)}`);
    if (label === "lint") notes.push(r.out.match(/✖ .*problems.*/)?.[0] ?? "lint: no problems");
  }
  if (!failures.length) {
    step(c, "next start: / and a 404");
    const status = await httpChecks(dir, port++);
    // Brand Site's pages read Contentful: without a space they fail (500), as before 1.5.
    const needsSpace = c.template === "brand-site" && !hasSpace;
    if (!(status["/"] === 200 || (needsSpace && status["/"] === 500))) failures.push(`GET / → ${status["/"]}`);
    const missing = status["/this-page-does-not-exist"];
    if (!(missing === 404 || (needsSpace && missing === 500))) failures.push(`GET /this-page-does-not-exist → ${missing}`);
    notes.push(`GET / ${status["/"]}, unknown path ${status["/this-page-does-not-exist"]}`);
  }
  if (c.none) failures.push(...noneChecks(dir));
  const files = filesIn(dir);
  const srcLines = files
    .filter((f) => /\.(ts|tsx|css)$/.test(f) && f.startsWith("src"))
    .reduce((n, f) => n + readFileSync(join(dir, f), "utf8").split("\n").length, 0);
  notes.push(`${files.length} files, ${files.filter((f) => f.startsWith("src")).length} in src (${srcLines} lines of ts/tsx/css)`);
  results.push({ name: c.name, failures, notes });
}

console.log("\nResults");
let failed = 0;
for (const r of results) {
  console.log(`${r.failures.length ? "\x1b[31m✗\x1b[0m" : "\x1b[32m✓\x1b[0m"} ${r.name}${r.notes.length ? `  (${r.notes.join("; ")})` : ""}`);
  for (const f of r.failures) console.log(`    ${f.split("\n").join("\n    ")}`);
  if (r.failures.length) failed++;
}
console.log(`\nProjects in ${WORK}`);
process.exit(failed ? 1 : 0);
