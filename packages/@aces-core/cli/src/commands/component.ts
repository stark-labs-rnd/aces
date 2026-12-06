import { relative } from "node:path";

import { editConfig, section } from "../lib/config-edit.js";
import { ensureComponentContentType } from "../lib/contentful.js";
import { CliError, log } from "../lib/log.js";
import { loadProject } from "../lib/project.js";
import { componentNames, scaffoldComponent } from "../lib/scaffold.js";
import { runSync, syncContentful } from "./sync.js";
import { confirm, input } from "@inquirer/prompts";
import { addExperiencesFields, isOptimizationInstalled } from "../lib/optimization.js";
import { applyOptimizationCode } from "./optimization.js";
import { requireCma } from "../lib/project.js";
import { ensureModules } from "../lib/modules.js";

export interface ComponentAddOptions {
  model: boolean;
  /** Page bodies to add it to (default: "default" when it exists). */
  body?: string[];
  title?: string;
  description?: string;
  /** Bootstrap with Optimization (default: ask when Optimization is installed). */
  optimization?: boolean;
}

export async function componentAddCommand(name: string, opts: ComponentAddOptions) {
  let project = await loadProject();
  const n = componentNames(name);
  const bodies = opts.body ?? (project.config.pageBodies.default ? ["default"] : []);
  const unknown = bodies.filter((b) => !project.config.pageBodies[b]);
  if (unknown.length) {
    throw new CliError(`Unknown page body: ${unknown.join(", ")}. Defined: ${Object.keys(project.config.pageBodies).join(", ") || "none"}.`);
  }

  let optimization = false;
  if (isOptimizationInstalled(project)) {
    optimization =
      opts.optimization ??
      (process.stdin.isTTY ? await confirm({ message: `Add Optimization to ${n.display}?`, default: false }) : false);
  } else if (opts.optimization) {
    throw new CliError("Optimization isn't installed. Run `aces optimization add` first (or drop --optimization).");
  }

  // Every content type carries a one-line description for editors.
  const description =
    opts.description ??
    (process.stdin.isTTY
      ? await input({ message: `One-line description of ${n.display} (shown to editors):`, default: `${n.display} component.` })
      : `${n.display} component.`);

  // A None project gets the cf layer (and the UI layer it builds on) first.
  if ((await ensureModules(project, ["cf"], { model: opts.model })).length) project = await loadProject();

  log.step(`Scaffolding ${n.display} (src/libs/cf/lib/${n.dir})`);
  for (const f of scaffoldComponent(project, n)) log.ok(relative(project.root, f));

  await editConfig(project.root, (config) => {
    section(config, "components")[n.pascal] = {
      title: opts.title ?? n.display,
      description,
      contentType: n.contentType,
      dir: n.dir,
      ...(optimization ? { optimization: true } : {}),
    };
    for (const b of bodies) config.pageBodies[b].components.push(n.pascal);
  });
  log.ok(`aces.config.ts: components.${n.pascal}${bodies.length ? `, added to ${bodies.map((b) => `pageBodies.${b}`).join(", ")}` : ""}`);

  project = await loadProject();
  if (optimization) applyOptimizationCode(project, [n.pascal], true);
  await runSync(project, { quiet: true });

  if (!opts.model) {
    log.info(`Skipped Contentful. Create content type "${n.contentType}", then run \`aces sync --contentful\`.`);
    return;
  }
  const creds = requireCma(project.env);
  log.step(`Contentful model in ${creds.spaceId}/${creds.environmentId}`);
  await ensureComponentContentType(creds, { id: n.contentType, name: n.display, description });
  await syncContentful(project);
  if (optimization) await addExperiencesFields(project, creds, [n.pascal]);
  log.info("Run `aces models export` to save the model to contentful/models.json.");
}
