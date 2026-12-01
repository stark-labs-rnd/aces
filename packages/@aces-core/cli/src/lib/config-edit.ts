import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadFile, writeFile } from "magicast";
import { getDefaultExportOptions } from "magicast/helpers";

import { CliError } from "./log.js";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Edit aces.config.ts in place (AST, not text), keeping everything the
 * edit doesn't touch, including comments and process.env expressions.
 */
export const editConfig = async (root: string, edit: (config: any) => void) => {
  const file = join(root, "aces.config.ts");
  const mod = await loadFile(file);
  const config = getDefaultExportOptions(mod);
  if (!config || typeof config !== "object") {
    throw new CliError("aces.config.ts must `export default defineAcesConfig({ ... })`.");
  }
  edit(config);
  await writeFile(mod, file, { quote: "double", trailingComma: true, tabWidth: 2 });
  const src = readFileSync(file, "utf8");
  if (!src.endsWith("\n")) writeFileSync(file, `${src}\n`);
};

/** Ensure `config[key]` is an object and return it. */
export const section = (config: any, key: string) => {
  config[key] ??= {};
  return config[key];
};
