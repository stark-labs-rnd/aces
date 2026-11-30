import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { removeContentTypes } from "./model-tools.js";

/** A selectable cf component, declared in the template's package.json (aces.components). */
export interface TemplateComponent {
  /** GraphQL __typename, used as the registry key */
  id: string;
  title: string;
  description?: string;
  /** Export name stem: Cf<name>Server / Cf<name>Client */
  name: string;
  /** Folder under src/libs/cf/lib */
  dir: string;
  /** Content types owned by the component (removed with it) */
  contentTypes: string[];
  /** Other component ids this one imports */
  requires?: string[];
}

export const readTemplateComponents = (templateDir: string): TemplateComponent[] => {
  const pkg = JSON.parse(readFileSync(join(templateDir, "package.json"), "utf8"));
  return (pkg.aces?.components ?? []) as TemplateComponent[];
};

/** Add everything the selection depends on (transitively). */
export const withRequirements = (all: TemplateComponent[], selected: string[]): string[] => {
  const byId = new Map(all.map((c) => [c.id, c]));
  const out = new Set<string>();
  const visit = (id: string) => {
    if (out.has(id) || !byId.has(id)) return;
    out.add(id);
    byId.get(id)!.requires?.forEach(visit);
  };
  selected.forEach(visit);
  return [...out];
};

const rewrite = (file: string, fn: (s: string) => string) => {
  if (existsSync(file)) writeFileSync(file, fn(readFileSync(file, "utf8")));
};

const dropLines = (src: string, test: (line: string) => boolean) =>
  src
    .split("\n")
    .filter((l) => !test(l))
    .join("\n");

/** Remove the components not in `keep` from a freshly copied project. */
export const pruneComponents = (
  target: string,
  all: TemplateComponent[],
  keep: string[],
): TemplateComponent[] => {
  const removed = all.filter((c) => !keep.includes(c.id));
  if (!removed.length) return removed;

  const cf = join(target, "src/libs/cf");
  for (const c of removed) {
    rmSync(join(cf, "lib", c.dir), { recursive: true, force: true });
    rewrite(join(cf, "index.ts"), (s) =>
      dropLines(s, (l) => l.includes(`"./lib/${c.dir}"`) || l.includes(`"./lib/${c.dir}/`)).replace(
        /\n{3,}/g,
        "\n\n",
      ),
    );
    rewrite(join(cf, "registry/components.ts"), (s) =>
      dropLines(s, (l) => l.includes(`typename: "${c.id}"`)),
    );
    for (const kind of ["Server", "Client"]) {
      rewrite(join(cf, `registry/${kind.toLowerCase()}.ts`), (s) =>
        dropLines(
          s,
          (l) =>
            new RegExp(`^\\s+Cf${c.name}${kind},$`).test(l) ||
            new RegExp(`^\\s+${c.id}: Cf${c.name}${kind},$`).test(l),
        ),
      );
    }
  }

  // Content model + seed files.
  const dir = join(target, "contentful");
  const read = (f: string) =>
    existsSync(join(dir, f)) ? JSON.parse(readFileSync(join(dir, f), "utf8")) : undefined;
  const models = read("models.json");
  const contentTypes = removed.flatMap((c) => c.contentTypes);
  if (models) {
    removeContentTypes({ models }, contentTypes);
    writeFileSync(join(dir, "models.json"), `${JSON.stringify(models, null, 2)}\n`);
  }
  for (const f of ["content.json", "starter.json"]) {
    const content = read(f);
    if (!content) continue;
    removeContentTypes({ models: { contentTypes: [], editorInterfaces: [] }, content }, contentTypes);
    writeFileSync(join(dir, f), `${JSON.stringify(content, null, 2)}\n`);
  }

  // Keep the project's manifest in sync with what's installed.
  rewrite(join(target, "package.json"), (s) => {
    const pkg = JSON.parse(s);
    if (pkg.aces?.components) {
      pkg.aces.components = pkg.aces.components.filter((c: TemplateComponent) => keep.includes(c.id));
    }
    return `${JSON.stringify(pkg, null, 2)}\n`;
  });

  return removed;
};
