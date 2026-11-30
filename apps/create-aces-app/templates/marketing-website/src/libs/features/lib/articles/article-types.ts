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

/** Article author (content type `author`). */
export interface ArticleAuthor {
  name: string;
  role?: string;
  description?: string;
  bio?: { json: unknown };
  profileImage?: unknown;
  sys: { id: string };
}
