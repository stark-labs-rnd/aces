// Embed the @aces-core package versions this CLI release scaffolds with.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const pkgs = new URL("../../../packages/@aces-core/", import.meta.url).pathname;
const versions = Object.fromEntries(
  readdirSync(pkgs, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => JSON.parse(readFileSync(join(pkgs, d.name, "package.json"), "utf8")))
    .map((p) => [p.name, p.version]),
);
writeFileSync(new URL("../dist/versions.json", import.meta.url), JSON.stringify(versions, null, 2));
console.log("versions.json", versions);
