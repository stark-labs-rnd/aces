import acesConfig from "@aces/config";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { ContentfulLivePreview } from "@contentful/live-preview";

import { defaultLocale, getLocale } from "@aces/i18n";
import { PageProps } from "@aces/types";
import { estimateReadTime, flattenObjectArray, formatDate } from "@aces/utils";
import { Box, Container, Divider, FlexBox, H3, H6, Text } from "@aces/ui";
import { CfImageCoverServer, CfRichTextRender, pagePath } from "@aces/cf";

import { siteOrigin } from "../../../site-origin";
import {
  ArticlePageBreadcrumbs,
  ArticleTags,
  AuthorBlock,
  BackToArticleListing,
  buildMetadata,
  RelatedArticlesServer,
  SocialShareToolbar,
} from "@aces/features";

import ArticlePreviewClient from "./article-preview-client";
import { fetchArticlePageData } from "./services";

export async function generateMetadata({
  params,
}: {
  params: Promise<PageProps>;
}): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const { isEnabled } = await draftMode();
  const { slug } = resolvedParams;

  const pageResponse = await fetchArticlePageData(slug, isEnabled);

  if (!pageResponse || !acesConfig.features.articles.enabled) {
    notFound();
  }

  if (!pageResponse.seo) return {};

  return await buildMetadata(pageResponse.seo, {});
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<PageProps>;
}) {
  const resolvedParams = await Promise.resolve(params);

  const { isEnabled } = await draftMode();
  const { lang = defaultLocale, slug } = resolvedParams;

  const t = await getLocale(lang, "common");
  const pageResponse = await fetchArticlePageData(slug, isEnabled, lang);

  if (!pageResponse || !acesConfig.features.articles.enabled) {
    notFound();
  }

  if (isEnabled) {
    return <ArticlePreviewClient slug={slug} />;
  }

  const readTime = estimateReadTime(pageResponse.bodyCopy?.json || null);

  return (
    <Container data-slot="article">
      <ArticlePageBreadcrumbs
        article={{
          slug: pageResponse.slug,
          title: pageResponse.title,
        }}
        lang={lang}
      />
      {pageResponse.featuredImage?.sys?.id && (
        <Box
          data-slot="article-hero"
          className="h-80 overflow-hidden md:h-[580px]"
        >
          <CfImageCoverServer
            id={pageResponse.featuredImage.sys.id}
            lang={lang}
            preview={isEnabled}
            coverWidth="100%"
            coverHeight="100%"
            nested={true}
          />
        </Box>
      )}
      <FlexBox className="flex-col lg:flex-row">
        <FlexBox
          data-slot="article-rail"
          className="w-full flex-col justify-between pt-8 lg:w-[240px]"
        >
          {acesConfig.features.articles.socialShare && (
            <SocialShareToolbar
              url={`${await siteOrigin()}${pagePath({ __typename: "Article", slug })}`}
              hideXTwitter
            />
          )}
          <Box className="hidden lg:block">
            <BackToArticleListing lang={lang} />
          </Box>
        </FlexBox>
        <Container nested className="mx-auto max-w-[960px] flex-1">
          <Box data-slot="article-header" className="mt-8">
            <FlexBox className="flex-col gap-2 sm:flex-row">
              <FlexBox data-slot="article-meta" className="mb-5 flex-col">
                {pageResponse.author && (
                  <Box data-slot="article-byline" className="mb-2 mr-8">
                    <Text
                      {...ContentfulLivePreview.getProps({
                        entryId: pageResponse.sys.id,
                        fieldId: "author",
                        locale: lang,
                      })}
                    >
                      {`${t.by} `} <b>{pageResponse.author.name}</b>
                    </Text>
                  </Box>
                )}
                <FlexBox className="text-muted">
                  <H6
                    data-slot="article-date"
                    component="p"
                    {...ContentfulLivePreview.getProps({
                      entryId: pageResponse.sys.id,
                      fieldId: "publishDate",
                      locale: lang,
                    })}
                  >
                    {formatDate(pageResponse.publishDate, lang)}
                  </H6>
                  <H6
                    data-slot="article-read-time"
                    component="p"
                    className="ml-8"
                  >
                    {`${readTime.readTimeMinutes} ${t.postType.min} ${t.postType.read}`}
                  </H6>
                </FlexBox>
              </FlexBox>
            </FlexBox>
            <H3
              data-slot="article-title"
              component="h1"
              {...ContentfulLivePreview.getProps({
                entryId: pageResponse.sys.id,
                fieldId: "title",
                locale: lang,
              })}
            >
              {pageResponse.title}
            </H3>
            <ArticleTags tags={pageResponse.contentfulMetadata?.tags} />
          </Box>
          <Box data-slot="article-body" className="my-8">
            {pageResponse.bodyCopy && (
              <CfRichTextRender
                richTextDocument={pageResponse.bodyCopy.json}
                preview={isEnabled}
                lang={lang}
                {...ContentfulLivePreview.getProps({
                  entryId: pageResponse.sys.id,
                  fieldId: "bodyCopy",
                  locale: lang,
                })}
              />
            )}
            {pageResponse.author && (
              <>
                <Divider className="mx-2 my-16 md:mx-18" />
                <AuthorBlock
                  profileImage={pageResponse.author.profileImage}
                  name={pageResponse.author.name}
                  role={pageResponse.author.role}
                />
              </>
            )}
          </Box>
        </Container>
        <Box className="w-full lg:w-[240px]">
          <FlexBox className="justify-center lg:hidden">
            <BackToArticleListing showIcon={false} lang={lang} />
          </FlexBox>
        </Box>
      </FlexBox>
      <Box className="mb-15">
        <RelatedArticlesServer
          title={t.postType.relatedArticlesTitle}
          tags={flattenObjectArray(
            pageResponse.contentfulMetadata?.tags || [],
            "id",
          )}
          excludeSlug={[slug]}
          limit={4}
          preview={isEnabled}
          lang={lang}
        />
      </Box>
    </Container>
  );
}
