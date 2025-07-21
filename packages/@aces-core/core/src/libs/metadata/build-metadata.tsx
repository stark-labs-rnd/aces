import type { Metadata } from "next";

export interface SeoImage {
  url: string;
  width: number;
  height: number;
  type: string;
}

export interface SeoData {
  metaTitle: string;
  metaDescription: string;
  socialTitle?: string;
  socialDescription?: string;
  socialImage?: SeoImage;
  searchEngineVisibility?: string;
  index?: string;
  canonicalUrl?: string;
  schema?: object;
  keywords?: string[];
}

interface BuildMetadataOptions {
  titleAbsolute?: boolean;
  alternates?: Metadata["alternates"];
}

export async function buildMetadata(
  seo: SeoData,
  options: BuildMetadataOptions & { defaultImage?: SeoImage }
): Promise<Metadata> {
  const { defaultImage } = options;
  const isNoFollow = seo.searchEngineVisibility === "nofollow";
  const isNoIndex = seo.index === "noindex";

  const title = options.titleAbsolute
    ? { absolute: seo.metaTitle }
    : seo.metaTitle;

  const socialTitle = seo.socialTitle ?? seo.metaTitle;
  const socialDescription = seo.socialDescription ?? seo.metaDescription;

  const socialImage = seo.socialImage ?? defaultImage;

  return {
    title,
    description: seo.metaDescription,
    ...(seo.keywords && { keywords: seo.keywords.join(", ") }),
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      images: socialImage ? [socialImage] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: socialImage ? [socialImage] : [],
    },
    ...(seo.schema && { schema: seo.schema }),
    robots: {
      follow: !isNoFollow,
      index: !isNoIndex,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
    alternates: {
      ...(seo.canonicalUrl && { canonical: seo.canonicalUrl }),
      ...options.alternates,
    },
  };
}
