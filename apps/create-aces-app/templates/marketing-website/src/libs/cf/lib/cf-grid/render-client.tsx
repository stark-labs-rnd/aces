"use client";

import { ContentfulLivePreview } from "@contentful/live-preview";

import {
  CfBaseComponent,
  CfGridItemsStyleTypes,
  CfImageProps,
  CfVerticalAlignment,
  Nested,
} from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container } from "@aces/ui";

import { CfRichTextSectionProps } from "../cf-rich-text-section/render";
import { CfRichTextSectionClient } from "../cf-rich-text-section/client";
import { CfImageClient } from "../cf-image/client";
import {
  cardSurface,
  gridItemProps,
  gridRowProps,
  gridVariant,
} from "./layout";

export interface CfGridClientRenderProps extends CfBaseComponent, Nested {
  showDividers: boolean;
  gridColumnCount: number;
  gridItemsStyle: CfGridItemsStyleTypes;
  verticalAlignment: CfVerticalAlignment;
  listItems: (CfImageProps | CfRichTextSectionProps)[];
}

export const CfGridClientRender = ({
  internalTitle,
  showDividers,
  gridColumnCount,
  gridItemsStyle,
  verticalAlignment,
  listItems,
  __typename,
  nested = false,
  id,
  lang,
  preview,
}: CfGridClientRenderProps) => {
  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="grid"
      data-variant={gridVariant(gridItemsStyle)}
      data-dividers={showDividers ? "true" : undefined}
      className="my-4 md:my-8"
      {...ContentfulLivePreview.getProps({
        entryId: id,
        fieldId: "listItems",
        locale: lang,
      })}
    >
      <Container nested={nested}>
        <Box {...gridRowProps(gridColumnCount, showDividers)}>
          {listItems.map((item, index) => {
            const typename = item.__typename;
            const itemId = item?.sys?.id || "";
            const key = generateId(`${itemId || id}-${index}`);

            const isCfRichText = (i: any): i is CfRichTextSectionProps => {
              return "backgroundColor" in i;
            };

            switch (typename) {
              case "RichTextSection":
                if (isCfRichText(item)) {
                  return (
                    <Box
                      key={key}
                      {...gridItemProps(
                        gridItemsStyle,
                        verticalAlignment,
                        cardSurface(item.backgroundColor),
                      )}
                    >
                      <CfRichTextSectionClient
                        id={itemId}
                        preview={preview}
                        lang={lang}
                        nested={true}
                      />
                    </Box>
                  );
                }
                return null;
              case "Image":
                return (
                  <Box
                    key={key}
                    {...gridItemProps(gridItemsStyle, verticalAlignment)}
                  >
                    <CfImageClient
                      id={itemId}
                      preview={preview}
                      lang={lang}
                      nested={true}
                    />
                  </Box>
                );
              default:
                return null;
            }
          })}
        </Box>
      </Container>
    </Box>
  );
};
