import type { NextConfig } from "next";
import { mediaBaseUrl, uploadFolder } from "./lib/media";

// Uploaded covers are served from Cloudflare R2. The host is fixed at build time,
// so set CLOUDFLARE_R2_PUBLIC_URL before building.
const media = mediaBaseUrl();
const config: NextConfig = {
  poweredByHeader: false,
  // The enquiry form moved from /quote to /contact.
  async redirects() {
    return [{ source: "/quote", destination: "/contact", permanent: true }];
  },
  images: {
    remotePatterns: media ? [new URL(`${media}/${uploadFolder}/**`)] : [],
  },
  outputFileTracingIncludes: {
    "/*": ["./content/blog/**/*.md", "./content/blog/**/*.mdx"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
          },
        ],
      },
    ];
  },
};
export default config;
