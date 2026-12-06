import acesConfig from "@aces/config";
import { Chip, FlexBox } from "@aces/ui";

import { ArticleTag } from "../article-types";

interface ArticleTagsProps {
  tags?: ArticleTag[] | null;
}

/** Contentful tags on an article, shown as chips. */
export const ArticleTags = ({ tags }: ArticleTagsProps) => {
  if (!acesConfig.features.articles.tags || !tags?.length) return null;

  return (
    <FlexBox data-slot="article-tags" className="my-6 flex-wrap">
      {tags.map((tag) => (
        <Chip
          key={tag.id}
          label={tag.name}
          uppercase={false}
          className="mb-4 mr-4 sm:mb-0"
        />
      ))}
    </FlexBox>
  );
};
