import type { Metadata } from "next";

type CmaSocialImage = {
  fields: {
    file: Record<
      string,
      {
        url: string;
        details: { image: { width: number; height: number } };
        contentType?: string;
      }
    >;
  };
};

type GqlSocialImage = {
  url?: string;
  width?: number;
  height?: number;
  contentType?: string;
};

export interface CfSeoData {
  title: string;
  description: string;
  socialTitle?: string;
  socialDescription?: string;
  /** GraphQL asset ({ url, width, ... }) or CMA asset (fields.file). */
  socialImage?: GqlSocialImage | CmaSocialImage;
  searchEngineVisibility?: string;
  index?: string;
  canonicalUrl?: string;
  schema?: object;
  keywords?: string[];
}

export interface BuildMetadataOptions {
  titleAbsolute?: boolean;
  alternates?: Metadata["alternates"];
  /** Locale used to read CMA-shaped assets. */
  defaultLocale?: string;
  /** Fallback Open Graph image (aces.config seo.defaultImage). */
  defaultImage?: { url: string; width: number; height: number; type: string };
}

const FALLBACK_IMAGE = {
  url: "/images/og-image.jpg",
  width: 2400,
  height: 1600,
  type: "image/jpeg",
};

const socialImageFrom = (
  image: CfSeoData["socialImage"],
  locale: string,
  fallback: NonNullable<BuildMetadataOptions["defaultImage"]>,
) => {
  const gql = image as GqlSocialImage | undefined;
  if (gql?.url) {
    return {
      url: gql.url,
      width: gql.width,
      height: gql.height,
      type: gql.contentType ?? "image/jpeg",
    };
  }
  const file = (image as CmaSocialImage | undefined)?.fields?.file?.[locale];
  if (file) {
    return {
      url: file.url.startsWith("//") ? `https:${file.url}` : `https://${file.url}`,
      width: file.details.image.width,
      height: file.details.image.height,
      type: file.contentType,
    };
  }
  return fallback;
};

/** Build Next.js Metadata from a Contentful SEO entry. */
export async function buildMetadata(
  seo: CfSeoData | null | undefined,
  options: BuildMetadataOptions = {},
): Promise<Metadata> {
  if (!seo) return {};

  const socialTitle = seo.socialTitle || seo.title;
  const socialDescription = seo.socialDescription || seo.description;
  const socialImage = socialImageFrom(
    seo.socialImage,
    options.defaultLocale ?? "en-US",
    options.defaultImage ?? FALLBACK_IMAGE,
  );

  return {
    title: options.titleAbsolute ? { absolute: seo.title } : seo.title,
    description: seo.description,
    ...(seo.keywords && { keywords: seo.keywords.join(", ") }),
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [socialImage],
    },
    robots: {
      follow: seo.searchEngineVisibility !== "nofollow",
      index: seo.index !== "noindex",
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
