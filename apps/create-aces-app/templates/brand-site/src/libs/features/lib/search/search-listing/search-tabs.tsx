"use client";

import { useQueryParam } from "@aces/hooks";
import { Box, Tab, Tabs } from "@aces/ui";

import {
  SearchContentTypeQuery,
  SearchConfig,
  SearchableContentTypes,
} from "../config";

export const SearchTabs = () => {
  const { getQueryParam, setQueryParam } = useQueryParam();
  // The URL is the source of truth for the active tab.
  const contentTypeQuery = getQueryParam(SearchContentTypeQuery);
  const tabValue = Object.values(SearchableContentTypes).includes(
    contentTypeQuery as SearchableContentTypes,
  )
    ? (contentTypeQuery as SearchableContentTypes)
    : SearchConfig.DefaultSearchContentType;

  const handleTabClick = (value: SearchableContentTypes) => {
    setQueryParam(SearchContentTypeQuery, value);
  };

  return (
    <Box data-slot="search-tabs" data-variant={tabValue} className="mt-6">
      <Tabs value={tabValue} variant="standard" showBorder={true}>
        {Object.entries(SearchableContentTypes).map(([key, value]) => (
          <Tab
            key={value}
            label={key}
            value={value}
            aria-label="Searchable content tabs"
            onClick={() => handleTabClick(value)}
          />
        ))}
      </Tabs>
    </Box>
  );
};
