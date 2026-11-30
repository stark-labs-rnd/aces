#!/usr/bin/env node
import { Command } from "commander";

import { componentAddCommand } from "./commands/component.js";
import { exportCommand, importCommand } from "./commands/data.js";
import { doctorCommand } from "./commands/doctor.js";
import { previewsCommand } from "./commands/previews.js";
import { setupCommand } from "./commands/setup.js";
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
  .option("--gtm-id <id>", "Google Tag Manager ID")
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

const component = program.command("component").description("cf-* components");
component
  .command("add <name>")
  .description("Scaffold a component, register it, and create its Contentful content type")
  .option("--no-model", "Only scaffold code; don't touch Contentful")
  .action(componentAddCommand);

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
