"use client";

import { useState, useEffect, useRef } from "react";

import { useGetLocale, useQueryParam } from "@aces/hooks";
import { useArticlesState } from "@aces/store";
import { defaultLocale, Locale } from "@aces/i18n";
import { toSingleValueArray } from "@aces/utils";
import { Box, Text } from "@aces/ui";

import { fetchArticles } from "./services";
import { ArticleListingSkeleton } from "./skeleton";
import { ARTICLE_LISTING_COL, ARTICLE_LISTING_GRID } from "./layout";

import {
  ArticleCard,
  ArticleListCard,
  ArticleCardProps,
} from "../article-card";
import { ArticleListingFilters } from "../article-filters";
import { ArticleTagWithCount } from "../article-types";
import {
  ArticleListingConfig,
  getTagParam,
  OrderTypes,
  Query,
} from "../config";
import { LoadMore } from "../../pagination";

export interface ArticleListingProps {
  initialArticles: any[];
  initialTotal: number;
  tags: ArticleTagWithCount[];
  allArticlesTotal: number;
  excludedSlugs: string[];
  preview?: boolean;
  lang?: Locale;
}

export const ArticleListing = ({
  initialArticles,
  initialTotal,
  tags,
  allArticlesTotal,
  excludedSlugs,
  preview = false,
  lang = defaultLocale,
}: ArticleListingProps) => {
  const { getQueryParam } = useQueryParam();
  const { articleListingDisplay } = useArticlesState();

  const { t, loading } = useGetLocale(lang, "common");

  const [articles, setArticles] = useState(initialArticles);
  const [total, setTotal] = useState(initialTotal);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadingRef = useRef(false);

  const fetchUpdatedArticles = async () => {
    const tagsParam = getTagParam(getQueryParam);
    const orderParam = getQueryParam(Query.order)
      ? getQueryParam(Query.order)
      : ArticleListingConfig.DefaultOrder;

    const tagIds = toSingleValueArray(tagsParam);
    const order = orderParam as OrderTypes;

    setIsLoading(true);

    try {
      const { items: newArticles, total: updatedTotal } = await fetchArticles(
        tagIds,
        ArticleListingConfig.ArticlesLimit,
        0,
        order,
        excludedSlugs,
        preview,
        lang,
      );

      setArticles(newArticles);
      setTotal(updatedTotal);
      setHasMore(newArticles.length > 0);
    } catch (error) {
      console.error("Error fetching updated articles:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUpdatedArticles();
  }, [getTagParam(getQueryParam), getQueryParam(Query.order)]);

  const loadMoreArticles = async () => {
    if (loadingRef.current || articles.length >= total || !hasMore) return;

    loadingRef.current = true;
    setIsLoadingMore(true);

    try {
      const offset = articles.length;
      const tagsParam = getTagParam(getQueryParam);
      const orderParam = getQueryParam(Query.order)
        ? getQueryParam(Query.order)
        : ArticleListingConfig.DefaultOrder;

      const tagIds = toSingleValueArray(tagsParam);
      const order = orderParam as OrderTypes;

      const { items: newArticles, total: updatedTotal } = await fetchArticles(
        tagIds,
        ArticleListingConfig.ArticlesLimit,
        offset,
        order,
        excludedSlugs,
        preview,
        lang,
      );

      setArticles((prev) => [...prev, ...newArticles]);
      setTotal(updatedTotal);
      setHasMore(newArticles.length > 0);
    } catch (error) {
      console.error("Error fetching articles:", error);
    } finally {
      loadingRef.current = false;
      setIsLoadingMore(false);
    }
  };

  return (
    <Box
      data-slot="article-listing"
      data-variant={articleListingDisplay}
      className="my-8"
    >
      <ArticleListingFilters tags={tags} total={allArticlesTotal} lang={lang} />
      <Box className="mt-8">
        {isLoading ? (
          <ArticleListingSkeleton limit={4} />
        ) : articles.length ? (
          <Box
            data-slot="article-listing-items"
            className={ARTICLE_LISTING_GRID}
          >
            {articles.map((item: ArticleCardProps) => (
              <Box
                key={item.slug}
                className={`flex ${ARTICLE_LISTING_COL[articleListingDisplay]}`}
              >
                {articleListingDisplay === "grid" ? (
                  <ArticleCard
                    featuredImage={item.featuredImage}
                    title={item.title}
                    excerpt={item.excerpt}
                    bodyCopy={item.bodyCopy}
                    publishDate={item.publishDate}
                    slug={item.slug}
                    lang={lang}
                    preview={preview}
                  />
                ) : (
                  <ArticleListCard
                    featuredImage={item.featuredImage}
                    title={item.title}
                    excerpt={item.excerpt}
                    bodyCopy={item.bodyCopy}
                    publishDate={item.publishDate}
                    slug={item.slug}
                    lang={lang}
                    preview={preview}
                  />
                )}
              </Box>
            ))}
          </Box>
        ) : (
          <Text.Subtitle
            data-slot="article-listing-empty"
            className="mb-4 mt-8"
          >
            {!loading ? t.postType.noResults : ""}
          </Text.Subtitle>
        )}
      </Box>
      {isLoadingMore && (
        <Box className="mt-7">
          <ArticleListingSkeleton limit={4} />
        </Box>
      )}
      {total > ArticleListingConfig.ArticlesLimit && (
        <LoadMore
          handleLoadMore={loadMoreArticles}
          currentNumber={articles.length}
          total={total}
          lang={lang}
        />
      )}
    </Box>
  );
};
