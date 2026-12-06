"use client";

import React, { useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";

import { defaultLocale } from "@aces/i18n";
import { useUIState } from "@aces/store";
import {
  Box,
  FormControl,
  Icon,
  IconButton,
  Input,
  InputAdornment,
} from "@aces/ui";

import { useGetLocale, useQueryParam } from "@aces/hooks";
import { RouteDirectory } from "@aces/types";
import { GlobalSearchQuery, SearchContentTypeQuery } from "../config";

interface SearchBarProps {
  /** Classes for the root, e.g. a max width (`max-w-[480px]`). */
  className?: string;
  showSearchClose?: boolean;
  lang: string;
}

/** Site search field. Looks: skin [data-slot="search-bar"] (pill, tinted). */
export const SearchBar = ({
  className,
  showSearchClose = false,
  lang = defaultLocale,
}: SearchBarProps) => {
  const router = useRouter();
  const { t, loading } = useGetLocale(lang, "common");
  const { getQueryParam } = useQueryParam();

  const { mobileMenuOpen, setMobileMenuOpen, searchOpen, setSearchOpen } =
    useUIState();
  const [searchValue, setSearchValue] = useState(
    getQueryParam(GlobalSearchQuery) || "",
  );

  const handleSearchInput = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(event.target.value);
  };

  const handleSearch = (
    event:
      | React.MouseEvent<HTMLButtonElement, MouseEvent>
      | React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.type === "keydown" &&
      (event as React.KeyboardEvent).key !== "Enter"
    ) {
      return;
    }

    event.preventDefault();

    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
    if (searchOpen) {
      setSearchOpen(false);
    }

    navigateToSearch(
      searchValue,
      router.push,
      getQueryParam(SearchContentTypeQuery),
    );
  };

  const handleSearchClose = () => {
    setSearchValue(getQueryParam(GlobalSearchQuery) || "");
    setSearchOpen(false);
  };

  return (
    <Box
      data-slot="search-bar"
      data-state={searchOpen ? "open" : "closed"}
      className={className ? `w-full ${className}` : "w-full"}
    >
      <FormControl fullWidth>
        <Input
          id="site-search"
          placeholder={loading ? "" : t.search.searchbarPlaceholder}
          value={searchValue}
          fullWidth
          onChange={handleSearchInput}
          onKeyDown={handleSearch}
          autoFocus={searchOpen}
          showFeedback={false}
          startAdornment={
            <InputAdornment position="start">
              <IconButton aria-label="site search" onClick={handleSearch}>
                <Icon
                  icon="Search"
                  size={24}
                  aria-label="search"
                  aria-hidden={false}
                  role="img"
                />
              </IconButton>
            </InputAdornment>
          }
          endAdornment={
            showSearchClose ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label="site search"
                  onClick={handleSearchClose}
                >
                  <Icon
                    icon="Close"
                    size={24}
                    className="text-muted"
                    aria-label="close search"
                    aria-hidden={false}
                    role="img"
                  />
                </IconButton>
              </InputAdornment>
            ) : null
          }
        />
      </FormControl>
    </Box>
  );
};

export const navigateToSearch = (
  query: string,
  navigate: (url: string) => void,
  contentType?: string | null,
) => {
  if (query.trim()) {
    navigate(
      `${RouteDirectory.Search}?${GlobalSearchQuery}=${encodeURIComponent(query)}${contentType ? `&${SearchContentTypeQuery}=${contentType}` : ""}`,
    );
  }
};
