import type { CfFetchById } from "@aces/types";
import type { ButtonVariant } from "@aces/ui";

import { CfButton } from "./render";
import { fetchButton } from "./services";
import { ButtonSkeleton } from "./skeleton";

export enum ButtonStyleType {
  Primary = "Primary",
  PrimaryOutline = "Primary Outline",
  Knockout = "Knockout",
  KnockoutOutline = "Knockout Outline",
}

/** Contentful `buttonStyle` → Button variant (looks come from the skin). */
export const buttonStyles: Record<ButtonStyleType, ButtonVariant> = {
  [ButtonStyleType.Primary]: "primary",
  [ButtonStyleType.PrimaryOutline]: "outline",
  [ButtonStyleType.Knockout]: "secondary",
  [ButtonStyleType.KnockoutOutline]: "outline",
};

export const CfButtonServer = async ({ id, preview, lang }: CfFetchById) => {
  let data;

  try {
    data = await fetchButton(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <ButtonSkeleton />;
  }

  if (!data) {
    return <ButtonSkeleton />;
  }

  return (
    <CfButton
      internalTitle={data.internalTitle}
      ntExperiencesCollection={data.ntExperiencesCollection}
      title={data.title}
      link={data.link}
      buttonStyle={data.buttonStyle}
      rightIcon={data.rightIcon}
      fullWidthMobile={data.fullWidthMobile}
      __typename={data.__typename}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
