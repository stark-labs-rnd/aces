"use client";

import { generateId, truncate } from "@aces/utils";
import { Box, Card, Chip, FlexBox, Link, Skeleton, Text } from "@aces/ui";

import { searchResultPath } from "./result-path";
import { SearchResultsProps } from "./types";

/** Top result card. Looks: skin [data-slot="search-result-card"]. */
export const ResultsCard = ({
  title,
  slug,
  excerpt,
  keywords,
  __typename,
  parentPage,
  specialtyPage,
}: SearchResultsProps) => {
  return (
    <Link
      href={searchResultPath({ slug, __typename, parentPage, specialtyPage })}
      variant="inherit"
      data-slot="search-result-card"
      data-type={__typename}
      className="flex w-full items-stretch"
    >
      <Card data-surface="page">
        <Box className="p-5">
          <Text.Small data-slot="search-result-type" className="text-muted">
            {__typename}
          </Text.Small>
          <Text.Subtitle
            data-slot="search-result-title"
            className="my-3 inline-block"
          >
            {title}
          </Text.Subtitle>
          {excerpt ? (
            <Text data-slot="search-result-excerpt">
              {truncate(excerpt, 20)}
            </Text>
          ) : (
            <Box>
              <Skeleton variant="text" width={"100%"} className="mb-1" />
              <Skeleton variant="text" width={"80%"} className="mb-1" />
            </Box>
          )}
          {keywords && (
            <FlexBox
              data-slot="search-result-keywords"
              className="mt-5 flex-wrap gap-2"
            >
              {keywords.slice(0, 3).map((item) => (
                <Chip
                  key={generateId(item)}
                  label={item}
                  uppercase={false}
                  size="small"
                  tone="accent"
                />
              ))}
            </FlexBox>
          )}
        </Box>
      </Card>
    </Link>
  );
};
