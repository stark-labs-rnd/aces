import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import type { Project } from "./project.js";

/**
 * Optimization in component code (app-owned entries). Optimizing a component
 * edits its own files; every added line is marked `aces:optimization` so
 * `remove-optimization` can take it out again:
 *
 *  - blocks (page body components):
 *    services: the entry query selects `ntExperiencesCollection { ...NtExperience }`
 *    server.tsx (index.tsx before 1.4): the render is wrapped in <OptimizedBlock data={data} …>
 *    client.tsx: the render is wrapped in <OptimizedBlockClient data={…} …>
 *  - nested components (Button, Hyperlink): the shared `<Type>` fragment
 *    selects its experiences with the variants' `<Type>Fields` inline; the
 *    render already calls useOptimizedNested.
 */

const MARK = "aces:optimization";
/**
 * Collection limits. Contentful caps a GraphQL query's complexity at 11000,
 * and nested entries multiply (the header query has menus × items × experiences
 * × variants), so nested components get a lower experience limit. The variant
 * limit must match NtExperienceFragment's (same field, same arguments).
 */
const EXPERIENCES_LIMIT = 5;
const NESTED_EXPERIENCES_LIMIT = 2;
const VARIANTS_LIMIT = 3;
const FRAGMENT_IMPORT = `import { NtExperienceFragment } from "@aces/optimization/fragments"; // ${MARK}`;

export interface CodeChange {
  /** Files changed (relative to the project root). */
  changed: string[];
  /** What couldn't be changed automatically (do it by hand). */
  manual: string[];
}

interface Component {
  key: string;
  name: string;
  dir: string;
  contentType: string;
  nested: boolean;
}

const componentOf = (project: Project, key: string): Component => {
  const c = project.config.components[key];
  return { key, name: c.name ?? key, dir: c.dir, contentType: c.contentType, nested: Boolean(c.nested) };
};

const read = (file: string) => readFileSync(file, "utf8");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Add an import after the last import statement. */
const addImport = (source: string, line: string) => {
  if (source.includes(line)) return source;
  const imports = [...source.matchAll(/^import [\s\S]*?;$/gm)];
  if (!imports.length) return `${line}\n${source}`;
  const last = imports[imports.length - 1];
  const at = last.index! + last[0].length;
  return `${source.slice(0, at)}\n${line}${source.slice(at)}`;
};

/** Add `${NtExperienceFragment}` to the gql template that contains `pos`. */
const addFragmentInterpolation = (source: string, pos: number) => {
  const gqlAt = source.lastIndexOf("gql`", pos);
  if (gqlAt < 0) return null;
  const at = gqlAt + "gql`".length;
  return `${source.slice(0, at)}\n  \${NtExperienceFragment} # ${MARK}${source.slice(at)}`;
};

/** Insert `line` right after the selection opener `{` matched by `re`. */
const insertSelection = (source: string, re: RegExp, line: (indent: string) => string) => {
  const m = re.exec(source);
  if (!m) return null;
  const at = m.index + m[0].length;
  const indent = (m[1] ?? "") + "  ";
  const withLine = `${source.slice(0, at)}\n${indent}${line(indent)} # ${MARK}${source.slice(at)}`;
  return addFragmentInterpolation(withLine, m.index);
};

/**
 * Drop `${NtExperienceFragment}` interpolations from gql templates that no
 * longer spread ...NtExperience, and the import when nothing uses it.
 */
const cleanupFragmentRefs = (source: string) => {
  const parts = source.split("gql`");
  const cleaned = parts.map((part, i) => {
    if (i === 0) return part;
    const end = part.indexOf("`");
    const body = end < 0 ? part : part.slice(0, end);
    if (body.includes("...NtExperience")) return part;
    return part.replace(new RegExp(`\\n[^\\n]*\\$\\{NtExperienceFragment\\} # ${MARK}`), "");
  });
  let out = cleaned.join("gql`");
  if (!out.includes("...NtExperience")) out = out.split("\n").filter((l) => !(l.includes(MARK) && l.includes("NtExperienceFragment"))).join("\n");
  return out;
};

/** Remove every line carrying the marker. */
const stripMarked = (source: string) =>
  source
    .split("\n")
    .filter((l) => !l.includes(MARK))
    .join("\n");

