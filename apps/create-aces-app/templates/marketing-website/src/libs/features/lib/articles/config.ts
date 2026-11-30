export type OrderByTypes = "ASC" | "DESC";

export type OrderSelectValueTypes = "date" | "title";

export enum OrderTypes {
  AlphaASC = "title_ASC",
  AlphaDESC = "title_DESC",
  DateASC = "publishDate_ASC",
  DateDESC = "publishDate_DESC",
}

export enum Query {
  tags = "tags",
  order = "order",
}

/** Older links used ?categories=...; still honoured as an alias for ?tags=. */
export const LegacyTagsQuery = "categories";

/** Selected tag ids from the URL (?tags=, falling back to ?categories=). */
export const getTagParam = (getQueryParam: (key: string) => string | null) =>
  getQueryParam(Query.tags) ?? getQueryParam(LegacyTagsQuery);

export const ArticleListingConfig = {
  ArticlesLimit: 16,
  DefaultOrder: OrderTypes.DateDESC,
};
