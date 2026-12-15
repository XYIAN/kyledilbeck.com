import type { NextConfig } from "next";

// Static export: `next build` writes plain HTML/CSS/JS to `out/`, which any static host can serve.
// Cache Components and Partial Prefetching are not supported with `output: "export"`, so they stay off.
const nextConfig: NextConfig = {
  output: "export",
  // Matches the current site's URLs (/contact/, /portfolio/) and emits <route>/index.html.
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
