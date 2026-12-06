import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { confirm } from "@inquirer/prompts";

import { addSkin, addStructure, ejectSkinFile, removeSkin, skinPaths, skinState, structureState } from "@aces-core/core/skin";

import { editConfig, section } from "../lib/config-edit.js";
import { CliError, log } from "../lib/log.js";
import { loadProject } from "../lib/project.js";
import { ensureModules } from "../lib/modules.js";

/** Skins shipped with the CLI (copied from the brand-site template at build time). */
const TEMPLATES = join(dirname(fileURLToPath(import.meta.url)), "../../templates/skin");

const tokenFiles = (variant: "base" | "unstyled") => {
  const dir = join(TEMPLATES, variant);
  return {
    css: readFileSync(join(dir, "tokens.css"), "utf8"),
    fonts: readFileSync(join(dir, "fonts.ts"), "utf8"),
  };
};

const setConfigSkin = async (root: string, skin: "base" | "none") => {
  await editConfig(root, (config) => {
    section(config, "ui").skin = skin;
  });
  log.ok(`aces.config.ts: ui.skin = "${skin}"`);
};

export interface SkinAddOptions {
  tokens?: boolean;
  overwrite?: boolean;
}

/** The structure layer every project has (1.3+); `add base` and `add structure` make sure it's there. */
const ensureStructure = (root: string, overwrite?: boolean) => {
  const source = join(TEMPLATES, "structure");
  if (!existsSync(source)) throw new CliError(`Structure files missing from @aces-core/cli (${source}).`);
  const before = structureState(root);
  const written = addStructure(root, source, { overwrite });
  if (written.length) log.ok(`src/styles/structure/: ${written.length} file(s) added`);
  if (!before.imported) log.ok("src/app/styles.css imports the structure (layer aces-structure)");
  return written;
};

/**
 * `aces skin add base`: copy the Base skin (the ACES look) into src/styles/skin/ and import it.
 * `aces skin add structure`: add the structure layer (how components work) to a project from before 1.3.
 */
export async function skinAddCommand(name: string, opts: SkinAddOptions) {
  if (name !== "base" && name !== "structure") throw new CliError(`Unknown skin "${name}". Available: base, structure`);
  const project = await loadProject();
  if (name === "structure") {
    const written = ensureStructure(project.root, opts.overwrite);
    if (!written.length && structureState(project.root).imported)
      log.ok("src/styles/structure/ already has every file (use --overwrite to replace them)");
    return;
  }
  // A None project has no UI layer to style yet: add it (it brings the structure).
  await ensureModules(project, ["ui"]);
  ensureStructure(project.root);
  const source = join(TEMPLATES, "base", "skin");
  if (!existsSync(source)) throw new CliError(`Skin files missing from @aces-core/cli (${source}).`);
  const written = addSkin(project.root, source, {
    overwrite: opts.overwrite,
    tokens: opts.tokens ? tokenFiles("base") : undefined,
  });
  log.ok(
    written.length
      ? `src/styles/skin/: ${written.length} file(s) added`
      : "src/styles/skin/ already has every file (use --overwrite to replace them)",
  );
  log.ok("src/app/styles.css imports the skin");
  if (opts.tokens) log.ok("Base tokens written to src/styles/tokens.css and fonts to src/libs/theme/lib/fonts.ts");
  else log.info("Tokens unchanged. `aces skin add base --tokens` also applies the ACES Base colors and fonts.");
  await setConfigSkin(project.root, "base");
}

export interface SkinRemoveOptions {
  tokens?: boolean;
  yes?: boolean;
}

/** `aces skin remove`: go Unstyled (delete src/styles/skin/ and its import; the structure stays). */
export async function skinRemoveCommand(opts: SkinRemoveOptions) {
  const project = await loadProject();
  const p = skinPaths(project.root);
  const state = skinState(project.root);
  if (state.files) {
    const files = readdirSync(p.dir);
    if (!opts.yes) {
      const ok = await confirm({
        message: `Delete src/styles/skin/ (${files.length} files)? Edits you made there are lost; eject files you want to keep first (\`aces skin eject <name>\`).`,
        default: false,
      });
      if (!ok) throw new CliError("Cancelled");
    }
  }
  removeSkin(project.root, { tokens: opts.tokens ? tokenFiles("unstyled") : undefined });
  log.ok("Removed src/styles/skin/ and its import (src/styles/structure/ and src/styles/custom/ are kept)");
  if (opts.tokens) log.ok("Unstyled tokens written to src/styles/tokens.css and fonts to src/libs/theme/lib/fonts.ts");
  await setConfigSkin(project.root, "none");
}

/** `aces skin eject <name>`: move one skin file to src/styles/custom/ (project-owned). */
export async function skinEjectCommand(name: string) {
  const project = await loadProject();
  try {
    const to = ejectSkinFile(project.root, name);
    log.ok(`Moved to ${to.slice(project.root.length + 1)}; it's yours now (skin add/remove leave it alone)`);
  } catch (error) {
    const available = existsSync(skinPaths(project.root).dir)
      ? readdirSync(skinPaths(project.root).dir).filter((f) => f !== "index.css").map((f) => f.replace(/\.css$/, ""))
      : [];
    throw new CliError(`${(error as Error).message}${available.length ? `. Skin files: ${available.join(", ")}` : ""}`);
  }
}
