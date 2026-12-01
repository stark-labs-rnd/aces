// One-time: fewer content types (free-plan friendly).
// - 🔷 Hero + 🔷 Banner -> 🔷 Hero Banner (layout: Overlay | Band)
// - 🔷 Callout -> 🔷 Lockup with style "Card" + tags
// - Hyperlink loses externalLinkIcon (inferred from the link)
// Run from apps/create-aces-app after `pnpm build`:
//   node scripts/migrations/2026-12-hero-banner.mjs templates/marketing-website
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentType, removeContentTypes, removeField, renameContentType, replaceLinkTarget } from "@aces-core/core/model";

const dir = join(process.argv[2], "contentful");
const read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const models = read("models.json");
const seeds = { "content.json": read("content.json"), "starter.json": read("starter.json") };
const entries = () => Object.values(seeds).flatMap((s) => s.entries);
const ei = (id) => models.editorInterfaces.find((e) => e.sys.contentType.sys.id === id);
const field = (id, props) => ({ id, localized: false, required: false, validations: [], disabled: false, omitted: false, ...props });
const control = (fieldId, widgetId, settings) => ({ fieldId, widgetId, widgetNamespace: "builtin", ...(settings ? { settings } : {}) });
const fieldOf = (type, id) => getContentType(models, type).fields.find((f) => f.id === id);
const typeOf = (e) => e.sys.contentType.sys.id;

// 1. Hero + Banner -> Hero Banner.
const bannerBody = structuredClone(fieldOf("banner", "bodyCopy"));
const bannerButtons = structuredClone(fieldOf("banner", "buttons"));
renameContentType({ models }, "hero", "heroBanner", "🔷 Hero Banner");
for (const s of Object.values(seeds)) {
  renameContentType({ models: { contentTypes: [{ sys: { id: "hero" } }], editorInterfaces: [] }, content: s }, "hero", "heroBanner");
}
const heroBanner = getContentType(models, "heroBanner");
heroBanner.description = "Full-width lead section: an image Overlay (headline over the image) or a coloured Band (media beside or below the text).";
heroBanner.fields = [
  field("internalTitle", { name: "Internal Title", type: "Symbol", required: true, validations: [{ unique: true }] }),
  field("layout", {
    name: "Layout", type: "Symbol", required: true,
    validations: [{ in: ["Overlay", "Band"] }], defaultValue: { "en-US": "Overlay" },
  }),
  field("headline", { name: "Headline", type: "Symbol", localized: true }),
  field("subhead", { name: "Subhead (Overlay)", type: "Text", localized: true }),
  { ...bannerBody, name: "Body Copy (Band)" },
  { ...bannerButtons, name: "Buttons" },
  field("media", { name: "Media", type: "Link", linkType: "Entry", required: true, validations: [{ linkContentType: ["image"] }] }),
  field("fullOverlay", { name: "Full Overlay (Overlay)", type: "Boolean", defaultValue: { "en-US": false } }),
  field("slim", { name: "Slim (Overlay)", type: "Boolean", defaultValue: { "en-US": false } }),
  field("mediaAlignment", {
    name: "Media Alignment (Band)", type: "Symbol",
    validations: [{ in: ["Right", "Center", "Left"] }], defaultValue: { "en-US": "Right" },
  }),
  field("theme", {
    name: "Theme (Band)", type: "Symbol",
    validations: [{ in: ["Primary", "Secondary", "Neutral"] }], defaultValue: { "en-US": "Primary" },
  }),
];
const heroEi = ei("heroBanner");
heroEi.controls = [
  control("internalTitle", "singleLine"),
  control("layout", "radio", { helpText: "Overlay: text over the image. Band: coloured band with media beside the text." }),
  control("headline", "singleLine"),
  control("subhead", "multipleLine"),
  control("bodyCopy", "richTextEditor"),
  control("buttons", "entryLinksEditor"),
  control("media", "entryLinkEditor"),
  control("fullOverlay", "boolean"),
  control("slim", "boolean"),
  control("mediaAlignment", "dropdown"),
  control("theme", "dropdown"),
];
delete heroEi.editorLayout;
delete heroEi.groupControls;
for (const e of entries().filter((x) => typeOf(x) === "heroBanner")) {
  const { image, ...rest } = e.fields;
  e.fields = { ...rest, layout: { "en-US": "Overlay" }, ...(image ? { media: image } : {}) };
}
for (const e of entries().filter((x) => typeOf(x) === "banner")) {
  e.sys.contentType.sys.id = "heroBanner";
  e.fields = { ...e.fields, layout: { "en-US": "Band" } };
}
replaceLinkTarget({ models }, "banner", ["heroBanner"]);
removeContentTypes({ models }, ["banner"]);

// 2. Callout -> Lockup (style Card, tags).
const calloutTags = structuredClone(fieldOf("callout", "tags"));
const lockup = getContentType(models, "lockup");
lockup.fields.push(
  field("style", {
    name: "Style", type: "Symbol",
    validations: [{ in: ["Plain", "Card"] }], defaultValue: { "en-US": "Plain" },
  }),
  { ...calloutTags, name: "Tags" },
);
ei("lockup").controls.push(
  control("style", "radio", { helpText: "Card: text and media in a rounded, tinted card." }),
  control("tags", "tagEditor"),
);
for (const e of entries().filter((x) => typeOf(x) === "callout")) {
  e.sys.contentType.sys.id = "lockup";
  e.fields = {
    ...e.fields,
    style: { "en-US": "Card" },
    mediaSize: { "en-US": "Narrow" },
    mediaAlignment: { "en-US": "Right" },
    mediaBleed: { "en-US": false },
  };
}
replaceLinkTarget({ models }, "callout", ["lockup"]);
removeContentTypes({ models }, ["callout"]);

// 3. Hyperlink: the external-link icon is inferred from the link.
removeField({ models, content: seeds["content.json"] }, "hyperlink", "externalLinkIcon");
for (const e of entries()) if (typeOf(e) === "hyperlink") delete e.fields.externalLinkIcon;

for (const ct of models.contentTypes) {
  ct.sys.publishedVersion ??= 1;
  ct.sys.version ??= 2;
}
writeFileSync(join(dir, "models.json"), `${JSON.stringify(models, null, 2)}\n`);
for (const [f, data] of Object.entries(seeds)) writeFileSync(join(dir, f), `${JSON.stringify(data, null, 2)}\n`);
console.log(models.contentTypes.length, "content types");
