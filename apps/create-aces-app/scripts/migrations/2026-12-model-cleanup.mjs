// One-time cleanup of the marketing-website content model + seed content.
// Run from apps/create-aces-app after `pnpm build`:
//   node scripts/migrations/2026-12-model-cleanup.mjs templates/marketing-website
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  getContentType,
  removeContentTypes,
  removeField,
  removeSidebarWidget,
  renameContentType,
  replaceLinkTarget,
} from "../../dist/model-tools.js";

const dir = join(process.argv[2], "contentful");
const read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const files = { models: read("models.json"), content: read("content.json") };
const { models, content } = files;

// 1. Removed models (plus ids that are referenced but never existed).
removeContentTypes(files, [
  "button-list", "card", "categories", "default-hero", "feature-highlight",
  "form", "pardotForm", "hubSpotForm", "list-item", "team-listing",
  "videoAsset", "logoFarm", "iconCardGroup", "new-component", "listing",
]);

// 2. Renames.
renameContentType(files, "imageOverlayHero", "hero", "💠 Hero");
renameContentType(files, "linkText", "hyperlink", "🔶 Hyperlink");
renameContentType(files, "teamMember", "author", "🏷️ Author");

// 3. Link -> Internal Link + External Link.
const internalLink = {
  sys: { id: "internalLink", type: "ContentType", version: 2, publishedVersion: 1 },
  name: "🔗 Internal Link",
  description: "Link to a page, article or PDF on this site.",
  displayField: "internalTitle",
  fields: [
    { id: "internalTitle", name: "Internal Title", type: "Symbol", localized: false, required: true, validations: [], disabled: false, omitted: false },
    { id: "page", name: "Page", type: "Link", linkType: "Entry", localized: false, required: true,
      validations: [{ linkContentType: ["page", "article", "pdfDocument"] }], disabled: false, omitted: false },
    { id: "anchor", name: "Anchor", type: "Symbol", localized: false, required: false,
      validations: [{ regexp: { pattern: "^[A-Za-z][A-Za-z0-9_-]*$" }, message: "Section id without the #, e.g. pricing" }],
      disabled: false, omitted: false },
  ],
};
const externalLink = {
  sys: { id: "externalLink", type: "ContentType", version: 2, publishedVersion: 1 },
  name: "🔗 External Link",
  description: "Link to another site, an email address or a phone number.",
  displayField: "internalTitle",
  fields: [
    { id: "internalTitle", name: "Internal Title", type: "Symbol", localized: false, required: true, validations: [], disabled: false, omitted: false },
    { id: "url", name: "URL", type: "Symbol", localized: true, required: true,
      validations: [{ regexp: { pattern: "^(https?://|mailto:|tel:)\\S+$" }, message: "Use a full URL (https://…), mailto: or tel:" }],
      disabled: false, omitted: false },
    { id: "openInNewTab", name: "Open in new tab", type: "Boolean", localized: false, required: false, validations: [],
      defaultValue: { "en-US": true }, disabled: false, omitted: false },
  ],
};
models.contentTypes.push(internalLink, externalLink);
replaceLinkTarget(files, "link", ["internalLink", "externalLink"]);
// Convert seed Link entries in place (same ids keep references valid).
for (const e of content.entries) {
  if (e.sys.contentType.sys.id !== "link") continue;
  const f = e.fields;
  const custom = f.linkType?.["en-US"] === "Custom Link";
  e.sys.contentType.sys.id = custom ? "externalLink" : "internalLink";
  e.fields = custom
    ? {
        internalTitle: f.internalTitle,
        url: f.customLink,
        openInNewTab: { "en-US": f.target?.["en-US"] !== "_self" },
      }
    : { internalTitle: f.internalTitle, page: f.pageLink };
}
removeContentTypes(files, ["link"]);

// 4. Page: one Page Body; the Hero becomes its first block.
const page = getContentType(models, "page");
const pageBody = page.fields.find((f) => f.id === "pageBody");
const bodyRule = pageBody.items.validations.find((v) => v.linkContentType);
bodyRule.linkContentType = ["hero", ...bodyRule.linkContentType.filter((id) => id !== "hero")];
for (const e of content.entries) {
  if (e.sys.contentType.sys.id !== "page" || !e.fields.pageHero) continue;
  for (const [locale, hero] of Object.entries(e.fields.pageHero)) {
    e.fields.pageBody ??= {};
    e.fields.pageBody[locale] = [hero, ...(e.fields.pageBody[locale] ?? [])];
  }
}
removeField(files, "page", "pageHero");

// 5. Article categories -> Contentful tags (metadata.tags).
removeField(files, "article", "categories");

// 6. Modal body: rich text only (Pardot Form removed above).

// 7. Tasks app out of the entry sidebar (install separately if wanted).
removeSidebarWidget(files, "7CPoljE4C0HpsVZ7a7HrZG");

writeFileSync(join(dir, "models.json"), `${JSON.stringify(models, null, 2)}\n`);
writeFileSync(join(dir, "content.json"), `${JSON.stringify(content, null, 2)}\n`);
console.log("content types:", models.contentTypes.map((c) => c.sys.id).sort().join(", "));
console.log("entries:", content.entries.map((e) => e.sys.contentType.sys.id).join(", "));
