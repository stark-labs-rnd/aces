"use client";
import { ContentfulLivePreview } from "@contentful/live-preview";
import { clsx } from "clsx";

import {
  CfAlignment,
  CfBaseComponent,
  CfImageProps,
  CfRichText,
} from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, FlexBox, H3 } from "@aces/ui";

import { CfButtonUI, CfButtonUIProps } from "../cf-button/ui";
import { CfImageUI } from "../cf-image/ui";
import { CfRichTextRenderClient } from "../cf-rich-text-render/client";

export interface CfBannerUIProps extends CfBaseComponent {
  headline?: string;
  bodyCopy?: CfRichText;
  button?: CfButtonUIProps;
  buttonsCollection?: {
    items: CfButtonUIProps[];
  };
  media: CfImageProps;
  mediaAlignment: CfAlignment;
  theme: string;
}

/** Banner theme → section surface (the skin adds the Primary gradient). */
const SURFACE = {
  Neutral: "page",
  Secondary: "alt",
  Primary: "accent",
} as const;

/** Row direction per media alignment (mobile: media above the text). */
const ROW = {
  Right: "md:flex-row",
  Left: "md:flex-row-reverse",
  Center: "md:flex-col-reverse",
};

export const CfBannerUI = ({
  internalTitle,
  headline,
  bodyCopy,
  button,
  buttonsCollection,
  media,
  mediaAlignment,
  theme,
  __typename,
  id,
  lang,
  preview,
}: CfBannerUIProps) => {
  const isCenter = mediaAlignment === "Center";
  const align = isCenter ? "center" : "left";
  const textAlign = isCenter ? "Center" : "Left";
  const surface = SURFACE[theme as keyof typeof SURFACE] ?? "accent";

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="banner"
      data-surface={surface}
      data-theme={theme?.toLowerCase()}
      data-align={mediaAlignment?.toLowerCase()}
      className="py-12 md:py-24"
    >
      <Container>
        <FlexBox
          className={clsx(
            "flex-col-reverse items-center gap-y-8",
            ROW[mediaAlignment] ?? ROW.Center,
          )}
        >
          {(headline || bodyCopy || button) && (
            <Box className={clsx("w-full", isCenter ? "md:w-2/3" : "md:w-1/2")}>
              <FlexBox
                data-slot="banner-content"
                className={clsx(
                  "h-full flex-col gap-6",
                  isCenter ? "items-center" : "max-w-[500px] items-start",
                  mediaAlignment === "Left" && "ml-auto",
                )}
              >
                {headline && (
                  <H3
                    data-slot="banner-title"
                    align={align}
                    className="mb-2"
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
                    alignment={textAlign}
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
                {buttonsCollection && buttonsCollection.items.length ? (
                  <FlexBox
                    data-slot="banner-actions"
                    className="w-full flex-col flex-wrap items-center gap-5 md:w-auto md:flex-row"
                  >
                    {buttonsCollection.items.map((item) => {
                      return (
                        <FlexBox
                          key={generateId(item.internalTitle)}
                          className="w-full flex-1 [&_[data-slot=button]]:w-full [&_[data-slot=button]]:justify-between [&_[data-slot=button]]:whitespace-nowrap"
                        >
                          <CfButtonUI
                            key={generateId(item.internalTitle)}
                            internalTitle={item.internalTitle}
                            ntExperiencesCollection={
                              item.ntExperiencesCollection
                            }
                            title={item.title}
                            link={item.link}
                            buttonStyle={item.buttonStyle}
                            rightIcon={item.rightIcon}
                            fullWidth={true}
                            fullWidthMobile={true}
                            __typename={item.__typename}
                            id={item?.sys?.id || ""}
                            preview={preview}
                            lang={lang}
                          />
                        </FlexBox>
                      );
                    })}
                  </FlexBox>
                ) : (
                  <></>
                )}
              </FlexBox>
            </Box>
          )}
          {media && (
            <FlexBox
              data-slot="banner-media"
              className={clsx(
                "w-full flex-col",
                isCenter ? "md:w-3/4" : "md:w-1/2",
              )}
            >
              <CfImageUI
                internalTitle={media.internalTitle}
                image={media.image}
                altText={media.altText}
                nested={true}
                __typename={media.__typename}
                id={id}
                lang={lang}
                preview={preview}
              />
            </FlexBox>
          )}
        </FlexBox>
      </Container>
    </Box>
  );
};
