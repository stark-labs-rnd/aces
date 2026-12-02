import { checkbox } from "@inquirer/prompts";

import { editConfig, section } from "../lib/config-edit.js";
import { CliError, log } from "../lib/log.js";
import { loadProject } from "../lib/project.js";
import { componentNames } from "../lib/scaffold.js";
import { runSync } from "./sync.js";

export interface PageBodyAddOptions {
  /** Comma-separated component keys or titles, or "all". */
  components?: string;
  title?: string;
  yes?: boolean;
}

export async function pageBodyAddCommand(name: string, opts: PageBodyAddOptions) {
  const project = await loadProject();
  const key = componentNames(name).camel;
  if (project.config.pageBodies[key]) throw new CliError(`pageBodies.${key} already exists.`);

  const all = Object.entries(project.config.components);
  let selected: string[];
  if (opts.components) {
    const wanted = opts.components.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (wanted.includes("all")) selected = all.map(([k]) => k);
    else {
      selected = all.filter(([k, c]) => wanted.includes(k.toLowerCase()) || wanted.includes(c.title.toLowerCase())).map(([k]) => k);
      const missing = wanted.filter((w) => !all.some(([k, c]) => k.toLowerCase() === w || c.title.toLowerCase() === w));
      if (missing.length) throw new CliError(`Unknown component(s): ${missing.join(", ")}`);
    }
  } else if (opts.yes || !process.stdin.isTTY) {
    throw new CliError("Pass --components <list|all>.");
  } else {
    selected = await checkbox({
      message: `Components allowed in ${name}`,
      choices: all.map(([k, c]) => ({ value: k, name: c.title, description: c.description })),
      required: true,
    });
  }

  await editConfig(project.root, (config) => {
    section(config, "pageBodies")[key] = { title: opts.title ?? componentNames(name).display, components: selected };
  });
  log.ok(`aces.config.ts: pageBodies.${key} (${selected.length} components)`);
  log.info(`Use it with \`aces page add <name> --body ${key}\`, or set a page type's body to "${key}".`);
  await runSync(await loadProject(), { quiet: true });
}
