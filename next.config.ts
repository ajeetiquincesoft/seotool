import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Keeps the whole site out of search engines. Remove this line and rebuild to allow indexing.
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets a second development server run from the same folder (NEXT_DIST_DIR=.next-test).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Pin the project root so a package-lock.json in a parent folder (e.g. the Plesk
  // vhost home directory) is not mistaken for the workspace root.
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  // Native / server-only packages that must not be bundled.
  serverExternalPackages: ["mysql2", "nodemailer"],
  experimental: {
    serverActions: {
      // Logo / favicon uploads from the admin panel.
      bodySizeLimit: "5mb",
    },
  },
  async headers() {
    // Every page may only be framed by this site.
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