/**
 * Wrap the final top-level `return` of `export const <fn>` in
 * <Wrapper data={dataVar} id={id} lang={lang} preview={preview}>.
 */
const wrapReturn = (source: string, fn: string, wrapper: string, dataVar: (scope: string) => string | undefined) => {
  const start = source.search(new RegExp(`export const ${escape(fn)}\\b`));
  if (start < 0) return { error: `export ${fn} not found` };
  const endRel = source.slice(start).search(/\n\};?\n/);
  const end = endRel < 0 ? source.length : start + endRel;
  const scope = source.slice(start, end);
  if (scope.includes(`<${wrapper}`)) return { source };
  const v = dataVar(scope);
  if (!v) return { error: `${fn}: couldn't find the fetched data variable` };

  const lines = scope.split("\n");
  let ret = -1;
  for (let i = lines.length - 1; i >= 0; i--) if (/^ {2}return\b/.test(lines[i])) { ret = i; break; }
  if (ret < 0) return { error: `${fn}: no top-level return` };

  let inner: string[];
  let last: number;
  if (/^ {2}return \($/.test(lines[ret])) {
    last = lines.findIndex((l, i) => i > ret && /^ {2}\);?$/.test(l));
    if (last < 0) return { error: `${fn}: couldn't find the end of the return` };
    inner = lines.slice(ret + 1, last);
  } else {
    const expr = lines[ret].replace(/^ {2}return\s+/, "");
    if (!expr.trimEnd().endsWith(";")) return { error: `${fn}: return spans several lines without parentheses` };
    inner = [`    ${expr.trimEnd().replace(/;$/, "")}`];
    last = ret;
  }
  const open = `    <${wrapper} data={${v}} id={id} lang={lang} preview={preview}>`;
  const wrapped = ["  return (", open, ...inner.map((l) => (l ? `  ${l}` : l)), `    </${wrapper}>`, "  );"];
  const next = [...lines.slice(0, ret), ...wrapped, ...lines.slice(last + 1)].join("\n");
  return { source: source.slice(0, start) + next + source.slice(end) };
};

/** Undo wrapReturn: drop the wrapper lines and dedent what was inside. */
const unwrapReturn = (source: string, wrapper: string) => {
  const lines = source.split("\n");
  const out: string[] = [];
  let inside = false;
  for (const l of lines) {
    if (new RegExp(`^\\s*<${wrapper} data=`).test(l)) { inside = true; continue; }
    if (inside && new RegExp(`^\\s*</${wrapper}>`).test(l)) { inside = false; continue; }
    out.push(inside && l.startsWith("  ") ? l.slice(2) : l);
  }
  // A one-line render was wrapped as `return (` + 1 line + `);`: put it back on one line.
  return out
    .join("\n")
    .replace(/\n( {2})return \(\n {4}(<[^\n]*\/>)\n {2}\);/g, "\n$1return $2;");
};

const firstExisting = (dir: string, names: string[]) => names.map((n) => join(dir, n)).find(existsSync);

/** Files under src/libs that define `fragment <Type> on <Type> {`. */
const findFragmentFiles = (root: string, type: string): string[] => {
  const re = new RegExp(`fragment ${escape(type)} on ${escape(type)} \\{`);
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.tsx?$/.test(name) && re.test(read(p))) out.push(p);
    }
  };
  walk(join(root, "src/libs"));
  return out;
};

const write = (project: Project, file: string, next: string, res: CodeChange) => {
  if (next === read(file)) return;
  writeFileSync(file, next);
  res.changed.push(relative(project.root, file));
};

