import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:3000/api";

const nextConfig: NextConfig = {
  cacheComponents: true,
  typedRoutes: true,
  partialPrefetching: true,
  experimental: {
    turbopackFileSystemCacheForDev: false,
  },
  images: {
    // Product photos from the seed data (Dodo Pizza CDN).
    remotePatterns: [new URL("https://media.dodostatic.com/image/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Проксируем /api/* на Nest, чтобы не настраивать CORS
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
