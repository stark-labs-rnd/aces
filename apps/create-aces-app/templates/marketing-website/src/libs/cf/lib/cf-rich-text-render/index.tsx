import React from "react";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import { BLOCKS, INLINES, Node } from "@contentful/rich-text-types";

import { FlexBox } from "@aces/ui";
import { cfServerComponents } from "@aces/cf/registry/server";
import { CfButtonServer, CfImageServer, CfHyperlinkServer } from "@aces/cf";

import { fetchRichTextEmbedEntry } from "./services";
import {
  type CfRichTextRenderBaseProps,
  justifyClass,
  mapAlignment,
  ProseRoot,
  textRenderers,
} from "./shared";

export interface CfRichTextRenderProps extends CfRichTextRenderBaseProps {}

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
  const options = {
    renderNode: {
      ...textRenderers(alignment, enableMaxTextWidth),
      [BLOCKS.EMBEDDED_ENTRY]: async (node: Node) => {
        const id = node.data.target.sys.id;

        const entry = await fetchRichTextEmbedEntry(id);
        const typename = entry.__typename;

        if (typename === "Image") {
          return (
            <FlexBox className={`my-2 ${justifyClass(alignment)}`}>
              <CfImageServer id={id} preview={preview} lang={lang} nested />
            </FlexBox>
          );
        }

        // Any registered component can be embedded as a block.
        const Component = typename ? cfServerComponents()[typename] : undefined;
        return Component ? (
          <Component
            id={id}
            preview={preview}
            lang={lang}
            nested
            alignment={alignment}
          />
        ) : null;
      },
      [INLINES.EMBEDDED_ENTRY]: async (node: Node) => {
        const id = node.data.target.sys.id;

        const entry = await fetchRichTextEmbedEntry(id);
        const typename = entry.__typename;

        switch (typename) {
          case "Button":
            return <CfButtonServer id={id} preview={preview} lang={lang} />;
          case "Hyperlink":
            return (
              <CfHyperlinkServer
                id={id}
                preview={preview}
                lang={lang}
                alignment={mapAlignment(alignment)}
              />
            );
          default:
            return null;
        }
      },
    },
  };

  return (
    <ProseRoot
      baseFontSize={baseFontSize}
      columns={columns}
      className={className}
      {...rest}
    >
      {documentToReactComponents(richTextDocument, options)}
    </ProseRoot>
  );
};
