// The None template's content model and starter content, derived from Brand
// Site's: only the types the app shell and links need (Apps, Image, Hyperlink,
// Dropdown Menu, Button, Internal/External Link) plus Metadata, which page
// types added with `aces page add` link to. Internal Link has no page types to
// point at yet, so its page field is off (see @aces-core/cli setLinkTargets).
//
//   node scripts/none-model.mjs          write templates/none/contentful/*
//   node scripts/none-model.mjs --check  exit 1 if they are out of date
import { mkdirSync, readFileSync, writeFileSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { removeContentTypes } from "@aces-core/core/model";

const here = dirname(fileURLToPath(import.meta.url));
const from = join(here, "../templates/brand-site/contentful");
const shared = join(here, "../templates/_shared/contentful");
const to = join(here, "../templates/none/contentful");
const KEEP = new Set(["apps", "image", "hyperlink", "dropdownMenu", "button", "internalLink", "externalLink", "metadata"]);
const STARTER_ENTRIES = new Set(["apps", "image"]);

const read = (f) => JSON.parse(readFileSync(join(from, f), "utf8"));
const models = read("models.json");
const starter = read("starter.json");
const drop = models.contentTypes.map((ct) => ct.sys.id).filter((id) => !KEEP.has(id));
removeContentTypes({ models, content: starter }, drop);

const link = models.contentTypes.find((ct) => ct.sys.id === "internalLink");
link.description = "Link to a page on this site (a page type entry).";
const page = link.fields.find((f) => f.id === "page");
page.disabled = true;
page.required = false;
page.validations = (page.validations ?? []).filter((v) => !Array.isArray(v.linkContentType));

starter.entries = starter.entries.filter((e) => STARTER_ENTRIES.has(e.sys.contentType.sys.id));
const usedAssets = new Set(JSON.stringify(starter.entries).match(/"id":"[A-Za-z0-9]+"/g)?.map((m) => m.slice(6, -1)));
starter.assets = (starter.assets ?? []).filter((a) => usedAssets.has(a.sys.id));

const out = {
  "models.json": `${JSON.stringify(models, null, 2)}\n`,
  "starter.json": `${JSON.stringify(starter, null, 2)}\n`,
};
if (process.argv.includes("--check")) {
  const stale = Object.entries(out).filter(([f, c]) => !existsSync(join(to, f)) || readFileSync(join(to, f), "utf8") !== c);
  if (stale.length) {
    console.error(`none-model: out of date: ${stale.map(([f]) => f).join(", ")} (run node scripts/none-model.mjs)`);
    process.exit(1);
  }
  console.log("none-model: up to date");
} else {
  mkdirSync(to, { recursive: true });
  for (const [f, c] of Object.entries(out)) writeFileSync(join(to, f), c);
  // The starter's logo asset files.
  for (const a of starter.assets) {
    const url = Object.values(a.fields.file)[0].url.replace(/^\/\//, "");
    const src = [join(from, "assets", url), join(shared, "assets", url)].find((f) => existsSync(f));
    // Assets both templates use live in templates/_shared/.
    if (existsSync(join(here, "../templates/_shared/contentful/assets", url))) continue;
    if (src) {
      mkdirSync(dirname(join(to, "assets", url)), { recursive: true });
      cpSync(src, join(to, "assets", url));
    }
  }
  console.log(`none-model: ${models.contentTypes.length} content types, ${starter.entries.length} starter entries, ${starter.assets.length} asset(s)`);
}
