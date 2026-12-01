"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { useUIState } from "@aces/store";
import {
  CfBaseComponent,
  CfLinkProps,
  CustomCssProps,
  isCfLink,
} from "@aces/types";
import { generateId } from "@aces/utils";
import { palette } from "@aces/theme";
import { Button, ButtonColor, ButtonVariant, Icon, IconEnum } from "@aces/ui";
import { buttonStyles, ButtonStyleType } from "@aces/cf/lib/cf-button/index";
import { CfLink } from "@aces/cf/lib/cf-link/render";
import { CfModalClient } from "@aces/cf/lib/cf-modal/index";
import { useOptimizedNested } from "@aces/optimization/nested";
import { CfModalProps } from "@aces/cf/lib/cf-modal/render";

export interface CfButtonProps extends CfBaseComponent {
  title: string;
  link: CfLinkProps | CfModalProps;
  buttonStyle: ButtonStyleType;
  rightIcon?: IconEnum;
  fullWidth?: boolean;
  fullWidthMobile?: boolean;
  customStyles?: CustomCssProps;
}

export interface CfButtonUiProps extends CfBaseComponent {
  title: string;
  style: {
    color: any;
    variant: any;
  };
  rightIcon?: IconEnum;
  fullWidth?: boolean;
  fullWidthMobile?: boolean;
  customStyles?: CustomCssProps;
  onClick?: () => void;
}

export const CfButton = (baseline: CfButtonProps) => {
  // Optimization: the visitor's variant of this Button (no-op when not optimized).
  const resolved = useOptimizedNested({ ...baseline, sys: { id: baseline.id } });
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
    customStyles,
    __typename,
    lang,
    preview,
  } = current === baseline ? baseline : { ...baseline, ...current };
  const id = current === baseline ? baseline.id : ((current as { sys?: { id: string } }).sys?.id ?? baseline.id);
  const style = buttonStyles[buttonStyle];

  const { setActiveModal } = useUIState();

  const isCfModal = (link: any): link is CfModalProps => {
    return !!link && "internalTitle" in link;
  };

  if (hidden || !Button || !style) return null;

  if (isCfLink(link)) {
    return (
      <CfLink
        link={link}
        lang={lang}
        style={{
          width: fullWidth ? "100%" : "auto",
        }}
      >
        <CfButtonUi
          internalTitle={internalTitle}
          title={title}
          style={style}
          rightIcon={rightIcon}
          fullWidth={fullWidth}
          fullWidthMobile={fullWidthMobile}
          customStyles={customStyles}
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
        <CfButtonUi
          internalTitle={internalTitle}
          title={title}
          style={style}
          rightIcon={rightIcon}
          fullWidth={fullWidth}
          fullWidthMobile={fullWidthMobile}
          customStyles={customStyles}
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

const CfButtonUi = ({
  internalTitle,
  title,
  style,
  rightIcon,
  fullWidth,
  fullWidthMobile,
  customStyles,
  onClick,
  __typename,
  id,
  lang,
  preview,
}: CfButtonUiProps) => {
  return (
    <Button
      id={generateId(internalTitle)}
      data-component={__typename}
      color={style.color}
      variant={style.variant}
      fullWidth={fullWidth}
      fullWidthMobile={fullWidthMobile}
      onClick={onClick}
      endIcon={
        rightIcon && (
          <Icon
            icon={rightIcon as IconEnum}
            color={palette.primary.main}
            marginLeft={4}
            style={
              rightIcon === "ArrowForward"
                ? { transform: "rotate(-45deg)" }
                : {}
            }
          />
        )
      }
      style={customStyles}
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

export interface CfButtonListingProps extends CfBaseComponent {
  rightIcon?: IconEnum;
  title: string;
  link: CfLinkProps | CfModalProps;
  style: {
    color: ButtonColor;
    variant: ButtonVariant;
  };
}

export const CfButtonListing = ({
  id,
  lang,
  preview,
  internalTitle,
  __typename,
  rightIcon,
  title,
  link,
  style,
}: CfButtonListingProps) => {
  const isCfModal = (link: any): link is CfModalProps => {
    return !!link && "internalTitle" in link;
  };

  if (!Button || !style) return null;

  if (isCfLink(link)) {
    return (
      <CfLink link={link}>
        <Button
          key={generateId(internalTitle)}
          id={generateId(internalTitle)}
          data-component={__typename}
          color={style.color}
          variant={style.variant}
          style={{
            justifyContent: "space-between",
            border: "none",
            borderRadius: 0,
            width: "100%",
          }}
          endIcon={
            rightIcon && (
              <Icon
                icon={rightIcon as IconEnum}
                color={palette.primary.main}
                marginLeft={4}
                style={{ transform: "rotate(-45deg)" }}
              />
            )
          }
        >
          {title}
        </Button>
      </CfLink>
    );
  }
};
