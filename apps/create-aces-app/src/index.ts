#!/usr/bin/env node

import fs from "fs-extra";
import path from "path";
import { globby } from "globby";
import { fileURLToPath } from "url";
import chalk from "chalk";
import inquirer from "inquirer";
import ora from "ora";
import { execSync } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

enum Templates {
  // ContentfulWeb = "Contentful Web",
  ContentfulWebPrototype = "Contentful Web Prototype",
}

const templates: Record<Templates, string> = {
  // [Templates.ContentfulWeb]: "contentful-web",
  [Templates.ContentfulWebPrototype]: "contentful-web-prototype",
};

async function run() {
  const projectName = process.argv[2];

  if (!projectName) {
    console.log(chalk.red("❌ Please provide a project name."));
    process.exit(1);
  }

  const { templateKey } = await inquirer.prompt<{ templateKey: Templates }>([
    {
      type: "list",
      name: "templateKey",
      message: "Which accelerator would you like to use?",
      choices: Object.keys(templates),
    },
  ]);

  const templateDir = path.join(
    __dirname,
    `../templates/${templates[templateKey]}`
  );
  const targetDir = path.resolve(process.cwd(), projectName);

  if (!fs.existsSync(templateDir)) {
    console.error(chalk.red(`❌ Accelerator not found: ${templateDir}`));
    process.exit(1);
  }

  const spinner = ora("Launching the ACES...").start();

  const includePatterns = [
    "**/*",
    "!node_modules/**",
    "!**/node_modules/**",
    "!**/.git/**",
    "!**/.next/**",
    "!**/.turbo/**",
    "!**/.DS_Store",
    "!**/dist/**",
  ];

  const files = await globby(includePatterns, {
    cwd: templateDir,
    dot: true,
    followSymbolicLinks: false,
  });

  for (const file of files) {
    const src = path.join(templateDir, file);
    const dest = path.join(targetDir, file);
    await fs.ensureDir(path.dirname(dest));
    await fs.copyFile(src, dest);
  }

  spinner.succeed(
    chalk.green(`✅ Created ${projectName} on ACES ${templates[templateKey]}.`)
  );

  console.log("📦 Installing dependencies...");
  execSync(`pnpm install`, {
    cwd: targetDir,
    stdio: "inherit",
  });

  // if (templateKey === Templates.ContentfulWeb) {
  //   console.log("⚙️ Creating your ACES Contentful Website...");
  //   execSync(`npx create-site ${projectName}`, {
  //     cwd: targetDir,
  //     stdio: "inherit",
  //   });
  // } else
  if (templateKey === Templates.ContentfulWebPrototype) {
    console.log("⚙️ Creating your Prototype Site...");
    execSync(`pnpm run create-site`, {
      cwd: targetDir,
      stdio: "inherit",
    });
  }
}

run();
