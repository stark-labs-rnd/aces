import { generateId, truncate } from "@aces/utils";
import { Box, Link, Skeleton, Text } from "@aces/ui";

import { searchResultPath } from "./result-path";
import { SearchResultsProps } from "./types";

/** Listing row. Looks: skin [data-slot="search-result"]. */
export const ResultsItem = ({
  title,
  slug,
  excerpt,
  __typename,
  parentPage,
  specialtyPage,
}: SearchResultsProps) => {
  const href = searchResultPath({
    slug,
    __typename,
    parentPage,
    specialtyPage,
  });

  return (
    <Box id={generateId(slug)} data-slot="search-result" data-type={__typename}>
      <Link href={href} variant="inherit" className="flex w-full">
        <Text.Subtitle
          data-slot="search-result-title"
          component="p"
          className="my-3 inline-block"
        >
          {title}
        </Text.Subtitle>
      </Link>
      {excerpt ? (
        <Text data-slot="search-result-excerpt">{truncate(excerpt, 20)}</Text>
      ) : (
        <Box>
          <Skeleton variant="text" width={"80%"} className="mb-1" />
          <Skeleton variant="text" width={"60%"} className="mb-1" />
        </Box>
      )}
      <Link
        href={href}
        tone="link"
        data-slot="search-result-more"
        className="mt-3 flex w-full"
      >
        Learn More
      </Link>
    </Box>
  );
};
