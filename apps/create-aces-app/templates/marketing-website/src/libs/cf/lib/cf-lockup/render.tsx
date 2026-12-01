"use client";

import type React from "react";

import { ContentfulLivePreview } from "@contentful/live-preview";

import {
  CfBaseComponent,
  CfImageProps,
  CfMediaAlignment,
  CfMediaSize,
  CfRichText,
  Nested,
  WithMock,
} from "@aces/types";
import { generateId, isLast } from "@aces/utils";
import {
  componentSpacing,
  containerPadding,
  palette,
  shape,
  spacing,
} from "@aces/theme";
import { Box, Col, Container, FlexBox, H3, Icon, Row, Text } from "@aces/ui";

import { CfButton, CfButtonProps } from "../cf-button/render";
import { CfImage } from "../cf-image/render";
import { CfRichTextRenderClient } from "../cf-rich-text-render/client";
import { CfVideo, CfVideoProps } from "../cf-video/render";

const isCfImage = (media: any): media is CfImageProps => {
  return "image" in media;
};

const isCfVideo = (media: any): media is CfVideoProps => {
  return "url" in media || "file" in media;
};
/** Card style: the lockup inside a rounded, tinted panel (was Callout). */
const CardFrame = ({ card, children }: { card: boolean; children: React.ReactNode }) =>
  card ? (
    <Box
      paddingY={{ xs: 16, md: 20 }}
      paddingX={{ xs: 8, md: 20 }}
      style={{ background: palette.tertiary.grayblue, borderRadius: "10px" }}
    >
      {children}
    </Box>
  ) : (
    <>{children}</>
  );

export interface CfLockupProps extends CfBaseComponent, Nested, WithMock {
  headline?: string;
  subhead?: string;
  bodyCopy?: CfRichText;
  buttonsCollection?: {
    items: CfButtonProps[];
  };
  media: CfImageProps | CfVideoProps;
  mediaSize: CfMediaSize;
  mediaAlignment: CfMediaAlignment;
  mediaBleed?: boolean;
  /** "Card": text and media in a rounded, tinted card (was Callout). */
  style?: "Plain" | "Card" | null;
  /** Short highlights shown under the body copy, separated by stars. */
  tags?: string[] | null;
}

export const CfLockup = ({
  internalTitle,
  headline,
  subhead,
  bodyCopy,
  buttonsCollection,
  media,
  mediaSize,
  mediaAlignment,
  mediaBleed,
  style,
  tags,
  __typename,
  id,
  lang,
  preview,
  nested,
  mock,
  mockData,
}: CfLockupProps) => {
  const colSize = {
    content: mediaSize === "Wide" ? 5 : mediaSize === "Narrow" ? 8 : 6,
    media: mediaSize === "Wide" ? 7 : mediaSize === "Narrow" ? 4 : 6,
  };

  const card = style === "Card";
  if (nested || card) mediaBleed = false;


  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      marginY={{ xs: componentSpacing.lg, md: componentSpacing.xxl }}
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "internalTitle",
        locale: lang,
      })}
    >
      <Container nested={nested}>
        <CardFrame card={card}>
        <Row
          alignItems="center"
          columnSpacing={12}
          flexDirection={{
            xs: mediaBleed ? "column" : "column-reverse",
            lg: mediaAlignment === "Left" ? "row-reverse" : "row",
          }}
          rowSpacing={4}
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
            <Col
              paddingRight={mediaAlignment === "Right" ? { xs: 0, lg: 20 } : {}}
              paddingLeft={mediaAlignment === "Left" ? { xs: 0, lg: 20 } : {}}
              size={{ xs: 12, lg: colSize.content }}
            >
              {subhead && (
                <Text.SubtitleSmall marginBottom={4}>
                  {subhead}
                </Text.SubtitleSmall>
              )}
              {headline && (
                <H3
                  marginBottom={8}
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
              {tags && tags.length > 0 && (
                <FlexBox
                  flexWrap={"wrap"}
                  marginTop={6}
                  {...ContentfulLivePreview.getProps({ entryId: id, fieldId: "tags", locale: lang })}
                >
                  {tags.map((tag, index) => (
                    <FlexBox key={generateId(`${tag}-${index}`)} alignItems={"center"}>
                      <Text.SubtitleSmall>{tag}</Text.SubtitleSmall>
                      {!isLast(tags, index) && (
                        <Icon icon="Star" color={palette.success.main} size={16} marginX={2} />
                      )}
                    </FlexBox>
                  ))}
                </FlexBox>
              )}
              {buttonsCollection && (
                <FlexBox
                  flexDirection={{ xs: "column", lg: "row" }}
                  flexWrap="wrap"
                  gap={5}
                  marginTop={bodyCopy ? 8 : 0}
                >
                  {buttonsCollection.items.map((button, index) => {
                    const isCfButton = (
                      button: any,
                    ): button is CfButtonProps => {
                      return "title" in button;
                    };

                    if (isCfButton(button) && button.__typename === "Button") {
                      return (
                        <CfButton
                          key={index}
                          internalTitle={button.internalTitle}
                          title={button.title}
                          link={button.link}
                          buttonStyle={button.buttonStyle}
                          rightIcon={button.rightIcon}
                          __typename={button.__typename}
                          id={button?.sys?.id || ""}
                          preview={preview}
                          lang={lang}
                          customStyles={{
                            width: "100%",
                            justifyContent: "space-between",
                          }}
                        />
                      );
                    }

                    return null;
                  })}
                </FlexBox>
              )}
            </Col>
          )}
          <Col size={{ xs: 12, lg: colSize.media }}>
            {!mock ? (
              <Box
                style={
                  mediaBleed
                    ? {
                        width: {
                          xs: `calc(100% + ${containerPadding.xs * spacing}px)`,
                          sm: `calc(100% + ${containerPadding.sm * spacing}px)`,
                          md: `calc(100% + ${containerPadding.md * spacing}px)`,
                          lg: `calc(100% + ${containerPadding.lg * spacing}px)`,
                          xl: `calc(100% + ${containerPadding.xl * spacing}px)`,
                        },
                        marginLeft:
                          mediaAlignment === "Left"
                            ? {
                                xs: `-${containerPadding.xs * spacing}px`,
                                sm: `-${containerPadding.sm * spacing}px`,
                                md: `-${containerPadding.md * spacing}px`,
                                lg: `-${containerPadding.lg * spacing}px`,
                                xl: `-${containerPadding.xl * spacing}px`,
                              }
                            : {},
                      }
                    : {
                        borderRadius: shape.borderRadius,
                        overflow: "hidden",
                      }
                }
                width="100%"
              >
                {media?.__typename === "Image" && isCfImage(media) && (
                  <CfImage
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
                {media?.__typename === "Video" &&
                  isCfVideo(media) && (
                    <CfVideo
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
          </Col>
        </Row>
        </CardFrame>
      </Container>
    </Box>
  );
};
