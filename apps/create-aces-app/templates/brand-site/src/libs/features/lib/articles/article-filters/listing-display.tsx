"use client";

import { useGetLocale } from "@aces/hooks";
import { defaultLocale, Locale } from "@aces/i18n";
import { articleListingDisplayTypes, useArticlesState } from "@aces/store";
import {
  Box,
  FlexBox,
  Icon,
  IconEnum,
  Text,
  ToggleButton,
  ToggleButtonGroup,
} from "@aces/ui";

interface ListingDisplayProps {
  lang: Locale;
}

/** Grid / list switch. Looks: skin [data-slot="article-display-toggle"]. */
export const ListingDisplay = ({
  lang = defaultLocale,
}: ListingDisplayProps) => {
  const { t, loading } = useGetLocale(lang, "common");

  const { articleListingDisplay, setArticleListingDisplay } =
    useArticlesState();

  const handleDisplayChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: articleListingDisplayTypes,
  ) => {
    if (!newValue) return;

    setArticleListingDisplay(newValue);
  };

  return (
    <Box
      data-slot="article-display-toggle"
      data-variant={articleListingDisplay}
      className="ml-5"
    >
      <ToggleButtonGroup value={articleListingDisplay}>
        <ListingToggleButton
          value="grid"
          label={loading ? "" : t.postType.listingDisplay.grid}
          icon="Apps"
          disabled={articleListingDisplay === "grid"}
          onChange={handleDisplayChange}
        />
        <ListingToggleButton
          value="list"
          label={loading ? "" : t.postType.listingDisplay.list}
          icon="FormatListBulleted"
          disabled={articleListingDisplay === "list"}
          onChange={handleDisplayChange}
        />
      </ToggleButtonGroup>
    </Box>
  );
};

interface ListingToggleButtonProps {
  value: string;
  disabled?: boolean;
  label: string;
  icon: keyof typeof IconEnum;
  onChange?: (
    event: React.MouseEvent<HTMLElement>,
    newValue: articleListingDisplayTypes,
  ) => void;
}

const ListingToggleButton = ({
  value,
  disabled,
  label,
  icon,
  onChange,
}: ListingToggleButtonProps) => {
  return (
    <ToggleButton value={value} disabled={disabled} onChange={onChange}>
      <FlexBox className="flex-col items-center">
        <Text.SubtitleSmall
          data-slot="article-display-toggle-label"
          component="span"
          className="mb-px text-[7px] leading-none"
        >
          {label}
        </Text.SubtitleSmall>
        <Icon icon={icon} size={20} />
      </FlexBox>
    </ToggleButton>
  );
};
