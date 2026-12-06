#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkbox, confirm, input, select } from "@inquirer/prompts";
import { Command } from "commander";
import pc from "picocolors";

import { composeTemplate } from "./compose.js";
import { rewriteDocsForPackageManager, type PM } from "./pm-docs.js";
import { pruneComponents, readTemplateComponents, applySkin, setAppId, withRequirements } from "./prune.js";

const here = dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = join(here, "../templates");
const VERSION = JSON.parse(readFileSync(join(here, "../package.json"), "utf8")).version as string;


interface Options {
  template?: string;
  pm?: PM;
  install: boolean;
  git: boolean;
  skipSetup?: boolean;
  yes?: boolean;
  local?: string;
  components?: string;
  demoContent?: boolean;
  appId?: string;
  optimization?: boolean;
  optimizationComponents?: string;
  space?: string;
  environment?: string;
  deliveryToken?: string;
  previewToken?: string;
  managementToken?: string;
  siteUrl?: string;
  skin?: string;
}

const log = {
  step: (m: string) => console.log(`\n${pc.bold(pc.cyan("▸"))} ${pc.bold(m)}`),
  ok: (m: string) => console.log(`${pc.green("✓")} ${m}`),
  warn: (m: string) => console.warn(`${pc.yellow("!")} ${m}`),
  error: (m: string) => console.error(`${pc.red("✗")} ${m}`),
};

class UserError extends Error {}

/* ------------------------------------------------------------------ */

/** Package manager that launched us (npx -> npm, pnpm create -> pnpm, ...). */
const detectPM = (): PM => {
  const ua = process.env.npm_config_user_agent ?? "";
  if (ua.startsWith("pnpm")) return "pnpm";
  if (ua.startsWith("yarn")) return "yarn";
  if (ua.startsWith("bun")) return "bun";
  return "npm";
};

/** Per template: label, and which setup questions apply (default: all). */
interface TemplateMeta {
  title?: string;
  description?: string;
  options?: { components?: boolean; skin?: boolean; demoContent?: boolean };
}
const TEMPLATE_META = JSON.parse(readFileSync(join(here, "../templates.json"), "utf8")) as Record<string, TemplateMeta>;

/** The template a non-interactive run uses. */
const DEFAULT_TEMPLATE = "brand-site";
/** Old template names that still work. */
const TEMPLATE_ALIASES: Record<string, string> = { "marketing-website": "brand-site" };

const listTemplates = () =>
  readdirSync(TEMPLATES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(TEMPLATES_DIR, d.name, "aces.config.ts")))
    .map((d) => ({
      name: d.name,
      title: TEMPLATE_META[d.name]?.title ?? d.name,
      description: TEMPLATE_META[d.name]?.description ?? "",
    }));

const toPackageName = (dir: string) =>
  basename(dir)
    .toLowerCase()
    .replace(/[^a-z0-9-~._]+/g, "-")
    .replace(/^[-._]+|-+$/g, "") || "aces-app";

/**
 * Environment for child commands. When we were started by `npm exec` / `npx`
 * with --package, npm passes that on as npm_config_package; a nested
 * `npm exec aces` would then try to install those packages again (and stop
 * without --yes). Children run in the new project, so drop it.
 */
const childEnv = () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (/^npm_config_(package|call)$/i.test(key)) delete env[key];
  return env;
};

const run = (cmd: string, args: string[], cwd: string, opts: { quiet?: boolean } = {}) => {
  const res = spawnSync(cmd, args, {
    cwd,
    env: childEnv(),
    stdio: opts.quiet ? "ignore" : "inherit",
    shell: process.platform === "win32",
  });
  return res.status === 0;
};

/* ------------------------------------------------------------------ */

/** The template, composed: templates/_shared/ with the template's own files on top. */
const copyTemplate = (template: string, target: string) => {
  composeTemplate(TEMPLATES_DIR, template, target);
  // npm strips .gitignore from published packages, so the template ships _gitignore.
  if (existsSync(join(target, "_gitignore"))) {
    renameSync(join(target, "_gitignore"), join(target, ".gitignore"));
  }
};

/**
 * --local: pack the repo's @aces-core packages into <target>/.aces-local and
 * install the tarballs, exactly like a published install (symlinks outside
 * the project root are not followed by Turbopack).
 */
