"use client";

import { useState } from "react";

import { defaultLocale, Locale } from "@aces/i18n";
import { useGetLocale, useQueryParam } from "@aces/hooks";
import {
  Box,
  InlineBox,
  ScrollBox,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
} from "@aces/ui";

import { ArticleTagWithCount } from "../article-types";
import { getTagParam, Query } from "../config";

interface TagToggleProps {
  tags: ArticleTagWithCount[];
  total: number;
  lang: Locale;
}

/**
 * Tag filter as a row of toggle buttons ("All" + one per tag).
 * Looks: skin [data-slot="article-tag-toggle"].
 */
export const TagToggle = ({
  tags,
  total,
  lang = defaultLocale,
}: TagToggleProps) => {
  const { t, loading } = useGetLocale(lang, "common");
  const { getQueryParam, setQueryParam } = useQueryParam();

  const allValue = "all";
  const [tagSelected, setTagSelected] = useState<string>(
    () => getTagParam(getQueryParam) || allValue,
  );

  const handleTagChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string | null,
  ) => {
    if (!newValue) return;

    if (newValue === allValue) {
      setTagSelected(allValue);
      setQueryParam(Query.tags, null);
    } else {
      setTagSelected(newValue);
      setQueryParam(Query.tags, newValue);
    }
  };

  if (loading) {
    return <TagToggleSkeleton tags={tags} />;
  }

  return (
    <ScrollBox data-slot="article-tag-toggle">
      <Box className="-mx-2.5">
        <ToggleButtonGroup value={tagSelected}>
          <TagToggleButton
            value={allValue}
            disabled={tagSelected === allValue}
            onChange={handleTagChange}
          >
            {!loading ? (
              <span
                dangerouslySetInnerHTML={{
                  __html: `${t.postType.allTags} <strong class="ml-1.5">${total}</strong>`,
                }}
              />
            ) : (
              <Skeleton variant="text" width="25px" />
            )}
          </TagToggleButton>
          {tags.map((tag) => (
            <TagToggleButton
              key={tag.id}
              value={tag.id}
              disabled={tag.id === tagSelected}
              onChange={handleTagChange}
            >
              {tag.name} <strong className="ml-1.5">{tag.total}</strong>
            </TagToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
    </ScrollBox>
  );
};

const TagToggleSkeleton = ({ tags }: { tags: ArticleTagWithCount[] }) => {
  return (
    <ScrollBox data-slot="article-tag-toggle" data-state="loading">
      <Box className="-mx-2.5">
        <ToggleButtonGroup value="">
          <TagToggleButton value={""} disabled>
            <Skeleton variant="text" width="25px" />
          </TagToggleButton>
          {tags.map((tag) => (
            <TagToggleButton key={tag.id} value={tag.id} disabled>
              <Skeleton variant="text" width="80px" />
            </TagToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
    </ScrollBox>
  );
};

interface TagToggleButtonProps {
  value: string;
  disabled?: boolean;
  children: React.ReactNode;
  onChange?: (
    event: React.MouseEvent<HTMLElement>,
    newValue: string | null,
  ) => void;
}

/**
 * Each button sits in its own spacer so the group renders separate pills
 * (the group joins adjacent buttons otherwise).
 */
const TagToggleButton = ({
  value,
  disabled,
  children,
  onChange,
}: TagToggleButtonProps) => {
  return (
    <InlineBox
      data-slot="article-tag-toggle-item"
      className="mx-2.5 shrink-0 whitespace-nowrap"
    >
      <ToggleButton value={value} disabled={disabled} onChange={onChange}>
        {children}
      </ToggleButton>
    </InlineBox>
  );
};
