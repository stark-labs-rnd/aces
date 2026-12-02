"use client";

import { createContext, Suspense, useCallback, useContext, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useOptimizationActions } from "@contentful/optimization-nextjs/client";

import { previewPanelEnabled } from "./config";
import { previewOptimization } from "./client";
import { SingleSdkGuard } from "./sdk-guard";
import { previewClient } from "./contentful";

/** True inside the Draft Mode Optimization root (client wrappers check it). */
export const OptimizationPreviewContext = createContext(false);
export const useOptimizationPreview = () => useContext(OptimizationPreviewContext);

const APP_MISSING =
  "[Optimization] Preview panel off: the Contentful Personalization app isn't installed in this space/environment " +
  "(no nt_audience content type). Install it, then run `pnpm aces component add-optimization <components>` " +
  "to add the Experiences fields; `pnpm aces doctor` checks it.";

/** Loads the preview panel (audience / variant switcher) once, in Draft Mode only. */
const PreviewPanel = () => {
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      // The panel lists nt_audience / nt_experience entries; without the
      // Contentful Personalization app in this environment those types don't
      // exist and the panel would throw. Skip it with a hint instead.
      try {
        await previewClient.getContentType("nt_audience");
      } catch {
        console.warn(APP_MISSING);
        return;
      }
      try {
        const { default: attach } = await import("@contentful/optimization-web-preview-panel");
        if (!cancelled) await attach({ contentful: previewClient });
      } catch (error) {
        console.warn("[Optimization] Preview panel failed to load:", error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
};

/** Fired by the preview panel's Reset button (bubbles out of its shadow DOM). */
const PANEL_RESET_EVENT = "ctfl-opt-preview-panel-reset";

/**
 * Start over as a new visitor, like the legacy Ninetailed plugin's "Reset profile":
 * 1. drop utm_* from the URL first: the SDK reset re-sends the page event right
 *    away, and with the campaign still in the URL the new profile would
 *    qualify for a UTM audience immediately;
 * 2. reset the SDK (drops queued events and in-flight responses);
 * 3. clear what it stores in the browser (profile, selections, overrides, the
 *    ctfl-opt-aid cookie and the legacy ntaid cookie, which the SDK reads
 *    first) and reload.
 */
const useResetVisitor = () => {
  const { resetUser } = useOptimizationActions();
  return useCallback(() => {
    const url = new URL(window.location.href);
    for (const key of [...url.searchParams.keys()]) if (key.startsWith("utm_")) url.searchParams.delete(key);
    window.history.replaceState(window.history.state, "", url);
    try {
      resetUser();
    } catch {
      // Clearing storage below is enough to start over.
    }
    for (const key of Object.keys(localStorage)) {
      if (/^__(ctfl_opt|nt)_/.test(key)) localStorage.removeItem(key);
    }
    for (const name of ["ctfl-opt-aid", "ntaid", "aces-opt-verified"]) {
      document.cookie = `${name}=; Max-Age=0; path=/`;
    }
    window.location.replace(url.toString());
  }, [resetUser]);
};

/** The panel's Reset also resets the visitor (by itself it only clears its overrides). */
const PanelResetsVisitor = () => {
  const reset = useResetVisitor();
  useEffect(() => {
    document.addEventListener(PANEL_RESET_EVENT, reset);
    return () => document.removeEventListener(PANEL_RESET_EVENT, reset);
  }, [reset]);
  return null;
};

/** Without the panel: a small button that does the same. */
const ResetVisitorButton = () => {
  const reset = useResetVisitor();
  return (
    <button
      type="button"
      onClick={reset}
      title="Forget this browser's Optimization profile and reload as a new visitor"
      data-slot="optimization-reset"
      data-surface="page"
      className="fixed bottom-4 left-4 z-[1000] rounded-full px-4 py-2 text-xs font-medium shadow-md ring-1 ring-border hover:bg-subtle"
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
      <SingleSdkGuard />
      {/* Sends the page event, so the preview gets real selections (audiences, splits). */}
      <Suspense fallback={null}>
        <previewOptimization.NextAppAutoPageTracker />
      </Suspense>
      <OptimizationPreviewContext.Provider value={true}>
        {previewPanelEnabled ? (
          <>
            <PreviewPanel />
            <PanelResetsVisitor />
          </>
        ) : (
          <ResetVisitorButton />
        )}
        {children}
      </OptimizationPreviewContext.Provider>
    </previewOptimization.OptimizationRoot>
  );
};
