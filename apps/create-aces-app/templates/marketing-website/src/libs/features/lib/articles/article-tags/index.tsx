import { Chip, FlexBox } from "@aces/ui";

import { ArticleFeatures } from "../../../config";
import { ArticleTag } from "../article-types";

interface ArticleTagsProps {
  tags?: ArticleTag[] | null;
}

/** Contentful tags on an article, shown as chips. */
export const ArticleTags = ({ tags }: ArticleTagsProps) => {
  if (!ArticleFeatures.ShowArticleTags || !tags?.length) return null;

  return (
    <FlexBox flexWrap="wrap" marginY={6}>
      {tags.map((tag) => (
        <Chip
          key={tag.id}
          label={tag.name}
          uppercase={false}
          style={{
            marginRight: "16px",
            marginBottom: { xs: "16px", sm: 0 },
          }}
        />
      ))}
    </FlexBox>
  );
};
