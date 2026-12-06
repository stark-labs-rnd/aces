import type { ComponentType } from "react";

import { defaultLocale } from "@aces/i18n";
import type { CfFetchById } from "@aces/types";
import { CfButtonServer } from "@aces/cf";
import { cfServerComponents } from "@aces/cf/registry/server";

/** Entries that can be previewed on their own but aren't page sections. */
const standalone: Record<string, ComponentType<CfFetchById>> = {
  Button: CfButtonServer,
};

/** Live Preview of a single entry (/draft/entries?id=...), via the registry. */
export const EntriesPreview = ({
  item,
  preview = true,
  lang = defaultLocale,
}: {
  item: { __typename?: string; sys?: { id?: string } } | null;
  preview?: boolean;
  lang?: string;
}) => {
  const typename = item?.__typename;
  const Component = typename
    ? (cfServerComponents()[typename] ?? standalone[typename])
    : undefined;
  if (!Component) return null;

  return <Component id={item?.sys?.id || ""} preview={preview} lang={lang} />;
};
