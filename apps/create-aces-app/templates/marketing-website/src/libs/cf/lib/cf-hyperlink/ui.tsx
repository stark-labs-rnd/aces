"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent, CfLinkProps } from "@aces/types";
import { FlexBox, Icon, InlineBox } from "@aces/ui";

import { CfLink } from "../cf-link/ui";
import { useOptimizedNested } from "@aces/optimization/nested";
import { showsExternalIcon } from "../cf-link/resolve";

export interface CfHyperlinkUIProps extends CfBaseComponent {
  link: CfLinkProps;
  title: string;
  alignment?: string;
}

const JUSTIFY: Record<string, string> = {
  center: "justify-center",
  right: "justify-end",
};

export const CfHyperlinkUI = (baseline: CfHyperlinkUIProps) => {
  // Optimization: the visitor's variant of this Hyperlink (no-op when not optimized).
  const resolved = useOptimizedNested({
    ...baseline,
    sys: { id: baseline.id },
  });
  // Empty variant: render nothing (checked after the other hooks).
  const hidden = !resolved;
  const current = resolved ?? baseline;
  const { link, title, alignment, lang } =
    current === baseline ? baseline : { ...baseline, ...current };
  const id =
    current === baseline
      ? baseline.id
      : ((current as { sys?: { id: string } }).sys?.id ?? baseline.id);
  const justify = (alignment && JUSTIFY[alignment]) || "justify-start";

  // Colors (label, hover, icon) come from the skin: skin/hyperlink.css.
  const content = (
    <FlexBox
      data-slot="hyperlink"
      data-align={alignment}
      component="span"
      className={`items-center ${justify}`}
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "title",
        locale: lang,
      })}
    >
      <InlineBox data-slot="hyperlink-label" className="underline">
        {title}
      </InlineBox>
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
  );

  if (!link) return content;

  if (hidden) return null;

  return (
    <CfLink link={link} lang={lang} className="inline-block">
      {content}
    </CfLink>
  );
};
