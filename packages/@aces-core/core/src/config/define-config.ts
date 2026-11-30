import { AcesConfigSchema, type AcesConfig, type AcesConfigInput } from "./schema.js";

/**
 * Define the project config (aces.config.ts). Validates at import time so a
 * bad config fails the build with a readable message.
 */
export function defineAcesConfig(input: AcesConfigInput): AcesConfig {
  const result = AcesConfigSchema.safeParse(input);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid aces.config.ts:\n${issues}`);
  }
  return result.data;
}
