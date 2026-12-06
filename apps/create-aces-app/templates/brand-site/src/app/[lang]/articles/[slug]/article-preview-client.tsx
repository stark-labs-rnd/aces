"use client";

import acesConfig from "@aces/config";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ContentfulLivePreview } from "@contentful/live-preview";
import {
  ContentfulLivePreviewProvider,
  useContentfulLiveUpdates,
} from "@contentful/live-preview/react";

import { defaultLocale, Locale } from "@aces/i18n";
import { useGetLocale } from "@aces/hooks";
import { RouteDirectory } from "@aces/types";
import { estimateReadTime, formatDate } from "@aces/utils";
import {
  Box,
  Breadcrumbs,
  Container,
  Divider,
  FlexBox,
  H3,
  H6,
  Icon,
  Link,
  Text,
} from "@aces/ui";
import { CfImageCoverClient } from "@aces/cf/lib/cf-image/client";
import { pagePath } from "@aces/cf/lib/cf-link/resolve";
import { CfRichTextRenderClient } from "@aces/cf/lib/cf-rich-text-render/client";
import { ArticleTags } from "@aces/features/lib/articles/article-tags";
import { AuthorBlock } from "@aces/features/lib/articles/authors";
import { SocialShareToolbar } from "@aces/features/lib/articles/social-share";

import { fetchArticlePageDataPreview } from "./services";

interface ArticlePreviewClientProps {
  slug: string;
}

const PreviewBreadcrumbs = ({
  article,
  lang,
}: {
  article: { slug: string; title: string };
  lang: Locale;
}) => {
  const { t, loading } = useGetLocale(lang, "common");
  if (loading || !t) return null;

  return (
    <Box className="my-7">
      <Breadcrumbs>
        <Link
          href={RouteDirectory.Homepage}
          tone="link"
          variant="caption2"
          data-slot="breadcrumb-link"
        >
          {t.breadcrumbs.home}
        </Link>
        <Link
          href={RouteDirectory.Articles}
          tone="link"
          variant="caption2"
          aria-current="page"
          data-slot="breadcrumb-link"
        >
          {t.breadcrumbs.articles}
        </Link>
        <Link
          href={pagePath({ __typename: "Article", slug: article.slug })}
          tone="muted"
          variant="caption2"
          className="pointer-events-none"
          data-slot="breadcrumb-link"
          data-state="current"
        >
          {article.title}
        </Link>
      </Breadcrumbs>
    </Box>
  );
};

const PreviewBackToListing = ({ lang }: { lang: Locale }) => {
  const { t, loading } = useGetLocale(lang, "common");
  if (loading || !t) return null;

  return (
    <Link
      href={RouteDirectory.Articles}
      tone="link"
      data-slot="article-back-link"
    >
      <Icon icon="ChevronLeft" />
      {t.postType.backToArticleListing}
    </Link>
  );
};

const ArticlePreviewBody = ({ slug }: ArticlePreviewClientProps) => {
  const params = useParams();
  let langParam = params.lang || defaultLocale;
  if (Array.isArray(langParam)) langParam = langParam[0];
  const lang = langParam as Locale;

  const [pageData, setPageData] = useState<any>(null);
  // Share links need an absolute URL; read it after mount (no hydration mismatch).
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const { t } = useGetLocale(lang, "common");

  useEffect(() => {
    if (slug) {
      fetchArticlePageDataPreview(slug, lang)
        .then(setPageData)
        .catch(console.error);
    }
  }, [slug, lang]);

  const updatedArticle = useContentfulLiveUpdates(pageData);
  const article = updatedArticle || pageData;

  if (!article) return null;

  const readTime = estimateReadTime(article.bodyCopy?.json || null);

  return (
    <Container data-slot="article">
      <PreviewBreadcrumbs
        article={{ slug: article.slug, title: article.title }}
        lang={lang}
      />
      {article.featuredImage?.sys?.id && (
        <Box
          data-slot="article-hero"
          className="h-80 overflow-hidden md:h-[580px]"
        >
          <CfImageCoverClient
            id={article.featuredImage.sys.id}
            lang={lang}
            preview={true}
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
              url={`${origin}${pagePath({ __typename: "Article", slug })}`}
              hideXTwitter
            />
          )}
          <Box className="hidden lg:block">
            <PreviewBackToListing lang={lang} />
          </Box>
        </FlexBox>
        <Container nested className="mx-auto max-w-[960px] flex-1">
          <Box data-slot="article-header" className="mt-8">
            <FlexBox className="flex-col gap-2 sm:flex-row">
              <FlexBox data-slot="article-meta" className="mb-5 flex-col">
                {article.author && (
                  <Box data-slot="article-byline" className="mb-2 mr-8">
                    <Text
                      {...ContentfulLivePreview.getProps({
                        entryId: article.sys.id,
                        fieldId: "author",
                        locale: lang,
                      })}
                    >
                      {t ? `${t.by} ` : ""} <b>{article.author.name}</b>
                    </Text>
                  </Box>
                )}
                <FlexBox className="text-muted">
                  <H6
                    data-slot="article-date"
                    component="p"
                    {...ContentfulLivePreview.getProps({
                      entryId: article.sys.id,
                      fieldId: "publishDate",
                      locale: lang,
                    })}
                  >
                    {formatDate(article.publishDate, lang)}
                  </H6>
                  <H6
                    data-slot="article-read-time"
                    component="p"
                    className="ml-8"
                  >
                    {t
                      ? `${readTime.readTimeMinutes} ${t.postType.min} ${t.postType.read}`
                      : `${readTime.readTimeMinutes} min read`}
                  </H6>
                </FlexBox>
              </FlexBox>
            </FlexBox>
            <H3
              data-slot="article-title"
              component="h1"
              {...ContentfulLivePreview.getProps({
                entryId: article.sys.id,
                fieldId: "title",
                locale: lang,
              })}
            >
              {article.title}
            </H3>
            <ArticleTags tags={article.contentfulMetadata?.tags} />
          </Box>
          <Box data-slot="article-body" className="my-8">
            {article.bodyCopy?.json && (
              <CfRichTextRenderClient
                richTextDocument={article.bodyCopy.json}
                preview={true}
                lang={lang}
                {...ContentfulLivePreview.getProps({
                  entryId: article.sys.id,
                  fieldId: "bodyCopy",
                  locale: lang,
                })}
              />
            )}
            {article.author && (
              <>
                <Divider className="mx-2 my-16 md:mx-18" />
                <AuthorBlock
                  profileImage={article.author.profileImage}
                  name={article.author.name}
                  role={article.author.role}
                />
              </>
            )}
          </Box>
        </Container>
        <Box className="w-full lg:w-[240px]">
          <FlexBox className="justify-center lg:hidden">
            <PreviewBackToListing lang={lang} />
          </FlexBox>
        </Box>
      </FlexBox>
    </Container>
  );
};

export default function ArticlePreviewClient({
  slug,
}: ArticlePreviewClientProps) {
  const params = useParams();
  let langParam = params.lang || defaultLocale;
  if (Array.isArray(langParam)) langParam = langParam[0];

  return (
    <ContentfulLivePreviewProvider locale={langParam as string}>
      <ArticlePreviewBody slug={slug} />
    </ContentfulLivePreviewProvider>
  );
}
