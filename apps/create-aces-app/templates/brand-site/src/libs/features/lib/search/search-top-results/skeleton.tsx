import { Box, Container, Skeleton } from "@aces/ui";
import { SearchableContentTypes, SearchConfig } from "../config";
import { ResultsCardSkeleton } from "../search-results/skeleton";

export const TopSearchResultsSkeleton = () => {
  const resultsCount =
    SearchConfig.TopResultsLimits *
    Object.values(SearchableContentTypes).length;
  return (
    <Box
      data-slot="search-top-results"
      data-state="loading"
      data-surface="alt"
      className="pb-8 pt-6"
    >
      <Container>
        <Skeleton variant="text" width={80} className="mb-4" />
        <Box className="grid grid-cols-12 items-stretch gap-4">
          {Array.from({ length: resultsCount }).map((_, index) => (
            <Box key={index} className="col-span-12 flex md:col-span-6">
              <ResultsCardSkeleton />
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};
