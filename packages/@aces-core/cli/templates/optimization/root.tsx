import { Suspense, type ReactNode } from "react";

import { optimizationEnabled } from "./config";
import { OptimizationPreviewRoot } from "./preview-root";
import { RequestNextAppAutoPageTracker, RequestOptimizationRoot } from "./server";

/**
 * Contentful Optimization root (installed by `aces optimization add`). It
 * wraps header, page and footer so navigation links can be optimized too.
 * Live site: the request root resolves variants on the server, inside the
 * first HTML response (no Suspense fallback around content, so nothing swaps
 * in later). Draft Mode: the client root with the preview panel.
 * Optimized components resolve themselves (OptimizedBlock / useOptimizedNested).
 */
export const OptimizationRoot = ({
  children,
  preview,
}: {
  children: ReactNode;
  preview: boolean;
  lang?: string;
}) => {
  if (!optimizationEnabled) return <>{children}</>;
  if (preview) return <OptimizationPreviewRoot>{children}</OptimizationPreviewRoot>;

  return (
    <RequestOptimizationRoot>
      {/* The tracker reads search params and renders nothing. */}
      <Suspense fallback={null}>
        <RequestNextAppAutoPageTracker />
      </Suspense>
      {children}
    </RequestOptimizationRoot>
  );
};
