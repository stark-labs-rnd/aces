"use client";

import { useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { OptimizationContext } from "@contentful/optimization-nextjs/client";

import { type DynamicTagData, fetchDynamicTag } from "../../../cf/lib/cf-rich-text-render/services";
import { toMergeTagEntry } from "./entry";

/* eslint-disable @typescript-eslint/no-explicit-any */

const noop = () => () => {};

/** The visitor's profile from the nearest Optimization root (undefined outside one). */
const useProfile = (sdk: any) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!sdk) return () => {};
      const sub = sdk.states.profile.subscribe(onChange);
      return () => sub.unsubscribe();
    },
    [sdk],
  );
  return useSyncExternalStore(sdk ? subscribe : noop, () => sdk?.states.profile.current, () => undefined);
};

/**
 * A Dynamic Tag in rich text (client renderer: Draft Mode, and components
 * that render rich text on the client). Resolved by the SDK from the visitor's
 * profile and updated when it changes; the tag's fallback text otherwise.
 */
export const DynamicTagClient = ({ id, preview, lang }: { id: string; preview?: boolean; lang?: string }) => {
  const [tag, setTag] = useState<DynamicTagData | null>(null);
  const sdk = useContext(OptimizationContext)?.sdk as any;
  const profile = useProfile(sdk);

  useEffect(() => {
    fetchDynamicTag(id, preview, lang).then(setTag);
  }, [id, preview, lang]);

  if (!tag) return null;
  const value = sdk && profile ? sdk.getMergeTagValue(toMergeTagEntry(id, tag), profile) : undefined;
  return <span data-slot="dynamic-tag">{value ?? tag.ntFallback ?? ""}</span>;
};
