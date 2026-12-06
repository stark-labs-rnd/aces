import type { NextRequest, NextResponse } from "next/server";

type Proxy = (request: NextRequest) => NextResponse | Promise<NextResponse | undefined> | undefined;

/** Not installed: the proxy is unchanged. */
export const withOptimization = (proxy: Proxy): Proxy => proxy;
