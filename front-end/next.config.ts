import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const apiProxyTarget = process.env.API_PROXY_TARGET ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    // In development, proxy the API to the local Laravel server so the browser
    // stays same-origin. In production OpenLiteSpeed routes /api/* directly.
    if (!isDev) return [];
    return [
      {
        source: "/sanctum/:path*",
        destination: `${apiProxyTarget}/sanctum/:path*`,
      },
      {
        source: "/api/:path*",
        destination: `${apiProxyTarget}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
