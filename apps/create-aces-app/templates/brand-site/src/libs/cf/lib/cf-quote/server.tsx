import "server-only";

import type { CfFetchById, Nested } from "@aces/types";

import { CfQuoteUI } from "./ui";
import { fetchQuoteData } from "./services";
import { QuoteSkeleton } from "./skeleton";

export interface CfQuoteServerProps extends CfFetchById, Nested {}

/** A Quote as a page body block or a pull quote in rich text. */
export const CfQuoteServer = async ({ id, preview, lang, nested }: CfQuoteServerProps) => {
  let data;
  try {
    data = await fetchQuoteData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <QuoteSkeleton />;
  }
  if (!data) return <QuoteSkeleton />;

  return <CfQuoteUI {...data} nested={nested} id={id} lang={lang} preview={preview} />;
};
