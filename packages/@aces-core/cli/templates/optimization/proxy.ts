import { NextResponse, type NextRequest } from "next/server";
import { createNextjsOptimizationContextHandler } from "@contentful/optimization-nextjs/request-handler";

import { optimizationEnabled } from "./config";

type Proxy = (request: NextRequest) => NextResponse | Promise<NextResponse | undefined> | undefined;

const forwardContext = createNextjsOptimizationContextHandler();

/**
 * Run the app proxy (locale routing), then let Optimization add its request
 * context to the same response, so Server Components can resolve variants
 * for the first request.
 */
export const withOptimization = (proxy: Proxy): Proxy =>
  optimizationEnabled
    ? async (request) => {
        const response = (await proxy(request)) ?? NextResponse.next();
        // Redirects end the request; nothing to personalize.
        if (response.headers.get("location")) return response;
        return forwardContext(request, response);
      }
    : proxy;
