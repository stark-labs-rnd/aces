"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";
import { clsx } from "clsx";

import { CfBaseComponent, CfImageProps } from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, FlexBox, H2, Image, ImageFill, Text } from "@aces/ui";

import { CfButtonUI, CfButtonUIProps } from "../cf-button/ui";

export interface CfHeroUIProps extends CfBaseComponent {
  headline?: string;
  subhead?: string;
  buttonsCollection?: {
    items: CfButtonUIProps[];
  };
  image: CfImageProps;
  fullOverlay: boolean;
  slim: boolean;
}

export const CfHeroUI = ({
  internalTitle,
  headline,
  subhead,
  buttonsCollection,
  image,
  fullOverlay,
  slim,
  __typename,
  id,
  lang,
  preview,
}: CfHeroUIProps) => {
  const hasContent =
    headline ||
    subhead ||
    (buttonsCollection && buttonsCollection?.items.length > 0);

  return (
    <FlexBox
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="hero"
      data-surface="alt"
      data-variant={fullOverlay ? "overlay" : "default"}
      data-size={slim ? "slim" : "default"}
      className={clsx(
        "relative justify-center",
        slim ? "md:min-h-[380px]" : "md:min-h-[470px]",
      )}
    >
      <FlexBox
        className="w-full flex-col items-center justify-center"
        {...ContentfulLivePreview.getProps({
          entryId: id,
          fieldId: "image",
          locale: lang,
        })}
      >
        {/* Mobile (no overlay): image above the text; otherwise it fills the
            hero. Both render and CSS picks one, so the server HTML matches. */}
        {image?.image?.url && !fullOverlay && (
          <Box data-slot="hero-media" className="block w-full md:hidden">
            <Image
              url={image.image.url}
              alt={image.altText}
              width={image.image.width}
              height={image.image.height}
              responsive
            />
          </Box>
        )}
        {image?.image?.url && (
          // Centered, capped at the xxl width (ImageFill fills its wrapper).
          <Box
            data-slot="hero-media"
            className={clsx(
              "absolute inset-0 justify-center",
              fullOverlay ? "flex" : "hidden md:flex",
            )}
          >
            <Box className="relative h-full w-full max-w-[1920px]">
              <ImageFill
                url={image.image.url}
                alt={image.altText}
                width={image.image.width}
                height={image.image.height}
              />
            </Box>
          </Box>
        )}

        {fullOverlay && hasContent && (
          <Box data-slot="hero-overlay" className="absolute inset-0" />
        )}
        {hasContent && (
          <Container
            // Full-bleed text box on mobile when it sits under the image.
            className={fullOverlay ? undefined : "max-md:px-0"}
          >
            <FlexBox
              className={fullOverlay ? "justify-center" : "justify-start"}
            >
              <FlexBox
                data-slot="hero-content"
                data-surface={fullOverlay ? "overlay" : "accent"}
                className={clsx(
                  "relative z-[2] w-full flex-col justify-center gap-6",
                  fullOverlay
                    ? "my-12 max-w-[650px] items-center px-10 py-5 md:my-4 md:max-w-[800px] md:px-5"
                    : "my-0 max-w-none items-start px-5 py-10 md:my-12 md:w-[65%] md:max-w-[650px] md:px-10",
                )}
              >
                {headline && (
                  <H2
                    data-slot="hero-title"
                    align={fullOverlay ? "center" : "left"}
                    component="h1"
                    {...ContentfulLivePreview.getProps({
                      entryId: id,
                      fieldId: "headline",
                      locale: lang,
                    })}
                  >
                    {headline}
                  </H2>
                )}
                {subhead && (
                  <Text.Subtitle
                    data-slot="hero-subtitle"
                    align={fullOverlay ? "center" : "left"}
                    {...ContentfulLivePreview.getProps({
                      entryId: id,
                      fieldId: "subhead",
                      locale: lang,
                    })}
                  >
                    {subhead}
                  </Text.Subtitle>
                )}
                {buttonsCollection && (
                  <FlexBox
                    data-slot="hero-actions"
                    className={clsx(
                      "flex-col flex-wrap gap-5 sm:flex-row",
                      fullOverlay ? "items-center" : "items-start",
                    )}
                  >
                    {buttonsCollection.items.map((button, index) => (
                      <CfButtonUI
                        key={index}
                        internalTitle={button.internalTitle}
                        ntExperiencesCollection={button.ntExperiencesCollection}
                        title={button.title}
                        link={button.link}
                        buttonStyle={button.buttonStyle}
                        rightIcon={button.rightIcon}
                        __typename={button.__typename}
                        id={button?.sys?.id || ""}
                        preview={preview}
                        lang={lang}
                      />
                    ))}
                  </FlexBox>
                )}
              </FlexBox>
            </FlexBox>
          </Container>
        )}
      </FlexBox>
    </FlexBox>
  );
};
