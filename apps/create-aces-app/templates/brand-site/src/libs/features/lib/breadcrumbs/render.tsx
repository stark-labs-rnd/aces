import React from "react";

import { defaultLocale, getLocale, Locale } from "@aces/i18n";
import { RouteDirectory } from "@aces/types";
import { Box, Breadcrumbs, InlineBox, Link } from "@aces/ui";

interface PageBreadcrumb {
  children: React.ReactNode;
  disable?: boolean;
}

/**
 * One breadcrumb. Hooks: page-breadcrumb (data-state="current" for the
 * disabled last item); size and colors come from the skin.
 */
const PageBreadcrumb = ({ children, disable }: PageBreadcrumb) => {
  return (
    <InlineBox
      data-slot="page-breadcrumb"
      data-state={disable ? "current" : undefined}
      className={disable ? "pointer-events-none" : undefined}
    >
      {children}
    </InlineBox>
  );
};

export interface PageBreadcrumbsProps {
  showHome?: boolean;
  lang: Locale;
}

export const ArticlesPageBreadcrumbs = async ({
  showHome = true,
  lang = defaultLocale,
}: PageBreadcrumbsProps) => {
  const t = await getLocale(lang, "common");

  return (
    <Box data-slot="page-breadcrumbs">
      <Breadcrumbs>
        {showHome && (
          <PageBreadcrumb>
            <Link
              href={RouteDirectory.Homepage}
              variant="inherit"
              underline="always"
            >
              {t.breadcrumbs.home}
            </Link>
          </PageBreadcrumb>
        )}
        <PageBreadcrumb disable>
          <Link
            href={RouteDirectory.Articles}
            variant="inherit"
            aria-current="page"
          >
            {t.breadcrumbs.articles}
          </Link>
        </PageBreadcrumb>
      </Breadcrumbs>
    </Box>
  );
};

interface ArticlePageBreadcrumbsProps extends PageBreadcrumbsProps {
  article: {
    slug: string;
    title: string;
  };
}

export const ArticlePageBreadcrumbs = async ({
  article,
  showHome = true,
  lang = defaultLocale,
}: ArticlePageBreadcrumbsProps) => {
  const t = await getLocale(lang, "common");

  return (
    <Box data-slot="page-breadcrumbs" className="my-7">
      <Breadcrumbs>
        {showHome && (
          <PageBreadcrumb>
            <Link
              href={RouteDirectory.Homepage}
              variant="inherit"
              underline="always"
            >
              {t.breadcrumbs.home}
            </Link>
          </PageBreadcrumb>
        )}
        <PageBreadcrumb>
          <Link
            href={RouteDirectory.Articles}
            variant="inherit"
            underline="always"
            aria-current="page"
          >
            {t.breadcrumbs.articles}
          </Link>
        </PageBreadcrumb>
        <PageBreadcrumb disable>
          <Link
            href={`${RouteDirectory.Articles} variant="inherit"/${article.slug}`}
          >
            {article.title}
          </Link>
        </PageBreadcrumb>
      </Breadcrumbs>
    </Box>
  );
};

export const SearchPageBreadcrumbs = async ({
  showHome = true,
  lang = defaultLocale,
}: PageBreadcrumbsProps) => {
  const t = await getLocale(lang, "common");

  return (
    <Box data-slot="page-breadcrumbs">
      <Breadcrumbs>
        {showHome && (
          <PageBreadcrumb>
            <Link
              href={RouteDirectory.Homepage}
              variant="inherit"
              underline="always"
            >
              {t.breadcrumbs.home}
            </Link>
          </PageBreadcrumb>
        )}
        <PageBreadcrumb disable>
          <Link
            href={RouteDirectory.Search}
            variant="inherit"
            aria-current="page"
          >
            {t.breadcrumbs.search}
          </Link>
        </PageBreadcrumb>
      </Breadcrumbs>
    </Box>
  );
};
