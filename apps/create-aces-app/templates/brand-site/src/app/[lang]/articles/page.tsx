import acesConfig from "@aces/config";
import { Suspense } from "react";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

import { fetchArticleTags, fetchSpecialtyPageData } from "@aces/contentful";
import { defaultLocale, getLocale } from "@aces/i18n";
import { PageProps, SpecialtyPages } from "@aces/types";
import { toSingleValueArray } from "@aces/utils";
import { Box, Container } from "@aces/ui";
import {
  ArticleListing,
  ArticleListingSkeleton,
  ArticlesPageBreadcrumbs,
  buildMetadata,
  FeaturedArticlesServer,
  fetchArticles,
  fetchAllArticlesTotal,
  ArticleListingConfig,
  OrderTypes,
  fetchFeaturedSlugs,
} from "@aces/features";

export async function generateMetadata({
  params,
}: {
  params: Promise<PageProps>;
}): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);

  const { lang } = resolvedParams;
  const t = await getLocale(lang, "seo");

  let seoData = {
    title: t.articles.title,
    description: t.articles.description,
  };

  const { isEnabled } = await draftMode();
  const pageData = await fetchSpecialtyPageData(
    SpecialtyPages.Articles,
    isEnabled,
  );
  const pageResponse = pageData.pageResponse.data.pageCollection.items[0];

  if (pageResponse) {
    seoData = pageResponse.seo;
  }

  return await buildMetadata(seoData, {});
}

export default async function ArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<PageProps>;
  // ?categories= is the legacy name for ?tags=.
  searchParams: Promise<{
    tags?: string | string[];
    categories?: string | string[];
    order?: OrderTypes;
  }>;
}) {
  const resolvedParams = await Promise.resolve(params);
  const resolvedSearchParams = await Promise.resolve(searchParams);

  const tagParam =
    resolvedSearchParams?.tags ?? resolvedSearchParams?.categories;
  const tags = tagParam ? toSingleValueArray(tagParam) : null;
  const order =
    resolvedSearchParams?.order || ArticleListingConfig.DefaultOrder;

  const { isEnabled } = await draftMode();
  const { lang = defaultLocale } = resolvedParams;

  if (!acesConfig.features.articles.enabled) {
    notFound();
  }

  const initialArticles = await fetchArticles(
    tags,
    ArticleListingConfig.ArticlesLimit,
    0,
    order,
    [],
    isEnabled,
    lang,
  );

  const excludedSlugs = await fetchFeaturedSlugs(isEnabled, lang);

  const allArticlesTotal = await fetchAllArticlesTotal(
    excludedSlugs,
    isEnabled,
    lang,
  );

  const articleTags = await fetchArticleTags(excludedSlugs, isEnabled, lang);

  return (
    <Box data-slot="articles-page" className="my-8">
      <Container>
        <ArticlesPageBreadcrumbs lang={lang} />
        {excludedSlugs && (
          <FeaturedArticlesServer
            title="Featured Articles"
            lang={lang}
            preview={isEnabled}
          />
        )}
        <Suspense
          fallback={
            <ArticleListingSkeleton
              limit={ArticleListingConfig.ArticlesLimit}
            />
          }
        >
          {allArticlesTotal !== 0 && (
            <ArticleListing
              initialArticles={initialArticles.items}
              initialTotal={initialArticles.total}
              tags={articleTags}
              allArticlesTotal={allArticlesTotal}
              excludedSlugs={excludedSlugs}
              preview={isEnabled}
              lang={lang}
            />
          )}
        </Suspense>
      </Container>
    </Box>
  );
}
