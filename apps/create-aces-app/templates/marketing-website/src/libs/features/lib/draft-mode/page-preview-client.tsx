"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRefetchOnSave } from "@aces-core/contentful/preview";
import {
  ContentfulLivePreviewProvider,
  useContentfulLiveUpdates,
} from "@contentful/live-preview/react";

import { fetchPageDataPreview } from "@aces/contentful";

import { PreviewPageBody } from "../page-body";
import { PreviewPageHero } from "../page-hero";

export default function PagePreviewClient({ slug }: { slug: string }) {
  const [pageData, setPageData] = useState<any>(null);
  const params = useParams();
  let lang = params.lang || "en-US";

  if (Array.isArray(lang)) lang = lang[0];

  useEffect(() => {
    if (slug !== undefined) {
      fetchPageDataPreview(slug, lang).then(setPageData).catch(console.error);
    }
  }, [slug, lang]);

  // Blocks newly added to the hero or Page Body arrive as bare links, so
  // re-fetch the page when the editor saves.
  useRefetchOnSave(
    () => {
      fetchPageDataPreview(slug, lang).then(setPageData).catch(console.error);
    },
    { enabled: slug !== undefined },
  );

  const updatedPageEntry = useContentfulLiveUpdates(pageData?.pageEntry);
  const content = pageData
    ? {
        ...pageData,
        pageEntry: updatedPageEntry || pageData.pageEntry,
      }
    : null;

  if (!content || !content.pageEntry) return null;

  return (
    <ContentfulLivePreviewProvider locale={lang}>
      <PreviewPageHero item={content.pageEntry.pageHero} preview lang={lang} />
      <PreviewPageBody
        items={content.pageEntry.pageBodyCollection.items}
        preview
        lang={lang}
      />
    </ContentfulLivePreviewProvider>
  );
}
