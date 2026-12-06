import { log } from "../lib/log.js";
import { loadProject, previewBaseUrl, requireCma } from "../lib/project.js";
import { upsertPreviewEnvironment, type PreviewConfiguration } from "../lib/contentful.js";
import { CliError } from "../lib/log.js";
import { previewSecret } from "../lib/secret.js";

/**
 * Live Preview is for pages: a project without page types (the None template
 * until `aces page add`) has no route to preview, so nothing is written.
 */
export const hasPreviewablePages = (project: Awaited<ReturnType<typeof loadProject>>) =>
  Object.keys(project.config.pageTypes).length > 0;

export const NO_PAGES_HINT = "No page types yet, so no Live Preview URLs: `aces page add` adds the first, then run `aces previews`.";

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
  if (!hasPreviewablePages(project)) {
    log.info(NO_PAGES_HINT);
    return;
  }
  const creds = requireCma(project.env);
  const siteUrl = previewBaseUrl(project, opts.siteUrl);
  const secret = previewSecret(project.env);
  if (!secret) throw new CliError("Missing CF_PREVIEW_SECRET (run `aces setup`).");

  log.step(`Live Preview URLs → ${siteUrl}`);
  const configs = buildPreviewConfigurations(project, siteUrl, secret);
  const result = await upsertPreviewEnvironment(creds, configs);
  log.ok(`Preview environment ${result} (${configs.length} content types)`);
}
