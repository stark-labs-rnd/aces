"use client";

import { useState } from "react";

import { defaultLocale, Locale } from "@aces/i18n";
import { useGetLocale, useQueryParam } from "@aces/hooks";
import { Select, SelectChangeEvent, Skeleton } from "@aces/ui";

import { ArticleTagWithCount } from "../article-types";
import { getTagParam, Query } from "../config";

interface TagSelectProps {
  tags: ArticleTagWithCount[];
  lang: Locale;
}

/** Tag filter as a select. */
export const TagSelect = ({ tags, lang = defaultLocale }: TagSelectProps) => {
  const { t, loading } = useGetLocale(lang, "common");
  const { getQueryParam, setQueryParam } = useQueryParam();

  const [tagSelected, setTagSelected] = useState<string>(
    () => getTagParam(getQueryParam) || "",
  );

  const options = tags.map((tag) => ({ value: tag.id, label: tag.name }));

  // @ts-expect-error: SelectChangeEvent type is not correct
  const handleTagChange = (event: SelectChangeEvent<string>) => {
    const newValue = event.target.value as string;

    setTagSelected(newValue);
    setQueryParam(Query.tags, newValue);
  };

  const handleClearTag = () => {
    setTagSelected("");
    setQueryParam(Query.tags, null);
  };

  return (
    <div data-slot="article-tag-select">
      <Select
        options={options}
        label={
          !loading ? (
            t.postType.order.tag
          ) : (
            <Skeleton variant="text" width="80px" />
          )
        }
        value={tagSelected}
        onChange={handleTagChange}
        onClear={handleClearTag}
      />
    </div>
  );
};
