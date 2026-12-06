"use client";

import acesConfig from "@aces/config";
import { useEffect, useState } from "react";

import { defaultLocale, Locale } from "@aces/i18n";
import { useGetLocale, useQueryParam } from "@aces/hooks";
import { Box, Container, Text } from "@aces/ui";

import { Pagination } from "../../pagination";
import {
  GlobalSearchQuery,
  SearchableContentTypes,
  SearchConfig,
  SearchContentTypeQuery,
} from "../config";
import { fetchSearchResults } from "../services";
import { ResultsItem } from "../search-results";
import { SearchTabs } from "./search-tabs";
import { ResultsItemSkeleton } from "../search-results/skeleton";

interface SearchListingProps {
  initialResults: any[];
  initialTotal: number;
  preview?: boolean;
  lang?: Locale;
}

export const SearchListing = ({
  initialResults,
  initialTotal,
  preview = false,
  lang = defaultLocale,
}: SearchListingProps) => {
  const { getQueryParam, setQueryParam } = useQueryParam();
  const { t, loading } = useGetLocale(lang, "common");

  const [results, setResults] = useState(initialResults);
  const [total, setTotal] = useState(initialTotal);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUpdatedResults = async () => {
    const contentTypeParam = getQueryParam(SearchContentTypeQuery)
      ? getQueryParam(SearchContentTypeQuery)
      : SearchConfig.DefaultSearchContentType;
    const queryParam = getQueryParam(GlobalSearchQuery)
      ? getQueryParam(GlobalSearchQuery)
      : null;

    const contentType = contentTypeParam as SearchableContentTypes;
    const query = queryParam as typeof GlobalSearchQuery;

    setIsLoading(true);

    try {
      const { items: newResults, total: updatedTotal } =
        await fetchSearchResults(
          contentType,
          query,
          SearchConfig.ListingLimit,
          0,
          preview,
          lang,
        );

      setResults(newResults);
      setTotal(updatedTotal);
      setQueryParam(acesConfig.ui.paginationParam, "1");
    } catch (error) {
      console.error("Error fetching updated results:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPage = async (page: number) => {
    try {
      const contentTypeParam = getQueryParam(SearchContentTypeQuery)
        ? getQueryParam(SearchContentTypeQuery)
        : SearchConfig.DefaultSearchContentType;
      const queryParam = getQueryParam(GlobalSearchQuery)
        ? getQueryParam(GlobalSearchQuery)
        : null;

      const contentType = contentTypeParam as SearchableContentTypes;
      const query = queryParam as typeof GlobalSearchQuery;

      const offset = (page - 1) * SearchConfig.ListingLimit;

      const { items: newResults, total: updatedTotal } =
        await fetchSearchResults(
          contentType,
          query,
          SearchConfig.ListingLimit,
          offset,
          preview,
          lang,
        );

      setResults(newResults);
      setTotal(updatedTotal);
    } catch (error) {
      console.error("Error fetching search results:", error);
    }
  };

  useEffect(() => {
    if (!getQueryParam(SearchContentTypeQuery)) {
      setQueryParam(
        SearchContentTypeQuery,
        SearchConfig.DefaultSearchContentType,
      );
    }
  }, [getQueryParam(GlobalSearchQuery)]);

  useEffect(() => {
    fetchUpdatedResults();
  }, [getQueryParam(SearchContentTypeQuery), getQueryParam(GlobalSearchQuery)]);

  useEffect(() => {
    const pageParam = getQueryParam(acesConfig.ui.paginationParam);
    const pageValue = pageParam ? parseInt(pageParam, 10) : 1;

    loadPage(pageValue);
  }, [getQueryParam(acesConfig.ui.paginationParam)]);

  return (
    <Container data-slot="search-results">
      <SearchTabs />
      <Box
        data-slot="search-results-items"
        className="mt-8 grid grid-cols-12 gap-x-5 gap-y-7"
      >
        {isLoading ? (
          <>
            {Array.from({ length: SearchConfig.ListingLimit }).map(
              (_, index) => (
                <Box key={index} className="col-span-12">
                  <ResultsItemSkeleton />
                </Box>
              ),
            )}
          </>
        ) : !isLoading && results.length > 0 ? (
          <>
            {results.map((item: any) => (
              <Box key={item.slug} className="col-span-12">
                <ResultsItem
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
          </>
        ) : (
          <Text data-slot="search-results-empty" className="col-span-12 mb-4">
            <em>{loading ? "" : t.search.noResults}</em>
          </Text>
        )}
        {results.length > 0 && (
          <Box className="col-span-12">
            <Pagination count={Math.ceil(total / SearchConfig.ListingLimit)} />
          </Box>
        )}
      </Box>
    </Container>
  );
};
