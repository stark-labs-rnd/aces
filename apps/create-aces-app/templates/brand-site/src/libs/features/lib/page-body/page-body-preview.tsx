import { cfClientComponents } from "@aces/cf/registry/client";
import { pageBodyTypenames } from "@aces/cf/registry";
import { generateId } from "@aces/utils";

import { PageBodyProps } from "./page-body-types";

/** Renders a page body via the component registry (aces.config.ts). */
export const PreviewPageBody = ({ items, preview, lang, body }: PageBodyProps) => {
  if (!items) return null;
  const allowed = pageBodyTypenames(body);

  return (
    <>
      {items.map((item, index) => {
        const Component =
          item?.__typename && allowed.has(item.__typename)
            ? cfClientComponents()[item.__typename]
          : undefined;
        if (!Component) return null;
        return (
          <Component
            key={generateId(`${item?.sys?.id ?? "no-id"}-${index}`)}
            id={item?.sys?.id || ""}
            preview={preview}
            lang={lang}
          />
        );
      })}
    </>
  );
};
