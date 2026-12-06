import { relative } from "node:path";
import { select } from "@inquirer/prompts";
import { RICH_TEXT_BODY } from "@aces-core/core/config";

import { editConfig, section } from "../lib/config-edit.js";
import { ensurePageTypeContentType } from "../lib/contentful.js";
import { CliError, log } from "../lib/log.js";
import { loadProject, requireCma } from "../lib/project.js";
import { pageTypeNames, scaffoldPageType } from "../lib/scaffold.js";
import { ensureModules } from "../lib/modules.js";
import { hasPageType, pageBodyRules } from "../lib/sync.js";
import { runSync, syncContentful } from "./sync.js";

export interface PageAddOptions {
  /** A pageBodies key or "richText". */
  body?: string;
  listing?: boolean;
  /** URL segment (default: kebab-case plural, e.g. case-studies). */
  path?: string;
  /** Specialty Page value for the listing (default: "<Plural> Listing"). */
  specialtyPage?: string;
  /** One-line description of the content type, shown to editors. */
  description?: string;
  model: boolean;
  yes?: boolean;
}

const input = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[^a-zA-Z0-9]+/g, " ").trim().toLowerCase();

export async function pageAddCommand(name: string, opts: PageAddOptions) {
  let project = await loadProject();
  const n = pageTypeNames(name);
  const key = n.camel;
  if (n.display.toLowerCase() !== input(name)) log.info(`Page type "${n.display}" (content type ${n.contentType}, URLs /${n.segment})`);
  if (project.config.pageTypes[key]) throw new CliError(`pageTypes.${key} already exists.`);

  const bodies = Object.entries(project.config.pageBodies);
  let body = opts.body;
  if (!body) {
    if (opts.yes || !process.stdin.isTTY) body = project.config.pageBodies.default ? "default" : RICH_TEXT_BODY;
    else {
      body = await select({
        message: `Body for ${n.display}`,
        choices: [
          ...bodies.map(([k, b]) => ({ value: k, name: `${b.title} (${k})`, description: b.components.join(", ") })),
          { value: RICH_TEXT_BODY, name: "Rich text", description: "A single rich text field" },
        ],
      });
    }
  }
  if (body !== RICH_TEXT_BODY && !project.config.pageBodies[body]) {
    throw new CliError(`Unknown body "${body}". Use one of: ${[...bodies.map(([k]) => k), RICH_TEXT_BODY].join(", ")} (or create one with \`aces page-body add\`).`);
  }

  const segment = (opts.path ?? n.segment).replace(/^\/+|\/+$/g, "");
  const richText = body === RICH_TEXT_BODY;
  const bodyField = richText ? "body" : "pageBody";
  const route = `/${segment}/[slug]`;
  const listing = opts.listing ? `/${segment}` : undefined;
  const specialtyPage = listing ? (opts.specialtyPage ?? `${n.plural} Listing`) : undefined;
  if (specialtyPage) {
    const taken = ["Homepage", ...Object.values(project.config.pageTypes).map((pt) => pt.specialtyPage)];
    if (taken.includes(specialtyPage)) throw new CliError(`Specialty Page "${specialtyPage}" is already used (pass --specialty-page).`);
  }

  if (listing && !hasPageType(project)) {
    throw new CliError("--listing needs the built-in Page type (listings are Specialty Pages), which this project doesn't have. Add the page type without --listing.");
  }
  // A None project grows the code the page type needs: Metadata, a body renderer, Pagination.
  const added = await ensureModules(project, ["metadata", richText ? "cf" : "page-body", ...(listing ? ["pagination"] : [])], {
    model: opts.model,
  });
  if (added.length) project = await loadProject();

  log.step(`Scaffolding ${n.display} (${route}${listing ? ` + ${listing}` : ""})`);
  const created = scaffoldPageType(project, n, {
    key,
    route,
    listing,
    richText,
    bodyField,
    pageSize: project.config.features.articles.pageSize,
  });
  for (const f of created) log.ok(relative(project.root, f));

  await editConfig(project.root, (config) => {
    section(config, "pageTypes")[key] = {
      title: n.display,
      contentType: n.contentType,
      route,
      ...(listing ? { listing, specialtyPage } : {}),
      body,
    };
  });
  log.ok(`aces.config.ts: pageTypes.${key}${specialtyPage ? ` (Specialty Page "${specialtyPage}")` : ""}`);

  project = await loadProject();
  await runSync(project, { quiet: true });

  if (!opts.model) {
    log.info(`Skipped Contentful. Create content type "${n.contentType}" (title, slug, ${bodyField}, seo), then run \`aces sync --contentful\`.`);
    log.warn(`Until "${n.contentType}" exists in Contentful, queries that fetch Internal Links fail (they reference its GraphQL type).`);
    return;
  }
  const creds = requireCma(project.env);
  log.step(`Contentful model in ${creds.spaceId}/${creds.environmentId}`);
  const rule = pageBodyRules(project).find((r) => r.pageType === key);
  await ensurePageTypeContentType(creds, {
    id: n.contentType,
    name: n.display,
    description: opts.description ?? `A ${n.display} page: its URL, SEO and ${richText ? "body copy" : "the components in its body"}.`,
    bodyField,
    richText,
    allowed: rule?.allowed ?? [],
  });
  await syncContentful(project);
  log.info("Run `aces models export` to save the model to contentful/models.json (`aces previews --site-url <url>` points Live Preview at another host).");
}
