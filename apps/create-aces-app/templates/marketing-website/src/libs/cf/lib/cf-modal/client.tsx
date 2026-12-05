"use client";

import { useEffect, useState } from "react";

import type { CfFetchById } from "@aces/types";

import { CfModalUI } from "./ui";
import { fetchModalData } from "./services";
import { ModalSkeleton } from "./skeleton";

export interface CfModalClientProps extends CfFetchById {}

export const CfModalClient = ({ id, preview, lang }: CfModalClientProps) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await fetchModalData(id, preview, lang);
        setData(result);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, preview, lang]);

  if (loading || !data) {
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
