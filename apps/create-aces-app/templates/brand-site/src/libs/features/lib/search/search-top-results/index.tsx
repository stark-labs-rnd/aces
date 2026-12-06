"use client";

import { useEffect, useState } from "react";

import { Locale } from "@aces/i18n";
import { generateId } from "@aces/utils";
import { useGetLocale } from "@aces/hooks";
import { Box, Container, Text, Skeleton } from "@aces/ui";

import { fetchTopResults } from "../services";
import { ResultsCard } from "../search-results";
import { TopSearchResultsSkeleton } from "./skeleton";

interface TopSearchResultsProps {
  query?: string | null;
  preview: boolean;
  lang: Locale;
}

export const TopSearchResults = ({
  query,
  preview,
  lang,
}: TopSearchResultsProps) => {
  const [topResults, setTopResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t, loading } = useGetLocale(lang, "common");

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const results = await fetchTopResults(query, preview, lang);
        setTopResults(results);
      } catch (error) {
        console.error("Error fetching top search results:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [query, preview, lang]);

  if (!query) {
    return null;
  }

  if (isLoading) {
    return <TopSearchResultsSkeleton />;
  }

  return (
    <Box
      data-slot="search-top-results"
      data-surface="alt"
      className="pb-8 pt-6"
    >
      <Container>
        {loading ? (
          <Skeleton variant="text" width={60} />
        ) : (
          <Text.SubtitleSmall
            data-slot="search-top-results-title"
            className="mb-4"
          >
            {t.search.topResultsHeader}
          </Text.SubtitleSmall>
        )}
        {topResults.length ? (
          <Box
            data-slot="search-top-results-items"
            className="grid grid-cols-12 items-stretch gap-4"
          >
            {topResults.map((item) => (
              <Box
                key={generateId(item.slug)}
                className="col-span-12 flex w-full md:col-span-6"
              >
                <ResultsCard
                  title={item.title}
                  slug={item.slug}
                  excerpt={item.excerpt}
                  keywords={item.seo?.keywords ?? undefined}
                  __typename={item.__typename}
                  parentPage={item.parentPage}
                  specialtyPage={item.specialtyPage}
                />
              </Box>
            ))}
          </Box>
        ) : (
          <Text data-slot="search-top-results-empty" className="mb-4 mt-2">
            <em>{loading ? "" : t.search.noResults}</em>
          </Text>
        )}
      </Container>
    </Box>
  );
};
