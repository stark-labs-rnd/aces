import "server-only";

import React from "react";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import { BLOCKS, INLINES, Node } from "@contentful/rich-text-types";

import type { CfAlignment } from "@aces/types";
import { defaultLocale } from "@aces/i18n";
import { FlexBox } from "@aces/ui";
import { cfServerComponents } from "@aces/cf/registry/server";
import { CfButtonServer } from "@aces/cf/lib/cf-button/server";
import { CfHyperlinkServer } from "@aces/cf/lib/cf-hyperlink/server";
import { CfImageServer } from "@aces/cf/lib/cf-image/server";
import { DynamicTag } from "@aces/optimization/dynamic-tag";

import { fetchRichTextEmbedEntry } from "./services";
import {
  type CfRichTextRenderBaseProps,
  justifyClass,
  mapAlignment,
  ProseRoot,
  textRenderers,
} from "./shared";

export interface CfRichTextRenderProps extends CfRichTextRenderBaseProps {}

interface RichTextEmbedProps {
  kind: "block" | "inline";
  id: string;
  preview?: boolean;
  lang?: string;
  alignment: CfAlignment;
}

/** An entry embedded in rich text: looks up its type, then renders it. */
const RichTextEmbed = async ({ kind, id, preview = false, lang = defaultLocale, alignment }: RichTextEmbedProps) => {
  const entry = await fetchRichTextEmbedEntry(id, preview, lang);
  const typename: string | undefined = entry?.__typename;
  if (!typename) return null;

  if (kind === "inline") {
    switch (typename) {
      case "Button":
        return <CfButtonServer id={id} preview={preview} lang={lang} />;
      // Contentful Personalization Dynamic Tag: the visitor value or its fallback.
      case "NtMergetag":
        return <DynamicTag id={id} preview={preview} lang={lang} />;
      case "Hyperlink":
        return <CfHyperlinkServer id={id} preview={preview} lang={lang} alignment={mapAlignment(alignment)} />;
      default:
        return null;
    }
  }

  if (typename === "Image") {
    return (
      <FlexBox className={`my-2 ${justifyClass(alignment)}`}>
        <CfImageServer id={id} preview={preview} lang={lang} nested />
      </FlexBox>
    );
  }

  // Any registered component can be embedded as a block.
  const Component = cfServerComponents()[typename];
  return Component ? <Component id={id} preview={preview} lang={lang} nested alignment={alignment} /> : null;
};

/**
 * Server rich text renderer. Text inherits the section's color
 * (data-surface); looks live in prose-base.css + skin/prose.css.
 */
export const CfRichTextRender = ({
  richTextDocument,
  alignment = "Left",
  baseFontSize,
  enableMaxTextWidth = false,
  columns,
  className,
  lang,
  preview,
  ...rest
}: CfRichTextRenderProps) => {
  // Keep these handlers synchronous: return an element, never a Promise.
  // Paragraphs walk their children with React.Children.map, and a pending
  // Promise there suspends the whole renderer and re-fetches forever.
  const embed = (kind: RichTextEmbedProps["kind"], node: Node) => (
    <RichTextEmbed kind={kind} id={node.data.target.sys.id} preview={preview} lang={lang} alignment={alignment} />
  );

  const options = {
    renderNode: {
      ...textRenderers(alignment, enableMaxTextWidth),
      [BLOCKS.EMBEDDED_ENTRY]: (node: Node) => embed("block", node),
      [INLINES.EMBEDDED_ENTRY]: (node: Node) => embed("inline", node),
    },
  };

  return (
    <ProseRoot baseFontSize={baseFontSize} columns={columns} className={className} {...rest}>
      {documentToReactComponents(richTextDocument, options)}
    </ProseRoot>
  );
};
