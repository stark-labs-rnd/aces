"use client";

import { useEffect, useRef } from "react";
import { ContentfulLivePreview } from "@contentful/live-preview";

/**
 * Call `refetch` (debounced) when an editor saves in Contentful Live Preview.
 * Needed because blocks newly added to a reference field arrive as bare links.
 * Live Preview initialises after mount (and only inside Contentful), so the
 * subscription is retried until it is ready.
 */
export function useRefetchOnSave(
  refetch: () => void,
  { enabled = true, debounceMs = 400 }: { enabled?: boolean; debounceMs?: number } = {},
) {
  const latest = useRef(refetch);
  useEffect(() => {
    latest.current = refetch;
  });

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let unsubscribe: VoidFunction | undefined;

    const trySubscribe = (attempt = 0) => {
      try {
        unsubscribe = ContentfulLivePreview.subscribe("save", {
          callback: () => {
            clearTimeout(timer);
            timer = setTimeout(() => latest.current(), debounceMs);
          },
        });
      } catch {
        if (attempt < 10) retry = setTimeout(() => trySubscribe(attempt + 1), 500);
      }
    };

    retry = setTimeout(() => trySubscribe(), 300);
    return () => {
      clearTimeout(timer);
      clearTimeout(retry);
      unsubscribe?.();
    };
  }, [enabled, debounceMs]);
}
