import { ContentfulLivePreview } from "@contentful/live-preview";
import { clsx } from "clsx";

import {
  CfAlignment,
  CfBaseComponent,
  CfContainerWidth,
  CfHeaderType,
  Nested,
} from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, H1, H2, H3, H4, H5, H6 } from "@aces/ui";

export interface CfHeaderUIProps extends CfBaseComponent, Nested {
  headline: string;
  headerType?: CfHeaderType;
  alignment?: CfAlignment;
  containerWidth?: CfContainerWidth;
  /** Spacing below the block (default mb-4). */
  className?: string;
}

const ALIGN = {
  Left: "items-start text-left",
  Center: "items-center text-center",
  Right: "items-end text-right",
};

const HEADINGS = { H1, H2, H3, H4, H5, H6 };

export const CfHeaderUI = ({
  internalTitle,
  headline,
  headerType = "H2",
  alignment = "Left",
  containerWidth = "Default",
  className,
  nested,
  __typename,
  id,
  lang,
}: CfHeaderUIProps) => {
  const Heading = HEADINGS[headerType] ?? H2;

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="header-block"
      data-align={alignment.toLowerCase()}
      className={clsx("mb-4", className)}
    >
      <Container
        nested={nested}
        width={!nested && containerWidth === "Narrow" ? "text" : "page"}
      >
        <Box
          className={clsx("flex flex-col", ALIGN[alignment] ?? ALIGN.Left)}
          {...ContentfulLivePreview.getProps({
            entryId: id,
            fieldId: "headline",
            locale: lang,
          })}
        >
          <Heading data-slot="header-block-title">{headline}</Heading>
        </Box>
      </Container>
    </Box>
  );
};
