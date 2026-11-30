import acesConfig from "../../../aces.config";

// Feature switches come from aces.config.ts; UI options below are per template.

export const EnableArticles = acesConfig.features.articles;

type FilterTypes = "select" | "toggle" | false;

interface ArticleFeaturesType {
  ShowFilters: FilterTypes;
  ShowSort: boolean;
  /** Show the article's Contentful tags as chips on the article page. */
  ShowArticleTags: boolean;
  ShowListingTitle: boolean;
  ShowSocialShare: boolean;
  ShowDisplayTypes: boolean;
}

export const ArticleFeatures: ArticleFeaturesType = {
  ShowFilters: "toggle",
  ShowSort: false,
  ShowDisplayTypes: true,
  ShowListingTitle: true,
  ShowArticleTags: false,
  ShowSocialShare: true,
};

export const EnableSearch = acesConfig.features.search;

export const PaginationUrlParam = "page";