const optimizeBlock = (project: Project, c: Component, on: boolean, res: CodeChange) => {
  const dir = join(project.paths.cfLib, "lib", c.dir);
  const services = firstExisting(dir, ["services.ts", "services.tsx"]);
  // 1.4+: server.tsx; earlier projects keep the server component in index.tsx.
  const server = firstExisting(dir, ["server.tsx", "index.tsx"]);
  const client = firstExisting(dir, ["client.tsx"]);

  if (services) {
    let s = read(services);
    if (!on) s = stripMarked(s);
    else if (!s.includes(MARK)) {
      // The entry query: `<contentType>(id: $id, …) {`
      const re = new RegExp(`\\n([ \\t]*)${escape(c.contentType)}\\(\\s*id:\\s*\\$id[^)]*\\)\\s*\\{`);
      const next = insertSelection(s, re, () => `ntExperiencesCollection(limit: ${EXPERIENCES_LIMIT}) { items { ...NtExperience } }`);
      if (next) s = addImport(next, FRAGMENT_IMPORT);
      else res.manual.push(`${relative(project.root, services)}: add \`ntExperiencesCollection(limit: ${EXPERIENCES_LIMIT}) { items { ...NtExperience } }\` to the ${c.contentType}(id: $id) query (and \${NtExperienceFragment})`);
    }
    write(project, services, s, res);
  } else if (on) res.manual.push(`${c.dir}: no services file; select ntExperiencesCollection where the entry is queried`);

  const files: [string | undefined, string, string, (scope: string) => string | undefined][] = [
    [server, `Cf${c.name}Server`, "OptimizedBlock", (scope) => scope.match(/(\w+) = await \w+/)?.[1]],
    [client, `Cf${c.name}Client`, "OptimizedBlockClient", (scope) => scope.match(/const (\w+) = useContentfulLiveUpdates/)?.[1]],
  ];
  for (const [file, fn, wrapper, dataVar] of files) {
    if (!file) continue;
    const importLine = `import { ${wrapper} } from "@aces/optimization/${wrapper === "OptimizedBlock" ? "block-server" : "block-client"}"; // ${MARK}`;
    let s = read(file);
    if (on) {
      const r = wrapReturn(s, fn, wrapper, dataVar);
      if (r.error) {
        res.manual.push(`${relative(project.root, file)}: ${r.error}. Wrap the render in <${wrapper} data={…} id={id} lang={lang} preview={preview}>`);
        continue;
      }
      s = addImport(r.source!, importLine);
    } else {
      s = stripMarked(unwrapReturn(s, wrapper));
    }
    write(project, file, s, res);
  }
};

const optimizeNested = (project: Project, c: Component, on: boolean, res: CodeChange) => {
  const files = findFragmentFiles(project.root, c.key);
  if (!files.length && on) {
    res.manual.push(`No \`fragment ${c.key} on ${c.key}\` found: nested components need a \`${c.key}\` fragment spreading \`...${c.key}Fields\` (see the Button fragment)`);
    return;
  }
  for (const file of files) {
    let s = read(file);
    if (!on) {
      s = cleanupFragmentRefs(
        s
          .split("\n")
          .filter((l) => !(l.includes(MARK) && l.includes(`... on ${c.key} {`)))
          .join("\n"),
      );
    } else if (!s.includes(`on ${c.key} { ...${c.key}Fields } } } } } # ${MARK}`)) {
      const re = new RegExp(`\\n([ \\t]*)fragment ${escape(c.key)} on ${escape(c.key)} \\{`);
      const next = insertSelection(
        s,
        re,
        () =>
          `ntExperiencesCollection(limit: ${NESTED_EXPERIENCES_LIMIT}) { items { ...NtExperience ntVariantsCollection(limit: ${VARIANTS_LIMIT}) { items { ... on ${c.key} { ...${c.key}Fields } } } } }`,
      );
      if (!next) continue;
      s = addImport(next, FRAGMENT_IMPORT);
    }
    write(project, file, s, res);
  }
};

/** Add (on) or remove (off) the Optimization code in these components' files. */
export const optimizeComponentCode = (project: Project, keys: string[], on: boolean): CodeChange => {
  const res: CodeChange = { changed: [], manual: [] };
  for (const key of keys) {
    const c = componentOf(project, key);
    if (c.nested) optimizeNested(project, c, on, res);
    else optimizeBlock(project, c, on, res);
  }
  return res;
};

/** Is the component's code optimized (marker in its query)? For doctor / sync checks. */
export const isComponentCodeOptimized = (project: Project, key: string): boolean => {
  const c = componentOf(project, key);
  if (c.nested) return findFragmentFiles(project.root, c.key).some((f) => read(f).includes(MARK));
  const services = firstExisting(join(project.paths.cfLib, "lib", c.dir), ["services.ts", "services.tsx"]);
  return Boolean(services && read(services).includes(MARK));
};