const packLocal = (repo: string, target: string): Record<string, string> => {
  const pkgsDir = resolve(repo, "packages/@aces-core");
  if (!existsSync(pkgsDir)) throw new UserError(`--local: ${pkgsDir} not found`);
  const dest = join(target, ".aces-local");
  const tarballs: Record<string, string> = {};
  for (const d of readdirSync(pkgsDir, { withFileTypes: true }).filter((e) => e.isDirectory())) {
    const dir = join(pkgsDir, d.name);
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    if (!existsSync(join(dir, "dist"))) {
      throw new UserError(`--local: ${pkg.name} is not built. Run \`pnpm build\` in ${repo}.`);
    }
    if (!run("pnpm", ["pack", "--pack-destination", dest], dir, { quiet: true })) {
      throw new UserError(`--local: pnpm pack failed for ${pkg.name}`);
    }
    const file = `${pkg.name.replace("@", "").replace("/", "-")}-${pkg.version}.tgz`;
    tarballs[pkg.name] = `file:./.aces-local/${file}`;
  }
  return tarballs;
};

/** workspace:* -> published version (or packed tarballs with --local). */
const rewritePackageJson = (
  target: string,
  pm: PM,
  local?: Record<string, string>,
) => {
  const file = join(target, "package.json");
  const pkg = JSON.parse(readFileSync(file, "utf8"));
  const versions: Record<string, string> = JSON.parse(
    readFileSync(join(here, "versions.json"), "utf8"),
  );

  pkg.name = toPackageName(target);
  pkg.version = "0.1.0";
  pkg.private = true;

  for (const field of ["dependencies", "devDependencies"] as const) {
    for (const [name, spec] of Object.entries<string>(pkg[field] ?? {})) {
      if (!spec.startsWith("workspace:")) continue;
      if (local) {
        if (!local[name]) throw new UserError(`--local: ${name} not found in the repo`);
        pkg[field][name] = local[name];
      } else {
        if (!versions[name]) throw new UserError(`No published version known for ${name}`);
        pkg[field][name] = `^${versions[name]}`;
      }
    }
  }

  // Packed packages depend on each other by version, which isn't published
  // yet: pin them to the local tarballs too.
  if (local && pm !== "pnpm") pkg.overrides = { ...pkg.overrides, ...local };
  if (pm !== "pnpm") delete pkg.packageManager;
  writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
};

/** pnpm 10+ needs an allowlist for dependency build scripts. */
const writePnpmWorkspace = (target: string, local?: Record<string, string>) => {
  writeFileSync(
    join(target, "pnpm-workspace.yaml"),
    [
      // uuid: contentful-import pins a vulnerable uuid@9 (GHSA-w5hq-g745-h8pq).
      "overrides:",
      '  "uuid": "^11.1.1"',
      ...(local ? Object.entries(local).map(([k, v]) => `  "${k}": "${v}"`) : []),
      "",
      // eslint-config-next's bundled plugins declare eslint <=9 but work with 10.
      "peerDependencyRules:",
      "  allowedVersions:",
      '    eslint: "10"',
      "",
      "allowBuilds:",
      "  esbuild: true",
      "  sharp: true",
      "  unrs-resolver: true",
      "  core-js-pure: false",
      "  spawn-sync: false",
      "",
    ].join("\n"),
  );
};

const execArgs = (pm: PM, bin: string, args: string[]): [string, string[]] => {
  switch (pm) {
    case "pnpm":
      return ["pnpm", ["exec", bin, ...args]];
    case "yarn":
      return ["yarn", [bin, ...args]];
    case "bun":
      return ["bunx", [bin, ...args]];
    default:
      return ["npx", ["--no-install", bin, ...args]];
  }
};

/* ------------------------------------------------------------------ */

