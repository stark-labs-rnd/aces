import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent, Nested } from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container } from "@aces/ui";

export interface CfCodeEmbedUIProps extends CfBaseComponent, Nested {
  embedCode: string;
}

export const CfCodeEmbedUI = ({
  internalTitle,
  embedCode,
  nested,
  __typename,
  id,
  lang,
}: CfCodeEmbedUIProps) => {
  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="code-embed"
      className={nested ? undefined : "my-4 md:my-8"}
    >
      <Container nested={nested}>
        <div
          data-slot="code-embed-content"
          className="[&_iframe]:max-w-full"
          dangerouslySetInnerHTML={{
            __html: embedCode,
          }}
          {...ContentfulLivePreview.getProps({
            entryId: id,
            fieldId: "embed",
            locale: lang,
          })}
        />
      </Container>
    </Box>
  );
};
