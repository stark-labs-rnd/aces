import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AGENTS.md is ACES's own guide; don't let `next dev` inject its block.
  agentRules: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.ctfassets.net" },
      { protocol: "https", hostname: "downloads.ctfassets.net" },
      { protocol: "https", hostname: "videos.ctfassets.net" },
    ],
    dangerouslyAllowSVG: true,
  },
  async headers() {
    return [
      {
        // Allow the site to load inside Contentful's Live Preview iframe.
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self' https://app.contentful.com",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
