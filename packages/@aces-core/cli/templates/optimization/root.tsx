import { Suspense, type ReactNode } from "react";

import acesConfig from "@aces/config";

import { optimizationEnabled } from "./config";
import { NestedOptimization } from "./nested";
import { fetchNestedForApps } from "./nested-data";
import { OptimizationPreviewRoot } from "./preview-root";
import { RequestNextAppAutoPageTracker, RequestOptimizationRoot } from "./server";

/**
 * Contentful Optimization root (installed by `aces optimization add`). It
 * wraps header, page and footer so navigation links can be optimized too.
 * Live site: the request root resolves variants on the server, inside the
 * first HTML response (no Suspense fallback around content, so nothing swaps
 * in later). Draft Mode: the client root with the preview panel.
 */
export const OptimizationRoot = async ({
  children,
  preview,
  lang,
}: {
  children: ReactNode;
  preview: boolean;
  lang: string;
}) => {
  if (!optimizationEnabled) return <>{children}</>;
  // Nested Buttons / Hyperlinks in the Apps entry (header + footer navigation).
  const navigation = await fetchNestedForApps(acesConfig.site.appId, { preview, lang });

  if (preview) {
    return (
      <OptimizationPreviewRoot>
        <NestedOptimization data={navigation}>{children}</NestedOptimization>
      </OptimizationPreviewRoot>
    );
  }

  return (
    <RequestOptimizationRoot>
      {/* The tracker reads search params and renders nothing. */}
      <Suspense fallback={null}>
        <RequestNextAppAutoPageTracker />
      </Suspense>
      <NestedOptimization data={navigation}>{children}</NestedOptimization>
    </RequestOptimizationRoot>
  );
};
