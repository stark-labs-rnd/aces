import {
  CfBaseComponent,
  CfComponentBaseProps,
  CfFetchById,
  CfImageProps,
  CfRenderMode,
} from "@aces/types";

import { CfImageOverlayHeroServer } from "./server";
import { CfImageOveralyHeroClient } from "./client";
import { CfImageOverlayHeroUI } from "./ui";
import { CfImageOverlayHeroSkeleton } from "./skeleton";
import { CfButtonUIProps } from "../cf-button";

export type CfImageOverlayHeroProps =
  | ({ render?: "server" | "client" } & CfComponentBaseProps)
  | ({ render: "ui" } & CfImageOverlayHeroUIProps)
  | { render: "skeleton" };

export interface CfImageOverlayHeroUIProps extends CfBaseComponent {
  headline?: string;
  subhead?: string;
  buttonsCollection?: {
    items: CfButtonUIProps[];
  };
  image: CfImageProps;
  fullOverlay: boolean;
  slim: boolean;
}

export const CfImageOverlayHero = ({
  render = "server",
  ...props
}: CfImageOverlayHeroProps & { render?: CfRenderMode }) => {
  switch (render) {
    case "server":
      return <CfImageOverlayHeroServer {...(props as CfFetchById)} />;
    case "client":
      return <CfImageOveralyHeroClient {...(props as CfFetchById)} />;
    case "ui":
      return <CfImageOverlayHeroUI {...(props as CfImageOverlayHeroUIProps)} />;
    case "skeleton":
      return <CfImageOverlayHeroSkeleton />;
    default:
      throw new Error(`Unsupported render mode: ${render}`);
  }
};
