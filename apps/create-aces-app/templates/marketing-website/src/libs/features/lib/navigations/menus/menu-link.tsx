"use client";

import { CSSProperties } from "react";

import { defaultLocale } from "@aces/i18n";
import { CfLinkProps } from "@aces/types";
import { FlexBox, Icon } from "@aces/ui";
import { showsExternalIcon } from "@aces/cf/lib/cf-link/resolve";
import { CfLink } from "@aces/cf/lib/cf-link/render";

interface MenuLinkProps {
  link: CfLinkProps;
  title: string;
  lang: string;
  /** Layout classes for the link (padding, display). */
  className?: string;
  /** Plain inline style for truly dynamic values; use className for layout. */
  style?: CSSProperties;
  /** Skin hook: the text takes the link color on hover (data-hover-effect). */
  hoverEffect?: boolean;
}

/**
 * Navigation link. Hooks: menu-link (data-hover-effect), menu-link-text.
 * Font size/family/case come from the skin per navigation
 * ([data-slot="main-nav"] [data-slot="menu-link-text"] …).
 */
export const MenuLink = ({
  link,
  title,
  lang = defaultLocale,
  className,
  style,
  hoverEffect = false,
}: MenuLinkProps) => {
  return (
    <CfLink link={link} lang={lang} className={className} style={style}>
      <FlexBox
        component="span"
        data-slot="menu-link"
        data-hover-effect={hoverEffect ? "" : undefined}
        className="items-center"
      >
        <span data-slot="menu-link-text">{title}</span>
        {showsExternalIcon(link) && (
          <Icon
            icon="OpenInNew"
            size={16}
            className="ml-2"
            aria-label="opens in new window"
            role="img"
          />
        )}
      </FlexBox>
    </CfLink>
  );
};
