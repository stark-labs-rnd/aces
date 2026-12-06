#!/usr/bin/env node
import { moduleAddCommand, moduleListCommand } from "./commands/module.js";
import { readFileSync } from "node:fs";

import { Command } from "commander";

import { componentAddCommand } from "./commands/component.js";
import { exportCommand, importCommand } from "./commands/data.js";
import { doctorCommand } from "./commands/doctor.js";
import { previewsCommand } from "./commands/previews.js";
import { componentRemoveCommand, modelsDeleteCommand, pageBodyRemoveCommand, pageRemoveCommand } from "./commands/remove.js";
import { pageBodyAddCommand } from "./commands/page-body.js";
import {
  componentAddOptimizationCommand,
  componentRemoveOptimizationCommand,
  optimizationAddCommand,
} from "./commands/optimization.js";
import { pageAddCommand } from "./commands/page.js";
import { setupCommand } from "./commands/setup.js";
import { skinAddCommand, skinEjectCommand, skinRemoveCommand } from "./commands/skin.js";
import { syncCommand } from "./commands/sync.js";
import { CliError, log } from "./lib/log.js";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };

const program = new Command()
  .name("aces")
  .description("ACES framework CLI")
  .version(version);

program
  .command("setup")
  .description("Write .env.local, import the model and seed content, create Live Preview URLs, run doctor")
  .option("--space <id>", "Contentful space ID")
  .option("--environment <id>", "Contentful environment", undefined)
  .option("--delivery-token <token>", "Content Delivery API token (or CONTENTFUL_DELIVERY_TOKEN)")
  .option("--preview-token <token>", "Content Preview API token (or CONTENTFUL_PREVIEW_TOKEN)")
  .option("--management-token <token>", "Content Management API token (or CONTENTFUL_MANAGEMENT_TOKEN; avoids ps/history)")
  .option("--site-url <url>", "Deployed site URL for Live Preview (default: aces.config.ts site.url or http://localhost:3000)")
  .option("--app-id <id>", "App ID: the Apps entry this site reads (aces.config.ts site.appId)")
  .option("-y, --yes", "Never prompt; fail if a value is missing")
  .option("--no-models", "Skip the content model import")
  .option("--demo-content", "Import demo content (sample pages and navigation) (default with --yes)")
  .option("--no-demo-content", "Import only a minimal starter (Apps entry + empty Home page)")
  .option("--no-content", "Skip content import entirely")
  .option("--no-previews", "Skip Live Preview URLs")
  .action(setupCommand);

const models = program.command("models").description("Content model (contentful/models.json)");
models.command("import").description("Import the content model into the space").action(() => importCommand("models"));
models
  .command("delete <contentTypes...>")
  .description("Delete content types from the space and contentful/*.json (and strip links to them)")
  .option("--delete-entries", "Permanently delete their entries first (asks to confirm)")
  .option("--keep-model", "Keep them in contentful/*.json")
  .option("--force", "Allow types still in aces.config.ts")
  .option("-y, --yes", "Don't ask for confirmation")
  .action(modelsDeleteCommand);
models.command("export").description("Export the space's content model to contentful/models.json").action(() => exportCommand("models"));

const content = program.command("content").description("Seed content (contentful/content.json)");
content.command("import").description("Import seed content into the space").action(() => importCommand("content"));
content.command("export").description("Export entries and assets to contentful/content.json").action(() => exportCommand("content"));

program
  .command("previews")
  .description("Create or update Live Preview URLs from aces.config.ts and the component registry")
  .option("--site-url <url>", "Site URL (default: aces.config.ts site.url or http://localhost:3000)")
  .action(previewsCommand);

program
  .command("sync")
  .description("Validate aces.config.ts against the code and regenerate the component registry")
  .option("--check", "Change nothing; fail if anything is out of date (for CI)")
  .option("--contentful", "Also push page body rules, Specialty Pages, Internal Link targets and Live Preview URLs to Contentful")
  .option("--site-url <url>", "Site URL for Live Preview URLs (with --contentful)")
  .action(syncCommand);

const collect = (value: string, prev: string[] = []) => [...prev, ...value.split(",").map((s) => s.trim()).filter(Boolean)];

const component = program.command("component").description("cf components (aces.config.ts components)");
component
  .command("add <name>")
  .description("Scaffold a cf component, add it to aces.config.ts and create its Contentful content type")
  .option("--body <name>", "page body to allow it in; repeat or comma-separate (default: default)", collect)
  .option("--title <title>", "title shown in selectors")
  .option("--description <text>", "one-line description")
  .option("--optimization", "Bootstrap it with Contentful Optimization (default: ask, when installed)")
  .option("--no-optimization", "Don't add Optimization")
  .option("--no-model", "Only scaffold code; don't touch Contentful")
  .action(componentAddCommand);
component
  .command("add-optimization <names...>")
  .description("Optimize existing components (config flag, the component's query and render, nt_experiences field)")
  .option("--no-model", "Don't add the nt_experiences field in Contentful")
  .action(componentAddOptimizationCommand);
component
  .command("remove-optimization <names...>")
  .description("Stop optimizing components (keeps the nt_experiences field in Contentful)")
  .action(componentRemoveOptimizationCommand);
