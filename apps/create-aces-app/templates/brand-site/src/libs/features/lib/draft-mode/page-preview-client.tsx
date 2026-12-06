"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRefetchOnSave } from "@aces-core/contentful/preview";
import {
  ContentfulLivePreviewProvider,
  useContentfulLiveUpdates,
} from "@contentful/live-preview/react";

import acesConfig from "@aces/config";
import { fetchPageDataPreview } from "@aces/contentful";

import { PreviewPageBody } from "../page-body/page-body-preview";

const PagePreviewBody = ({ slug, lang }: { slug: string; lang: string }) => {
  const [pageData, setPageData] = useState<any>(null);

  useEffect(() => {
    if (slug !== undefined) {
      fetchPageDataPreview(slug, lang).then(setPageData).catch(console.error);
    }
  }, [slug, lang]);

  // Blocks newly added to the Page Body arrive as bare links, so re-fetch
  // the page when the editor saves.
  useRefetchOnSave(
    () => {
      fetchPageDataPreview(slug, lang).then(setPageData).catch(console.error);
    },
    { enabled: slug !== undefined },
  );

  const updatedPageEntry = useContentfulLiveUpdates(pageData?.pageEntry);
  const pageEntry = updatedPageEntry || pageData?.pageEntry;
  if (!pageEntry) return null;

  return (
    <PreviewPageBody
      items={pageEntry.pageBodyCollection.items}
      preview
      lang={lang}
      body={acesConfig.pageTypes.page?.body}
    />
  );
};

export default function PagePreviewClient({ slug }: { slug: string }) {
  const params = useParams();
  let lang = params.lang || "en-US";
  if (Array.isArray(lang)) lang = lang[0];

  // Live Preview hooks only work inside the provider.
  return (
    <ContentfulLivePreviewProvider locale={lang}>
      <PagePreviewBody slug={slug} lang={lang} />
    </ContentfulLivePreviewProvider>
  );
}
