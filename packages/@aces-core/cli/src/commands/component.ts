import { relative } from "node:path";

import { allowOnPage, ensureComponentContentType } from "../lib/contentful.js";
import { log } from "../lib/log.js";
import { loadProject, requireCma } from "../lib/project.js";
import { componentNames, scaffoldComponent } from "../lib/scaffold.js";

export async function componentAddCommand(
  name: string,
  opts: { slot: "pageBody" | "pageHero"; model: boolean },
) {
  const project = await loadProject();
  const n = componentNames(name);

  log.step(`Scaffolding ${n.display} (${n.dir})`);
  for (const f of scaffoldComponent(project, n, opts.slot)) log.ok(relative(project.root, f));
  log.ok("Registered in src/libs/cf/registry and src/libs/cf/index.ts");

  if (!opts.model) {
    log.info(`Skipped Contentful. Create content type "${n.contentType}" yourself, or rerun without --no-model.`);
    return;
  }

  const creds = requireCma(project.env);
  log.step(`Contentful model in ${creds.spaceId}/${creds.environmentId}`);
  await ensureComponentContentType(creds, {
    id: n.contentType,
    name: n.display,
    kind: opts.slot === "pageHero" ? "Hero" : "Block",
  });
  await allowOnPage(creds, n.contentType, opts.slot);
  log.info("Run `aces previews` to add its Live Preview URL.");
}
