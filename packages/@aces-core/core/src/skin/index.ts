/**
 * Skin operations on an ACES project (Node only: used by create-aces-app and
 * the `aces skin` CLI command).
 *
 * A project's look has three parts:
 * - tokens   src/styles/tokens.css + src/libs/theme/lib/fonts.ts (always present;
 *            Base and Unstyled differ only in their values)
 * - base     src/styles/base.css (always present: surfaces, reset, type scale)
 * - skin     src/styles/skin/ (the Base skin), imported by src/app/styles.css
 *            through one line marked `aces:skin`. Optional.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

export type SkinName = "base" | "none";

export const SKIN_MARKER = "/* aces:skin */";
export const SKIN_IMPORT = `@import "../styles/skin/index.css" layer(aces-skin); ${SKIN_MARKER}`;

export const skinPaths = (root: string) => ({
  entry: join(root, "src/app/styles.css"),
  dir: join(root, "src/styles/skin"),
  index: join(root, "src/styles/skin/index.css"),
  custom: join(root, "src/styles/custom"),
  tokens: join(root, "src/styles/tokens.css"),
  fonts: join(root, "src/libs/theme/lib/fonts.ts"),
});

/** Template files holding the Unstyled tokens/fonts next to the Base ones. */
export const unstyledSources = (root: string) => ({
  tokens: join(root, "src/styles/tokens.unstyled.css"),
  fonts: join(root, "src/libs/theme/lib/fonts.unstyled.ts"),
});

export interface SkinState {
  /** src/styles/skin/index.css exists */
  files: boolean;
  /** src/app/styles.css imports it */
  imported: boolean;
}

export const skinState = (root: string): SkinState => {
  const p = skinPaths(root);
  return {
    files: existsSync(p.index),
    imported: existsSync(p.entry) && readFileSync(p.entry, "utf8").includes(SKIN_MARKER),
  };
};

/** Problems between `ui.skin` in aces.config.ts and the files on disk. */
export const skinProblems = (root: string, configured: SkinName): string[] => {
  const s = skinState(root);
  const out: string[] = [];
  if (configured === "base") {
    if (!s.files) out.push("ui.skin is \"base\" but src/styles/skin/ is missing (run `aces skin add base`)");
    if (!s.imported) out.push(`ui.skin is "base" but src/app/styles.css doesn't import the skin (the line marked ${SKIN_MARKER})`);
  } else {
    if (s.files || s.imported) out.push("ui.skin is \"none\" but the Base skin is still present (run `aces skin remove`)");
  }
  return out;
};

const removeImport = (entry: string) => {
  if (!existsSync(entry)) return;
  const lines = readFileSync(entry, "utf8").split("\n");
  writeFileSync(entry, lines.filter((l) => !l.includes(SKIN_MARKER)).join("\n"));
};

const addImport = (entry: string) => {
  const css = readFileSync(entry, "utf8");
  if (css.includes(SKIN_MARKER)) return;
  const lines = css.split("\n");
  // After the always-on imports (tokens, base, prose-base) and before any
  // ejected custom/ files, so those keep winning on source order.
  let at = -1;
  lines.forEach((l, i) => {
    if (/@import "\.\.\/styles\/(tokens|base|prose-base)\.css"/.test(l)) at = i;
  });
  if (at >= 0) lines.splice(at + 1, 0, SKIN_IMPORT);
  else lines.push(SKIN_IMPORT);
  writeFileSync(entry, lines.join("\n"));
};

/**
 * Unstyled: delete src/styles/skin/ and its import. With `tokens`, also
 * swap tokens.css / fonts.ts for the Unstyled values.
 */
export const removeSkin = (
  root: string,
  opts: { tokens?: { css: string; fonts: string } } = {},
) => {
  const p = skinPaths(root);
  rmSync(p.dir, { recursive: true, force: true });
  removeImport(p.entry);
  if (opts.tokens) {
    writeFileSync(p.tokens, opts.tokens.css);
    writeFileSync(p.fonts, opts.tokens.fonts);
  }
};

/**
 * Base skin: copy `sourceDir` (a skin folder with index.css) into
 * src/styles/skin/ and import it. Files the project already has are kept
 * unless `overwrite`. With `tokens`, also write the Base token values.
 */
export const addSkin = (
  root: string,
  sourceDir: string,
  opts: { overwrite?: boolean; tokens?: { css: string; fonts: string } } = {},
): string[] => {
  const p = skinPaths(root);
  if (!existsSync(join(sourceDir, "index.css"))) throw new Error(`No skin at ${sourceDir}`);
  mkdirSync(p.dir, { recursive: true });
  const written: string[] = [];
  for (const file of readdirSync(sourceDir)) {
    // Ejected files (src/styles/custom/) belong to the project: don't bring
    // the skin's copy back, and keep it out of the skin index.
    if (existsSync(join(p.custom, file))) {
      if (file !== "index.css") continue;
    }
    const to = join(p.dir, file);
    if (existsSync(to) && !opts.overwrite) continue;
    cpSync(join(sourceDir, file), to);
    written.push(file);
  }
  const ejected = existsSync(p.custom) ? readdirSync(p.custom) : [];
  if (ejected.length && existsSync(p.index)) {
    const idx = readFileSync(p.index, "utf8").split("\n");
    writeFileSync(p.index, idx.filter((l) => !ejected.some((f) => l.includes(`"./${f}"`))).join("\n"));
  }
  addImport(p.entry);
  if (opts.tokens) {
    writeFileSync(p.tokens, opts.tokens.css);
    writeFileSync(p.fonts, opts.tokens.fonts);
  }
  return written;
};

/**
 * Eject one skin file (e.g. "hero"): move src/styles/skin/hero.css to
 * src/styles/custom/hero.css, which the project owns. `aces skin remove`
 * and `aces skin add --overwrite` never touch custom/. It is still imported
 * into the aces-skin layer, so Tailwind classes keep winning.
 */
export const ejectSkinFile = (root: string, name: string): string => {
  const p = skinPaths(root);
  const file = `${name.replace(/\.css$/, "")}.css`;
  const from = join(p.dir, file);
  if (!existsSync(from)) throw new Error(`No skin file src/styles/skin/${file}`);
  const to = join(p.custom, file);
  mkdirSync(dirname(to), { recursive: true });
  renameSync(from, to);
  // Drop it from the skin index, import it from styles.css instead.
  if (existsSync(p.index)) {
    const idx = readFileSync(p.index, "utf8").split("\n").filter((l) => !l.includes(`"./${file}"`));
    writeFileSync(p.index, idx.join("\n"));
  }
  const entry = readFileSync(p.entry, "utf8");
  const line = `@import "../styles/custom/${file}" layer(aces-skin);`;
  if (!entry.includes(line)) writeFileSync(p.entry, `${entry.replace(/\n*$/, "\n")}${line}\n`);
  return to;
};

/** Delete the template's Unstyled sources (tokens.unstyled.css, fonts.unstyled.ts). */
export const removeUnstyledSources = (root: string) => {
  const u = unstyledSources(root);
  rmSync(u.tokens, { force: true });
  rmSync(u.fonts, { force: true });
};
