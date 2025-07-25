#!/usr/bin/env ts-node

import { execSync } from "child_process";
import dotenv from "dotenv";
import path from "path";

// Load environment variables from .env file
dotenv.config();

// Parse CLI args
const args = process.argv.slice(2);
const importFileFlagIndex = args.indexOf("--importFile");

if (importFileFlagIndex === -1 || !args[importFileFlagIndex + 1]) {
  console.error(
    "❌  Missing required '--importFile' flag with path to JSON file."
  );
  console.error("Example: npx import-models --importFile models/schema.json");
  process.exit(1);
}

const importFilePath = args[importFileFlagIndex + 1];

// Resolve the file path from current working directory
const importFile = path.resolve(process.cwd(), importFilePath);

// Environment variables
const newSpaceId = process.env.NEXT_PUBLIC_CF_SPACE;
const newEnvId = process.env.NEXT_PUBLIC_CF_ENVIRONMENT || "master";
const managementToken = process.env.NEXT_CF_CMA_TOKEN;

if (!newSpaceId || !managementToken) {
  console.error(
    "❌  Please set NEXT_PUBLIC_CF_SPACE and NEXT_CF_CMA_TOKEN environment variables."
  );
  process.exit(1);
}

// Contentful CLI import command
const command = `contentful space import --space-id ${newSpaceId} --environment-id ${newEnvId} --management-token ${managementToken} --content-file "${importFile}" --content-model-only`;

try {
  execSync(command, { stdio: "inherit" });
  console.log("✅ Content import completed successfully.");
} catch (error) {
  console.error("❌  Error during content import:", error);
  process.exit(1);
}
