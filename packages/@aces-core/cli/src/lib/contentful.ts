import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { LAYER_ICONS } from "@aces-core/core/config";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { createRequire } from "node:module";
import { createClient } from "contentful-management";

import { CliError, log } from "./log.js";
import type { CfCredentials } from "./project.js";

// contentful-import/export are loaded through their CommonJS builds: the ESM
// build of contentful-import does `import PQueue from "p-queue"` against the
// CommonJS p-queue@6 and crashes ("PQueue is not a constructor").
// TODO: switch back to `import` once contentful-import ships its ESM-only
// major (it warns about this on require; silenced below as user noise).
const require = createRequire(import.meta.url);
type Run = (opts: Record<string, unknown>) => Promise<unknown>;
const quietRequire = (id: string): Run => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    return require(id) as Run;
  } finally {
    console.warn = warn;
  }
};
const contentfulImport = quietRequire("contentful-import");
const contentfulExport = quietRequire("contentful-export");

/** contentful-import/export already print each error; replace their stack dump with one line. */
const withReadableErrors = async (label: string, fn: () => Promise<unknown>) => {
  try {
    await fn();
  } catch (error) {
    if ((error as { name?: string }).name === "ContentfulMultiError") {
      throw new CliError(`${label} finished with errors (listed above; details in the contentful-*-error-log file).`);
    }
    throw error;
  }
};

/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Pre-flight check of a content model export: link validations must point at
 * content types in the file, and editor-interface controls / layout entries
 * must point at existing fields. Contentful rejects these mid-import.
 */
