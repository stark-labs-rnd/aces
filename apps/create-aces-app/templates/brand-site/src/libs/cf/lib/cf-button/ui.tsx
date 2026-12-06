"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { useUIState } from "@aces/store";
import { CfBaseComponent, CfLinkProps, isCfLink } from "@aces/types";
import { generateId } from "@aces/utils";
import { Button, ButtonVariant, Icon, IconEnum } from "@aces/ui";
import { CfLink } from "@aces/cf/lib/cf-link/ui";
import { CfModalClient } from "@aces/cf/lib/cf-modal/client";
import { useOptimizedNested } from "@aces/optimization/nested";
import { CfModalUIProps } from "@aces/cf/lib/cf-modal/ui";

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

export interface CfButtonUIProps extends CfBaseComponent {
  title: string;
  link: CfLinkProps | CfModalUIProps;
  buttonStyle: ButtonStyleType;
  rightIcon?: IconEnum;
  fullWidth?: boolean;
  fullWidthMobile?: boolean;
  /** Layout classes for the button (e.g. `justify-between`). */
  className?: string;
}

export interface CfButtonViewProps extends CfBaseComponent {
  title: string;
  variant: ButtonVariant;
  rightIcon?: IconEnum;
  fullWidth?: boolean;
  fullWidthMobile?: boolean;
  className?: string;
  onClick?: () => void;
}

export const CfButtonUI = (baseline: CfButtonUIProps) => {
  // Optimization: the visitor's variant of this Button (no-op when not optimized).
  const resolved = useOptimizedNested({
    ...baseline,
    sys: { id: baseline.id },
  });
  // Empty variant: render nothing (checked after the other hooks).
  const hidden = !resolved;
  const current = resolved ?? baseline;
  const {
    internalTitle,
    title,
    link,
    buttonStyle,
    rightIcon,
    fullWidth,
    fullWidthMobile,
    className,
    __typename,
    lang,
    preview,
  } = current === baseline ? baseline : { ...baseline, ...current };
  const id =
    current === baseline
      ? baseline.id
      : ((current as { sys?: { id: string } }).sys?.id ?? baseline.id);
  const variant = buttonStyles[buttonStyle];

  const { setActiveModal } = useUIState();

  const isCfModal = (link: any): link is CfModalUIProps => {
    return !!link && "internalTitle" in link;
  };

  if (hidden || !Button || !variant) return null;

  if (isCfLink(link)) {
    return (
      <CfLink
        link={link}
        lang={lang}
        className={fullWidth ? "w-full" : undefined}
      >
        <CfButtonView
          internalTitle={internalTitle}
          title={title}
          variant={variant}
          rightIcon={rightIcon}
          fullWidth={fullWidth}
          fullWidthMobile={fullWidthMobile}
          className={className}
          __typename={__typename}
          id={id}
          lang={lang}
          preview={preview}
        />
      </CfLink>
    );
  }

  if (isCfModal(link)) {
    return (
      <>
        <CfButtonView
          internalTitle={internalTitle}
          title={title}
          variant={variant}
          rightIcon={rightIcon}
          fullWidth={fullWidth}
          fullWidthMobile={fullWidthMobile}
          className={className}
          onClick={() => setActiveModal(generateId(link.internalTitle))}
          __typename={__typename}
          id={id}
          lang={lang}
          preview={preview}
        />
        <CfModalClient id={link?.sys?.id || ""} lang={lang} preview={preview} />
      </>
    );
  }
};

const CfButtonView = ({
  internalTitle,
  title,
  variant,
  rightIcon,
  fullWidth,
  fullWidthMobile,
  className,
  onClick,
  __typename,
  id,
  lang,
}: CfButtonViewProps) => {
  return (
    <Button
      id={generateId(internalTitle)}
      data-component={__typename}
      variant={variant}
      fullWidth={fullWidth}
      fullWidthMobile={fullWidthMobile}
      onClick={onClick}
      className={className}
      endIcon={
        rightIcon && (
          // Color comes from the skin ([data-slot="button-icon"]).
          <Icon
            icon={rightIcon as IconEnum}
            className={
              rightIcon === "ArrowForward" ? "ml-2 -rotate-45" : "ml-2"
            }
          />
        )
      }
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "title",
        locale: lang,
      })}
    >
      {title}
    </Button>
  );
};
