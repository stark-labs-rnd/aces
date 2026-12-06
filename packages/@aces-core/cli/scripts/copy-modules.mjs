// Builds templates/modules/ from modules.json and the composed Brand Site
// template (templates/_shared + templates/brand-site): the files of every
// module, and manifest.json with dependency versions, barrel lines, the
// aces.config.ts component entries and content types each module adds.
// `aces module add` (and page/component/skin add) install them into projects
// that lack them. Runs on every build; fails if a source file is missing.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { loadFile } from "magicast";
import { getDefaultExportOptions } from "magicast/helpers";

const here = dirname(fileURLToPath(import.meta.url));
const templates = join(here, "../../../../apps/create-aces-app/templates");
const out = join(here, "../templates/modules");

if (!existsSync(join(templates, "brand-site"))) {
  // Building outside the monorepo (published tarball): keep what's there.
  console.log("copy-modules: templates not found, keeping templates/modules");
  process.exit(0);
}

/** A composed Brand Site file: the template's own, else the shared one. */
const source = (rel) => [join(templates, "brand-site", rel), join(templates, "_shared", rel)].find((f) => existsSync(f));
/** Every file under a folder of the composed template (project-relative paths). */
const listDir = (rel) => {
  const files = new Set();
  for (const root of [join(templates, "_shared"), join(templates, "brand-site")]) {
    const walk = (dir) => {
      if (!existsSync(dir)) return;
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.name === ".DS_Store") continue;
        if (e.isDirectory()) walk(join(dir, e.name));
        else files.add(relative(root, join(dir, e.name)));
      }
    };
    walk(join(root, rel));
  }
  if (!files.size) throw new Error(`copy-modules: no folder ${rel} in the brand-site template`);
  return [...files].sort();
};

const { modules } = JSON.parse(readFileSync(join(here, "../modules.json"), "utf8"));
const pkg = JSON.parse(readFileSync(join(templates, "brand-site/package.json"), "utf8"));
const models = JSON.parse(readFileSync(join(templates, "brand-site/contentful/models.json"), "utf8"));
const config = getDefaultExportOptions(await loadFile(join(templates, "brand-site/aces.config.ts")));
const components = JSON.parse(JSON.stringify(config.components ?? {}));
const cfIndex = readFileSync(source("src/libs/cf/index.ts"), "utf8").split("\n");

rmSync(out, { recursive: true, force: true });
const manifest = {};
for (const [name, m] of Object.entries(modules)) {
  const ownsAnchor =
    m.files.includes(m.anchor) ||
    Object.keys(m.barrels ?? {}).includes(m.anchor) ||
    m.files.some((f) => typeof f === "string" && f.endsWith("/") && m.anchor?.startsWith(f));
  if (!ownsAnchor) {
    throw new Error(`copy-modules: ${name}: anchor ${m.anchor} must be one of its files or barrels`);
  }
  const files = [];
  for (const entry of m.files) {
    const pairs =
      typeof entry === "string"
        ? entry.endsWith("/")
          ? listDir(entry.slice(0, -1)).map((f) => ({ to: f, from: f }))
          : [{ to: entry, from: entry }]
        : [entry];
    for (const { to, from } of pairs) {
      const src = source(from);
      if (!src || !statSync(src).isFile()) throw new Error(`copy-modules: ${name}: ${from} not found in the brand-site template`);
      mkdirSync(dirname(join(out, "files", to)), { recursive: true });
      cpSync(src, join(out, "files", to));
      files.push(to);
    }
  }
  const version = (dep) => {
    const v = pkg.dependencies?.[dep] ?? pkg.devDependencies?.[dep];
    if (!v) throw new Error(`copy-modules: ${name}: ${dep} is not a brand-site dependency`);
    return v;
  };
  const barrels = {};
  for (const [file, lines] of Object.entries(m.barrels ?? {})) {
    barrels[file] = Array.isArray(lines)
      ? lines
      : cfIndex.filter((l) => lines.fromTemplate.some((dir) => l.includes(`"./lib/${dir}"`) || l.includes(`"./lib/${dir}/`)));
  }
  const contentTypes = (m.contentTypes ?? []).map((id) => {
    const ct = models.contentTypes.find((c) => c.sys.id === id);
    if (!ct) throw new Error(`copy-modules: ${name}: content type ${id} not in brand-site models.json`);
    return ct;
  });
  manifest[name] = {
    title: m.title,
    description: m.description,
    anchor: m.anchor,
    requires: m.requires ?? [],
    files,
    barrels,
    aliases: m.aliases ?? {},
    dependencies: Object.fromEntries((m.dependencies ?? []).map((d) => [d, version(d)])),
    devDependencies: Object.fromEntries((m.devDependencies ?? []).map((d) => [d, version(d)])),
    styles: m.styles ?? [],
    components: Object.fromEntries(
      (m.components ?? []).map((k) => {
        if (!components[k]) throw new Error(`copy-modules: ${name}: component ${k} not in brand-site aces.config.ts`);
        return [k, components[k]];
      }),
    ),
    contentTypes,
    editorInterfaces: (models.editorInterfaces ?? []).filter((ei) => m.contentTypes?.includes(ei.sys?.contentType?.sys?.id)),
    optimization: Boolean(m.optimization),
  };
}
writeFileSync(join(out, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`copy-modules: ${Object.entries(manifest).map(([n, m]) => `${n} (${m.files.length})`).join(", ")}`);
