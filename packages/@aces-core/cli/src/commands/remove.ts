import { existsSync, readdirSync, readFileSync, rmSync, rmdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { confirm } from "@inquirer/prompts";
import { removeContentTypes } from "@aces-core/core/model";

import { editConfig } from "../lib/config-edit.js";
import { cmaClient } from "../lib/contentful.js";
import { CliError, log } from "../lib/log.js";
import { loadProject, requireCma, type Project } from "../lib/project.js";
import { componentNames } from "../lib/scaffold.js";
import { routeFile } from "../lib/sync.js";
import { runSync, syncContentful } from "./sync.js";

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface RemoveOptions {
  yes?: boolean;
  force?: boolean;
  /** Keep the content type in contentful/*.json (default: remove it there). */
  keepModel?: boolean;
  /** Push page body / link / preview changes to Contentful. */
  contentful?: boolean;
  /** Also delete the content type(s) in the space (only when they have no entries). */
  deleteContentType?: boolean;
  /** With deleteContentType: delete the type's entries first (asks unless --yes). */
  deleteEntries?: boolean;
}

const ask = async (opts: RemoveOptions, message: string) => {
  if (opts.yes) return;
  if (!process.stdin.isTTY) throw new CliError("Pass --yes to remove without a prompt.");
  if (!(await confirm({ message, default: false }))) throw new CliError("Cancelled.");
};

/** All files under dir (recursive). */
const walk = (dir: string): string[] =>
  !existsSync(dir)
    ? []
    : readdirSync(dir).flatMap((name) => {
        const p = join(dir, name);
        return statSync(p).isDirectory() ? (name === "node_modules" ? [] : walk(p)) : [p];
      });

/** Files outside `exclude` that mention any of the needles. */
const usages = (project: Project, needles: string[], exclude: string[]) =>
  walk(join(project.root, "src"))
    .filter((f) => /\.(tsx?|mjs|css)$/.test(f))
    .filter((f) => !exclude.some((e) => f === e || f.startsWith(`${e}/`)))
    .filter((f) => {
      const src = readFileSync(f, "utf8");
      return needles.some((n) => src.includes(n));
    })
    .map((f) => relative(project.root, f));

/** Drop content types (and their entries/links) from contentful/*.json. */
const pruneModelFiles = (project: Project, contentTypes: string[]) => {
  const files = [project.paths.models, project.paths.content, project.paths.starter].filter(existsSync);
  for (const file of files) {
    const data = JSON.parse(readFileSync(file, "utf8"));
    const isModels = file === project.paths.models;
    removeContentTypes(
      isModels ? { models: data } : { models: { contentTypes: [], editorInterfaces: [] }, content: data },
      contentTypes,
    );
    writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  }
  if (files.length) log.ok(`Removed ${contentTypes.join(", ")} from contentful/*.json`);
};

/** Remove `id` from every linkContentType rule of the other content types in the space. */
const stripFromValidations = async (client: ReturnType<typeof cmaClient>, params: { spaceId: string; environmentId: string }, id: string) => {
  const types = await client.contentType.getMany({ ...params, query: { limit: 1000 } });
  for (const ct of types.items) {
    if (ct.sys.id === id) continue;
    let changed = false;
    const walk = (node: any) => {
      if (Array.isArray(node)) node.forEach(walk);
      else if (node && typeof node === "object") {
        if (Array.isArray(node.linkContentType) && node.linkContentType.includes(id)) {
          node.linkContentType = node.linkContentType.filter((x: string) => x !== id);
          changed = true;
        }
        Object.values(node).forEach(walk);
      }
    };
    walk(ct.fields);
    if (!changed) continue;
    // A rule left with no types would allow nothing: drop it.
    const prune = (node: any): any =>
      Array.isArray(node)
        ? node.filter((v) => !(v && Array.isArray(v.linkContentType) && v.linkContentType.length === 0)).map(prune)
        : node && typeof node === "object"
          ? Object.fromEntries(Object.entries(node).map(([k, v]) => [k, prune(v)]))
          : node;
    ct.fields = prune(ct.fields);
    const updated = await client.contentType.update({ ...params, contentTypeId: ct.sys.id }, ct);
    await client.contentType.publish({ ...params, contentTypeId: ct.sys.id }, updated);
    log.ok(`${ct.sys.id}: no longer links to "${id}"`);
  }
};

/** Unpublish (if needed) and delete every entry of a content type. */
const deleteAllEntries = async (client: ReturnType<typeof cmaClient>, params: { spaceId: string; environmentId: string }, id: string) => {
  let deleted = 0;
  for (;;) {
    const page = await client.entry.getMany({ ...params, query: { content_type: id, limit: 100 } });
    if (!page.items.length) return deleted;
    for (const entry of page.items) {
      const entryParams = { ...params, entryId: entry.sys.id };
      if (entry.sys.publishedVersion) await client.entry.unpublish(entryParams);
      await client.entry.delete(entryParams);
      deleted++;
    }
  }
};

/**
 * Delete content types in the space. Types with entries are kept unless
 * deleteEntries is set (then their entries are deleted first, after a
 * confirmation that names the count).
 */
const deleteContentTypes = async (project: Project, ids: string[], opts: RemoveOptions) => {
  const creds = requireCma(project.env);
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId };
  for (const id of ids) {
    let ct;
    try {
      ct = await client.contentType.get({ ...params, contentTypeId: id });
    } catch {
      log.info(`Content type "${id}" is not in the space`);
      continue;
    }
    const entries = await client.entry.getMany({ ...params, query: { content_type: id, limit: 1 } });
    if (entries.total) {
      const count = `${entries.total} entr${entries.total === 1 ? "y" : "ies"}`;
      if (!opts.deleteEntries) {
        log.warn(`Kept content type "${id}": it has ${count}. To delete it and its entries: aces models delete ${id} --delete-entries`);
        continue;
      }
      await ask(
        opts,
        `Permanently delete ${count} of "${id}" from ${creds.spaceId}/${creds.environmentId}? This can't be undone, and other entries that link to them will show missing links.`,
      );
      log.ok(`Deleted ${await deleteAllEntries(client, params, id)} ${id} entries`);
    }
    await stripFromValidations(client, params, id);
    if (ct.sys.publishedVersion) await client.contentType.unpublish({ ...params, contentTypeId: id });
    await client.contentType.delete({ ...params, contentTypeId: id });
    log.ok(`Deleted content type "${id}" from ${creds.spaceId}/${creds.environmentId}`);
  }
};

