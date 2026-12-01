import { ContentfulLivePreview } from "@contentful/live-preview";

import type { CfBaseComponent, CfImageProps, Nested } from "@aces/types";
import { generateId } from "@aces/utils";
import { componentSpacing } from "@aces/theme";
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
const Attribution = ({ person, source, lang }: Pick<CfQuoteProps, "person" | "source" | "lang">) => {
  if (!person && !source) return null;
  const personId = person?.sys?.id;
  const live = (fieldId: string) =>
    personId ? ContentfulLivePreview.getProps({ entryId: personId, fieldId, locale: lang }) : {};

  return (
    <FlexBox component="figcaption" alignItems="center" paddingTop={5} gap={2}>
      {person?.profileImage?.image && (
        <Box style={{ width: 56, height: 56, flexShrink: 0 }}>
          <CfImage
            {...person.profileImage}
            id={person.profileImage.sys?.id ?? ""}
            lang={lang}
            nested
            style={{ borderRadius: "50%", width: 56, height: 56, objectFit: "cover" }}
          />
        </Box>
      )}
      <FlexBox flexDirection="column">
        {person?.name && (
          <Text fontWeight="700" {...live("name")}>
            {person.name}
          </Text>
        )}
        {person?.role && <Text {...live("role")}>{person.role}</Text>}
        {source && <Text color="text.secondary">{source}</Text>}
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
  const body = (
    <FlexBox component="figure" flexDirection="column" style={{ margin: 0 }}>
      <Text
        component="blockquote"
        style={{
          margin: 0,
          whiteSpace: "pre-line",
          fontSize: variant === "block" ? "1.5rem" : undefined,
          lineHeight: variant === "block" ? 1.4 : undefined,
        }}
        {...ContentfulLivePreview.getProps({ entryId: id, fieldId: "quote", locale: lang })}
      >
        {variant === "block" ? `“${quote}”` : quote}
      </Text>
      <Attribution person={person} source={source} lang={lang} />
    </FlexBox>
  );

  if (variant === "card") return body;

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      marginY={{
        xs: !nested ? componentSpacing.xs : 4,
        md: !nested ? componentSpacing.md : 6,
      }}
    >
      <Container nested={nested}>{body}</Container>
    </Box>
  );
};
