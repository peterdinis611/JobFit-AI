import path from "node:path";
import type { NextConfig } from "next";
import { withEve } from "eve/next";
import { staticSecurityHeaders } from "./src/lib/security-headers";

const fileCacheHandler = path.join(process.cwd(), "cache-handlers/file.cjs");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["unpdf", "mammoth"],
  ...(process.env.VERCEL === "1"
    ? {}
    : {
        cacheHandlers: {
          default: fileCacheHandler,
          remote: fileCacheHandler,
        },
      }),
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: staticSecurityHeaders(),
      },
    ];
  },
};

export default withEve(nextConfig);
