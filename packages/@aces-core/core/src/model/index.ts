/**
 * Operations on Contentful export files (contentful/models.json and
 * contentful/content.json): remove or rename content types and keep every
 * reference consistent (field validations, rich-text node rules, editor
 * interfaces, entries, links between entries and embedded rich-text nodes).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any;

export interface ExportFiles {
  models: Json;
  content?: Json;
}

const LOCALE_VALUES = (fields: Json) => Object.values(fields ?? {}) as Record<string, Json>[];

/** Visit every object in a JSON tree (depth-first). */
const walk = (node: Json, fn: (obj: Json) => void) => {
  if (Array.isArray(node)) node.forEach((n) => walk(n, fn));
  else if (node && typeof node === "object") {
    fn(node);
    Object.values(node).forEach((v) => walk(v, fn));
  }
};

/** Rewrite every `linkContentType` list in the models (fields, items, rich-text nodes). */
const mapLinkContentTypes = (models: Json, fn: (ids: string[]) => string[]) => {
  for (const ct of models.contentTypes ?? []) {
    walk(ct.fields, (obj) => {
      if (Array.isArray(obj.linkContentType)) obj.linkContentType = fn(obj.linkContentType);
    });
  }
};

/** Drop validations that ended up restricting a link to zero content types. */
const pruneEmptyLinkValidations = (models: Json) => {
  for (const ct of models.contentTypes ?? []) {
    for (const f of ct.fields) {
      for (const holder of [f, f.items].filter(Boolean)) {
        if (!Array.isArray(holder.validations)) continue;
        holder.validations = holder.validations.filter(
          (v: Json) => !(Array.isArray(v.linkContentType) && v.linkContentType.length === 0),
        );
        for (const v of holder.validations) {
          if (!v.nodes) continue;
          for (const [node, rules] of Object.entries<Json[]>(v.nodes)) {
            v.nodes[node] = rules.filter(
              (r) => !(Array.isArray(r.linkContentType) && r.linkContentType.length === 0),
            );
          }
        }
      }
    }
  }
};

const isLinkTo = (v: Json, ids: Set<string>) =>
  v && typeof v === "object" && v.sys?.type === "Link" && v.sys?.linkType === "Entry" && ids.has(v.sys.id);

/** Remove links to the given entry ids from all entries (fields, arrays, rich text). */
const stripEntryLinks = (content: Json, removed: Set<string>) => {
  if (!removed.size) return;
  for (const entry of content.entries ?? []) {
    for (const [fieldId, locales] of Object.entries<Json>(entry.fields ?? {})) {
      for (const [locale, value] of Object.entries<Json>(locales)) {
        if (isLinkTo(value, removed)) {
          delete locales[locale];
        } else if (Array.isArray(value)) {
          locales[locale] = value.filter((v) => !isLinkTo(v, removed));
        } else if (value?.nodeType === "document") {
          walk(value, (node) => {
            if (Array.isArray(node.content)) {
              node.content = node.content.filter(
                (child: Json) => !isLinkTo(child?.data?.target, removed),
              );
            }
          });
        }
      }
      if (!Object.keys(locales).length) delete entry.fields[fieldId];
    }
  }
};

/** Remove content types (and their entries) everywhere. Unknown ids are ignored. */
export const removeContentTypes = ({ models, content }: ExportFiles, ids: string[]) => {
  const gone = new Set(ids);
  models.contentTypes = (models.contentTypes ?? []).filter((ct: Json) => !gone.has(ct.sys.id));
  models.editorInterfaces = (models.editorInterfaces ?? []).filter(
    (ei: Json) => !gone.has(ei.sys?.contentType?.sys?.id),
  );
  mapLinkContentTypes(models, (list) => list.filter((id) => !gone.has(id)));
  pruneEmptyLinkValidations(models);

  if (content) {
    const removedEntries = new Set<string>(
      (content.entries ?? [])
        .filter((e: Json) => gone.has(e.sys.contentType.sys.id))
        .map((e: Json) => e.sys.id),
    );
    content.entries = (content.entries ?? []).filter((e: Json) => !removedEntries.has(e.sys.id));
    stripEntryLinks(content, removedEntries);
  }
};

/** Rename a content type id (and optionally its display name) everywhere. */
export const renameContentType = (
  { models, content }: ExportFiles,
  from: string,
  to: string,
  name?: string,
) => {
  const ct = (models.contentTypes ?? []).find((c: Json) => c.sys.id === from);
  if (!ct) throw new Error(`renameContentType: "${from}" not found`);
  ct.sys.id = to;
  if (name) ct.name = name;
  for (const ei of models.editorInterfaces ?? []) {
    if (ei.sys?.contentType?.sys?.id === from) ei.sys.contentType.sys.id = to;
  }
  mapLinkContentTypes(models, (list) => list.map((id) => (id === from ? to : id)));
  for (const e of content?.entries ?? []) {
    if (e.sys.contentType.sys.id === from) e.sys.contentType.sys.id = to;
  }
};

/** Replace one allowed link target with several (e.g. link -> internalLink, externalLink). */
export const replaceLinkTarget = ({ models }: ExportFiles, from: string, to: string[]) => {
  mapLinkContentTypes(models, (list) =>
    list.flatMap((id) => (id === from ? to.filter((t) => !list.includes(t)) : [id])),
  );
};

export const getContentType = (models: Json, id: string) =>
  (models.contentTypes ?? []).find((c: Json) => c.sys.id === id);

const pruneLayout = (items: Json[], fieldId: string): Json[] =>
  items
    .filter((item) => item.fieldId !== fieldId)
    .map((item) => (Array.isArray(item.items) ? { ...item, items: pruneLayout(item.items, fieldId) } : item));

/** Remove a field from a content type, its editor-interface control, and entry values. */
export const removeField = ({ models, content }: ExportFiles, typeId: string, fieldId: string) => {
  const ct = getContentType(models, typeId);
  if (!ct) return;
  ct.fields = ct.fields.filter((f: Json) => f.id !== fieldId);
  for (const ei of models.editorInterfaces ?? []) {
    if (ei.sys?.contentType?.sys?.id !== typeId) continue;
    if (Array.isArray(ei.controls)) {
      ei.controls = ei.controls.filter((c: Json) => c.fieldId !== fieldId);
    }
    // Editor layout (tabs / field groups) lists field ids too; Contentful
    // rejects the editor interface if any of them don't exist.
    if (Array.isArray(ei.editorLayout)) ei.editorLayout = pruneLayout(ei.editorLayout, fieldId);
  }
  for (const e of content?.entries ?? []) {
    if (e.sys.contentType.sys.id === typeId) delete e.fields?.[fieldId];
  }
};

/** Remove a sidebar widget (e.g. an app) from every editor interface. */
export const removeSidebarWidget = ({ models }: ExportFiles, widgetId: string) => {
  for (const ei of models.editorInterfaces ?? []) {
    if (Array.isArray(ei.sidebar)) {
      ei.sidebar = ei.sidebar.filter((w: Json) => w.widgetId !== widgetId);
    }
  }
};

export { LOCALE_VALUES };
