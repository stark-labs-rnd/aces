"use client";

import { CSSProperties, useState } from "react";

import { defaultLocale } from "@aces/i18n";
import { CfLinkProps } from "@aces/types";
import { typography } from "@aces/theme";
import { FlexBox, Icon, Text } from "@aces/ui";
import { showsExternalIcon } from "@aces/cf/lib/cf-link/resolve";
import { CfLink } from "@aces/cf/lib/cf-link/render";

interface MenuLinkProps {
  link: CfLinkProps;
  title: string;
  lang: string;
  fontSize?: string;
  fontFamily?: string;
  style?: CSSProperties;
  hoverEffect?: boolean;
}

export const MenuLink = ({
  link,
  title,
  lang = defaultLocale,
  fontSize,
  fontFamily,
  style,
  hoverEffect = false,
}: MenuLinkProps) => {
  const [hover, setHover] = useState(false);

  const handleHover = (hover: boolean) => {
    if (hoverEffect) {
      setHover(hover);
    }
  };

  return (
    <CfLink
      link={link}
      lang={lang}
      style={style}
      onMouseEnter={() => handleHover(true)}
      onMouseLeave={() => handleHover(false)}
    >
      <FlexBox alignItems="center">
        <Text
          style={{
            fontSize: fontSize,
            fontFamily: fontFamily,
            transition: "color 100ms",
            color: hover ? typography.link.color : "inherit",
          }}
        >
          {title}
        </Text>
        {showsExternalIcon(link) && (
          <Icon
            icon="OpenInNew"
            size={16}
            marginLeft={2}
            color={hover ? typography.link.color : "inherit"}
            aria-label="opens in new window"
            role="img"
            aria-hidden={false}
          />
        )}
      </FlexBox>
    </CfLink>
  );
};
