import { log } from "../lib/log.js";
import { loadProject, loadRegistry, requireCma } from "../lib/project.js";
import { upsertPreviewEnvironment, type PreviewConfiguration } from "../lib/contentful.js";
import { CliError } from "../lib/log.js";
import { previewSecret } from "../lib/secret.js";

/** Build Live Preview URLs from aces.config.ts + the component registry. */
export const buildPreviewConfigurations = async (
  project: Awaited<ReturnType<typeof loadProject>>,
  siteUrl: string,
  secret: string,
): Promise<PreviewConfiguration[]> => {
  const fill = (path: string) =>
    `${siteUrl.replace(/\/$/, "")}${path.replace("{secret}", encodeURIComponent(secret))}`;

  const configs = new Map<string, string>();
  const { previews } = project.config.contentful;
  // Config keys are content type ids ("page", "article", "apps").
  for (const [contentType, path] of Object.entries(previews)) {
    configs.set(contentType, fill(path));
  }
  // Every registered component previews on its own via /api/draft/entries.
  for (const c of await loadRegistry(project)) {
    if (!configs.has(c.contentType)) {
      configs.set(
        c.contentType,
        fill("/api/draft/entries?secret={secret}&id={entry.sys.id}&locale={locale}"),
      );
    }
  }
  return [...configs].map(([contentType, url]) => ({
    contentType,
    url,
    enabled: true,
    example: false,
  }));
};

export async function previewsCommand(opts: { siteUrl?: string }) {
  const project = await loadProject();
  const creds = requireCma(project.env);
  const siteUrl = opts.siteUrl || project.config.site.url || project.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) throw new CliError("Missing site URL (--site-url or NEXT_PUBLIC_SITE_URL).");
  const secret = previewSecret(project.env);
  if (!secret) throw new CliError("Missing CF_PREVIEW_SECRET (run `aces setup`).");

  log.step(`Live Preview URLs → ${siteUrl}`);
  const configs = await buildPreviewConfigurations(project, siteUrl, secret);
  const result = await upsertPreviewEnvironment(creds, configs);
  log.ok(`Preview environment ${result} (${configs.length} content types)`);
}
