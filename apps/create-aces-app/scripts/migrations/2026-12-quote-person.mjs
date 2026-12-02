// One-time: 🌐 Testimonial -> 🌐 Quote (quote text + → Person); 🔷 Testimonials
// lists quotes and gets a layout. Run from apps/create-aces-app after `pnpm build`:
//   node scripts/migrations/2026-12-quote-person.mjs templates/marketing-website
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentType, renameContentType } from "@aces-core/core/model";

const dir = join(process.argv[2], "contentful");
const read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const models = read("models.json");
const seeds = { "content.json": read("content.json"), "starter.json": read("starter.json") };
const entries = Object.values(seeds).flatMap((s) => s.entries);
const ei = (id) => models.editorInterfaces.find((e) => e.sys.contentType.sys.id === id);
const field = (props) => ({ localized: false, required: false, validations: [], disabled: false, omitted: false, ...props });
const control = (fieldId, widgetId) => ({ fieldId, widgetId, widgetNamespace: "builtin" });
const plainText = (doc) =>
  (doc?.content ?? []).map((block) => (block.content ?? []).map((n) => n.value ?? plainText(n)).join("")).join("\n\n");

// 1. Testimonial -> Quote.
renameContentType({ models }, "testimonial", "quote", "🌐 Quote");
const quote = getContentType(models, "quote");
quote.description = "Something a person said: a testimonial, a pull quote, press coverage.";
quote.displayField = "internalTitle";
quote.fields = [
  field({ id: "internalTitle", name: "Internal Title", type: "Symbol", required: true }),
  field({ id: "quote", name: "Quote", type: "Text", localized: true, required: true }),
  field({ id: "person", name: "Person", type: "Link", linkType: "Entry", validations: [{ linkContentType: ["person"] }] }),
  field({ id: "source", name: "Source", type: "Symbol", localized: true }),
];
ei("quote").controls = [
  control("internalTitle", "singleLine"),
  control("quote", "multipleLine"),
  control("person", "entryLinkEditor"),
  control("source", "singleLine"),
];

// Existing testimonial entries: quote text from the rich text, a Person from name/role/photo.
for (const e of entries.filter((x) => x.sys.contentType.sys.id === "testimonial")) {
  const name = e.fields.name?.["en-US"];
  const personId = `${e.sys.id}p`;
  const seed = Object.values(seeds).find((s) => s.entries.includes(e));
  seed.entries.push({
    sys: { ...e.sys, id: personId, contentType: { sys: { type: "Link", linkType: "ContentType", id: "person" } } },
    fields: {
      name: e.fields.name,
      ...(e.fields.role ? { role: e.fields.role } : {}),
      ...(e.fields.profileImage ? { profileImage: e.fields.profileImage } : {}),
    },
  });
  e.sys.contentType.sys.id = "quote";
  e.fields = {
    internalTitle: { "en-US": `Quote: ${name ?? e.sys.id}` },
    quote: Object.fromEntries(Object.entries(e.fields.description ?? {}).map(([l, d]) => [l, plainText(d)])),
    person: { "en-US": { sys: { type: "Link", linkType: "Entry", id: personId } } },
  };
}

// 2. Testimonials: testimonials -> quotes, plus a layout option.
const testimonials = getContentType(models, "testimonials");
testimonials.fields = [
  ...testimonials.fields.filter((f) => f.id !== "testimonials"),
  field({
    id: "quotes", name: "Quotes", type: "Array",
    items: { type: "Link", linkType: "Entry", validations: [{ linkContentType: ["quote"] }] },
  }),
  field({
    id: "layout", name: "Layout", type: "Symbol",
    validations: [{ in: ["Carousel", "Grid", "Single"] }], defaultValue: { "en-US": "Carousel" },
  }),
];
ei("testimonials").controls = [
  ...ei("testimonials").controls.filter((c) => c.fieldId !== "testimonials"),
  control("quotes", "entryLinksEditor"),
  control("layout", "dropdown"),
];
for (const e of entries.filter((x) => x.sys.contentType.sys.id === "testimonials")) {
  if (e.fields.testimonials) e.fields.quotes = e.fields.testimonials;
  delete e.fields.testimonials;
}

// 3. Quotes can be embedded as pull quotes in body copy.
for (const [typeId, fieldId] of [["article", "bodyCopy"], ["richTextSection", "bodyCopy"]]) {
  const rt = getContentType(models, typeId).fields.find((f) => f.id === fieldId);
  const rules = rt.validations.find((v) => v.nodes).nodes["embedded-entry-block"];
  const rule = rules.find((r) => Array.isArray(r.linkContentType));
  if (!rule.linkContentType.includes("quote")) rule.linkContentType.push("quote");
}

for (const ct of models.contentTypes) {
  ct.sys.publishedVersion ??= 1;
  ct.sys.version ??= 2;
}
writeFileSync(join(dir, "models.json"), `${JSON.stringify(models, null, 2)}\n`);
for (const [f, data] of Object.entries(seeds)) writeFileSync(join(dir, f), `${JSON.stringify(data, null, 2)}\n`);
console.log("done");