async function main(dirArg: string | undefined, opts: Options) {
  console.log(pc.bold(`\ncreate-aces-app ${pc.dim(`v${VERSION}`)}`));

  const interactive = !opts.yes && process.stdin.isTTY;
  const dir =
    dirArg ||
    (interactive
      ? await input({ message: "Project folder", default: "aces-site" })
      : undefined);
  if (!dir) throw new UserError("Missing project folder: create-aces-app <dir>");

  const target = resolve(dir);
  if (existsSync(target) && readdirSync(target).length > 0) {
    throw new UserError(`${relative(process.cwd(), target) || target} is not empty.`);
  }

  const templates = listTemplates();
  if (!templates.length) throw new UserError(`No templates found in ${TEMPLATES_DIR}`);
  if (opts.template && TEMPLATE_ALIASES[opts.template]) {
    log.warn(`Template "${opts.template}" is now "${TEMPLATE_ALIASES[opts.template]}"; use --template ${TEMPLATE_ALIASES[opts.template]}.`);
    opts.template = TEMPLATE_ALIASES[opts.template];
  }
  const template =
    opts.template ||
    (!interactive
      ? DEFAULT_TEMPLATE
      : await select({
          message: "Which template?",
          default: DEFAULT_TEMPLATE,
          choices: templates.map((t) => ({ value: t.name, name: t.title, description: t.description })),
        }));
  if (!templates.some((t) => t.name === template)) {
    throw new UserError(`Unknown template "${template}". Available: ${templates.map((t) => t.name).join(", ")}`);
  }

  const pm = opts.pm ?? detectPM();
  // None: no components to pick, no skin, no demo content.
  const ask = { components: true, skin: true, demoContent: true, ...TEMPLATE_META[template]?.options };

  // Components: --components a,b | all, otherwise ask (all selected by default).
  const components = await readTemplateComponents(join(TEMPLATES_DIR, template));
  // Core components (Image, Rich Text Section) are always installed.
  const available = components.filter((c) => !c.core);
  let selected = available.map((c) => c.id);
  if (!ask.components) {
    if (opts.components && opts.components !== "all" && opts.components !== "none") {
      throw new UserError(`The ${template} template has no components to choose (add them later with \`aces component add\`).`);
    }
  } else if (opts.components && opts.components !== "all") {
    const wanted = opts.components.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    const unknown = wanted.filter(
      (w) => !available.some((c) => c.id.toLowerCase() === w || c.title.toLowerCase() === w),
    );
    if (unknown.length) {
      throw new UserError(
        `Unknown component(s): ${unknown.join(", ")}. Available: ${available.map((c) => c.title).join(", ")}`,
      );
    }
    selected = available
      .filter((c) => wanted.includes(c.id.toLowerCase()) || wanted.includes(c.title.toLowerCase()))
      .map((c) => c.id);
  } else if (!opts.components && interactive && available.length) {
    selected = await checkbox({
      message: "Which page components? (Image and Rich Text are always included)",
      choices: available.map((c) => ({
        value: c.id,
        name: c.title,
        description: c.description,
        checked: true,
      })),
      pageSize: Math.min(available.length, 12),
    });
  }
  const withDeps = withRequirements(components, selected);
  const added = withDeps.filter((id) => !selected.includes(id));

  // App ID: the Apps entry (navigation, logo, footer) this site reads.
  const APP_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const appId =
    opts.appId ??
    (interactive
      ? await input({
          message: "App ID (identifies this site's Apps entry in Contentful)",
          default: toPackageName(target),
          validate: (v) => APP_ID.test(v) || "Lowercase letters, numbers and dashes",
        })
      : toPackageName(target));
  if (!APP_ID.test(appId)) throw new UserError(`Invalid app ID "${appId}" (lowercase letters, numbers and dashes).`);

  // Styling: --skin base|none, otherwise ask (default Unstyled). None has no UI to style.
  if (!ask.skin && opts.skin && opts.skin !== "none") {
    log.warn(`The ${template} template has no skin option; run \`aces skin add base\` in the project later.`);
  }
  const skin = !ask.skin
    ? "none"
    : opts.skin ??
    (interactive
      ? await select({
          message: "Styling?",
          default: "none",
          choices: [
            {
              value: "none",
              name: "Unstyled",
              description: "Same components and layout, no look: neutral tokens, system fonts. Bring your own design.",
            },
            {
              value: "base",
              name: "Base skin",
              description: "A styled starter site (ACES look). Restyle it through tokens and src/styles/skin/.",
            },
          ],
        })
      : "none");
  if (skin !== "base" && skin !== "none") throw new UserError(`Unknown --skin "${skin}" (base or none).`);

  // Demo content: --demo-content / --no-demo-content, otherwise ask (default yes).
  const demoContent = !ask.demoContent
    ? false
    : opts.demoContent ??
    (interactive && !opts.skipSetup && opts.install
      ? await confirm({ message: "Include demo content (sample pages and navigation)?", default: true })
      : undefined);

  // Contentful Optimization: --optimization, otherwise ask (default no).
  const optimization =
    opts.optimization ??
    (interactive && opts.install
      ? await confirm({ message: "Add Contentful Optimization (personalization)?", default: false })
      : false);
  let optimizationComponents = opts.optimizationComponents;
  if (optimization && interactive) {
    console.log(
      pc.dim(
        "  Install the Contentful Personalization app (Marketplace) on the space you are installing into.\n" +
          "  Optimization uses that space and environment; no extra keys are needed.",
      ),
    );
    // Only what `aces optimization add` can optimize: page body and nested components.
    const optimizable = components.filter((c) => (withDeps.includes(c.id) || c.core) && (c.nested || c.inPageBody));
    if (!optimizationComponents && !optimizable.length) optimizationComponents = "none";
    if (!optimizationComponents) {
      optimizationComponents =
        (
          await checkbox({
            message: "Which components should be optimized?",
            choices: optimizable.map((c) => ({ value: c.id, name: c.nested ? `${c.title} (inside other components)` : c.title })),
          })
        ).join(",") || "none";
    }
  }

  log.step(`Creating ${pc.cyan(relative(process.cwd(), target) || ".")} from ${template}`);
  copyTemplate(template, target);
  const removed = ask.components ? await pruneComponents(target, components, withDeps) : [];
  await setAppId(target, appId);
  if (ask.skin) {
    await applySkin(target, skin);
    log.ok(skin === "base" ? "Styling: Base skin" : "Styling: Unstyled (`aces skin add base` adds the Base skin later)");
  }
  if (added.length) {
    log.ok(`Added required: ${added.map((id) => available.find((c) => c.id === id)?.title).join(", ")}`);
  }
  if (removed.length) log.ok(`Left out: ${removed.map((c) => c.title).join(", ")}`);
  const local = opts.local ? packLocal(resolve(opts.local), target) : undefined;
  if (local) writeFileSync(join(target, ".gitignore"), `${readFileSync(join(target, ".gitignore"), "utf8")}\n# create-aces-app --local\n.aces-local/\n`);
  rewritePackageJson(target, pm, local);
  if (pm === "pnpm") writePnpmWorkspace(target, local);
  rewriteDocsForPackageManager(target, pm);
  log.ok("Project files");

  if (opts.git && run("git", ["init", "-q"], target, { quiet: true })) {
    log.ok("Initialised git repository");
  }

  if (!opts.install) {
    log.warn(`Skipped install. Run \`${pm} install\`, then \`${pm} run aces:setup\`.`);
    return;
  }

  log.step(`Installing dependencies with ${pm}`);
  // npm prints deprecation notices for transitive dependencies of Contentful's
  // own packages (nothing a project can act on). Show errors only, then run
  // our own audit so real vulnerabilities still surface.
  const installArgs = pm === "npm" ? ["install", "--no-fund", "--no-audit", "--loglevel=error"] : ["install"];
  if (!run(pm, installArgs, target)) throw new UserError(`${pm} install failed`);
  log.ok("Dependencies installed");
  {
    // Regenerate the component registry from the (pruned) aces.config.ts.
    const [cmd, args] = execArgs(pm, "aces", ["sync"]);
    if (!run(cmd, args, target, { quiet: true })) log.warn(`\`aces sync\` failed; run \`${pm} run aces:sync\` in the project.`);
  }
  if (pm === "npm") {
    if (run("npm", ["audit", "--audit-level=moderate"], target, { quiet: true })) {
      log.ok("npm audit: no vulnerabilities");
    } else {
      log.warn("npm audit reported vulnerabilities. Run `npm audit` in the project for details.");
    }
  }

  let setupOk = true;
  if (opts.skipSetup) {
    log.warn(`Skipped Contentful setup. Run \`${pm} run aces:setup\` when ready.`);
  } else {
    log.step("Contentful setup (aces setup)");
    const pass: string[] = [];
    const flag = (name: string, value?: string) => value && pass.push(`--${name}`, value);
    flag("space", opts.space);
    flag("environment", opts.environment);
    flag("delivery-token", opts.deliveryToken);
    flag("preview-token", opts.previewToken);
    flag("management-token", opts.managementToken);
    flag("site-url", opts.siteUrl);
    flag("app-id", appId);
    if (demoContent !== undefined) pass.push(demoContent ? "--demo-content" : "--no-demo-content");
    if (!interactive) pass.push("--yes");
    const [cmd, args] = execArgs(pm, "aces", ["setup", ...pass]);
    if (!run(cmd, args, target)) {
      setupOk = false;
      process.exitCode = 1;
    }
  }

  if (optimization) {
    log.step("Contentful Optimization (aces optimization add)");
    const args = ["optimization", "add", "--yes", "--components", optimizationComponents || "none"];
    if (opts.skipSetup || !setupOk) args.push("--no-model");
    const [cmd, cmdArgs] = execArgs(pm, "aces", args);
    if (!run(cmd, cmdArgs, target)) {
      log.warn(`Optimization didn't finish. Run \`${pm} exec aces optimization add\` in the project.`);
      process.exitCode = 1;
    }
  }

  if (opts.git) {
    run("git", ["add", "-A"], target, { quiet: true });
    run("git", ["commit", "-q", "-m", "Initial commit from create-aces-app"], target, { quiet: true });
  }

  const cd = relative(process.cwd(), target);
  if (setupOk) {
    console.log(`\n${pc.green(pc.bold("Done."))} Next:\n`);
    if (cd) console.log(`  cd ${cd}`);
    console.log(`  ${pm} run dev`);
  } else {
    console.log(`\n${pc.yellow(pc.bold("Project created, but Contentful setup did not finish."))} Fix the error above, then:\n`);
    if (cd) console.log(`  cd ${cd}`);
    console.log(`  ${pm} run aces:setup`);
  }
  console.log(pc.dim(`\n  ${pm} run aces:doctor      check Contentful config`));
  console.log(pc.dim(`  ${pm} exec aces --help   all framework commands\n`));
}

