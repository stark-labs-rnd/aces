import { existsSync } from "node:fs";
import { relative } from "node:path";

import { exportFile, importFile } from "../lib/contentful.js";
import { CliError, log } from "../lib/log.js";
import { loadProject, requireCma } from "../lib/project.js";

type Mode = "models" | "content";

export async function importCommand(mode: Mode) {
  const project = await loadProject();
  const creds = requireCma(project.env);
  const file = mode === "models" ? project.paths.models : project.paths.content;
  if (!existsSync(file)) throw new CliError(`${relative(project.root, file)} not found.`);
  log.step(`Importing ${mode} into ${creds.spaceId}/${creds.environmentId}`);
  await importFile(creds, file, mode, mode === "content" && existsSync(project.paths.assets) ? project.paths.assets : undefined, project.config.site.appId);
  log.ok(`Imported ${relative(project.root, file)}`);
}

export async function exportCommand(mode: Mode) {
  const project = await loadProject();
  const creds = requireCma(project.env);
  const file = mode === "models" ? project.paths.models : project.paths.content;
  log.step(`Exporting ${mode} from ${creds.spaceId}/${creds.environmentId}`);
  await exportFile(creds, file, mode, mode === "content" ? project.paths.assets : undefined);
  log.ok(`Wrote ${relative(project.root, file)}`);
}
