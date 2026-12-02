"use client";

import { useContext, useEffect, useState } from "react";
import {
  OptimizationContext,
  useMergeTagResolver,
  useProfileState,
} from "@contentful/optimization-nextjs/client";

import { type DynamicTagData, fetchDynamicTag } from "../../../cf/lib/cf-rich-text-render/services";
import { toMergeTagEntry } from "./entry";

type TagProps = { id: string; tag: DynamicTagData };

/** Inside an Optimization root: the SDK resolves the value and follows profile changes. */
const ResolvedTag = ({ id, tag }: TagProps) => {
  const { getMergeTagValue } = useMergeTagResolver();
  const profile = useProfileState();
  const value = profile ? getMergeTagValue(toMergeTagEntry(id, tag), profile) : undefined;
  return <span data-slot="dynamic-tag">{value ?? tag.ntFallback ?? ""}</span>;
};

/**
 * A Dynamic Tag in rich text (client renderer: Draft Mode, and components
 * that render rich text on the client). The visitor's value from the profile,
 * or the tag's fallback text outside an Optimization root (Optimization off).
 */
export const DynamicTagClient = ({ id, preview, lang }: { id: string; preview?: boolean; lang?: string }) => {
  const [tag, setTag] = useState<DynamicTagData | null>(null);
  const inRoot = Boolean(useContext(OptimizationContext)?.sdk);

  useEffect(() => {
    fetchDynamicTag(id, preview, lang).then(setTag);
  }, [id, preview, lang]);

  if (!tag) return null;
  return inRoot ? (
    <ResolvedTag id={id} tag={tag} />
  ) : (
    <span data-slot="dynamic-tag">{tag.ntFallback ?? ""}</span>
  );
};
