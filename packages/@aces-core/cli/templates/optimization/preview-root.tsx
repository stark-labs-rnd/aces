"use client";

import { createContext, Suspense, useContext, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useOptimizationActions } from "@contentful/optimization-nextjs/client";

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

/**
 * Start over as a new visitor: reset the SDK user, clear what the SDK stores
 * in the browser (profile, selections, panel overrides, the ctfl-opt-aid
 * cookie) and reload without utm_* parameters. The preview panel's own Reset only clears its overrides,
 * so profile-based audiences (e.g. "visited with a UTM campaign") stay on.
 */
const ResetVisitorButton = () => {
  const { resetUser } = useOptimizationActions();
  const reset = async () => {
    try {
      await resetUser();
    } catch {
      // Clearing storage below is enough to start over.
    }
    for (const key of Object.keys(localStorage)) {
      if (/^__(ctfl_opt|nt)_/.test(key)) localStorage.removeItem(key);
    }
    document.cookie = "ctfl-opt-aid=; Max-Age=0; path=/";
    // Reload without utm_* parameters, or the new visitor would qualify again.
    const url = new URL(window.location.href);
    for (const key of [...url.searchParams.keys()]) if (key.startsWith("utm_")) url.searchParams.delete(key);
    window.location.replace(url.toString());
  };
  return (
    <button
      type="button"
      onClick={reset}
      title="Forget this browser's Optimization profile and reload as a new visitor"
      className="fixed bottom-4 left-16 z-[1000] rounded-full bg-white px-4 py-2 text-xs font-medium shadow-md ring-1 ring-black/10 hover:bg-neutral-100"
    >
      Reset visitor
    </button>
  );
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
        <ResetVisitorButton />
        {children}
      </OptimizationPreviewContext.Provider>
    </previewOptimization.OptimizationRoot>
  );
};
