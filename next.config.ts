import type { NextConfig } from "next";

/**
 * PREVIEW_EXPORT=1 genera una versión estática para vista previa
 * (scripts/build-preview.mjs la adapta para servirse desde cualquier ruta).
 */
const preview = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  // La exportación estática de la vista previa no admite Cache Components.
  env: { NEXT_PUBLIC_REL_ASSETS: preview ? "1" : "" },
  cacheComponents: !preview,
  partialPrefetching: !preview,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(preview
    ? { output: "export", trailingSlash: true, assetPrefix: ".", images: { unoptimized: true } }
    : {}),
};

export default nextConfig;
