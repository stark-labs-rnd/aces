import { cfServerComponents } from "@aces/cf/registry/server";
import { pageBodyTypenames } from "@aces/cf/registry";

import { PageBodyProps } from "./page-body-types";

/** Renders a page body via the component registry (aces.config.ts). */
export const DefaultPageBody = ({ items, preview, lang, body }: PageBodyProps) => {
  if (!items) return null;
  const allowed = pageBodyTypenames(body);

  return (
    <>
      {items.map((item, index) => {
        const Component =
          item?.__typename && allowed.has(item.__typename)
            ? cfServerComponents()[item.__typename]
          : undefined;
        if (!Component) return null;
        return (
          <Component
            key={index}
            id={item?.sys?.id || ""}
            preview={preview}
            lang={lang}
          />
        );
      })}
    </>
  );
};
