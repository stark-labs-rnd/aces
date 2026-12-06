"use client";

import React, { useEffect, useState } from "react";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import { BLOCKS, INLINES, Node } from "@contentful/rich-text-types";

import type { CfAlignment, CfBaseComponent } from "@aces/types";
import { FlexBox } from "@aces/ui";
import { CfImageClient } from "@aces/cf/lib/cf-image/client";
import { DynamicTagClient } from "@aces/optimization/dynamic-tag-client";
import { cfClientComponents } from "@aces/cf/registry/client";

import { CfButtonUI } from "../cf-button/ui";
import { fetchButton } from "../cf-button/services";
import { CfHyperlinkUI } from "../cf-hyperlink/ui";
import { fetchHyperlinkData } from "../cf-hyperlink/services";

import { fetchRichTextEmbedEntry } from "./services";
import {
  type CfRichTextRenderBaseProps,
  justifyClass,
  mapAlignment,
  ProseRoot,
  textRenderers,
} from "./shared";

export interface CfRichTextRenderClientProps extends CfRichTextRenderBaseProps {}

interface RichTextEmbedBlockProps extends Pick<
  CfBaseComponent,
  "lang" | "preview"
> {
  id: string;
  alignment: CfAlignment;
}

const RichTextEmbedBlock = ({
  id,
  preview,
  lang,
  alignment,
}: RichTextEmbedBlockProps) => {
  const [typename, setTypename] = useState<string | null>(null);

  useEffect(() => {
    fetchRichTextEmbedEntry(id, preview, lang)
      .then((entry) => {
        if (entry?.__typename) setTypename(entry.__typename);
      })
      .catch((err) => console.error("Embed lookup failed:", err));
  }, [id, preview, lang]);

  if (!typename) return null;

  if (typename === "Image") {
    return (
      <FlexBox className={`my-2 ${justifyClass(alignment)}`}>
        <CfImageClient id={id} preview={preview} lang={lang} nested />
      </FlexBox>
    );
  }

  // Any registered component can be embedded as a block.
  const Component = cfClientComponents()[typename];
  return Component ? (
    <Component
      id={id}
      preview={preview}
      lang={lang}
      nested
      alignment={alignment}
    />
  ) : null;
};

interface RichTextEmbedInlineProps extends Pick<
  CfBaseComponent,
  "lang" | "preview"
> {
  id: string;
  alignment: CfAlignment;
}

const RichTextEmbedInline = ({
  id,
  preview,
  lang,
  alignment,
}: RichTextEmbedInlineProps) => {
  const [data, setData] = useState<any>(null);
  const [typename, setTypename] = useState<string | null>(null);

  useEffect(() => {
    fetchRichTextEmbedEntry(id, preview, lang)
      .then((entry) => {
        if (!entry?.__typename) return;
        setTypename(entry.__typename);
        if (entry.__typename === "Button") {
          return fetchButton(id, preview, lang).then(setData);
        }
        if (entry.__typename === "Hyperlink") {
          return fetchHyperlinkData(id, preview, lang).then(setData);
        }
      })
      .catch((err) => console.error("Inline embed lookup failed:", err));
  }, [id, preview, lang]);

  // Contentful Personalization Dynamic Tag: the visitor value or its fallback.
  if (typename === "NtMergetag") {
    return <DynamicTagClient id={id} preview={preview} lang={lang} />;
  }

  if (!typename || !data) return null;

  switch (typename) {
    case "Button":
      return (
        <CfButtonUI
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
    case "Hyperlink":
      return (
        <CfHyperlinkUI
          internalTitle={data.internalTitle}
          ntExperiencesCollection={data.ntExperiencesCollection}
          link={data.link}
          title={data.title}
          alignment={mapAlignment(alignment)}
          __typename={data.__typename}
          id={data?.sys?.id || id}
          lang={lang}
          preview={preview}
        />
      );
    default:
      return null;
  }
};

/**
 * Client rich text renderer (Draft Mode). Same markup as the server
 * renderer; text inherits the section color (data-surface).
 */
export const CfRichTextRenderClient = ({
  richTextDocument,
  alignment = "Left",
  baseFontSize,
  enableMaxTextWidth = false,
  columns,
  className,
  lang,
  preview,
  ...rest
}: CfRichTextRenderClientProps) => {
  const options = {
    renderNode: {
      ...textRenderers(alignment, enableMaxTextWidth),
      [BLOCKS.EMBEDDED_ENTRY]: (node: Node) => {
        const id = node.data.target.sys.id;
        return (
          <RichTextEmbedBlock
            id={id}
            preview={preview}
            lang={lang}
            alignment={alignment}
          />
        );
      },
      [INLINES.EMBEDDED_ENTRY]: (node: Node) => {
        const id = node.data.target.sys.id;
        return (
          <RichTextEmbedInline
            id={id}
            preview={preview}
            lang={lang}
            alignment={alignment}
          />
        );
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
