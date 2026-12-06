"use client";

import { useEffect, useState } from "react";

import { type DynamicTagData, fetchDynamicTag } from "@aces/cf/lib/cf-rich-text-render/services";

/**
 * A Dynamic Tag in rich text (client renderer). Optimization not installed:
 * the tag's fallback text. `aces optimization add` replaces this file.
 */
export const DynamicTagClient = ({ id, preview, lang }: { id: string; preview?: boolean; lang?: string }) => {
  const [tag, setTag] = useState<DynamicTagData | null>(null);
  useEffect(() => {
    fetchDynamicTag(id, preview, lang).then(setTag);
  }, [id, preview, lang]);
  return tag ? <span data-slot="dynamic-tag">{tag.ntFallback ?? ""}</span> : null;
};
