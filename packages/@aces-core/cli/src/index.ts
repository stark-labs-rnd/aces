#!/usr/bin/env node
import { Command } from "commander";

import { componentAddCommand } from "./commands/component.js";
import { exportCommand, importCommand } from "./commands/data.js";
import { doctorCommand } from "./commands/doctor.js";
import { previewsCommand } from "./commands/previews.js";
import { pageBodyAddCommand } from "./commands/page-body.js";
import { pageAddCommand } from "./commands/page.js";
import { setupCommand } from "./commands/setup.js";
import { syncCommand } from "./commands/sync.js";
import { CliError, log } from "./lib/log.js";

const program = new Command()
  .name("aces")
  .description("ACES framework CLI")
  .version("0.2.0");

program
  .command("setup")
  .description("Write .env.local, import the model and seed content, create Live Preview URLs, run doctor")
  .option("--space <id>", "Contentful space ID")
  .option("--environment <id>", "Contentful environment", undefined)
  .option("--delivery-token <token>", "Content Delivery API token")
  .option("--preview-token <token>", "Content Preview API token")
  .option("--management-token <token>", "Content Management API token")
  .option("--site-url <url>", "Public site URL used in Live Preview URLs")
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
models.command("export").description("Export the space's content model to contentful/models.json").action(() => exportCommand("models"));

const content = program.command("content").description("Seed content (contentful/content.json)");
content.command("import").description("Import seed content into the space").action(() => importCommand("content"));
content.command("export").description("Export entries and assets to contentful/content.json").action(() => exportCommand("content"));

program
  .command("previews")
  .description("Create or update Live Preview URLs from aces.config.ts and the component registry")
  .option("--site-url <url>", "Override the site URL")
  .action(previewsCommand);

program
  .command("sync")
  .description("Validate aces.config.ts against the code and regenerate the component registry")
  .option("--check", "Change nothing; fail if anything is out of date (for CI)")
  .option("--contentful", "Also push page body rules and Live Preview URLs to Contentful")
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
  .option("--no-model", "Only scaffold code; don't touch Contentful")
  .action(componentAddCommand);

const pageBody = program.command("page-body").description("Page bodies (aces.config.ts pageBodies)");
pageBody
  .command("add <name>")
  .description("Define a named list of components a page type can use as its body")
  .option("--components <list>", "component keys or titles, comma-separated, or \"all\" (default: ask)")
  .option("--title <title>", "title (default: from the name)")
  .option("-y, --yes", "Never prompt")
  .action(pageBodyAddCommand);

const page = program.command("page").description("Page types (aces.config.ts pageTypes)");
page
  .command("add <name>")
  .description("Scaffold a routable page type (route, services, Live Preview) and its Contentful content type")
  .option("--body <name>", "a page body key, or \"richText\" (default: ask)")
  .option("--listing", "also scaffold a paginated listing page")
  .option("--path <segment>", "URL segment (default: kebab-case plural of the name)")
  .option("--no-model", "Only scaffold code; don't touch Contentful")
  .option("-y, --yes", "Never prompt")
  .action(pageAddCommand);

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
