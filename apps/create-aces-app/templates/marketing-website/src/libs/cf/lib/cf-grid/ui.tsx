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

import { CfRichTextSectionUIProps } from "../cf-rich-text-section/ui";
import { CfRichTextSectionServer } from "../cf-rich-text-section/server";
import { CfImageServer } from "../cf-image/server";
import {
  cardSurface,
  gridItemProps,
  gridRowProps,
  gridVariant,
} from "./layout";

export interface CfGridUIProps extends CfBaseComponent, Nested {
  showDividers: boolean;
  gridColumnCount: number;
  gridItemsStyle: CfGridItemsStyleTypes;
  verticalAlignment: CfVerticalAlignment;
  listItems: (CfImageProps | CfRichTextSectionUIProps)[];
}

export const CfGridUI = ({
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
}: CfGridUIProps) => {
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

            const isCfRichText = (
              item: any,
            ): item is CfRichTextSectionUIProps => {
              return "backgroundColor" in item;
            };

            switch (typename) {
              case "RichTextSection":
                if (isCfRichText(item)) {
                  return (
                    <Box
                      key={`${id}-${index}`}
                      {...gridItemProps(
                        gridItemsStyle,
                        verticalAlignment,
                        cardSurface(item.backgroundColor),
                      )}
                    >
                      <CfRichTextSectionServer
                        id={item?.sys?.id || ""}
                        preview={preview}
                        lang={lang}
                        nested={true}
                      />
                    </Box>
                  );
                }
              case "Image":
                return (
                  <Box
                    key={`${id}-${index}`}
                    {...gridItemProps(gridItemsStyle, verticalAlignment)}
                  >
                    <CfImageServer
                      id={item?.sys?.id || ""}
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
