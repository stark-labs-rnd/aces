// One-time: 🔗 Internal Link and 🔗 External Link get an optional Query field
// (a query string without the leading ?; the link resolver adds it). Run from
// apps/create-aces-app (no build needed), then regenerate None:
//   node scripts/migrations/2026-12-link-query.mjs templates/brand-site
//   node scripts/none-model.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.argv[2], "contentful");
const file = join(dir, "models.json");
const models = JSON.parse(readFileSync(file, "utf8"));

export const QUERY_HELP = "Optional query string, without the leading ?. It's added to the URL for you (e.g. test=abc&ref=email).";
const queryField = {
  id: "query",
  name: "Query",
  type: "Symbol",
  localized: false,
  required: false,
  validations: [
    { regexp: { pattern: "^\\??[^\\s#?]+$" }, message: "A query string like test=abc&ref=email: no spaces, # or extra ?" },
  ],
  disabled: false,
  omitted: false,
};

const ei = (id) => {
  let found = models.editorInterfaces.find((e) => e.sys.contentType.sys.id === id);
  if (!found) {
    found = {
      sys: { id: "default", type: "EditorInterface", contentType: { sys: { id, type: "Link", linkType: "ContentType" } } },
      controls: [],
    };
    models.editorInterfaces.push(found);
  }
  return found;
};

for (const id of ["internalLink", "externalLink"]) {
  const ct = models.contentTypes.find((c) => c.sys.id === id);
  if (!ct) throw new Error(`no ${id} in ${file}`);
  if (!ct.fields.some((f) => f.id === "query")) ct.fields.push(structuredClone(queryField));
  const e = ei(id);
  // Every field gets a control so the Query help text shows; keep existing ones.
  for (const f of ct.fields) {
    if (e.controls.some((c) => c.fieldId === f.id)) continue;
    const widgetId = f.type === "Boolean" ? "boolean" : f.type === "Link" ? "entryLinkEditor" : "singleLine";
    e.controls.push({ fieldId: f.id, widgetId, widgetNamespace: "builtin" });
  }
  const q = e.controls.find((c) => c.fieldId === "query");
  q.settings = { ...(q.settings ?? {}), helpText: QUERY_HELP };
}

writeFileSync(file, `${JSON.stringify(models, null, 2)}\n`);
console.log("done");
