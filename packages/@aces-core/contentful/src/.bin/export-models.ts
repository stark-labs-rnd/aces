#!/usr/bin/env ts-node

import * as dotenv from "dotenv";
import { execSync } from "child_process";

// Load environment variables from .env
dotenv.config();

const spaceId = process.env.NEXT_PUBLIC_CF_SPACE;
const managementToken = process.env.NEXT_CF_MANAGEMENT_TOKEN;

if (!spaceId || !managementToken) {
  console.error(
    "❌  Please set NEXT_PUBLIC_CF_SPACE and NEXT_CF_MANAGEMENT_TOKEN environment variables."
  );
  process.exit(1);
}

const exportDir = "./";
const exportFile = "models-export.json";
const command = `contentful space export --content-model-only --space-id ${spaceId} --management-token ${managementToken} --content-file ${exportFile} --skip-content`;

try {
  execSync(command, { stdio: "inherit" });
  console.log("🎉 Contentful content model export completed successfully!");
} catch (error) {
  console.error("❌ Error during Contentful content model export:", error);
  process.exit(1);
}
