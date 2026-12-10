import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // O PGlite carrega um arquivo WebAssembly; deixamos o Node importá-lo direto
  // em vez de passar pelo bundler.
  serverExternalPackages: ["@electric-sql/pglite"],
  partialPrefetching: true,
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
