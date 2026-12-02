import { ContentfulLivePreview } from "@contentful/live-preview";

import type { CfBaseComponent, CfImageProps, Nested } from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, FlexBox, Text } from "@aces/ui";

import { CfImage } from "../cf-image/render";

export interface CfPersonSummary {
  name: string;
  role?: string | null;
  profileImage?: CfImageProps | null;
  sys?: { id: string };
}

export interface CfQuoteProps extends CfBaseComponent, Nested {
  quote: string;
  source?: string | null;
  person?: CfPersonSummary | null;
  /** "card" inside Testimonials, "block" as a page body block or pull quote. */
  variant?: "card" | "block";
}

/** Who said it: photo, name, role (from the linked Person) and source. */
const Attribution = ({
  person,
  source,
  lang,
}: Pick<CfQuoteProps, "person" | "source" | "lang">) => {
  if (!person && !source) return null;
  const personId = person?.sys?.id;
  const live = (fieldId: string) =>
    personId
      ? ContentfulLivePreview.getProps({
          entryId: personId,
          fieldId,
          locale: lang,
        })
      : {};

  return (
    <FlexBox
      component="figcaption"
      data-slot="quote-attribution"
      className="items-center gap-2 pt-5"
    >
      {person?.profileImage?.image && (
        <Box
          data-slot="quote-avatar"
          className="size-14 shrink-0 overflow-hidden [&_img]:size-14 [&_img]:object-cover"
        >
          <CfImage
            {...person.profileImage}
            id={person.profileImage.sys?.id ?? ""}
            lang={lang}
            nested
          />
        </Box>
      )}
      <FlexBox className="flex-col">
        {person?.name && (
          <Text data-slot="quote-name" {...live("name")}>
            {person.name}
          </Text>
        )}
        {person?.role && (
          <Text data-slot="quote-role" {...live("role")}>
            {person.role}
          </Text>
        )}
        {source && (
          <Text data-slot="quote-source" className="text-muted">
            {source}
          </Text>
        )}
      </FlexBox>
    </FlexBox>
  );
};

export const CfQuote = ({
  internalTitle,
  quote,
  source,
  person,
  variant = "block",
  nested,
  __typename,
  id,
  lang,
}: CfQuoteProps) => {
  // Quote marks around the block variant come from the skin (::before/::after).
  const body = (
    <FlexBox
      component="figure"
      data-slot="quote"
      data-variant={variant}
      className="m-0 flex-col"
    >
      <Text
        component="blockquote"
        data-slot="quote-text"
        className="m-0 whitespace-pre-line"
        {...ContentfulLivePreview.getProps({
          entryId: id,
          fieldId: "quote",
          locale: lang,
        })}
      >
        {quote}
      </Text>
      <Attribution person={person} source={source} lang={lang} />
    </FlexBox>
  );

  if (variant === "card") return body;

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-slot="quote-block"
      className={nested ? "my-4 md:my-6" : "my-4 md:my-8"}
    >
      <Container nested={nested}>{body}</Container>
    </Box>
  );
};
