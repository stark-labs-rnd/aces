import { log } from "../lib/log.js";
import { loadProject, requireCma } from "../lib/project.js";
import { upsertPreviewEnvironment, type PreviewConfiguration } from "../lib/contentful.js";
import { CliError } from "../lib/log.js";
import { previewSecret } from "../lib/secret.js";

/** Live Preview URLs from aces.config.ts: page types, contentful.previews, components. */
export const buildPreviewConfigurations = (
  project: Awaited<ReturnType<typeof loadProject>>,
  siteUrl: string,
  secret: string,
): PreviewConfiguration[] => {
  const fill = (path: string) =>
    `${siteUrl.replace(/\/$/, "")}${path.replace("{secret}", encodeURIComponent(secret))}`;

  const configs = new Map<string, string>();
  const { config } = project;
  for (const pt of Object.values(config.pageTypes)) configs.set(pt.contentType, fill(pt.preview));
  // contentful.previews keys are content type ids (e.g. "apps"); they win.
  for (const [contentType, path] of Object.entries(config.contentful.previews)) {
    configs.set(contentType, fill(path));
  }
  // Every component previews on its own via /api/draft/entries.
  for (const c of Object.values(config.components)) {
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
  const configs = buildPreviewConfigurations(project, siteUrl, secret);
  const result = await upsertPreviewEnvironment(creds, configs);
  log.ok(`Preview environment ${result} (${configs.length} content types)`);
}
