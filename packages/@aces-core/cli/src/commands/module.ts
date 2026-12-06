import { log } from "../lib/log.js";
import { ensureModules, isModuleInstalled, moduleManifest } from "../lib/modules.js";
import { loadProject } from "../lib/project.js";
import { runSync } from "./sync.js";

/** `aces module list`: the code modules and whether this project has them. */
export async function moduleListCommand() {
  const project = await loadProject();
  for (const [name, m] of Object.entries(moduleManifest())) {
    const installed = isModuleInstalled(project, m);
    console.log(`${installed ? "✓" : "·"} ${name.padEnd(11)} ${m.title}: ${m.description}${m.requires.length ? ` (needs ${m.requires.join(", ")})` : ""}`);
  }
}

export interface ModuleAddOptions {
  model: boolean;
}

/** `aces module add <names...>`: add code modules (and what they need) to this project. */
export async function moduleAddCommand(names: string[], opts: ModuleAddOptions) {
  let project = await loadProject();
  const added = await ensureModules(project, names, { model: opts.model, verbose: true });
  if (!added.length) return;
  project = await loadProject();
  await runSync(project, { quiet: true });
  log.ok(`Added: ${added.join(", ")}`);
}
