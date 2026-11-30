import { randomBytes } from "node:crypto";

export const previewSecret = (env: Record<string, string>) =>
  env.CF_PREVIEW_SECRET || env.NEXT_PUBLIC_CF_PREVIEW_SECRET || "";

export const generateSecret = () => randomBytes(24).toString("base64url");
