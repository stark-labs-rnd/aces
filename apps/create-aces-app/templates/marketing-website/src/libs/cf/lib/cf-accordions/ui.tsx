"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent, CfImageProps, CfRichText, Nested } from "@aces/types";
import { generateId } from "@aces/utils";
import {
  Accordion,
  AccordionItem,
  AccordionItemTrigger,
  AccordionItemContent,
  Box,
  Container,
  FlexBox,
} from "@aces/ui";

import { CfRichTextRenderClient } from "../cf-rich-text-render/client";
import { CfImageUI } from "../cf-image/ui";

export interface CfAccordionsUIProps extends CfBaseComponent, Nested {
  hideOnDesktop: boolean;
  defaultOpen: boolean;
  accordionsCollection: {
    items: {
      internalTitle: string;
      icon?: CfImageProps;
      headline: string;
      bodyCopy: CfRichText;
      sys: { id: string };
    }[];
  };
}

export const CfAccordionsUI = ({
  internalTitle,
  hideOnDesktop = false,
  defaultOpen = false,
  accordionsCollection,
  __typename,
  nested = false,
  id,
  preview,
  lang,
}: CfAccordionsUIProps) => {
  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="accordions"
      // "Hide on desktop" via CSS, so the server HTML already matches.
      className={`my-8 md:my-12${hideOnDesktop ? " block md:hidden" : ""}`}
    >
      <Container nested={nested}>
        <Accordion
          {...ContentfulLivePreview.getProps({
            entryId: id,
            fieldId: "accordions",
            locale: lang,
          })}
        >
          {accordionsCollection.items.map((item) => (
            <div
              key={generateId(item.internalTitle)}
              data-slot="accordions-item"
              className="mb-4"
            >
              <AccordionItem defaultExpanded={defaultOpen}>
                <AccordionItemTrigger expandIconPosition="end">
                  <FlexBox className="items-center gap-8">
                    {item.icon && (
                      <CfImageUI
                        __typename={item.icon.__typename}
                        id={item.icon.id}
                        image={item.icon.image}
                        altText={item.icon.altText}
                        internalTitle={item.icon.internalTitle}
                        nativeImageSize={true}
                        lang={lang}
                        preview={preview}
                        nested
                      />
                    )}
                    {item.headline}
                  </FlexBox>
                </AccordionItemTrigger>
                <AccordionItemContent>
                  <Box data-slot="accordions-panel" className="py-2">
                    <CfRichTextRenderClient
                      richTextDocument={item.bodyCopy.json}
                      lang={lang}
                      preview={preview}
                    />
                  </Box>
                </AccordionItemContent>
              </AccordionItem>
            </div>
          ))}
        </Accordion>
      </Container>
    </Box>
  );
};
