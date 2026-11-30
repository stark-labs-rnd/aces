import { cfServerComponents } from "@aces/cf/registry/server";

import { PageBodyProps } from "./page-body-types";

/** Renders Page Body sections via the component registry (src/libs/cf/registry). */
export const DefaultPageBody = ({ items, preview, lang }: PageBodyProps) => {
  if (!items) return null;

  return (
    <>
      {items.map((item, index) => {
        const Component = item?.__typename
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
