import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** The pictures keep their names when they are re-rendered, so they are cached for a day and refreshed quietly after that. */
const pictureCache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

/** The shop's own Cloudinary account, read from the same settings the admin uses. Pictures from any other account are not optimised. */
function cloudinaryName(): string | null {
  const fromUrl = (process.env.CLOUDINARY_URL ?? "").match(/@([A-Za-z0-9_-]+)\s*["']?\s*$/)?.[1];
  const name = fromUrl ?? process.env.CLOUDINARY_CLOUD_NAME?.trim();
  return name && /^[A-Za-z0-9_-]+$/.test(name) ? name : null;
}
const cloud = cloudinaryName();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: cloud ? { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: `/${cloud}/image/upload/**` }] } : undefined,
  // which Cloudinary account this build trusts; the admin checks it before moving pictures there (a new build is needed after CLOUDINARY_URL changes)
  env: { CLOUDINARY_BUILT_CLOUD: cloud ?? "" },
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      ...["film", "hero", "products", "categories"].map((dir) => ({ source: `/${dir}/:path*`, headers: pictureCache })),
    ];
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
