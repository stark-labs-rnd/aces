"use client";

import { createContext, Suspense, useContext, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { previewPanelEnabled } from "./config";
import { previewOptimization } from "./client";
import { previewClient } from "./contentful";

/** True inside the Draft Mode Optimization root (client wrappers check it). */
export const OptimizationPreviewContext = createContext(false);
export const useOptimizationPreview = () => useContext(OptimizationPreviewContext);

/** Loads the preview panel (audience / variant switcher) once, in Draft Mode only. */
const PreviewPanel = () => {
  useEffect(() => {
    if (!previewPanelEnabled) return;
    let cancelled = false;
    void import("@contentful/optimization-web-preview-panel").then(({ default: attach }) => {
      if (!cancelled) void attach({ contentful: previewClient });
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
};

export const OptimizationPreviewRoot = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  return (
    <previewOptimization.OptimizationRoot
      routeKey={pathname}
      buildPagePayload={() => ({ properties: { route: pathname } })}
    >
      {/* Sends the page event, so the preview gets real selections (audiences, splits). */}
      <Suspense fallback={null}>
        <previewOptimization.NextAppAutoPageTracker />
      </Suspense>
      <OptimizationPreviewContext.Provider value={true}>
        <PreviewPanel />
        {children}
      </OptimizationPreviewContext.Provider>
    </previewOptimization.OptimizationRoot>
  );
};