export const checkModelFile = (contentFile: string): string[] => {
  const m = JSON.parse(readFileSync(contentFile, "utf8"));
  const types = new Map<string, Set<string>>(
    (m.contentTypes ?? []).map((ct: any) => [ct.sys.id, new Set(ct.fields.map((f: any) => f.id))]),
  );
  const problems: string[] = [];
  const walk = (node: any, where: string) => {
    if (Array.isArray(node)) node.forEach((n) => walk(n, where));
    else if (node && typeof node === "object") {
      for (const id of node.linkContentType ?? []) {
        if (!types.has(id)) problems.push(`${where} links to missing content type "${id}"`);
      }
      Object.values(node).forEach((v) => walk(v, where));
    }
  };
  for (const ct of m.contentTypes ?? []) for (const f of ct.fields) walk(f, `${ct.sys.id}.${f.id}`);
  const layoutIds = (items: any[]): string[] =>
    items.flatMap((i) => (i.fieldId ? [i.fieldId] : layoutIds(i.items ?? [])));
  for (const ei of m.editorInterfaces ?? []) {
    const id = ei.sys?.contentType?.sys?.id;
    const fields = types.get(id);
    if (!fields) {
      problems.push(`editor interface for missing content type "${id}"`);
      continue;
    }
    for (const c of ei.controls ?? []) {
      if (!fields.has(c.fieldId)) problems.push(`${id}: control for missing field "${c.fieldId}"`);
    }
    for (const fid of layoutIds(ei.editorLayout ?? [])) {
      if (!fields.has(fid)) problems.push(`${id}: editor layout lists missing field "${fid}"`);
    }
  }
  return problems;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/** An editor layout group or field (Contentful editorLayout). */
interface EditorLayoutItem {
  groupId?: string;
  name?: string;
  fieldId?: string;
  items?: EditorLayoutItem[];
}

const layoutFieldIds = (items: EditorLayoutItem[]): string[] =>
  items.flatMap((i) => (i.fieldId ? [i.fieldId] : layoutFieldIds(i.items ?? [])));

/**
 * Write a temp copy of the import file when it needs adjusting:
 * - contentful-import can create tags but not update them, so drop tags that
 *   already exist (imports stay re-runnable).
 * - models mode: mark every content type published (see below).
 * - content mode: set the Apps entry's appId to the project's.
 */
export const prepareImportFile = async (
  creds: CfCredentials,
  contentFile: string,
  mode: "models" | "content",
  appId?: string,
) => {
  const data = JSON.parse(readFileSync(contentFile, "utf8")) as {
    tags?: { sys: { id: string } }[];
    contentTypes?: { sys: { id: string; publishedVersion?: number }; fields: { id: string }[] }[];
    editorInterfaces?: {
      sys: { contentType: { sys: { id: string } } };
      controls?: { fieldId: string }[];
      editorLayout?: EditorLayoutItem[];
    }[];
    locales?: {
      sys?: { id?: string };
      code?: string;
      name?: string;
      fallbackCode?: string | null;
      optional?: boolean;
    }[];
    entries?: { sys: { contentType: { sys: { id: string } } }; fields: Record<string, Record<string, unknown>> }[];
  };
  let changed = false;

  // The Apps entry (navigation, logo, footer) is looked up by aces.config.ts
  // site.appId, so seed it with this project's app ID.
  if (mode === "content" && appId) {
    for (const e of data.entries ?? []) {
      if (e.sys.contentType.sys.id !== "apps" || !e.fields.appId) continue;
      for (const locale of Object.keys(e.fields.appId)) {
        if (e.fields.appId[locale] !== appId) {
          e.fields.appId[locale] = appId;
          changed = true;
        }
      }
    }
  }

  // contentful-import only publishes what the file marks as published. A
  // content type left in draft cannot hold entries, so always publish them.
  if (mode === "models") {
    for (const ct of data.contentTypes ?? []) {
      if (!ct.sys.publishedVersion) {
        ct.sys.publishedVersion = 1;
        changed = true;
      }
    }
  }

  // Never delete fields through an import. A field the space has but the file
  // doesn't (e.g. nt_experiences added by `add-optimization`, or a field an
  // editor added) would make contentful-import try to delete it, which
  // Contentful refuses ("omit a field before deleting it"). Keep those fields
  // and their editor settings (e.g. the Personalization app appearance).
  if (mode === "models" && data.contentTypes?.length) {
    const client = cmaClient(creds);
    const params = { spaceId: creds.spaceId, environmentId: creds.environmentId };
    const existing = await client.contentType.getMany({ ...params, query: { limit: 1000 } });
    const byId = new Map(existing.items.map((ct) => [ct.sys.id, ct]));
    const kept: string[] = [];
    for (const ct of data.contentTypes) {
      const current = byId.get(ct.sys.id);
      if (!current) continue;
      const ids = new Set(ct.fields.map((field) => field.id));
      const extra = current.fields.filter((field) => !ids.has(field.id));
      if (!extra.length) continue;
      ct.fields.push(...(extra as unknown as { id: string }[]));
      kept.push(...extra.map((field) => `${ct.sys.id}.${field.id}`));
      const ei = data.editorInterfaces?.find((e) => e.sys.contentType.sys.id === ct.sys.id);
      if (ei) {
        try {
          const live = await client.editorInterface.get({ ...params, contentTypeId: ct.sys.id });
          const extraIds = new Set(extra.map((field) => field.id));
          ei.controls = [...(ei.controls ?? []), ...(live.controls ?? []).filter((c) => extraIds.has(c.fieldId))];
        } catch {
          // No editor interface yet: defaults apply.
        }
      }
    }
    if (kept.length) {
      log.info(`Keeping ${kept.length} field(s) the space has but ${basename(contentFile)} doesn't: ${kept.join(", ")}. Run \`aces models export\` to save them.`);
      changed = true;
    }
  }

  // Locales: contentful-import needs full locale objects (with sys) and
  // crashes on hand-written ones. Create missing locales through the CMA
  // instead and leave them out of the import.
  if (mode === "models" && data.locales?.length) {
    const client = cmaClient(creds);
    const params = { spaceId: creds.spaceId, environmentId: creds.environmentId };
    if (data.locales.some((l) => !l.code?.trim())) {
      throw new CliError(
        `${basename(contentFile)}: every entry in "locales" needs a "code" (e.g. { "code": "es-ES", "name": "Spanish (Spain)" }); nothing was imported.`,
      );
    }
    const existing = new Set(
      (await client.locale.getMany({ ...params, query: { limit: 1000 } })).items.map((l) => l.code),
    );
    for (const l of data.locales) {
      if (existing.has(l.code!)) continue;
      await client.locale.create(params, {
        code: l.code!,
        name: l.name ?? l.code!,
        fallbackCode: l.fallbackCode ?? undefined,
        optional: l.optional ?? false,
      } as never);
      log.ok(`Created locale ${l.code}`);
    }
    data.locales = undefined;
    changed = true;
  }

  // editorLayout must list every field: a field added to models.json (or kept
  // above) but not placed in the layout fails the import. Append those to the
  // layout's first group.
  if (mode === "models") {
    for (const ei of data.editorInterfaces ?? []) {
      if (!ei.editorLayout?.length) continue;
      const ct = data.contentTypes?.find((c) => c.sys.id === ei.sys.contentType.sys.id);
      if (!ct) continue;
      const placed = new Set(layoutFieldIds(ei.editorLayout));
      const missing = ct.fields.map((field) => field.id).filter((id) => !placed.has(id));
      if (!missing.length) continue;
      const group = ei.editorLayout[0];
      group.items = [...(group.items ?? []), ...missing.map((fieldId) => ({ fieldId }))];
      log.info(`${ct.sys.id}: added ${missing.join(", ")} to the editor layout (group "${group.name ?? group.groupId}")`);
      changed = true;
    }
  }

  if (data.tags?.length) {
    const existing = await cmaClient(creds).tag.getMany({
      spaceId: creds.spaceId,
      environmentId: creds.environmentId,
      query: { limit: 1000 },
    });
    const ids = new Set(existing.items.map((t) => t.sys.id));
    const remaining = data.tags.filter((t) => !ids.has(t.sys.id));
    if (remaining.length !== data.tags.length) {
      log.info(`Skipping ${data.tags.length - remaining.length} tag(s) that already exist`);
      data.tags = remaining;
      changed = true;
    }
  }

  if (!changed) return contentFile;
  const tmp = join(mkdtempSync(join(tmpdir(), "aces-import-")), basename(contentFile));
  writeFileSync(tmp, JSON.stringify(data));
  return tmp;
};

export const cmaClient = (creds: CfCredentials) =>
  createClient({ accessToken: creds.managementToken }, { type: "plain" });

type AssetFile = { url?: string; upload?: string; uploadFrom?: unknown };

/**
 * Upload the bundled asset files ourselves, from memory, and point each asset
 * at its upload. contentful-import's own upload sends a file stream, and when
 * Contentful rate-limits the request (429) the SDK retries with the already
 * consumed stream: an empty body, "Content-Length must be greater than 0".
 * Bytes in memory are re-sent intact. Files missing locally keep their URL, which
 * Contentful fetches itself.
 */
const uploadLocalAssets = async (creds: CfCredentials, importFile: string, assetsDirectory: string) => {
  const data = JSON.parse(readFileSync(importFile, "utf8")) as {
    assets?: { fields?: { file?: Record<string, AssetFile> } }[];
  };
  const client = cmaClient(creds);
  const files = (data.assets ?? []).flatMap((a) => Object.values(a.fields?.file ?? {}));
  let uploaded = 0;
  for (const file of files) {
    const url = file.url ?? file.upload;
    if (!url || file.uploadFrom) continue;
    const path = join(assetsDirectory, url.replace(/^(https?:)?\/\//, ""));
    if (!existsSync(path)) continue;
    const bytes = readFileSync(path);
    const upload = await client.upload.create(
      { spaceId: creds.spaceId, environmentId: creds.environmentId },
      { file: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer },
    );
    // Keep `url`: the import validates it, and uses uploadFrom when both are set.
    delete file.upload;
    file.uploadFrom = { sys: { type: "Link", linkType: "Upload", id: upload.sys.id } };
    uploaded++;
  }
  writeFileSync(importFile, JSON.stringify(data));
  if (uploaded) log.info(`Uploaded ${uploaded} asset file${uploaded === 1 ? "" : "s"}`);
};

export const importFile = async (
  creds: CfCredentials,
  contentFile: string,
  mode: "models" | "content",
  assetsDirectory?: string,
  /** content mode: app ID written into the Apps entry. */
  appId?: string,
) => {
  if (mode === "models") {
    const problems = checkModelFile(contentFile);
    if (problems.length) {
      throw new CliError(
        `${basename(contentFile)} is inconsistent; nothing was imported:\n  - ${problems.slice(0, 20).join("\n  - ")}`,
      );
    }
  }
  const file = await prepareImportFile(creds, contentFile, mode, appId);
  if (mode === "content" && assetsDirectory) await uploadLocalAssets(creds, file, assetsDirectory);
  await withReadableErrors(`${mode} import`, () => contentfulImport({
    spaceId: creds.spaceId,
    environmentId: creds.environmentId,
    managementToken: creds.managementToken,
    contentFile: file,
    ...(mode === "models"
      ? { contentModelOnly: true }
      : // Bundled asset files are already uploaded (uploadLocalAssets), so
        // Contentful doesn't fetch the source URLs (some CDNs block it).
        { skipContentModel: true }),
  }));
};

export const exportFile = async (
  creds: CfCredentials,
  contentFile: string,
  mode: "models" | "content",
  assetsDirectory?: string,
) => {
  const base = {
    spaceId: creds.spaceId,
    environmentId: creds.environmentId,
    managementToken: creds.managementToken,
    skipRoles: true,
    skipWebhooks: true,
  };

  if (mode === "models") {
    mkdirSync(dirname(contentFile), { recursive: true });
    await contentfulExport({
      ...base,
      exportDir: dirname(contentFile),
      contentFile: basename(contentFile),
      skipContent: true,
    });
    // Same formatting as `aces sync` writes, so `aces sync --check` passes
    // right after an export (contentful-export breaks empty arrays over lines).
    writeFileSync(contentFile, `${JSON.stringify(JSON.parse(readFileSync(contentFile, "utf8")), null, 2)}\n`);
    return;
  }

  // Assets download to <assetsDirectory>/<cdn host>/..., which is the layout
  // `importFile` (uploadAssets) reads back.
  const assets = assetsDirectory ?? join(dirname(contentFile), "assets");
  mkdirSync(assets, { recursive: true });
  await contentfulExport({
    ...base,
    exportDir: assets,
    contentFile: relative(assets, contentFile),
    skipContentModel: true,
    skipEditorInterfaces: true,
    downloadAssets: true,
  });

  // Tags travel with the content model (models.json). Re-importing them with
  // content fails ("updateDestinationWithSourceData: unsupported type Tag").
  const data = JSON.parse(readFileSync(contentFile, "utf8"));
  delete data.tags;
  writeFileSync(contentFile, `${JSON.stringify(data, null, 2)}\n`);
};

/* ---------- Live Preview environments (REST; not in the plain client) ---------- */

export interface PreviewConfiguration {
  contentType: string;
  url: string;
  enabled: boolean;
  example: boolean;
}

const PREVIEW_ENV_NAME = "ACES Live Preview";

export const upsertPreviewEnvironment = async (
  creds: CfCredentials,
  configurations: PreviewConfiguration[],
) => {
  const base = `https://api.contentful.com/spaces/${creds.spaceId}/preview_environments`;
  const headers = {
    Authorization: `Bearer ${creds.managementToken}`,
    "Content-Type": "application/vnd.contentful.management.v1+json",
  };

  const listRes = await fetch(base, { headers });
  if (!listRes.ok) {
    throw new CliError(`Could not list preview environments (${listRes.status}): ${await listRes.text()}`);
  }
  type RawConfiguration = Partial<PreviewConfiguration> & {
    content_type?: string;
    entityId?: string;
    entity_id?: string;
  };
  const list = (await listRes.json()) as {
    items: { sys: { id: string; version: number }; name: string; configurations: RawConfiguration[] }[];
  };
  const existing = list.items.find((e) => e.name === PREVIEW_ENV_NAME);

  // Keep configurations for content types we don't manage. Send them in the
  // request shape: the API returns contentType together with
  // entityType/entityId, then rejects that combination on write.
  // (Preview environments are space-wide, so don't prune by one
  // environment's content types.)
  const merged = new Map<string, PreviewConfiguration>();
  for (const raw of existing?.configurations ?? []) {
    const contentType = raw.contentType ?? raw.content_type ?? raw.entityId ?? raw.entity_id;
    if (!contentType || !raw.url) continue;
    merged.set(contentType, {
      contentType,
      url: raw.url,
      enabled: raw.enabled ?? true,
      example: raw.example ?? false,
    });
  }
  configurations.forEach((c) => merged.set(c.contentType, c));

  const body = JSON.stringify({
    name: PREVIEW_ENV_NAME,
    description: "Live Preview URLs managed by `aces previews`",
    configurations: [...merged.values()],
  });

  const res = existing
    ? await fetch(`${base}/${existing.sys.id}`, {
        method: "PUT",
        headers: { ...headers, "X-Contentful-Version": String(existing.sys.version) },
        body,
      })
    : await fetch(base, { method: "POST", headers, body });

  if (!res.ok) {
    throw new CliError(`Could not save preview environment (${res.status}): ${await res.text()}`);
  }
  return existing ? "updated" : "created";
};

/* ---------- Content types for new components ---------- */

export const ensureComponentContentType = async (
  creds: CfCredentials,
  { id, name, description }: { id: string; name: string; description: string },
) => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId };

  try {
    await client.contentType.get({ ...params, contentTypeId: id });
    log.info(`Content type "${id}" already exists`);
    return;
  } catch {
    // Not found: create it below.
  }

  const created = await client.contentType.createWithId(
    { ...params, contentTypeId: id },
    {
      name: `${LAYER_ICONS.component} ${name}`,
      description,
      displayField: "internalTitle",
      fields: [
        {
          id: "internalTitle",
          name: "Internal Title",
          type: "Symbol",
          required: true,
          localized: false,
          validations: [{ unique: true }],
        },
      ],
    },
  );
  await client.contentType.publish({ ...params, contentTypeId: id }, created);
  log.ok(`Created and published content type "${id}"`);
};

/**
 * Set the content types allowed in an entry link field (a single link or a
 * list, e.g. a page type's body). Returns false when nothing changed.
 */
export const setBodyAllowedTypes = async (
  creds: CfCredentials,
  { contentType, field, allowed }: { contentType: string; field: string; allowed: string[] },
): Promise<boolean> => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId, contentTypeId: contentType };
  let ct;
  try {
    ct = await client.contentType.get(params);
  } catch {
    throw new CliError(`Content type "${contentType}" not found in the space (run \`aces models import\` or create it).`);
  }
  const target = ct.fields.find((f) => f.id === field);
  // A list of links keeps its rule on items; a single link on the field.
  const holder = target?.type === "Array" ? target.items : target?.type === "Link" ? target : undefined;
  if (!holder) throw new CliError(`${contentType}.${field} is not an entry link field.`);

  const validations = holder.validations ?? [];
  const rule = validations.find((v) => Array.isArray(v.linkContentType));
  const current: string[] = rule?.linkContentType ?? [];
  if (current.length === allowed.length && current.every((c, i) => c === allowed[i])) return false;

  holder.validations = [...validations.filter((v) => v !== rule), { linkContentType: allowed }];
  const updated = await client.contentType.update(params, ct);
  await client.contentType.publish(params, updated);
  return true;
};

