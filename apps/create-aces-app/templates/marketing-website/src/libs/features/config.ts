import acesConfig from "@aces/config";

// Values come from aces.config.ts (features, ui); edit them there.

const { articles, search } = acesConfig.features;

export const EnableArticles = articles.enabled;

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
  ShowFilters: articles.filters,
  ShowSort: articles.sort,
  ShowDisplayTypes: articles.displayTypes,
  ShowListingTitle: articles.listingTitle,
  ShowArticleTags: articles.tags,
  ShowSocialShare: articles.socialShare,
};

export const EnableSearch = search.enabled;

export const PaginationUrlParam = acesConfig.ui.paginationParam;
