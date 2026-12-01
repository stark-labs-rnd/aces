"use client";

import type { CfAlignment, CfBaseComponent, CfImageProps, CfRichText } from "@aces/types";

import type { CfButtonProps } from "../cf-button/render";
import { CfHeroBand } from "./band";
import { CfHeroOverlay } from "./overlay";

export type HeroBannerLayout = "Overlay" | "Band";

/** 🔷 Hero Banner: the full-width lead section, as an image Overlay or a coloured Band. */
export interface CfHeroBannerProps extends CfBaseComponent {
  layout?: HeroBannerLayout | null;
  headline?: string;
  /** Short intro text (Overlay). */
  subhead?: string;
  /** Rich text body (Band). */
  bodyCopy?: CfRichText;
  buttonsCollection?: { items: CfButtonProps[] };
  media: CfImageProps;
  /** Overlay: darken the whole image and center the text. */
  fullOverlay?: boolean;
  /** Overlay: shorter height. */
  slim?: boolean;
  /** Band: media position. */
  mediaAlignment?: CfAlignment;
  /** Band: Primary / Secondary / Neutral. */
  theme?: string;
}

export const CfHeroBanner = ({ layout, media, ...props }: CfHeroBannerProps) =>
  layout === "Band" ? (
    <CfHeroBand
      {...props}
      media={media}
      mediaAlignment={props.mediaAlignment ?? "Right"}
      theme={props.theme ?? "Primary"}
    />
  ) : (
    <CfHeroOverlay {...props} image={media} fullOverlay={props.fullOverlay ?? false} slim={props.slim ?? false} />
  );
