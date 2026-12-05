// Copies the structure layer, the Base skin and Base/Unstyled tokens and fonts
// from the marketing-website template into templates/skin/, for `aces skin add/remove`.
// The template is the single source of truth; this runs on every build.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const template = join(here, "../../../../apps/create-aces-app/templates/marketing-website");
const out = join(here, "../templates/skin");

if (!existsSync(template)) {
  // Building outside the monorepo (published tarball): keep what's there.
  console.log("copy-skin: template not found, keeping templates/skin");
  process.exit(0);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "base"), { recursive: true });
mkdirSync(join(out, "unstyled"), { recursive: true });
cpSync(join(template, "src/styles/skin"), join(out, "base/skin"), { recursive: true });
cpSync(join(template, "src/styles/structure"), join(out, "structure"), { recursive: true });
cpSync(join(template, "src/styles/tokens.css"), join(out, "base/tokens.css"));
cpSync(join(template, "src/libs/theme/lib/fonts.ts"), join(out, "base/fonts.ts"));
cpSync(join(template, "src/styles/tokens.unstyled.css"), join(out, "unstyled/tokens.css"));
cpSync(join(template, "src/libs/theme/lib/fonts.unstyled.ts"), join(out, "unstyled/fonts.ts"));
console.log("copy-skin: templates/skin updated");
