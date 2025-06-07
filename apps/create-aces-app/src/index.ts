#!/usr/bin/env node

import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import chalk from "chalk";
import inquirer from "inquirer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type TemplateKey = "Contentful Web";

const templates: Record<TemplateKey, string> = {
  "Contentful Web": "contentful-web",
};

async function run() {
  const projectName = process.argv[2];

  if (!projectName) {
    console.log(chalk.red("❌ Please provide a project name."));
    process.exit(1);
  }

  const { templateKey } = await inquirer.prompt<{ templateKey: TemplateKey }>([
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
    console.error(chalk.red(`❌ Template not found: ${templateDir}`));
    process.exit(1);
  }

  fs.copySync(templateDir, targetDir);
  console.log(
    chalk.green(
      `✅ Created ${projectName} from ${templates[templateKey]} template.`
    )
  );

  execSync("npm install", { cwd: targetDir, stdio: "inherit" });
}

run();