/**
 * Internal Link targets: the page field links to `allowed` (filtered to the
 * content types in the space). None of them yet (no page types): the field
 * is switched off and not required, because an empty link rule isn't valid.
 * Returns false when nothing changed.
 */
export const setInternalLinkTargets = async (
  creds: CfCredentials,
  { contentType, field, allowed }: { contentType: string; field: string; allowed: string[] },
): Promise<boolean> => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId, contentTypeId: contentType };
  let ct;
  try {
    ct = await client.contentType.get(params);
  } catch {
    throw new CliError(`Content type "${contentType}" not found in the space.`);
  }
  const target = ct.fields.find((f) => f.id === field);
  if (!target || target.type !== "Link") throw new CliError(`${contentType}.${field} is not an entry link field.`);
  const existing = new Set(
    (await client.contentType.getMany({ spaceId: creds.spaceId, environmentId: creds.environmentId, query: { limit: 1000 } })).items.map(
      (c) => c.sys.id,
    ),
  );
  const wanted = allowed.filter((id) => existing.has(id));
  const validations = target.validations ?? [];
  const rule = validations.find((v) => Array.isArray(v.linkContentType));
  const current: string[] = rule?.linkContentType ?? [];

  if (!wanted.length) {
    if (target.disabled && !target.required && !rule) return false;
    target.disabled = true;
    target.required = false;
    target.validations = validations.filter((v) => v !== rule);
  } else {
    const same = current.length === wanted.length && current.every((c, i) => c === wanted[i]);
    if (same && !target.disabled) return false;
    if (target.disabled) {
      target.disabled = false;
      target.required = true;
    }
    target.validations = [...validations.filter((v) => v !== rule), { linkContentType: wanted }];
  }
  const updated = await client.contentType.update(params, ct);
  await client.contentType.publish(params, updated);
  return true;
};

