import "server-only";

import type { CfFetchById } from "@aces/types";

import { CfModalUI } from "./ui";
import { fetchModalData } from "./services";
import { ModalSkeleton } from "./skeleton";

export interface CfModalServerProps extends CfFetchById {}

/** Server component: fetch, then render the (client) modal shell. */
export const CfModalServer = async ({ id, preview, lang }: CfModalServerProps) => {
  let data;

  try {
    data = await fetchModalData(id, preview, lang);
  } catch (error) {
    console.error("Failed to fetch data:", error);
    return <ModalSkeleton />;
  }

  if (!data) {
    return <ModalSkeleton />;
  }

  return (
    <CfModalUI
      internalTitle={data.internalTitle}
      modalHeader={data.modalHeader}
      modalBodyCollection={data.modalBodyCollection}
      __typename={data.__typename}
      id={id}
      lang={lang}
      preview={preview}
    />
  );
};
