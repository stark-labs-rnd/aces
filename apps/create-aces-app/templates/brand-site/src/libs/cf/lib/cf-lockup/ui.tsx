"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";
import { clsx } from "clsx";

import {
  CfBaseComponent,
  CfImageProps,
  CfMediaAlignment,
  CfMediaSize,
  CfRichText,
  Nested,
  WithMock,
} from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, FlexBox, H3, Text } from "@aces/ui";

import { CfButtonUI, CfButtonUIProps } from "../cf-button/ui";
import { CfImageUI } from "../cf-image/ui";
import { CfRichTextRenderClient } from "../cf-rich-text-render/client";
import { CfVideoUI, CfVideoUIProps } from "../cf-video/ui";

const isCfImage = (media: any): media is CfImageProps => {
  return "image" in media;
};

const isCfVideo = (media: any): media is CfVideoUIProps => {
  return "url" in media || "file" in media;
};
export interface CfLockupUIProps extends CfBaseComponent, Nested, WithMock {
  headline?: string;
  subhead?: string;
  bodyCopy?: CfRichText;
  buttonsCollection?: {
    items: CfButtonUIProps[];
  };
  media: CfImageProps | CfVideoUIProps;
  mediaSize: CfMediaSize;
  mediaAlignment: CfMediaAlignment;
  mediaBleed?: boolean;
}

/** Column spans (of 12) per media size, from lg up. */
const COL_SPAN = {
  Wide: { content: "lg:col-span-5", media: "lg:col-span-7" },
  Narrow: { content: "lg:col-span-8", media: "lg:col-span-4" },
  Default: { content: "lg:col-span-6", media: "lg:col-span-6" },
};

export const CfLockupUI = ({
  internalTitle,
  headline,
  subhead,
  bodyCopy,
  buttonsCollection,
  media,
  mediaSize,
  mediaAlignment,
  mediaBleed,
  __typename,
  id,
  lang,
  preview,
  nested,
  mock,
  mockData,
}: CfLockupUIProps) => {
  const colSpan = COL_SPAN[mediaSize] ?? COL_SPAN.Default;
  const mediaLeft = mediaAlignment === "Left";

  if (nested) mediaBleed = false;

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="lockup"
      data-align={mediaAlignment?.toLowerCase()}
      data-size={mediaSize?.toLowerCase()}
      className="my-12 md:my-34"
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "internalTitle",
        locale: lang,
      })}
    >
      <Container nested={nested}>
        <Box
          className="grid grid-cols-12 items-center gap-y-4 lg:gap-x-12"
          {...ContentfulLivePreview.getProps({
            entryId: id,
            fieldId: "mediaAlignment",
            locale: lang,
          })}
        >
          {(headline ||
            subhead ||
            bodyCopy ||
            (buttonsCollection && buttonsCollection?.items.length > 0)) && (
            <Box
              data-slot="lockup-content"
              className={clsx(
                "col-span-12 min-w-0",
                colSpan.content,
                // Mobile: text under the media (above it when the media bleeds).
                mediaBleed ? "order-1" : "order-2",
                mediaLeft ? "lg:order-2 lg:pl-20" : "lg:order-1 lg:pr-20",
              )}
            >
              {subhead && (
                <Text.SubtitleSmall data-slot="lockup-eyebrow" className="mb-4">
                  {subhead}
                </Text.SubtitleSmall>
              )}
              {headline && (
                <H3
                  data-slot="lockup-title"
                  className="mb-8"
                  {...ContentfulLivePreview.getProps({
                    entryId: id,
                    fieldId: "headline",
                    locale: lang,
                  })}
                >
                  {headline}
                </H3>
              )}
              {bodyCopy && (
                <CfRichTextRenderClient
                  alignment="Left"
                  richTextDocument={bodyCopy.json}
                  lang={lang}
                  preview={preview}
                  {...ContentfulLivePreview.getProps({
                    entryId: id,
                    fieldId: "bodyCopy",
                    locale: lang,
                  })}
                />
              )}
              {buttonsCollection && (
                <FlexBox
                  data-slot="lockup-actions"
                  className={clsx(
                    "flex-col flex-wrap gap-5 lg:flex-row",
                    "[&_[data-slot=button]]:w-full [&_[data-slot=button]]:justify-between",
                    bodyCopy ? "mt-8" : "mt-0",
                  )}
                >
                  {buttonsCollection.items.map((button, index) => {
                    const isCfButton = (
                      button: any,
                    ): button is CfButtonUIProps => {
                      return "title" in button;
                    };

                    if (isCfButton(button) && button.__typename === "Button") {
                      return (
                        <CfButtonUI
                          key={index}
                          internalTitle={button.internalTitle}
                          ntExperiencesCollection={
                            button.ntExperiencesCollection
                          }
                          title={button.title}
                          link={button.link}
                          buttonStyle={button.buttonStyle}
                          rightIcon={button.rightIcon}
                          __typename={button.__typename}
                          id={button?.sys?.id || ""}
                          preview={preview}
                          lang={lang}
                        />
                      );
                    }

                    return null;
                  })}
                </FlexBox>
              )}
            </Box>
          )}
          <Box
            className={clsx(
              "col-span-12 min-w-0",
              colSpan.media,
              mediaBleed ? "order-2" : "order-1",
              mediaLeft ? "lg:order-1" : "lg:order-2",
            )}
          >
            {!mock ? (
              <Box
                data-slot="lockup-media"
                data-variant={mediaBleed ? "bleed" : "default"}
                className={
                  mediaBleed
                    ? // Bleed into the container gutter (see container-page).
                      clsx(
                        "w-[calc(100%+20px)] sm:w-[calc(100%+32px)] md:w-[calc(100%+60px)]",
                        mediaLeft && "-ml-5 sm:-ml-8 md:-ml-15",
                      )
                    : "w-full overflow-hidden"
                }
              >
                {media?.__typename === "Image" && isCfImage(media) && (
                  <CfImageUI
                    internalTitle={media.internalTitle}
                    image={media.image}
                    altText={media.altText}
                    __typename={media.__typename}
                    nested={true}
                    id={media?.sys?.id || ""}
                    lang={lang}
                    preview={preview}
                  />
                )}
                {media?.__typename === "Video" && isCfVideo(media) && (
                  <CfVideoUI
                    {...media}
                    nested={nested}
                    __typename={media.__typename}
                    id={media?.sys?.id || ""}
                    lang={lang}
                    preview={preview}
                  />
                )}
              </Box>
            ) : (
              <>{mockData}</>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};
