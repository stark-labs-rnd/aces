import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent, Nested } from "@aces/types";
import { generateId } from "@aces/utils";
import { componentSpacing } from "@aces/theme";
import { Box, Container } from "@aces/ui";

import style from "./style.module.css";

export interface CfVideoProps extends Omit<CfBaseComponent, "internalTitle">, Nested {
  title?: string;
  url?: string | null;
  file?: { url: string; contentType?: string } | null;
  posterImage?: { image?: { url: string } | null; altText?: string } | null;
  transcript?: string | null;
}

type Source =
  | { kind: "iframe"; src: string }
  | { kind: "file"; src: string; type?: string };

const FILE = /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i;

/** YouTube / Vimeo URLs -> privacy-friendly embeds; files -> <video>. */
export const videoSource = (
  url?: string | null,
  file?: CfVideoProps["file"],
): Source | undefined => {
  if (file?.url) return { kind: "file", src: file.url, type: file.contentType };
  if (!url) return undefined;
  const youtube = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  if (youtube) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${youtube[1]}` };
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vimeo) return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}` };
  if (FILE.test(url) || url.includes("videos.ctfassets.net")) return { kind: "file", src: url };
  return { kind: "iframe", src: url };
};

export const CfVideo = ({
  title,
  url,
  file,
  posterImage,
  transcript,
  nested,
  __typename,
  id,
  lang,
}: CfVideoProps) => {
  const source = videoSource(url, file);
  if (!source) return null;
  const poster = posterImage?.image?.url;

  return (
    <Box
      id={generateId(title || id)}
      data-component={__typename}
      marginY={{
        xs: !nested ? componentSpacing.xs : 0,
        md: !nested ? componentSpacing.md : 0,
      }}
    >
      <Container nested={nested}>
        <div
          className={style.video}
          {...ContentfulLivePreview.getProps({ entryId: id, fieldId: file ? "file" : "url", locale: lang })}
        >
          {source.kind === "file" ? (
            <video controls preload="metadata" poster={poster} aria-label={title}>
              <source src={source.src} type={source.type} />
            </video>
          ) : (
            <iframe
              src={source.src}
              title={title || "Video"}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
        {transcript && (
          <details className={style.transcript}>
            <summary>Transcript</summary>
            <p
              {...ContentfulLivePreview.getProps({ entryId: id, fieldId: "transcript", locale: lang })}
            >
              {transcript}
            </p>
          </details>
        )}
      </Container>
    </Box>
  );
};
