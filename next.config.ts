import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AI向けの AGENTS.md を自動で作らない（AIへのルールは CLAUDE.md にまとめるため）
  agentRules: false,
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
};

export default nextConfig;