/** Set the allowed values (`in` validation) of a Symbol field. Returns false when unchanged. */
export const setAllowedValues = async (
  creds: CfCredentials,
  { contentType, field, values }: { contentType: string; field: string; values: string[] },
): Promise<boolean> => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId, contentTypeId: contentType };
  const ct = await client.contentType.get(params);
  const target = ct.fields.find((f) => f.id === field);
  if (!target) throw new CliError(`${contentType}.${field} not found in the space.`);
  const validations = target.validations ?? [];
  const rule = validations.find((v) => Array.isArray(v.in));
  const current = (rule?.in ?? []) as string[];
  if (current.length === values.length && current.every((v, i) => v === values[i])) return false;
  target.validations = [...validations.filter((v) => v !== rule), { in: values }];
  const updated = await client.contentType.update(params, ct);
  await client.contentType.publish(params, updated);
  return true;
};

type CmaField = Parameters<ReturnType<typeof cmaClient>["contentType"]["createWithId"]>[1]["fields"][number];

/** Create a routable page type content type (title, slug, SEO, body). */
export const ensurePageTypeContentType = async (
  creds: CfCredentials,
  { id, name, description, bodyField, richText, allowed }: {
    id: string;
    name: string;
    description: string;
    bodyField: string;
    richText: boolean;
    allowed: string[];
  },
): Promise<boolean> => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId };
  try {
    await client.contentType.get({ ...params, contentTypeId: id });
    log.info(`Content type "${id}" already exists`);
    return false;
  } catch {
    // Not found: create it below.
  }

  const body: CmaField = richText
    ? { id: bodyField, name: "Body", type: "RichText", localized: true, required: false, validations: [] }
    : {
        id: bodyField,
        name: "Page Body",
        type: "Array",
        localized: false,
        required: false,
        validations: [],
        items: { type: "Link", linkType: "Entry", validations: [{ linkContentType: allowed }] },
      };
  const fields: CmaField[] = [
    { id: "title", name: "Title", type: "Symbol", localized: true, required: true, validations: [] },
    {
      id: "slug",
      name: "Slug",
      type: "Symbol",
      localized: false,
      required: true,
      validations: [
        { unique: true },
        { regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$", flags: "" }, message: "Lowercase letters, numbers and dashes" },
      ],
    },
    body,
    {
      id: "seo",
      name: "SEO",
      type: "Link",
      linkType: "Entry",
      localized: false,
      required: false,
      validations: [{ linkContentType: ["metadata"] }],
    },
  ];

  const created = await client.contentType.createWithId(
    { ...params, contentTypeId: id },
    { name: `${LAYER_ICONS.page} ${name}`, description, displayField: "title", fields },
  );
  await client.contentType.publish({ ...params, contentTypeId: id }, created);

  // Slug field gets the slug editor (generated from the title).
  try {
    const ei = await client.editorInterface.get({ ...params, contentTypeId: id });
    ei.controls = (ei.controls ?? []).map((c) =>
      c.fieldId === "slug" ? { ...c, widgetId: "slugEditor", widgetNamespace: "builtin" } : c,
    );
    await client.editorInterface.update({ ...params, contentTypeId: id }, ei);
  } catch {
    // Cosmetic; ignore.
  }
  log.ok(`Created and published content type "${id}"`);
  return true;
};
