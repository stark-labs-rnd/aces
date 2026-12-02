import { notFound } from "next/navigation";

import { locales } from "@aces/i18n";

/**
 * Only configured locales are valid first segments. Anything else that
 * reaches [lang] (e.g. /robots.txt when the project has no such route, since
 * the proxy leaves metadata files alone) is a 404 instead of a failed
 * Contentful query.
 */
export default async function LangLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!locales.some((l) => l.locale === lang)) notFound();
  return children;
}