const finish = async (project: Project, opts: RemoveOptions, contentTypes: string[]) => {
  if (opts.deleteEntries) opts.deleteContentType = true;
  if (!opts.keepModel) pruneModelFiles(project, contentTypes);
  const fresh = await loadProject();
  await runSync(fresh, { quiet: true });
  // Drop the types from page body / link rules first, then delete them.
  if (opts.contentful || opts.deleteContentType) await syncContentful(fresh);
  if (opts.deleteContentType) await deleteContentTypes(fresh, contentTypes, opts);
  else if (!opts.contentful) {
    log.info("Contentful unchanged. `aces sync --contentful` updates page body rules, Specialty Pages, link targets and previews there.");
  }
};

// ---------------------------------------------------------------------------

export async function componentRemoveCommand(input: string, opts: RemoveOptions) {
  const project = await loadProject();
  const { components } = project.config;
  const lower = input.toLowerCase();
  const key =
    Object.keys(components).find(
      (k) => k.toLowerCase() === lower || components[k]!.title.toLowerCase() === lower,
    ) ?? (components[componentNames(input).pascal] ? componentNames(input).pascal : undefined);
  if (!key) throw new CliError(`No component "${input}". Defined: ${Object.keys(components).join(", ")}`);
  const c = components[key]!;
  const stem = c.name ?? key;
  const dir = join(project.paths.cfLib, "lib", c.dir);

  const problems: string[] = [];
  if (c.core) problems.push(`${key} is a core component`);
  const dependents = Object.entries(components)
    .filter(([k, other]) => k !== key && other.requires.includes(key))
    .map(([k]) => k);
  if (dependents.length) problems.push(`required by ${dependents.join(", ")}`);
  const used = usages(project, [`lib/${c.dir}"`, `lib/${c.dir}/`, `Cf${stem}`], [
    dir,
    project.paths.cfIndex,
    project.paths.registry.server,
    project.paths.registry.client,
  ]);
  if (used.length) problems.push(`still used in ${used.join(", ")}`);
  if (problems.length && !opts.force) {
    throw new CliError(`Not removing ${key}: ${problems.join("; ")}. Fix those first, or pass --force.`);
  }
  if (problems.length) log.warn(`--force: ${problems.join("; ")}`);

  const bodies = Object.entries(project.config.pageBodies)
    .filter(([, b]) => b.components.includes(key))
    .map(([k]) => k);
  const contentTypes = [c.contentType, ...c.owns];
  await ask(
    opts,
    `Remove ${key}: delete src/libs/cf/lib/${c.dir}, drop it from aces.config.ts${bodies.length ? ` (and pageBodies ${bodies.join(", ")})` : ""}${opts.keepModel ? "" : ` and ${contentTypes.join(", ")} from contentful/*.json`}?`,
  );

  rmSync(dir, { recursive: true, force: true });
  log.ok(`Deleted src/libs/cf/lib/${c.dir}`);
  if (existsSync(project.paths.cfIndex)) {
    const barrel = readFileSync(project.paths.cfIndex, "utf8")
      .split("\n")
      .filter((l) => !l.includes(`"./lib/${c.dir}"`) && !l.includes(`"./lib/${c.dir}/`))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n");
    writeFileSync(project.paths.cfIndex, `${barrel.trimEnd()}\n`);
    log.ok("Removed its exports from src/libs/cf/index.ts");
  }
  await editConfig(project.root, (config: any) => {
    delete config.components[key];
    for (const b of Object.values<any>(config.pageBodies ?? {})) {
      const list = b.components as string[];
      for (let i = list.length - 1; i >= 0; i--) if (list[i] === key) list.splice(i, 1);
    }
  });
  log.ok(`aces.config.ts: removed components.${key}${bodies.length ? ` and its page body entries` : ""}`);
  await finish(project, opts, contentTypes);
}

export async function pageBodyRemoveCommand(key: string, opts: RemoveOptions) {
  const project = await loadProject();
  if (!project.config.pageBodies[key]) {
    throw new CliError(`No page body "${key}". Defined: ${Object.keys(project.config.pageBodies).join(", ")}`);
  }
  const users = Object.entries(project.config.pageTypes)
    .filter(([, pt]) => pt.body === key)
    .map(([k]) => k);
  if (users.length) {
    throw new CliError(`pageBodies.${key} is used by pageTypes ${users.join(", ")}. Point them at another body (or remove them) first.`);
  }
  await ask(opts, `Remove pageBodies.${key} from aces.config.ts?`);
  await editConfig(project.root, (config: any) => {
    delete config.pageBodies[key];
  });
  log.ok(`aces.config.ts: removed pageBodies.${key}`);
  await runSync(await loadProject(), { quiet: true });
}

const BUILT_IN = new Set(["page", "article"]);

/** Delete a route's page.tsx folder files and empty parents (up to src/app/[lang]). */
const removeRoute = (project: Project, route: string, whole: boolean) => {
  const file = routeFile(project, route);
  const dir = dirname(file);
  if (!existsSync(dir)) return;
  if (whole) rmSync(dir, { recursive: true, force: true });
  else for (const f of ["page.tsx", "services.ts", "preview.tsx"]) rmSync(join(dir, f), { force: true });
  log.ok(`Deleted src/app/[lang]${route}${whole ? "" : " (page, services)"}`);
  const stop = join(project.root, "src/app/[lang]");
  for (let d = whole ? dirname(dir) : dir; d.startsWith(stop) && d !== stop; d = dirname(d)) {
    if (readdirSync(d).length) break;
    rmdirSync(d);
  }
};

export async function pageRemoveCommand(key: string, opts: RemoveOptions) {
  const project = await loadProject();
  const pt = project.config.pageTypes[key];
  if (!pt) throw new CliError(`No page type "${key}". Defined: ${Object.keys(project.config.pageTypes).join(", ")}`);
  if (BUILT_IN.has(key) && !opts.force) {
    throw new CliError(
      key === "article"
        ? "Article is built in (listing, search, related articles use it). Set features.articles to false instead, or pass --force."
        : "Page is built in (home and every /[...slug] page). Not removable.",
    );
  }
  if (key === "page") throw new CliError("Page is built in (home and every /[...slug] page). Not removable.");

  await ask(
    opts,
    `Remove pageTypes.${key}: delete src/app/[lang]${pt.route}${pt.listing ? ` and ${pt.listing}` : ""}${pt.specialtyPage ? `, the Specialty Page "${pt.specialtyPage}"` : ""}${opts.keepModel ? "" : `, and ${pt.contentType} from contentful/*.json`}?`,
  );
  if (pt.specialtyPage && (opts.contentful || opts.deleteContentType)) {
    const creds = requireCma(project.env);
    const used = await cmaClient(creds).entry.getMany({
      spaceId: creds.spaceId,
      environmentId: creds.environmentId,
      query: { content_type: "page", "fields.specialtyPage": pt.specialtyPage, limit: 1 },
    });
    if (used.total) {
      log.warn(`A Page entry still has Specialty Page "${pt.specialtyPage}". It will fail validation on its next publish; change or archive it in Contentful.`);
    }
  }
  removeRoute(project, pt.route, true);
  if (pt.listing) removeRoute(project, pt.listing, false);
  await editConfig(project.root, (config: any) => {
    delete config.pageTypes[key];
  });
  log.ok(`aces.config.ts: removed pageTypes.${key}`);
  await finish(project, opts, [pt.contentType]);
}

/** aces models delete <ids...>: delete content types in the space (and from contentful/*.json). */
export async function modelsDeleteCommand(ids: string[], opts: RemoveOptions) {
  const project = await loadProject();
  const used = ids.filter(
    (id) =>
      Object.values(project.config.components).some((c) => c.contentType === id || c.owns.includes(id)) ||
      Object.values(project.config.pageTypes).some((pt) => pt.contentType === id),
  );
  if (used.length && !opts.force) {
    throw new CliError(`${used.join(", ")} still in aces.config.ts. Use \`aces component remove\` / \`aces page remove\` (with --delete-content-type), or pass --force.`);
  }
  const creds = requireCma(project.env);
  await ask(opts, `Delete content type(s) ${ids.join(", ")} from ${creds.spaceId}/${creds.environmentId}${opts.keepModel ? "" : " and contentful/*.json"}?`);
  if (!opts.keepModel) pruneModelFiles(project, ids);
  const fresh = await loadProject();
  await runSync(fresh, { quiet: true });
  await deleteContentTypes(fresh, ids, opts);
}