const program = new Command()
  .name("create-aces-app")
  .description("Create an ACES (Contentful + Next.js) project")
  .version(VERSION)
  .argument("[dir]", "project folder")
  .option("-t, --template <name>", "template: brand-site or none (default: ask / brand-site)")
  .option("--pm <manager>", "package manager: pnpm, npm, yarn, bun (default: the one running this)")
  .option("--no-install", "skip installing dependencies (and setup)")
  .option("--no-git", "skip git init")
  .option("--skip-setup", "skip `aces setup` (Contentful)")
  .option("-y, --yes", "never prompt (CI / harness)")
  .option("--components <list>", 'components to include, comma-separated titles or ids, or "all" (default: ask / all)')
  .option("--demo-content", "import demo content (default)")
  .option("--no-demo-content", "import only a minimal starter (Apps entry + empty Home page)")
  .option("--optimization", "add Contentful Optimization (default: ask)")
  .option("--no-optimization", "don't add Contentful Optimization")
  .option("--optimization-components <list>", "components to optimize (keys or titles, \"all\" or \"none\")")
  .option("--skin <name>", "styling: none (Unstyled) or base (ACES Base skin) (default: ask / none)")
  .option("--app-id <id>", "App ID for the Apps entry (default: ask / the folder name)")
  .option("--local <path>", "install @aces-core packages packed from a local ACES repo (testing)")
  .option("--space <id>", "Contentful space ID (or CONTENTFUL_SPACE_ID; passed to aces setup)")
  .option("--environment <id>", "Contentful environment")
  .option("--delivery-token <token>", "Content Delivery API token (or CONTENTFUL_DELIVERY_TOKEN)")
  .option("--preview-token <token>", "Content Preview API token (or CONTENTFUL_PREVIEW_TOKEN)")
  .option("--management-token <token>", "Content Management API token (or CONTENTFUL_MANAGEMENT_TOKEN, which keeps it out of ps/history)")
  .option("--site-url <url>", "deployed site URL for Live Preview (default: localhost)")
  .action(main);

program.parseAsync().catch((error: unknown) => {
  if (error instanceof UserError) log.error(error.message);
  else if ((error as { name?: string }).name === "ExitPromptError") log.error("Cancelled");
  else console.error(error);
  process.exit(1);
});
