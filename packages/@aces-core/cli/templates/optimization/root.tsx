import { Suspense, type ReactNode } from "react";
import Script from "next/script";

import { optimizationEnabled, optimizationSettings } from "./config";
import { OptimizationPreviewRoot } from "./preview-root";
import { OptimizationFallbackRoot } from "./client";
import { SingleSdkGuard } from "./sdk-guard";
import { RequestNextAppAutoPageTracker, RequestOptimizationRoot } from "./server";
import { warnOptimizationUnavailable } from "./unavailable";

/**
 * Contentful Optimization root (installed by `aces optimization add`). It
 * wraps header, page and footer so navigation links can be optimized too.
 * Live site: the request root resolves variants on the server, inside the
 * first HTML response (no Suspense fallback around content, so nothing swaps
 * in later). Draft Mode: the client root with the preview panel.
 * Optimized components resolve themselves (OptimizedBlock / useOptimizedNested).
 */
/**
 * The SDK keeps the visitor's profile in localStorage too (not only in the
 * ctfl-opt-aid cookie the proxy checks). When this origin served another
 * space or environment before (a new space for the same localhost:3000, two
 * builds on one host), the stored id belongs elsewhere, the Experience API
 * returns 404 and the SDK fails. This runs before the SDK starts and clears
 * the stored Optimization state when it was saved for another space/env.
 */
const ForgetForeignVisitor = () => {
  const scope = `${optimizationSettings.spaceId}/${optimizationSettings.environment}`;
  const code = `try{var k="aces-opt-scope",v=${JSON.stringify(scope)};if(localStorage.getItem(k)!==v){for(var i=localStorage.length-1;i>=0;i--){var n=localStorage.key(i);if(n&&/^__(ctfl_opt|nt)_/.test(n))localStorage.removeItem(n)}document.cookie="ctfl-opt-aid=; Max-Age=0; path=/";localStorage.setItem(k,v)}}catch(e){}`;
  // next/script (not a raw <script>): React warns about raw script tags when a
  // page renders on the client (e.g. not-found). beforeInteractive runs it
  // before the SDK starts; it is rendered from the root layout.
  return (
    // App Router has no pages/_document; Next.js documents beforeInteractive in
    // the root layout for this case. The rule only knows the Pages Router.
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script id="aces-forget-foreign-visitor" strategy="beforeInteractive">
      {code}
    </Script>
  );
};

export const OptimizationRoot = ({
  children,
  preview,
}: {
  children: ReactNode;
  preview: boolean;
  lang?: string;
}) => {
  if (!optimizationEnabled) return <>{children}</>;
  if (preview) {
    return (
      <>
        <ForgetForeignVisitor />
        <OptimizationPreviewRoot>{children}</OptimizationPreviewRoot>
      </>
    );
  }

  return (
    <>
      <ForgetForeignVisitor />
      <LiveRoot>{children}</LiveRoot>
    </>
  );
};

/**
 * The request root asks the Experience API for the visitor's profile while it
 * renders. When that fails (the environment isn't connected to a data bucket
 * yet, a connection that is still going live, an outage) the page renders the
 * baseline instead of a 500: optimized components show their default content
 * and the browser SDK retries on its own. Called as a function so the failure
 * can be caught here.
 */
const LiveRoot = async ({ children }: { children: ReactNode }) => {
  const content = (
    <>
      <SingleSdkGuard />
      {/* The tracker reads search params and renders nothing. */}
      <Suspense fallback={null}>
        <RequestNextAppAutoPageTracker />
      </Suspense>
      {children}
    </>
  );
  const fallback = <OptimizationFallbackRoot>{children}</OptimizationFallbackRoot>;
  try {
    return await RequestOptimizationRoot({ children: content });
  } catch (error) {
    warnOptimizationUnavailable(error);
    return fallback;
  }
};
