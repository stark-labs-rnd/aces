/** A Contentful tag (entry metadata), used to group and filter articles. */
export interface ArticleTag {
  id: string;
  name: string;
}

/** Tag with the number of listable articles that carry it. */
export interface ArticleTagWithCount extends ArticleTag {
  total: number;
}

/** GraphQL `contentfulMetadata { tags { id name } }`. */
export interface ContentfulMetadata {
  tags: ArticleTag[];
}

