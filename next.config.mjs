// Static export: the whole site builds to plain files in `out/` and is hosted for free on Cloudflare Pages.
// Cache Components and Partial Prefetching are not supported with static exports (see the Next.js static export guide).
// Plain JS (not next.config.ts) so the config loads even where Windows blocks Next's native compiler.

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  cacheComponents: false,
  partialPrefetching: false,
  trailingSlash: true,
  images: { unoptimized: true },
  // GitHub Pages serves a project site under /<repo>/, so that build sets NEXT_BASE_PATH=/asendai. Empty everywhere else.
  basePath: process.env.NEXT_BASE_PATH || "",
};

export default nextConfig;
