import type { NextConfig } from "next";

// The sub-path the app is served under, e.g. "/junjulaa".
// Set NEXT_PUBLIC_BASE_PATH at build time. Leave empty to serve at the root
// (useful if you ever move the app to its own sub-domain).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  // Serve every route under the sub-path (e.g. /junjulaa/login).
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
