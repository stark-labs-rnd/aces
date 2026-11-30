import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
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

/**
 * contentful-import can create tags but not update them, so re-running an
 * import against a space that already has a tag fails. Drop tags that exist
 * (writing a temp copy of the file) so imports can be re-run safely.
 */
const withoutExistingTags = async (creds: CfCredentials, contentFile: string) => {
  const data = JSON.parse(readFileSync(contentFile, "utf8")) as { tags?: { sys: { id: string } }[] };
  if (!data.tags?.length) return contentFile;

  const existing = await cmaClient(creds).tag.getMany({
    spaceId: creds.spaceId,
    environmentId: creds.environmentId,
    query: { limit: 1000 },
  });
  const ids = new Set(existing.items.map((t) => t.sys.id));
  const remaining = data.tags.filter((t) => !ids.has(t.sys.id));
  if (remaining.length === data.tags.length) return contentFile;

  log.info(`Skipping ${data.tags.length - remaining.length} tag(s) that already exist`);
  const tmp = join(mkdtempSync(join(tmpdir(), "aces-import-")), basename(contentFile));
  writeFileSync(tmp, JSON.stringify({ ...data, tags: remaining }));
  return tmp;
};

export const cmaClient = (creds: CfCredentials) =>
  createClient({ accessToken: creds.managementToken }, { type: "plain" });

export const importFile = async (
  creds: CfCredentials,
  contentFile: string,
  mode: "models" | "content",
  assetsDirectory?: string,
) => {
  const file = await withoutExistingTags(creds, contentFile);
  await withReadableErrors(`${mode} import`, () => contentfulImport({
    spaceId: creds.spaceId,
    environmentId: creds.environmentId,
    managementToken: creds.managementToken,
    contentFile: file,
    ...(mode === "models"
      ? { contentModelOnly: true }
      : {
          skipContentModel: true,
          // Upload bundled asset files instead of having Contentful fetch the
          // source URLs (some CDNs block Contentful's fetcher).
          ...(assetsDirectory ? { uploadAssets: true, assetsDirectory } : {}),
        }),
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
  const list = (await listRes.json()) as {
    items: { sys: { id: string; version: number }; name: string; configurations: PreviewConfiguration[] }[];
  };
  const existing = list.items.find((e) => e.name === PREVIEW_ENV_NAME);

  // Keep configurations for content types we don't manage.
  const merged = new Map<string, PreviewConfiguration>();
  existing?.configurations.forEach((c) => merged.set(c.contentType, c));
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
  { id, name, kind }: { id: string; name: string; kind: "Block" | "Hero" },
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
      name: `${kind === "Hero" ? "💠" : "🔷"} ${name}`,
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

/** Allow `contentTypeId` in Page.pageBody (or Page.pageHero). */
export const allowOnPage = async (
  creds: CfCredentials,
  contentTypeId: string,
  field: "pageBody" | "pageHero",
) => {
  const client = cmaClient(creds);
  const params = { spaceId: creds.spaceId, environmentId: creds.environmentId, contentTypeId: "page" };
  const page = await client.contentType.get(params);
  const target = page.fields.find((f) => f.id === field);
  if (!target) throw new CliError(`Page model has no "${field}" field.`);

  const validations = (field === "pageBody" ? target.items?.validations : target.validations) ?? [];
  const rule = validations.find((v) => Array.isArray(v.linkContentType));
  const allowed: string[] = rule?.linkContentType ?? [];
  if (allowed.includes(contentTypeId)) {
    log.info(`"${contentTypeId}" is already allowed in Page.${field}`);
    return;
  }
  const next = [...validations.filter((v) => v !== rule), { linkContentType: [...allowed, contentTypeId] }];
  if (field === "pageBody" && target.items) target.items.validations = next;
  else target.validations = next;

  const updated = await client.contentType.update(params, page);
  await client.contentType.publish(params, updated);
  log.ok(`Allowed "${contentTypeId}" in Page.${field}`);
};
