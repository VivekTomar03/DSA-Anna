import path from "node:path";
import { fileURLToPath } from "node:url";

// The parent folder holds other projects, so pin the workspace root to this one.
const root = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root },
  outputFileTracingRoot: root,
  outputFileTracingIncludes: { "/**": ["./QUESTION-LIST.md"] },
  devIndicators: false,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