component
  .command("remove <name>")
  .alias("rm")
  .description("Delete a cf component: folder, exports, config and page body entries, model files")
  .option("--keep-model", "Keep the content type in contentful/*.json")
  .option("--contentful", "Also push page body rules, links and Live Preview URLs to Contentful")
  .option("--delete-content-type", "Also delete the content type in the space (kept if it has entries)")
  .option("--delete-entries", "Also delete the content type and permanently delete its entries (asks to confirm)")
  .option("--force", "Remove even if other code still uses it")
  .option("-y, --yes", "Don't ask for confirmation")
  .action(componentRemoveCommand);

const optimization = program.command("optimization").description("Contentful Optimization (Personalization)");
optimization
  .command("add")
  .description("Install Contentful Optimization: SDK, preview panel, env, config, optimized components")
  .option("--components <list>", "components to optimize: keys or titles, comma-separated, \"all\" or \"none\" (default: ask)")
  .option("--consent <mode>", "granted (default) or required (wait for setConsent(true))")
  .option("--no-model", "Don't add nt_experiences fields in Contentful")
  .option("-y, --yes", "Never prompt")
  .action(optimizationAddCommand);

const pageBody = program.command("page-body").description("Page bodies (aces.config.ts pageBodies)");
pageBody
  .command("add <name>")
  .description("Define a named list of components a page type can use as its body")
  .option("--components <list>", "component keys or titles, comma-separated, or \"all\" (default: ask)")
  .option("--title <title>", "title (default: from the name)")
  .option("-y, --yes", "Never prompt")
  .action(pageBodyAddCommand);
pageBody
  .command("remove <key>")
  .alias("rm")
  .description("Remove a page body from aces.config.ts (must not be used by a page type)")
  .option("-y, --yes", "Don't ask for confirmation")
  .action(pageBodyRemoveCommand);

const page = program.command("page").description("Page types (aces.config.ts pageTypes)");
page
  .command("add <name>")
  .description("Scaffold a routable page type (route, services, Live Preview) and its Contentful content type")
  .option("--body <name>", "a page body key, or \"richText\" (default: ask)")
  .option("--listing", "also scaffold a paginated listing page")
  .option("--path <segment>", "URL segment (default: kebab-case plural of the name)")
  .option("--specialty-page <value>", "Specialty Page value for the listing (default: \"<Plural> Listing\")")
  .option("--description <text>", "one-line description of the content type, shown to editors")
  .option("--no-model", "Only scaffold code; don't touch Contentful")
  .option("-y, --yes", "Never prompt")
  .action(pageAddCommand);
page
  .command("remove <key>")
  .alias("rm")
  .description("Delete a page type: routes, config entry, model files")
  .option("--keep-model", "Keep the content type in contentful/*.json")
  .option("--contentful", "Also push page body rules, links and Live Preview URLs to Contentful")
  .option("--delete-content-type", "Also delete the content type in the space (kept if it has entries)")
  .option("--delete-entries", "Also delete the content type and permanently delete its entries (asks to confirm)")
  .option("--force", "Allow removing the built-in Article page type")
  .option("-y, --yes", "Don't ask for confirmation")
  .action(pageRemoveCommand);

const mod = program
  .command("module")
  .description("Code modules (UI layer, cf components, Metadata, Page Body, Pagination): a None project starts without them; page/component/skin add bring what they need");
mod.command("list").alias("ls").description("List the modules and whether this project has them").action(moduleListCommand);
mod
  .command("add <names...>")
  .description("Add modules (and the ones they need): files, exports, packages, config and content types")
  .option("--no-model", "Only add code; don't create content types in Contentful")
  .action(moduleAddCommand);

const skin = program
  .command("skin")
  .description("The project's look: the ACES Base skin (src/styles/skin/) or Unstyled. Both keep the structure (src/styles/structure/)");
skin
  .command("add <name>")
  .description("Add the Base skin (\"base\": the ACES look) or the structure layer (\"structure\", for projects from before 1.3)")
  .option("--tokens", "also write the skin's token values (colors, fonts) over src/styles/tokens.css and fonts.ts")
  .option("--overwrite", "replace skin files the project already has")
  .action(skinAddCommand);
skin
  .command("remove")
  .description("Go Unstyled: delete src/styles/skin/ and its import (structure/ and custom/ are kept)")
  .option("--tokens", "also reset src/styles/tokens.css and fonts.ts to the neutral Unstyled values")
  .option("-y, --yes", "don't ask before deleting")
  .action(skinRemoveCommand);
skin
  .command("eject <name>")
  .description("Move one skin file (e.g. button) to src/styles/custom/ so it is yours")
  .action(skinEjectCommand);

program
  .command("doctor")
  .description("Check config, env, tokens and the Contentful space")
  .option("--json", "Machine-readable output")
  .action(doctorCommand);

program.parseAsync().catch((error: unknown) => {
  if (error instanceof CliError) log.error(error.message);
  else if ((error as { name?: string }).name === "ExitPromptError") log.error("Cancelled");
  else console.error(error);
  process.exit(1);
});
