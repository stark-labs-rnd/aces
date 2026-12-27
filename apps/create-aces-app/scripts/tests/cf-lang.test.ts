// Every cf component fetches its entry in the page's locale: a server.tsx or
// client.tsx that calls fetch…(id, preview) without `lang` renders en-US on a
// localized page (LifeLabs finding 10: Header and Banner on /fr-CA).
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const TEMPLATES = join(here, "../../templates");

/** Calls like fetchHeaderData(id, preview) that take the entry id but no lang. */
export const fetchesWithoutLang = (source: string): string[] =>
  [...source.matchAll(/\bfetch\w*\(\s*(id\b[^)]*)\)/g)]
    .filter((m) => !/\blang\b|\blocale\b/.test(m[1]))
    .map((m) => m[0]);

const cfFiles = (): string[] =>
  readdirSync(TEMPLATES).flatMap((template) => {
    const lib = join(TEMPLATES, template, "src/libs/cf/lib");
    if (!existsSync(lib)) return [];
    return readdirSync(lib).flatMap((dir) =>
      ["server.tsx", "client.tsx"].map((f) => join(lib, dir, f)).filter(existsSync),
    );
  });

test("the check catches a fetch without lang", () => {
  assert.deepEqual(fetchesWithoutLang("data = await fetchHeaderData(id, preview);"), ["fetchHeaderData(id, preview)"]);
  assert.deepEqual(fetchesWithoutLang("data = await fetchHeaderData(id, preview, lang);"), []);
});

test("every cf server.tsx / client.tsx passes lang to its fetch", () => {
  const files = cfFiles();
  assert.ok(files.length > 10, `expected cf components under ${TEMPLATES}`);
  const missing = files.flatMap((f) => fetchesWithoutLang(readFileSync(f, "utf8")).map((call) => `${f.replace(TEMPLATES + "/", "")}: ${call}`));
  assert.deepEqual(missing, [], `pass lang:\n${missing.join("\n")}`);
});
