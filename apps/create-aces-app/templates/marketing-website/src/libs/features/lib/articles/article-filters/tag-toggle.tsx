"use client";

import { useState } from "react";

import { defaultLocale, Locale } from "@aces/i18n";
import { useGetLocale, useQueryParam } from "@aces/hooks";
import { palette, shape, spacing, typography } from "@aces/theme";
import { ScrollBox, Skeleton, ToggleButton, ToggleButtonGroup } from "@aces/ui";

import { ArticleTagWithCount } from "../article-types";
import { getTagParam, Query } from "../config";

interface TagToggleProps {
  tags: ArticleTagWithCount[];
  total: number;
  lang: Locale;
}

const buttonToggleSpacing = 2.5;

/** Tag filter as a row of toggle buttons ("All" + one per tag). */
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
    <ScrollBox>
      <ToggleButtonGroup
        value={tagSelected}
        style={{
          marginX: -buttonToggleSpacing,
        }}
      >
        <TagToggleButton
          value={allValue}
          disabled={tagSelected === allValue}
          onChange={handleTagChange}
        >
          {!loading ? (
            <span
              dangerouslySetInnerHTML={{
                __html: `${t.postType.allTags} <strong style="margin-left: 6px;">${total}</strong>`,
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
            {tag.name}{" "}
            <strong style={{ marginLeft: "6px" }}>{tag.total}</strong>
          </TagToggleButton>
        ))}
      </ToggleButtonGroup>
    </ScrollBox>
  );
};

const TagToggleSkeleton = ({ tags }: { tags: ArticleTagWithCount[] }) => {
  return (
    <ScrollBox>
      <ToggleButtonGroup value="" style={{ marginX: -buttonToggleSpacing }}>
        <TagToggleButton value={""} disabled>
          <Skeleton variant="text" width="25px" />
        </TagToggleButton>
        {tags.map((tag) => (
          <TagToggleButton key={tag.id} value={tag.id} disabled>
            <Skeleton variant="text" width="80px" />
          </TagToggleButton>
        ))}
      </ToggleButtonGroup>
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

const TagToggleButton = ({
  value,
  disabled,
  children,
  onChange,
}: TagToggleButtonProps) => {
  return (
    <ToggleButton
      value={value}
      disabled={disabled}
      onChange={onChange}
      style={{
        borderRadius: `${shape.borderRadius * spacing}px !important`,
        border: `1px solid ${palette.border.default} !important`,
        color: palette.text.primary,
        marginX: buttonToggleSpacing,
        textTransform: "capitalize",
        fontSize: typography.caption2,
        padding: 2.5,
        whiteSpace: "nowrap",
        "&[data-selected], &[data-selected]:hover": {
          background: palette.primary.main,
          borderColor: `${palette.primary.main} !important`,
          color: palette.primary.contrastText,
        },
        "&:focus": {
          outline: "1px solid -webkit-focus-ring-color",
        },
      }}
    >
      {children}
    </ToggleButton>
  );
};
