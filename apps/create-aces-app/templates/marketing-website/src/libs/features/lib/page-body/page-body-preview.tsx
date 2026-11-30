import { cfClientComponents } from "@aces/cf/registry/client";
import { generateId } from "@aces/utils";

import { PageBodyProps } from "./page-body-types";

/** Renders Page Body sections via the component registry (src/libs/cf/registry). */
export const PreviewPageBody = ({ items, preview, lang }: PageBodyProps) => {
  if (!items) return null;

  return (
    <>
      {items.map((item, index) => {
        const Component = item?.__typename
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
