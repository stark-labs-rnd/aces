"use client";

import { useState } from "react";
import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent, CfLinkProps } from "@aces/types";
import { palette, typography } from "@aces/theme";
import { FlexBox, Icon, InlineBox } from "@aces/ui";

import { CfLink } from "../cf-link/render";
import { useOptimizedNested } from "@aces/optimization/nested";
import { showsExternalIcon } from "../cf-link/resolve";

export interface CfHyperlinkProps extends CfBaseComponent {
  link: CfLinkProps;
  title: string;
  alignment?: string;
}

export const CfTextLink = (baseline: CfHyperlinkProps) => {
  // Optimization: the visitor's variant of this Hyperlink (no-op when not optimized).
  const resolved = useOptimizedNested({ ...baseline, sys: { id: baseline.id } });
  // Empty variant: render nothing (checked after the other hooks).
  const hidden = !resolved;
  const current = resolved ?? baseline;
  const { link, title, alignment, lang } = current === baseline ? baseline : { ...baseline, ...current };
  const id = current === baseline ? baseline.id : ((current as { sys?: { id: string } }).sys?.id ?? baseline.id);
  const [hover, setHover] = useState(false);
  const flexAlignment =
    alignment === "center"
      ? "center"
      : alignment === "right"
        ? "flex-end"
        : "flex-start";

  const handleHover = (hover: boolean) => {
    setHover(hover);
  };

  const content = (
    <FlexBox
      alignItems="center"
      justifyContent={flexAlignment}
      component="span"
      style={typography.link}
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "title",
        locale: lang,
      })}
    >
      <InlineBox
        style={{
          color: hover ? typography.link.color : palette.text.primary,
          textDecoration: "underline",
        }}
      >
        {title}
      </InlineBox>
      {showsExternalIcon(link) && (
        <Icon
          icon="OpenInNew"
          size={16}
          marginLeft={2}
          color={hover ? typography.link.color : "inherit"}
          aria-label="opens in new window"
          aria-hidden={false}
          role="img"
        />
      )}
    </FlexBox>
  );

  if (!link) return content;

  if (hidden) return null;

  return (
    <CfLink
      link={link}
      lang={lang}
      onMouseEnter={() => handleHover(true)}
      onMouseLeave={() => handleHover(false)}
      style={{ display: "inline-block" }}
    >
      {content}
    </CfLink>
  );
};
