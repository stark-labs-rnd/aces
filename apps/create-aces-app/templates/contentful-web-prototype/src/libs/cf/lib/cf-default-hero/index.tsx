import {
  CfBaseComponent,
  CfComponentBaseProps,
  CfFetchById,
  CfImageProps,
  CfRenderMode,
} from "@aces/types";

import { CfDefaultHeroServer } from "./server";
import { CfDefaultHeroClient } from "./client";
import { CfDefaultHeroUI } from "./ui";
import { CfDefaultHeroSkeleton } from "./skeleton";

export type CfDefaultHeroProps =
  | ({ render?: "server" | "client" } & CfComponentBaseProps)
  | ({ render: "ui" } & CfDefaultHeroPropsUI)
  | { render: "skeleton" };

export interface CfDefaultHeroPropsUI extends CfBaseComponent {
  headline?: string;
  subhead?: string;
  media?: CfImageProps;
}

export const CfDefaultHero = ({
  render = "server",
  ...props
}: CfDefaultHeroProps & { render?: CfRenderMode }) => {
  switch (render) {
    case "server":
      return <CfDefaultHeroServer {...(props as CfFetchById)} />;
    case "client":
      return <CfDefaultHeroClient {...(props as CfFetchById)} />;
    case "ui":
      return <CfDefaultHeroUI {...(props as CfDefaultHeroPropsUI)} />;
    case "skeleton":
      return <CfDefaultHeroSkeleton />;
    default:
      throw new Error(`Unsupported render mode: ${render}`);
  }
};
