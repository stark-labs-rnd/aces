// One-time Layered Content Modeling cleanup of the marketing-website model +
// seed content. Run from apps/create-aces-app after `pnpm build`:
//   node scripts/migrations/2026-12-layered-modeling.mjs templates/marketing-website
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  getContentType,
  removeContentTypes,
  removeField,
  renameContentType,
  replaceLinkTarget,
} from "@aces-core/core/model";

const dir = join(process.argv[2], "contentful");
const read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const models = read("models.json");
const seeds = { "content.json": read("content.json"), "starter.json": read("starter.json") };
const entriesOf = (id) => Object.values(seeds).flatMap((s) => s.entries.filter((e) => e.sys.contentType.sys.id === id));
const editorInterface = (id) => models.editorInterfaces.find((ei) => ei.sys.contentType.sys.id === id);
const field = (props) => ({ localized: false, required: false, validations: [], disabled: false, omitted: false, ...props });
const setOptions = (typeId, fieldId, map) => {
  const f = getContentType(models, typeId).fields.find((x) => x.id === fieldId);
  const rule = f.validations.find((v) => Array.isArray(v.in));
  rule.in = rule.in.map((v) => map[v] ?? v);
  for (const e of entriesOf(typeId)) {
    for (const [loc, v] of Object.entries(e.fields[fieldId] ?? {})) if (map[v]) e.fields[fieldId][loc] = map[v];
  }
};
const rename = (from, to, name) => {
  renameContentType({ models }, from, to, name);
  for (const s of Object.values(seeds)) renameContentType({ models: { contentTypes: [{ sys: { id: from } }], editorInterfaces: [] }, content: s }, from, to);
};

// 1. Menu Item merges into Hyperlink (same fields, minus the hide flags).
for (const e of entriesOf("menuItem")) {
  e.sys.contentType.sys.id = "hyperlink";
  delete e.fields.hideOnDesktop;
  delete e.fields.hideOnMobile;
}
replaceLinkTarget({ models }, "menuItem", ["hyperlink"]);
removeContentTypes({ models }, ["menuItem"]);

// 2. Image is semantic: no mobile image, no display option.
getContentType(models, "image").name = "🌐 Image";
removeField({ models }, "image", "mobileImage");
removeField({ models }, "image", "nativeImageSize");
for (const e of entriesOf("image")) {
  delete e.fields.mobileImage;
  delete e.fields.nativeImageSize;
}

// 3. Video Embed (raw embed code) -> Video (semantic: title, URL or file, poster, transcript).
rename("videoEmbed", "video", "🌐 Video");
const video = getContentType(models, "video");
video.description = "A video by URL (YouTube, Vimeo, or a direct file URL) or an uploaded file.";
video.displayField = "title";
video.fields = [
  field({ id: "title", name: "Title", type: "Symbol", localized: true, required: true }),
  field({
    id: "url", name: "Video URL", type: "Symbol",
    validations: [{ regexp: { pattern: "^https://\\S+$", flags: "" }, message: "A https:// URL (YouTube, Vimeo or a video file)" }],
  }),
  field({ id: "file", name: "Video File", type: "Link", linkType: "Asset", validations: [{ linkMimetypeGroup: ["video"] }] }),
  field({ id: "posterImage", name: "Poster Image", type: "Link", linkType: "Entry", validations: [{ linkContentType: ["image"] }] }),
  field({ id: "transcript", name: "Transcript", type: "Text", localized: true }),
];
editorInterface("video").controls = [
  { fieldId: "title", widgetId: "singleLine", widgetNamespace: "builtin" },
  { fieldId: "url", widgetId: "urlEditor", widgetNamespace: "builtin" },
  { fieldId: "file", widgetId: "assetLinkEditor", widgetNamespace: "builtin" },
  { fieldId: "posterImage", widgetId: "entryLinkEditor", widgetNamespace: "builtin" },
  { fieldId: "transcript", widgetId: "multipleLine", widgetNamespace: "builtin" },
];
for (const e of entriesOf("video")) {
  const code = Object.values(e.fields.embedCode ?? {})[0] ?? "";
  const src = /src="([^"]+)"/.exec(code)?.[1];
  e.fields = { title: { "en-US": e.fields.internalTitle?.["en-US"] ?? "Video" }, ...(src ? { url: { "en-US": src } } : {}) };
}

// 4. Modal is presentation (it holds components).
getContentType(models, "modal").name = "🔷 Modal";

// 5. Keywords live on Metadata only.
removeField({ models, content: seeds["content.json"] }, "page", "searchKeywords");
removeField({ models, content: seeds["content.json"] }, "article", "searchKeywords");
for (const s of Object.values(seeds)) for (const e of s.entries) {
  if (["page", "article"].includes(e.sys.contentType.sys.id)) delete e.fields.searchKeywords;
}

// 8. Option names are design tokens, not colors.
setOptions("banner", "theme", { "Primary Gradient": "Primary", "Blue Gray": "Secondary", White: "Neutral" });
setOptions("richTextSection", "backgroundColor", { Gray: "Neutral", "Primary Gradient": "Primary" });

// 9. gridUpdated -> grid.
rename("gridUpdated", "grid", "🔷 Grid");

// 10. Lockup subhead is long text, like Hero's.
const subhead = getContentType(models, "lockup").fields.find((f) => f.id === "subhead");
subhead.type = "Text";
const subheadControl = editorInterface("lockup").controls.find((c) => c.fieldId === "subhead");
if (subheadControl) subheadControl.widgetId = "multipleLine";

// Author -> Person (reusable beyond articles).
rename("author", "person", "🌐 Person");
getContentType(models, "person").description = "A person: article author, speaker, team member...";

// New/changed types get published on import.
for (const ct of models.contentTypes) {
  ct.sys.publishedVersion ??= 1;
  ct.sys.version ??= 2;
}

writeFileSync(join(dir, "models.json"), `${JSON.stringify(models, null, 2)}\n`);
for (const [f, data] of Object.entries(seeds)) writeFileSync(join(dir, f), `${JSON.stringify(data, null, 2)}\n`);
console.log("done:", models.contentTypes.map((c) => c.name).sort().join(", "));
